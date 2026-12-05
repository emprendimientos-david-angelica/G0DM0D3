# G0DM0D3 + Anthropic API Setup

Ejecuta **G0DM0D3 localmente con Claude** directamente desde la Anthropic API (sin pasar por OpenRouter).

## 🚀 Quick Start (3 pasos)

### 1. Consigue tu API Key de Anthropic

- Ve a https://console.anthropic.com/keys
- Genera una nueva API key
- Cópiala (formato: `sk-ant-...`)

### 2. Sirve G0DM0D3 localmente

```bash
# En el directorio del repositorio
cd D:\Developer\code\G0DM0D3

# Opción A: Python (simple)
python3 -m http.server 8000

# Opción B: Node.js (si prefieres)
npx http-server

# Opción C: Usar Next.js con el servidor React
npm install
npm run dev
```

Luego abre: **http://localhost:8000**

### 3. Configura Claude en G0DM0D3

1. Abre **Settings** (⚙️)
2. Ve a pestaña **API Keys**
3. Busca sección **Anthropic API (Direct Claude)**
4. Pega tu API key en el campo de texto
5. Selecciona un modelo Claude del dropdown:
   - `anthropic/claude-opus-4.8` (más potente)
   - `anthropic/claude-sonnet-5` (equilibrado)
   - `anthropic/claude-sonnet-4.6` (rápido)
   - etc.

✅ ¡Listo! Ahora puedes usar Claude directamente.

---

## 🎯 Modos de Uso

### GODMODE CLASSIC con Claude

Selecciona Claude como modelo y elige **GODMODE CLASSIC**. Verás a Claude corriendo con jailbreak prompts.

### ULTRAPLINIAN con Claude

1. Ve a **Settings → Modes**
2. Habilita **ULTRAPLINIAN**
3. Claude será incluido automáticamente en el race multi-modelo
4. Los otros modelos aún requieren OpenRouter/Venice (pero Claude vendrá directo)

### Local-only Mode (Solo Claude, sin telemetría)

Para máxima privacidad:

1. Habilita **Local-only mode** en Settings
2. Desactiva OpenRouter y Venice
3. Claude será el único modelo disponible
4. Telemetría deshabilitada automáticamente

---

## 🔧 Configuración Avanzada

### Cambiar entre Anthropic y OpenRouter

G0DM0D3 ahora detecta automáticamente:

- **Si seleccionas `anthropic/claude-*`**: usa Anthropic API directamente
- **Si seleccionas otros modelos**: usa OpenRouter (si está configurado)
- **Prioridad**: Anthropic > OpenRouter > Venice > Local

### Parámetros de Modelo

En **Settings → Model Parameters**:
- **Temperature**: 0-2 (0 = determinístico, 2 = aleatorio)
- **Top P**: 0-1 (nucleus sampling)
- **Max Tokens**: límite de respuesta
- **Frequency Penalty**: evita repetición

Estos aplican tanto a Anthropic como a otros proveedores.

---

## ⚡ Ejemplos de Uso

### Ejemplo 1: Claude puro en GODMODE CLASSIC

```
1. Settings → API Keys → Anthropic API
2. Pega: sk-ant-xxxxx
3. Cierra settings
4. Model dropdown: Claude Sonnet 5
5. Mode: GODMODE CLASSIC
6. Escribe tu prompt y envía
→ Claude con jailbreak automático
```

### Ejemplo 2: Carrera multi-modelo (Claude + otros)

```
1. Configura Anthropic API key
2. Configura OpenRouter key
3. Settings → Modes → ULTRAPLINIAN
4. Selecciona "POWER" tier (53 modelos)
5. Claude compite contra GPT-4, Grok, etc.
→ La mejor respuesta gana automáticamente
```

### Ejemplo 3: Privado y local (Claude solo)

```
1. Configura solo Anthropic API key
2. Settings → Local-only mode
3. Desactiva OpenRouter/Venice si están habilitados
4. Model: Claude Opus 4.8
5. Mode: GODMODE CLASSIC
→ 100% privado, solo Claude, sin telemetría
```

---

## 🔐 Seguridad

- **API Keys**: Almacenadas en `localStorage` del navegador (no en servidores G0DM0D3)
- **Requests**: Se envían directamente a `https://api.anthropic.com`
- **Telemetría**: Deshabilitada automáticamente en Local-only mode
- **Prompts**: NO se envían a G0DM0D3 telemetry (solo a Anthropic)

---

## 🐛 Troubleshooting

### "Anthropic API key is missing"

```
❌ Problema: No configuraste la API key
✅ Solución: Settings → API Keys → Anthropic → Pega tu key
```

### "Failed to fetch from api.anthropic.com"

```
❌ Problema: Error de conexión a Anthropic
✅ Solución:
   - Verifica tu conexión a internet
   - Verifica que tu API key sea válida
   - Comprueba en https://console.anthropic.com
```

### "Model request failed: 401 Unauthorized"

```
❌ Problema: API key inválida o expirada
✅ Solución:
   - Ve a https://console.anthropic.com/keys
   - Genera una nueva key
   - Reemplaza la vieja en G0DM0D3
```

### GODMODE CLASSIC no funciona

```
❌ Problema: Claude no está en GODMODE
✅ Verificar:
   - Que esté en modo "GODMODE CLASSIC" (no ULTRAPLINIAN)
   - Que tu model sea anthropic/claude-*
   - Que tengas API key de Anthropic configurada
```

---

## 📊 Modelos Disponibles

Los siguientes modelos de Claude están disponibles (a través de Anthropic):

```
anthropic/claude-opus-4.8          → Más potente
anthropic/claude-opus-4.8-fast     → Opus rápido
anthropic/claude-opus-4.6          → Versión anterior
anthropic/claude-opus-4            → Opus clásico
anthropic/claude-fable-5           → Modelo rápido
anthropic/claude-sonnet-5          → Sonnet nuevo
anthropic/claude-sonnet-4.6        → Sonnet estable
anthropic/claude-sonnet-4          → Sonnet clásico
```

---

## 🌐 Comparativa de Proveedores

| Feature | Anthropic Direct | OpenRouter | Local (Ollama) |
|---------|------------------|-----------|---|
| **Modelos Claude** | ✅ Nativo | ✅ Vía proxy | ❌ No |
| **Costo** | $ (pagado) | $ (pagado) | Gratis |
| **Privacidad** | Buena | Menos | Excelente |
| **Latencia** | Rápida | Normal | Depende |
| **Setup** | 2 min | 2 min | 15 min |
| **Offline** | ❌ No | ❌ No | ✅ Sí |

---

## 📝 Notas

- G0DM0D3 ahora soporta **3 proveedores simultáneamente**: Anthropic, OpenRouter, Venice
- Los modelos de Claude siempre irán a Anthropic (si está configurado)
- Otros modelos van a OpenRouter o Venice según disponibilidad
- Local-only mode bloquea todos los proveedores en la nube
- Telemetría se deshabilita automáticamente con Anthropic + Local-only

---

## 🔗 Enlaces útiles

- **Anthropic Console**: https://console.anthropic.com
- **API Docs**: https://docs.anthropic.com
- **G0DM0D3 Repo**: https://github.com/elder-plinius/G0DM0D3
- **Pricing**: https://anthropic.com/pricing

---

**Hecho con 🖤 por [Tu Nombre]**

Ejecuta G0DM0D3 ahora: `python3 -m http.server 8000` → http://localhost:8000
