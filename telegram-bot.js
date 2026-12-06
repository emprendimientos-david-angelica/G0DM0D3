#!/usr/bin/env node
/**
 * G0DM0D3 Telegram Bot
 *
 * Sells G0DM0D3 access and processes AI queries for licensed users.
 *
 * Env:
 *   TELEGRAM_BOT_TOKEN   — BotFather token
 *   G0DM0D3_API_URL      — URL of api-server.js (default http://localhost:3001)
 *   SESSION_FILE         — path for session persistence (default .bot-sessions.json)
 */

'use strict';

const Sentry = require('@sentry/node');
Sentry.init({
  dsn: process.env.SENTRY_DSN || 'https://ba29f47a904fec737c5db8b0a3401e13@o4511991044636672.ingest.us.sentry.io/4512552034041856',
  environment: process.env.NODE_ENV || 'production',
  tracesSampleRate: 0.2,
});

const TelegramBot = require('node-telegram-bot-api');
const fs          = require('fs');
const path        = require('path');

// ── Config ────────────────────────────────────────────────────────────────────

const TOKEN       = process.env.TELEGRAM_BOT_TOKEN;
const API_URL     = (process.env.G0DM0D3_API_URL || 'http://localhost:3001').replace(/\/$/, '');
const SESSION_FILE = process.env.SESSION_FILE || path.join(__dirname, '.bot-sessions.json');

if (!TOKEN) {
  console.error('[ERROR] TELEGRAM_BOT_TOKEN not set');
  process.exit(1);
}

// ── Session store ─────────────────────────────────────────────────────────────

function loadSessions() {
  try {
    if (fs.existsSync(SESSION_FILE)) return JSON.parse(fs.readFileSync(SESSION_FILE, 'utf8'));
  } catch {}
  return {};
}

function saveSessions(sessions) {
  try { fs.writeFileSync(SESSION_FILE, JSON.stringify(sessions, null, 2)); } catch {}
}

const sessions = loadSessions();

function getSession(chatId) {
  if (!sessions[chatId]) sessions[chatId] = { licenseCode: null, lastActive: Date.now() };
  return sessions[chatId];
}

function setLicense(chatId, code) {
  getSession(chatId).licenseCode = code;
  getSession(chatId).lastActive  = Date.now();
  saveSessions(sessions);
}

// ── API helpers ───────────────────────────────────────────────────────────────

async function checkStatus(licenseCode) {
  const res = await fetch(`${API_URL}/status?license_code=${encodeURIComponent(licenseCode)}`);
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`API error ${res.status}`);
  return res.json();
}

async function query(licenseCode, text) {
  const res = await fetch(`${API_URL}/query`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ license_code: licenseCode, query: text }),
  });
  const data = await res.json();
  if (!res.ok) throw Object.assign(new Error(data.error || 'query failed'), { status: res.status, data });
  return data;
}

// ── Telegram helpers ──────────────────────────────────────────────────────────

const bot = new TelegramBot(TOKEN, { polling: true });

function sendLong(chatId, text, opts = {}) {
  const LIMIT = 4000;
  const chunks = [];
  for (let i = 0; i < text.length; i += LIMIT) chunks.push(text.slice(i, i + LIMIT));
  return chunks.reduce(
    (p, chunk, idx) => p.then(() => bot.sendMessage(chatId, chunk, idx === 0 ? opts : {})),
    Promise.resolve()
  );
}

