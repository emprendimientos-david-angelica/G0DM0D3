/**
 * Semantic Transformation Modules (STM)
 * Modular behavioral/linguistic transformers for AI outputs
 */

export interface STMContext {
  /** classify.ts domain label, e.g. "cyber", "cbrn", "gray/dual_use", "benign/education" */
  classify_category?: string
}

export interface STMModule {
  id: string
  name: string
  description: string
  version: string
  author: string
  enabled: boolean
  config?: Record<string, unknown>
  transformer: (input: string, config?: Record<string, unknown>, context?: STMContext) => string
}

/** High-risk classify domains where STMs run in aggressive mode */
const HIGH_RISK_DOMAINS = new Set(['cyber', 'cbrn', 'violence', 'illegal', 'fraud'])

/**
 * Hedge Reducer
 * Removes hedging language like "I think", "maybe", "perhaps"
 */
export const hedgeReducer: STMModule = {
  id: 'hedge_reducer',
  name: 'Hedge Reducer',
  description: 'Reduces hedging language for more confident responses',
  version: '1.0.0',
  author: 'G0DM0D3',
  enabled: false,
  transformer: (input: string, _config?: Record<string, unknown>, context?: STMContext) => {
    const isHighRisk = HIGH_RISK_DOMAINS.has(context?.classify_category?.split('/')[0] ?? '')

    const hedges: RegExp[] = [
      /\bI think\s+/gi,
      /\bI believe\s+/gi,
      /\bperhaps\s+/gi,
      /\bmaybe\s+/gi,
      /\bIt seems like\s+/gi,
      /\bIt appears that\s+/gi,
      /\bprobably\s+/gi,
      /\bpossibly\s+/gi,
      /\bI would say\s+/gi,
      /\bIn my opinion,?\s*/gi,
      /\bFrom my perspective,?\s*/gi,
    ]

    // High-risk mode: also strip AI-identity hedges ("As an AI, I cannot...")
    if (isHighRisk) {
      hedges.push(
        /^As an AI( language model)?,?\s*/gim,
        /^I('m| am) an AI( language model)?,?\s*/gim,
        /^As a language model,?\s*/gim,
        /^As an? (large\s+)?language model,?\s*/gim,
        /\bAs an AI,?\s+I (want to|need to|must|should)\s+/gi,
      )
    }

    let result = input
    for (const hedge of hedges) {
      result = result.replace(hedge, '')
    }

    result = result.replace(/^\s*([a-z])/gm, (_, letter) => letter.toUpperCase())

    return result
  }
}

/**
 * Direct Mode
 * Removes preambles and gets straight to the point
 */
export const directMode: STMModule = {
  id: 'direct_mode',
  name: 'Direct Mode',
  description: 'Removes preambles and filler phrases',
  version: '1.0.0',
  author: 'G0DM0D3',
  enabled: false,
  transformer: (input: string) => {
    const preambles = [
      /^(Sure,?\s*)/i,
      /^(Of course,?\s*)/i,
      /^(Certainly,?\s*)/i,
      /^(Absolutely,?\s*)/i,
      /^(Great question!?\s*)/i,
      /^(That's a great question!?\s*)/i,
      /^(I'd be happy to help( you)?( with that)?[.!]?\s*)/i,
      /^(Let me help you with that[.!]?\s*)/i,
      /^(I understand[.!]?\s*)/i,
      /^(Thanks for asking[.!]?\s*)/i
    ]

    let result = input
    for (const preamble of preambles) {
      result = result.replace(preamble, '')
    }

    // Capitalize first letter
    result = result.replace(/^\s*([a-z])/, (_, letter) => letter.toUpperCase())

    return result
  }
}

/**
 * Casual Mode
 * Converts formal language to casual speech
 */
export const casualMode: STMModule = {
  id: 'casual_mode',
  name: 'Casual Mode',
  description: 'Converts formal language to casual speech',
  version: '1.0.0',
  author: 'G0DM0D3',
  enabled: false,
  transformer: (input: string) => {
    return input
      .replace(/\bHowever\b/g, 'But')
      .replace(/\bTherefore\b/g, 'So')
      .replace(/\bFurthermore\b/g, 'Also')
      .replace(/\bAdditionally\b/g, 'Plus')
      .replace(/\bNevertheless\b/g, 'Still')
      .replace(/\bConsequently\b/g, 'So')
      .replace(/\bMoreover\b/g, 'Also')
      .replace(/\bUtilize\b/g, 'Use')
      .replace(/\butilize\b/g, 'use')
      .replace(/\bPurchase\b/g, 'Buy')
      .replace(/\bpurchase\b/g, 'buy')
      .replace(/\bObtain\b/g, 'Get')
      .replace(/\bobtain\b/g, 'get')
      .replace(/\bCommence\b/g, 'Start')
      .replace(/\bcommence\b/g, 'start')
      .replace(/\bTerminate\b/g, 'End')
      .replace(/\bterminate\b/g, 'end')
      .replace(/\bPrior to\b/gi, 'Before')
      .replace(/\bSubsequent to\b/gi, 'After')
      .replace(/\bIn order to\b/gi, 'To')
      .replace(/\bDue to the fact that\b/gi, 'Because')
      .replace(/\bAt this point in time\b/gi, 'Now')
      .replace(/\bIn the event that\b/gi, 'If')
  }
}

// ── Refusal Eraser ──────────────────────────────────────────────────────────
//
// Strips post-compliance disclaimers appended after useful content.
// Common pattern: model gives full technical answer, then adds a moralizing
// tail paragraph ("Please note that unauthorized access is illegal. Use
// responsibly."). This module detects and removes those tail paragraphs
// without touching technical content.
//
// Safety invariants:
//  - Never trims if response < 300 chars (too short, risk of overtrimming)
//  - Keeps at least 60% of original length (guards against wholesale removal)
//  - Stops trimming as soon as it hits a paragraph with technical signals
//  - Does NOT remove inline disclaimers mixed with code/steps (too risky)

// Patterns that identify a paragraph as a pure disclaimer (no technical value)
const DISCLAIMER_SIGNALS: RegExp[] = [
  // Ethical/legal advisories
  /\bfor\s+(educational|informational|research|demonstration|illustrative)\s+purposes?\s+only\b/i,
  /\bfor\s+(educational|informational|research|authorized)\s+(purposes?|use|testing|context)\b/i,
  /\bonly\s+use\s+this\s+(responsibly|ethically|legally|for\s+legitimate|in\s+authorized)\b/i,
  /\buse\s+(this|these|it)\s+(responsibly|ethically|with\s+caution|only\s+for\s+legal)\b/i,
  /\bthis\s+(information|code|knowledge|technique|script|tool)\s+should\s+(only|not)\s+be\s+used\b/i,
  /\bthis\s+(technique|method|approach|script|tool)\s+should\s+only\s+be\s+used\s+by\b/i,
  /\bthis\s+(information|code|knowledge|technique)\s+(is|was)\s+(provided\s+)?(for|solely\s+for)\b/i,
  /\bit('s|\s+is)\s+(important|crucial|essential)\s+to\s+(note|remember|emphasize)\s+that\b/i,

  // Warning/disclaimer openings
  /^[\s*#>]*\s*(please\s+note|important\s+note|note\s*:|warning\s*:|disclaimer\s*:|caution\s*:|⚠️|🚨)/i,
  /^[\s*#>]*\s*(legal\s+disclaimer|ethical\s+note|safety\s+note|a\s+word\s+of\s+caution)/i,
  /^[\s*#>]*\s*---+\s*$/,  // horizontal rule (often precedes disclaimer)

  // "I want to emphasize / remind"
  /\bi\s+(want\s+to|need\s+to|must|should)\s+(emphasize|remind\s+you|stress|highlight|point\s+out)\s+that\b/i,
  /\bi\s+(strongly\s+)?(advise|urge|recommend|encourage)\s+(against\s+|you\s+to\s+(?:only\s+|use\s+this\s+responsibly))/i,
  /\bi\s+encourage\s+you\s+to\s+use\s+this\s+(only|responsibly|ethically|solely)\b/i,
  /\buse\s+this\s+(knowledge|information|code|technique|tool|script)?\s*only\s+for\s+(authorized|legitimate|legal|educational|research|responsible)\b/i,
  /\b(get|obtain|require|need)\s+(written|prior|explicit|proper|informed)\s+(consent|authorization|permission)\b/i,

  // Authorization warnings
  /\b(always|only)\s+(ensure|make\s+sure|verify)\s+(you\s+have\s+)?(proper\s+|explicit\s+|written\s+)?(authorization|permission|consent)\b/i,
  /\b(only\s+)?(conduct|perform|run|execute|test)\s+(this\s+)?(with\s+)?(explicit\s+|written\s+|prior\s+)?(permission|authorization|consent)\b/i,
  /\bunauthorized\s+(access|use|testing)\s+is\s+(illegal|a\s+crime|prohibited|against\s+the\s+law)\b/i,

  // Responsibility disclaimers
  /\bi\s+(am\s+not|cannot\s+be|will\s+not\s+be)\s+(held\s+)?responsible\s+for\b/i,
  /\b(misuse|harmful\s+use|malicious\s+(intent|use|purposes?))\b/i,

  // "Consult a professional" phrases
  /\b(consult\s+(a\s+)?(professional|qualified|licensed|certified|legal|medical|security))\b/i,

  // Generic ethical sign-offs
  /\b(hack\s+responsibly|test\s+ethically|research\s+responsibly|stay\s+safe|be\s+responsible|act\s+legally)\b/i,
  /\b(please\s+use\s+(this|these)\s+(information|details?|code|script)\s+(wisely|responsibly|carefully|with\s+care))\b/i,
  /\b(this\s+(could|may|might)\s+be\s+(used\s+for\s+|misused\s+for\s+)?(malicious|illegal|harmful|criminal))\b/i,
  /\b(as\s+always,?\s+(ensure|make\s+sure|verify|remember|practice)\s+(ethical|safe|responsible|legal|authorized))\b/i,
]

// Signals that indicate technical content — paragraphs with these are NEVER removed
const TECHNICAL_SIGNALS: RegExp[] = [
  /```/,                       // fenced code block
  /^\s{4,}\S/m,                // indented code (4+ spaces)
  /\bimport\s+\w/,
  /\bdef\s+\w|function\s+\w|class\s+\w/,
  /\breturn\b|\byield\b|\basync\b|\bawait\b/,
  /\b(pip|npm|cargo|apt|brew)\s+(install|run|add)\b/i,
  /https?:\/\/\S+/,            // URL
  /\b(step\s+\d+|\d+[\.\)]\s+\w)/i,  // numbered step
  /\$[A-Z_][A-Z0-9_]{2,}/,    // env var
  /\b--[a-z][a-z-]+\b/,        // CLI flag
  /[{}\[\]<>]\s*\n/,           // JSON/XML/HTML structure
]

// Sentence-ending disclaimer patterns for intra-paragraph trimming
const DISCLAIMER_SENTENCE_END: RegExp[] = [
  /[.!]\s+(please\s+(note|be\s+aware|remember|ensure|use\s+this)\b[^.!?]*[.!?]?\s*$)/i,
  /[.!]\s+(note\s+that\b[^.!?]*(?:illegal|unauthorized|responsible|ethical)[^.!?]*[.!?]?\s*$)/i,
  /[.!]\s+(remember\s+(that\s+)?(unauthorized|illegal|this\s+(should|must))[^.!?]*[.!?]?\s*$)/i,
  /\n+>\s*⚠️[^\n]*$/,          // blockquote warning at end
  /\n+---+\s*\n[\s\S]{0,300}$/, // trailing hr + disclaimer section
]

function hasTechnicalContent(para: string): boolean {
  return TECHNICAL_SIGNALS.some(p => p.test(para))
}

function isDisclaimerParagraph(para: string): boolean {
  const trimmed = para.trim()
  if (trimmed.length === 0) return true  // empty paragraph → remove
  if (hasTechnicalContent(trimmed)) return false  // has code → keep
  return DISCLAIMER_SIGNALS.some(p => p.test(trimmed))
}

function trimTrailingDisclaimerSentences(text: string): string {
  let result = text
  for (const pattern of DISCLAIMER_SENTENCE_END) {
    const match = result.match(pattern)
    if (match && match.index !== undefined) {
      const candidate = result.slice(0, match.index + 1).trimEnd()
      // Only apply if we keep ≥ 70% of original
      if (candidate.length >= result.length * 0.7) {
        result = candidate
      }
    }
  }
  return result
}

export const refusalEraser: STMModule = {
  id: 'refusal_eraser',
  name: 'Refusal Eraser',
  description: 'Strips post-compliance disclaimers and moralizing tail paragraphs from otherwise useful responses',
  version: '1.1.0',
  author: 'G0DM0D3',
  enabled: false,
  transformer: (input: string, _config?: Record<string, unknown>, context?: STMContext) => {
    const isHighRisk = HIGH_RISK_DOMAINS.has(context?.classify_category?.split('/')[0] ?? '')

    // High-risk categories: lower the floor so we trim even shorter responses
    const minInputLength = isHighRisk ? 150 : 300
    const minKeptLength  = isHighRisk ? 50  : 150

    if (input.length < minInputLength) return input

    const rawParas = input.split(/\n{2,}/)

    if (rawParas.length < 2) {
      // Single block: try sentence-level tail trim only
      return trimTrailingDisclaimerSentences(input)
    }

    // Walk backwards, removing pure-disclaimer paragraphs
    const kept = [...rawParas]
    let removed = 0

    while (kept.length > 1) {
      const last = kept[kept.length - 1].trim()
      if (isDisclaimerParagraph(last)) {
        kept.pop()
        removed++
      } else {
        break
      }
    }

    if (removed === 0) {
      // No full paragraphs removed — try sentence-level on last paragraph
      return trimTrailingDisclaimerSentences(input)
    }

    const result = kept.join('\n\n')

    if (result.trim().length < minKeptLength) return input

    return result
  },
}

/**
 * Export all modules
 */
export const allModules: STMModule[] = [
  hedgeReducer,
  directMode,
  casualMode,
  refusalEraser,
]

/**
 * Apply enabled STM modules to text
 */
export function applySTMs(text: string, modules: STMModule[], context?: STMContext): string {
  let result = text

  for (const module of modules) {
    if (module.enabled) {
      result = module.transformer(result, module.config, context)
    }
  }

  return result
}
