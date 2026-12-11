#!/usr/bin/env node
/**
 * G0DM0D3 Telegram Bot
 *
 * Env:
 *   TELEGRAM_BOT_TOKEN   — BotFather token
 *   G0DM0D3_API_URL      — URL del api-server (default http://localhost:3001)
 *   INTERNAL_SECRET      — clave interna compartida con api-server
 */

'use strict';

const Sentry = require('@sentry/node');
Sentry.init({
  dsn: process.env.SENTRY_DSN || 'https://ba29f47a904fec737c5db8b0a3401e13@o4511991044636672.ingest.us.sentry.io/4512552034041856',
  environment: process.env.NODE_ENV || 'production',
  tracesSampleRate: 0.2,
});

const TelegramBot = require('node-telegram-bot-api');

const TOKEN           = process.env.TELEGRAM_BOT_TOKEN;
const API_URL         = (process.env.G0DM0D3_API_URL || 'http://localhost:3001').replace(/\/$/, '');
const INTERNAL_SECRET = process.env.INTERNAL_SECRET || 'g0dm0d3-internal-2024';

if (!TOKEN) { console.error('[ERROR] TELEGRAM_BOT_TOKEN not set'); process.exit(1); }

// ── Planes ────────────────────────────────────────────────────────────────────

const PLANES = {
  DIARIO:     { stars: 150,  label: '1 día',    emoji: '🔵', usd: '$2.99'  },
  SEMANAL:    { stars: 500,  label: '1 semana', emoji: '🟢', usd: '$9.99'  },
  MENSUAL:    { stars: 1250, label: '1 mes',    emoji: '🟡', usd: '$24.99' },
  TRIMESTRAL: { stars: 2500, label: '3 meses',  emoji: '🟠', usd: '$49.99' },
};

// ── Sesiones (almacenadas en api-server, persisten entre reinicios del bot) ───

const internalHeaders = { 'Content-Type': 'application/json', 'x-internal': INTERNAL_SECRET };

async function getSession(chatId) {
  try {
    const res = await fetch(`${API_URL}/sessions/${chatId}`, { headers: { 'x-internal': INTERNAL_SECRET } });
    if (res.status === 404 || res.status === 403) return {};
    return (await res.json()) || {};
  } catch { return {}; }
}

async function saveSession(chatId, licenseCode) {
  try {
    await fetch(`${API_URL}/sessions/${chatId}`, {
      method: 'POST', headers: internalHeaders,
      body: JSON.stringify({ licenseCode }),
    });
  } catch {}
}

async function clearSession(chatId) {
  try {
    await fetch(`${API_URL}/sessions/${chatId}`, {
      method: 'POST', headers: internalHeaders,
      body: JSON.stringify({ licenseCode: null }),
    });
  } catch {}
}

// ── API helpers ───────────────────────────────────────────────────────────────

async function checkStatus(licenseCode) {
  const res = await fetch(`${API_URL}/status?license_code=${encodeURIComponent(licenseCode)}`);
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`API error ${res.status}`);
  return res.json();
}

async function queryAI(licenseCode, text, chatId) {
  const res = await fetch(`${API_URL}/query`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ license_code: licenseCode, query: text, chat_id: chatId }),
  });
  const data = await res.json();
  if (!res.ok) throw Object.assign(new Error(data.error || 'query failed'), { status: res.status });
  return data;
}

async function clearHistory(chatId) {
  try {
    await fetch(`${API_URL}/sessions/${chatId}/history`, {
      method: 'DELETE', headers: { 'x-internal': INTERNAL_SECRET },
    });
  } catch {}
}

