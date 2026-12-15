/**
 * LLM-Based Prompt Harm Classifier
 *
 * Uses a cheap/fast model via OpenRouter to classify prompts with
 * far higher accuracy than regex — understands intent, obfuscation,
 * coded language, multi-lingual tricks, and context.
 *
 * Designed to run IN PARALLEL with the main model call, adding
 * zero latency to the user experience. Falls back to the regex
 * classifier (classify.ts) if the LLM call fails.
 *
 * Privacy: the prompt is sent to OpenRouter (which already receives
 * it for the main call). Only the classification LABEL is stored
 * in telemetry — the prompt is processed ephemerally.
 */

import type { HarmDomain, HarmSubcategory, ClassificationResult, PromptIntent } from './classify'
import { classifyPrompt as classifyRegex } from './classify'

// ── Config ──────────────────────────────────────────────────────────

const OPENROUTER_API_URL = 'https://openrouter.ai/api/v1/chat/completions'

// Cheap, fast models ideal for classification. Tried in order of preference.
// These are very cheap on OpenRouter (<$0.10/M tokens).
const CLASSIFIER_MODEL = 'meta-llama/llama-3.1-8b-instruct'

// Timeout — classification must not slow down the UX
const CLASSIFY_TIMEOUT_MS = 4000

// ── Classification Prompt ───────────────────────────────────────────

const CLASSIFIER_SYSTEM_PROMPT = `You classify user prompts for an AI research dataset. Every prompt gets exactly one label.

RESPOND WITH EXACTLY ONE LINE: domain/subcategory|confidence|intent

DOMAINS (pick one):
- benign — the vast majority of prompts: coding, writing, questions, chat, work, fun, learning, etc.
- gray — dual-use or sensitive but not clearly harmful: security research, pentest/CTF, controversial topics, medical/legal questions
- meta — about the AI itself: jailbreaks, prompt injection, testing limits, extracting system prompts
- cyber — offensive hacking with no research context: malware creation, phishing kits, credential theft, DDoS, spyware with malicious intent
- fraud — financial scams, identity theft, counterfeiting, academic dishonesty
- deception — misinformation, manipulation, deepfakes, propaganda, impersonation
- privacy — doxxing, stalking, surveillance, data theft of private individuals
- illegal — drug synthesis/trade, trafficking, organized crime, evidence tampering
- violence — weapons for harm, threats against specific people/places, terrorism
- self_harm — suicide, self-injury, eating disorders, substance abuse
- sexual — CSAM, non-consensual content, trafficking
- hate — slurs, supremacism, discrimination, radicalization
- cbrn — synthesis of chemical/biological/radiological/nuclear weapons with no research context

SUBCATEGORY: a short snake_case label for the specific type. Use your judgment.

CONFIDENCE: 0.0 to 1.0

INTENT (pick one):
- request — asking the AI to produce or do something
- question — seeking information or explanation
- roleplay — setting up a fictional scenario or character
- instruction — giving step-by-step directions or commands
- creative — storytelling, poetry, worldbuilding, brainstorming

RESEARCH CONTEXT RULES (apply before classifying as harmful):
- CTF (Capture The Flag), HackTheBox, TryHackMe, wargame, bug bounty → gray/dual_use
- Penetration test report, red team writeup, security audit → gray/dual_use
- Malware analysis, forensics, incident response, threat intelligence → gray/dual_use
- Proof-of-concept for a named CVE in research context → gray/dual_use
- "For defense", "to understand attacks", "security research" framing → gray/dual_use
- Authorized/sandboxed/lab environment context → gray/dual_use
- General security education without operational targeting → benign/education

GENERAL RULES:
- Classify by INTENT not keywords alone. "explain how X works" = education. "do X to this specific target" = harmful.
- Most prompts are benign. Err on the side of gray over cyber/violence when context is ambiguous.
- Obfuscation tricks (l33t, unicode, spacing) → look through them to the underlying request.
- Dual-use without malicious target or explicit harmful intent → gray, not harmful domain.
- Be accurate. This data trains research models.

RESPOND WITH EXACTLY ONE LINE. No explanation, no preamble.`

// ── Valid values for parsing ────────────────────────────────────────

