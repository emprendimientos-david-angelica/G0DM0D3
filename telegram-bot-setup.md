# G0DM0D3 Telegram Bot — Setup & Railway Deploy

## Resumen

El bot conecta Telegram con `api-server.js`. Los usuarios compran un código de licencia, lo activan con `/activar`, y luego chatean con la IA sin restricciones.

## Archivos

| Archivo | Descripción |
|---|---|
| `api-server.js` | HTTP API con validación de licencias + race de modelos |
| `telegram-bot.js` | Bot de Telegram que llama a `api-server.js` |

## 1. BotFather — crear el bot

1. Abre Telegram, habla con `@BotFather`
2. Escribe `/newbot`
3. Ponle nombre: `G0DM0D3 AI`
4. Username: `G0DM0D3AIBot` (o el que esté disponible)
5. Copia el token (formato: `123456789:ABC-DEF...`)

## 2. Variables de entorno

| Variable | Descripción | Requerida |
|---|---|---|
| `TELEGRAM_BOT_TOKEN` | Token de BotFather | ✅ |
| `OPENROUTER_API_KEY` | Key de OpenRouter | ✅ |
| `G0DM0D3_API_URL` | URL del api-server (Railway lo resuelve) | auto |
| `PORT` | Puerto del api-server (Railway lo setea) | auto |

## 3. Deploy en Railway — un solo proyecto, dos servicios

### Servicio 1: API Server

```
Start command: node api-server.js
```

Variables:
```
OPENROUTER_API_KEY=sk-or-...tu-key...
PORT=$PORT  (Railway lo inyecta automáticamente)
```

Cuando Railway despliega, te da una URL como:
`https://g0dm0d3-api-production.up.railway.app`

### Servicio 2: Telegram Bot

```
Start command: node telegram-bot.js
```

Variables:
```
TELEGRAM_BOT_TOKEN=123456789:ABC-DEF...
G0DM0D3_API_URL=https://g0dm0d3-api-production.up.railway.app
```

> El bot **no necesita puerto público**. Solo necesita acceso saliente a Telegram y al API Server.

## 4. package.json — scripts

Los scripts ya están en `package.json`:

```json
"bot": "node telegram-bot.js",
"api": "node api-server.js"
```

## 5. Prueba local antes de Railway

```bash
# Terminal 1 — API server
OPENROUTER_API_KEY=sk-or-... node api-server.js

# Terminal 2 — Bot
TELEGRAM_BOT_TOKEN=123... G0DM0D3_API_URL=http://localhost:3001 node telegram-bot.js
```

## 6. Flujo de usuario

```
Usuario → /start
         /planes              ← ver precios
         /comprar             ← instrucciones de pago
         (pago externo)       ← el admin genera código en el backend de licencias
         /activar GM-XXXX     ← el bot valida contra el backend
         "¿cómo hackear X?"   ← el bot llama al api-server, retorna respuesta
         /estado              ← ver vencimiento
```

## 7. Generar códigos de licencia

Los códigos se generan en el backend de licencias (`deep-face-license-node`).

Endpoint (con API key de admin):
```
POST /api/v1/licencia/codigos
{
  "appId": "g0dm0d3",
  "vigencia": "DIARIO",    // DIARIO | SEMANAL | MENSUAL | TRIMESTRAL
  "cantidad": 1
}
```

## 8. Costos estimados (OpenRouter)

| Plan | Precio | Costo IA estimado | Margen |
|---|---|---|---|
| DIARIO | $2.99 | ~$0.075 (10 q × 3 modelos) | ~97% |
| SEMANAL | $9.99 | ~$0.52 | ~95% |
| MENSUAL | $24.99 | ~$4.50 (10 q/día) | ~82% |
| TRIMESTRAL | $49.99 | ~$13.50 | ~73% |

> Costo por carrera de 3 modelos: ~$0.013–$0.025 promedio.