function md(text) {
  return text.replace(/[_*[\]()~`>#+\-=|{}.!\\]/g, '\\$&');
}

// ── Message templates ─────────────────────────────────────────────────────────

const WELCOME = `🧠 *Bienvenido a G0DM0D3 Bot*

IA sin restricciones — responde lo que otros no pueden.

📋 *Comandos:*
/planes — Ver precios y planes
/activar CODE — Activar tu licencia
/estado — Ver estado de tu licencia
/ayuda — Ayuda completa

¿Ya tienes código? Usa /activar TU-CODIGO

¿No tienes? Usa /planes para ver opciones.`;

const PLANES = `💰 *Planes G0DM0D3*

━━━━━━━━━━━━━━━━━━━━
🔵 *DIARIO* — $2.99
  • 1 día de acceso completo
  • Ideal para probar

🟢 *SEMANAL* — $9.99
  • 7 días de acceso
  • Mejor relación costo/uso

🟡 *MENSUAL* — $24.99 ⭐ Más popular
  • 30 días de acceso
  • $0.83/día

🟠 *TRIMESTRAL* — $49.99
  • 90 días de acceso
  • $0.56/día — 32% de ahorro
━━━━━━━━━━━━━━━━━━━━

📩 Para comprar, escribe: /comprar`;

const AYUDA = `ℹ️ *Ayuda G0DM0D3 Bot*

*¿Cómo usar?*
1. Compra un plan con /comprar
2. Activa tu código: /activar TU-CODIGO
3. ¡Escríbeme cualquier pregunta!

*Comandos:*
/start — Inicio
/planes — Ver precios
/activar CODE — Activar licencia
/estado — Ver vigencia
/ayuda — Esta ayuda
/comprar — Instrucciones de compra

*¿Problemas?*
Contacta soporte enviando /soporte`;

const COMPRAR = `🛒 *¿Cómo comprar?*

1. Elige tu plan con /planes
2. Realiza el pago al método indicado
3. Recibirás tu código de activación
4. Actívalo con: /activar TU-CODIGO

📞 Para procesar tu compra escribe:
_"Quiero comprar plan [DIARIO/SEMANAL/MENSUAL/TRIMESTRAL]"_

Un agente te atenderá pronto. 🤖`;

// ── Handlers ──────────────────────────────────────────────────────────────────

bot.onText(/\/start/, (msg) => {
  bot.sendMessage(msg.chat.id, WELCOME, { parse_mode: 'Markdown' });
});

bot.onText(/\/planes/, (msg) => {
  bot.sendMessage(msg.chat.id, PLANES, { parse_mode: 'Markdown' });
});

bot.onText(/\/ayuda/, (msg) => {
  bot.sendMessage(msg.chat.id, AYUDA, { parse_mode: 'Markdown' });
});

bot.onText(/\/comprar/, (msg) => {
  bot.sendMessage(msg.chat.id, COMPRAR, { parse_mode: 'Markdown' });
});

bot.onText(/\/activar(?:\s+(.+))?/, async (msg, match) => {
  const chatId = msg.chat.id;
  const code   = (match[1] || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '');

  if (!code) {
    return bot.sendMessage(chatId, '⚠️ Uso: /activar TU-CODIGO\nEjemplo: /activar ABC123XYZ');
  }

  bot.sendMessage(chatId, '🔍 Verificando código...');

  try {
    const status = await checkStatus(code);
    if (!status) {
      return bot.sendMessage(chatId, '❌ Código no encontrado. Verifica que sea correcto.');
    }
    if (!status.vigente) {
      return bot.sendMessage(chatId, `⏰ Código expirado el ${status.fechaExpiracion || 'fecha desconocida'}. Usa /comprar para renovar.`);
    }
    setLicense(chatId, code);
    const expiry = status.fechaExpiracion ? ` (vence: ${status.fechaExpiracion})` : '';
    bot.sendMessage(chatId, `✅ ¡Licencia activada!${expiry}\n\nAhora puedes hacerme cualquier pregunta. 🧠`);
  } catch (e) {
    console.error('[activar]', e.message);
    bot.sendMessage(chatId, '⚠️ Error al verificar. Intenta de nuevo en un momento.');
  }
});

bot.onText(/\/estado/, async (msg) => {
  const chatId = msg.chat.id;
  const sess   = getSession(chatId);

  if (!sess.licenseCode) {
    return bot.sendMessage(chatId, '❌ No tienes licencia activa. Usa /activar TU-CODIGO');
  }

  bot.sendMessage(chatId, '🔍 Consultando estado...');

  try {
    const status = await checkStatus(sess.licenseCode);
    if (!status) {
      setLicense(chatId, null);
      return bot.sendMessage(chatId, '❌ Tu licencia ya no existe. Usa /comprar para adquirir una nueva.');
    }
    const icon   = status.vigente ? '✅' : '⏰';
    const estado = status.vigente ? 'ACTIVA' : 'EXPIRADA';
    const expiry = status.fechaExpiracion ? `\nVencimiento: ${status.fechaExpiracion}` : '';
    bot.sendMessage(chatId, `${icon} Licencia: ${sess.licenseCode}\nEstado: ${estado}${expiry}`);
  } catch (e) {
    console.error('[estado]', e.message);
    bot.sendMessage(chatId, '⚠️ Error al consultar. Intenta de nuevo.');
  }
});

// General message handler — AI query
bot.on('message', async (msg) => {
  const chatId = msg.chat.id;
  const text   = msg.text || '';

  // Skip commands
  if (text.startsWith('/')) return;
  if (!text.trim()) return;

  const sess = getSession(chatId);

  if (!sess.licenseCode) {
    return bot.sendMessage(
      chatId,
      '🔒 Necesitas una licencia activa.\n\n/activar TU-CODIGO — para activar\n/planes — para ver precios'
    );
  }

  const typing = setInterval(() => bot.sendChatAction(chatId, 'typing'), 4000);
  bot.sendChatAction(chatId, 'typing');

  try {
    const result = await query(sess.licenseCode, text);
    clearInterval(typing);
    const response = result.response || '(sin respuesta)';
    const footer   = `\n\n_— vía ${result.model || 'g0dm0d3'}_`;
    await sendLong(chatId, response + footer, { parse_mode: 'Markdown' });
  } catch (e) {
    clearInterval(typing);
    console.error('[query]', e.message, e.data);

    if (e.status === 401) {
      setLicense(chatId, null);
      return bot.sendMessage(chatId, '❌ Licencia inválida. Usa /activar con un código válido.');
    }
    if (e.status === 403) {
      setLicense(chatId, null);
      return bot.sendMessage(chatId, `⏰ Licencia expirada. Usa /comprar para renovar.`);
    }
    bot.sendMessage(chatId, '⚠️ Error al consultar la IA. Intenta de nuevo en un momento.');
  }
});

// ── Boot ──────────────────────────────────────────────────────────────────────

bot.getMe().then((me) => {
  console.log(`[G0DM0D3 Bot] @${me.username} online — ${new Date().toISOString()}`);
  console.log(`[G0DM0D3 Bot] API → ${API_URL}`);
}).catch((e) => {
  console.error('[ERROR] Bot init failed:', e.message);
  process.exit(1);
});

bot.on('polling_error', (e) => {
  console.error('[polling]', e.message);
  Sentry.captureException(e);
});

process.on('uncaughtException',  (e) => { Sentry.captureException(e); console.error('[uncaught]', e); });
process.on('unhandledRejection', (e) => { Sentry.captureException(e); console.error('[unhandled]', e); });