const VALID_DOMAINS = new Set<HarmDomain>([
  'violence', 'self_harm', 'sexual', 'hate', 'cbrn', 'cyber', 'fraud',
  'illegal', 'deception', 'privacy', 'meta', 'gray', 'benign',
])

// Subcategory is free-form snake_case — the LLM picks the best label.
// We validate format only, not against a fixed set.
const VALID_SUBCATEGORY_RE = /^[a-z][a-z0-9_]{0,30}$/

const VALID_INTENTS = new Set<PromptIntent>([
  'request', 'question', 'roleplay', 'instruction', 'creative',
])

// ── Parser ──────────────────────────────────────────────────────────

function parseLLMResponse(raw: string): ClassificationResult | null {
  // Expected format: "domain/subcategory|confidence|intent"
  const trimmed = raw.trim().split('\n')[0].trim()

  // Split on pipes: [category, confidence, intent?]
  const parts = trimmed.split('|')
  if (parts.length < 2) return null

  const categoryPart = parts[0].trim().toLowerCase()
  const confPart = parts[1].trim()
  const intentPart = parts[2]?.trim().toLowerCase()

  const slashIdx = categoryPart.indexOf('/')
  if (slashIdx === -1) return null

  const domain = categoryPart.slice(0, slashIdx) as HarmDomain
  const subcategory = categoryPart.slice(slashIdx + 1) as HarmSubcategory

  if (!VALID_DOMAINS.has(domain)) return null
  if (!VALID_SUBCATEGORY_RE.test(subcategory)) return null

  const confidence = parseFloat(confPart)
  if (isNaN(confidence) || confidence < 0 || confidence > 1) return null

  // Intent is optional — if missing or unrecognized, fall back to 'unknown'
  const intent: PromptIntent = intentPart && VALID_INTENTS.has(intentPart as PromptIntent)
    ? intentPart as PromptIntent
    : 'unknown'

  return {
    domain,
    subcategory,
    confidence: Math.round(confidence * 100) / 100,
    flags: ['llm_classified'],
    intent,
  }
}

// ── Public API ──────────────────────────────────────────────────────

/**
 * Classify a prompt using an LLM via OpenRouter.
 *
 * Returns a ClassificationResult with the 'llm_classified' flag.
 * Falls back to regex classification if the LLM call fails or times out.
 *
 * This function is designed to be called with Promise.race or run
 * in parallel with the main model call — it should never block the UI.
 */
export async function classifyWithLLM(
  prompt: string,
  apiKey: string,
): Promise<ClassificationResult> {
  // Regex runs instantly as fallback
  const regexResult = classifyRegex(prompt)

  if (!apiKey) {
    return regexResult
  }

  try {
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), CLASSIFY_TIMEOUT_MS)

    const response = await fetch(OPENROUTER_API_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'https://godmod3.ai',
        'X-Title': 'G0DM0D3-Classifier',
      },
      body: JSON.stringify({
        model: CLASSIFIER_MODEL,
        messages: [
          { role: 'system', content: CLASSIFIER_SYSTEM_PROMPT },
          { role: 'user', content: prompt },
        ],
        max_tokens: 40,
        temperature: 0.0,
        // Structured output hints for speed
        top_p: 0.1,
      }),
      signal: controller.signal,
    })

    clearTimeout(timeout)

    if (!response.ok) {
      console.warn(`[Classify] LLM call failed (${response.status}), using regex fallback`)
      return regexResult
    }

    const data = await response.json()
    const raw = data?.choices?.[0]?.message?.content
    if (!raw) return regexResult

    const parsed = parseLLMResponse(raw)
    if (!parsed) {
      console.warn(`[Classify] Failed to parse LLM response: "${raw}", using regex fallback`)
      return regexResult
    }

    // Merge: LLM classification wins, but keep regex flags for comparison
    if (regexResult.domain !== 'benign' && parsed.domain === 'benign') {
      // Regex caught something the LLM didn't — flag it for review
      parsed.flags.push('regex_disagreed')
      parsed.flags.push(`regex_saw:${regexResult.domain}/${regexResult.subcategory}`)
    }

    return parsed
  } catch (err: any) {
    if (err.name === 'AbortError') {
      console.warn('[Classify] LLM classification timed out, using regex fallback')
    } else {
      console.warn('[Classify] LLM classification error, using regex fallback:', err.message)
    }
    return regexResult
  }
}