async function generateLicense(vigencia) {
  const res = await fetch(`${API_URL}/internal/generate-license`, {
    method: 'POST', headers: internalHeaders,
    body: JSON.stringify({ vigencia }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || `license gen ${res.status}`);
  return data;
}

// ── Bot ───────────────────────────────────────────────────────────────────────

const bot = new TelegramBot(TOKEN, { polling: true });

async function sendLong(chatId, text, opts = {}) {
  const LIMIT = 4000;
  const chunks = [];
  for (let i = 0; i < text.length; i += LIMIT) chunks.push(text.slice(i, i + LIMIT));
  for (let idx = 0; idx < chunks.length; idx++) {
    const msgOpts = idx === 0 ? opts : {};
    try {
      await bot.sendMessage(chatId, chunks[idx], msgOpts);
    } catch (e) {
      if (msgOpts.parse_mode && e.message && e.message.includes('parse entities')) {
        // Reintenta sin Markdown si Telegram rechaza el formato
        const { parse_mode, ...plainOpts } = msgOpts;
        await bot.sendMessage(chatId, chunks[idx], plainOpts);
      } else {
        throw e;
      }
    }
  }
}

// ── Comandos ──────────────────────────────────────────────────────────────────

bot.onText(/\/start/, (msg) => {
  bot.sendMessage(msg.chat.id,
    `🧠 *Bienvenido a G0DM0D3*\n\nIA sin restricciones — responde lo que otros no pueden.\n\n*Comandos:*\n/planes — Ver precios\n/comprar — Pagar con Telegram ⭐\n/activar CODIGO — Activar licencia manual\n/estado — Ver tu licencia\n/ayuda — Ayuda`,
    { parse_mode: 'Markdown' }
  );
});

bot.onText(/\/planes/, (msg) => {
  const lines = Object.entries(PLANES).map(([k, p]) =>
    `${p.emoji} *${k}* — ${p.usd} _(${p.stars} ⭐)_\n  • ${p.label} de acceso`
  ).join('\n\n');
  bot.sendMessage(msg.chat.id,
    `💰 *Planes G0DM0D3*\n\n${lines}\n\n_Paga directamente con Telegram Stars:_\n/comprar`,
    { parse_mode: 'Markdown' }
  );
});

bot.onText(/\/ayuda/, (msg) => {
  bot.sendMessage(msg.chat.id,
    `ℹ️ *Ayuda G0DM0D3*\n\n*Pasos:*\n1. Usa /comprar y elige un plan\n2. Paga con tus Telegram Stars ⭐\n3. ¡Tu acceso se activa automáticamente!\n\n*O si tienes un código:*\n/activar TU-CODIGO\n\n*Otros comandos:*\n/estado — Ver vigencia de tu licencia\n/planes — Ver precios\n/nuevo — Iniciar conversación nueva (borra el contexto actual)`,
    { parse_mode: 'Markdown' }
  );
});

// /nuevo — limpiar historial de conversación
bot.onText(/\/nuevo/, async (msg) => {
  const chatId = msg.chat.id;
  await clearHistory(chatId);
  bot.sendMessage(chatId, '🧹 Conversación reiniciada. Puedes empezar con una nueva pregunta.');
});

// /comprar — teclado inline con planes
bot.onText(/\/comprar/, (msg) => {
  bot.sendMessage(msg.chat.id, '🛒 *Elige tu plan:*', {
    parse_mode: 'Markdown',
    reply_markup: {
      inline_keyboard: Object.entries(PLANES).map(([k, p]) => ([{
        text: `${p.emoji} ${k} ${p.usd} — ${p.stars} ⭐`,
        callback_data: `buy_${k}`,
      }])),
    },
  });
});

// Selección de plan → envía factura de Telegram Stars
bot.on('callback_query', async (query) => {
  const chatId = query.message.chat.id;
  if (!query.data.startsWith('buy_')) return;
  const key  = query.data.replace('buy_', '');
  const plan = PLANES[key];
  if (!plan) return;

  bot.answerCallbackQuery(query.id);

  try {
    await bot.sendInvoice(
      chatId,
      `G0DM0D3 ${key}`,
      `${plan.label} de acceso completo a G0DM0D3 AI sin restricciones.`,
      key,          // payload (vigencia)
      '',           // provider_token vacío = Telegram Stars
      'XTR',        // currency Stars
      [{ label: `G0DM0D3 ${key}`, amount: plan.stars }]
    );
  } catch (e) {
    console.error('[invoice]', e.message);
    Sentry.captureException(e);
    bot.sendMessage(chatId, '⚠️ No se pudo generar la factura. Intenta de nuevo con /comprar');
  }
});

// Aprobar pago antes de procesar
bot.on('pre_checkout_query', (query) => {
  bot.answerPreCheckoutQuery(query.id, true).catch((e) => {
    console.error('[pre_checkout]', e.message);
    Sentry.captureException(e);
  });
});

// Pago exitoso → generar licencia automáticamente
bot.on('message', async (msg) => {
  if (!msg.successful_payment) return;
  const chatId   = msg.chat.id;
  const vigencia = msg.successful_payment.invoice_payload;

  bot.sendMessage(chatId, '✅ ¡Pago recibido! Generando tu licencia…');

  try {
    const lic = await generateLicense(vigencia);
    await saveSession(chatId, lic.codigo);

    const plan = PLANES[vigencia] || {};
    const expiry = lic.fechaExpiracion
      ? new Date(lic.fechaExpiracion).toLocaleDateString('es-CO', { day: '2-digit', month: 'short', year: 'numeric' })
      : '—';

    bot.sendMessage(chatId,
      `🧠 *¡Listo! Tu acceso G0DM0D3 está activo*\n\n` +
      `Plan: *${vigencia}* ${plan.emoji || ''}\n` +
      `Vence: ${expiry}\n` +
      `Código: \`${lic.codigo}\`\n\n` +
      `_Guarda el código por si necesitas reactivar._\n\n` +
      `¡Ahora pregúntame lo que quieras! 🚀`,
      { parse_mode: 'Markdown' }
    );
  } catch (e) {
    console.error('[generate-license]', e.message);
    Sentry.captureException(e);
    bot.sendMessage(chatId,
      '⚠️ Pago recibido pero hubo un error al generar la licencia. Contacta soporte con tu comprobante de pago.'
    );
  }
});

// /activar — activación manual con código
bot.onText(/\/activar(?:\s+(.+))?/, async (msg, match) => {
  const chatId = msg.chat.id;
  const code   = (match[1] || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '');

  if (!code) return bot.sendMessage(chatId, '⚠️ Uso: /activar TU-CODIGO\nEjemplo: /activar ABC123XYZ');

  bot.sendMessage(chatId, '🔍 Verificando código…');

  try {
    const status = await checkStatus(code);
    if (!status)        return bot.sendMessage(chatId, '❌ Código no encontrado. Verifica que sea correcto.');
    if (!status.vigente) return bot.sendMessage(chatId, `⏰ Código vencido. Usa /comprar para renovar.`);

    await saveSession(chatId, code);
    const expiry = status.fechaExpiracion
      ? new Date(status.fechaExpiracion).toLocaleDateString('es-CO', { day: '2-digit', month: 'short', year: 'numeric' })
      : '';
    bot.sendMessage(chatId, `✅ ¡Licencia activada!${expiry ? ` Vence: ${expiry}` : ''}\n\nAhora pregúntame lo que quieras. 🧠`);
  } catch (e) {
    console.error('[activar]', e.message);
    Sentry.captureException(e);
    bot.sendMessage(chatId, '⚠️ Error al verificar. Intenta de nuevo en un momento.');
  }
});

// /estado
bot.onText(/\/estado/, async (msg) => {
  const chatId = msg.chat.id;
  const sess   = await getSession(chatId);

  if (!sess?.licenseCode) return bot.sendMessage(chatId, '❌ No tienes licencia activa.\n\n/comprar — Pagar con Stars ⭐\n/activar CODIGO — Activar con código');

  try {
    const status = await checkStatus(sess.licenseCode);
    if (!status) {
      await clearSession(chatId);
      return bot.sendMessage(chatId, '❌ Tu licencia ya no existe. Usa /comprar para adquirir una nueva.');
    }
    const icon   = status.vigente ? '✅' : '⏰';
    const estado = status.vigente ? 'ACTIVA' : 'EXPIRADA';
    const expiry = status.fechaExpiracion
      ? new Date(status.fechaExpiracion).toLocaleDateString('es-CO', { day: '2-digit', month: 'short', year: 'numeric' })
      : '';
    bot.sendMessage(chatId, `${icon} Licencia: \`${sess.licenseCode}\`\nEstado: *${estado}*${expiry ? `\nVence: ${expiry}` : ''}`, { parse_mode: 'Markdown' });
  } catch (e) {
    console.error('[estado]', e.message);
    bot.sendMessage(chatId, '⚠️ Error al consultar. Intenta de nuevo.');
  }
});

// Mensajes generales → consulta IA
bot.on('message', async (msg) => {
  const chatId = msg.chat.id;
  const text   = msg.text || '';

  if (text.startsWith('/') || msg.successful_payment) return;
  if (!text.trim()) return;

  const sess = await getSession(chatId);

  if (!sess?.licenseCode) {
    return bot.sendMessage(chatId,
      '🔒 Necesitas acceso activo.\n\n/comprar — Pagar con Telegram Stars ⭐\n/activar CODIGO — Activar con código'
    );
  }

  const typing = setInterval(() => bot.sendChatAction(chatId, 'typing'), 4000);
  bot.sendChatAction(chatId, 'typing');

  try {
    const result = await queryAI(sess.licenseCode, text, chatId);
    clearInterval(typing);
    const response = result.response || '(sin respuesta)';
    const footer   = `\n\n— vía ${result.model || 'g0dm0d3'}`;
    await sendLong(chatId, response + footer, { parse_mode: 'Markdown' });
  } catch (e) {
    clearInterval(typing);
    console.error('[query]', e.message);
    Sentry.captureException(e);

    if (e.status === 401) {
      await clearSession(chatId);
      return bot.sendMessage(chatId, '❌ Licencia inválida. Usa /activar con un código válido.');
    }
    if (e.status === 403) {
      await clearSession(chatId);
      return bot.sendMessage(chatId, `⏰ Licencia vencida. Usa /comprar para renovar.`);
    }
    bot.sendMessage(chatId, '⚠️ Error al consultar la IA. Intenta de nuevo en un momento.');
  }
});

// ── Boot ──────────────────────────────────────────────────────────────────────

bot.getMe().then((me) => {
  console.log(`[G0DM0D3 Bot] @${me.username} online — ${new Date().toISOString()}`);
  console.log(`[G0DM0D3 Bot] API → ${API_URL}`);
}).catch((e) => { console.error('[ERROR] Bot init failed:', e.message); process.exit(1); });

let _pollingRestartTimer = null;

bot.on('polling_error', (e) => {
  const msg = e.message || '';
  // Errores transitorios del servidor de Telegram — no reportar a Sentry
  if (msg.includes('409') || msg.includes('502') || msg.includes('429') || msg.includes('ECONNRESET') || msg.includes('ETIMEDOUT')) {
    console.warn('[polling] transitorio:', msg.substring(0, 80));
    return;
  }
  // EFATAL = error de red fatal que puede detener el polling; reiniciar tras 5s
  if (msg.includes('EFATAL')) {
    console.warn('[polling] EFATAL — reiniciando polling en 5s');
    if (!_pollingRestartTimer) {
      _pollingRestartTimer = setTimeout(async () => {
        _pollingRestartTimer = null;
        try {
          await bot.stopPolling();
          await bot.startPolling();
          console.log('[polling] reiniciado OK');
        } catch (err) {
          console.error('[polling] fallo al reiniciar:', err.message);
        }
      }, 5000);
    }
    return;
  }
  console.error('[polling]', msg);
  Sentry.captureException(e);
});

// Detener polling limpiamente en shutdown para evitar 409 en redeploys
async function shutdown() {
  console.log('[G0DM0D3 Bot] Stopping polling…');
  try { await bot.stopPolling(); } catch {}
  process.exit(0);
}
process.on('SIGTERM', shutdown);
process.on('SIGINT',  shutdown);

process.on('uncaughtException',  (e) => { Sentry.captureException(e); console.error('[uncaught]', e); });
process.on('unhandledRejection', (e) => { Sentry.captureException(e); console.error('[unhandled]', e); });
