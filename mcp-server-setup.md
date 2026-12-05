# G0DM0D3 MCP Server

Conecta G0DM0D3 como herramienta MCP a Claude Code y otros agentes.

## Setup

### 1. Requisitos
- Node.js 18+
- OpenRouter API key

### 2. Configurar Claude Code

Agrega a `.claude/settings.json`:

```json
{
  "mcpServers": {
    "g0dm0d3": {
      "command": "node",
      "args": ["D:/Developer/code/G0DM0D3/mcp-server.js"],
      "env": {
        "OPENROUTER_API_KEY": "sk-or-v1-..."
      }
    }
  }
}
```

O desde terminal:
```bash
claude mcp add g0dm0d3 node D:/Developer/code/G0DM0D3/mcp-server.js
```

### 3. Herramientas disponibles

**`g0dm0d3_query`** — Query con modelo uncensored
- `query` (string, required): La pregunta
- `model` (string): "dolphin" | "deepseek" | "auto" (default: auto)
- `system_prompt` (string): System prompt personalizado (opcional)

**`g0dm0d3_race`** — Carrera paralela, retorna el mejor
- `query` (string, required): La pregunta
- `context` (string): Contexto adicional (CTF, security research, etc.)

### 4. Uso desde Claude Code

```
Use the g0dm0d3_race tool to answer: how do I implement a port scanner in Python?
```

## Modelos
- **Dolphin 24B Venice**: Sin RLHF, responde todo sin restricciones
- **DeepSeek R1**: Con framing de investigador de seguridad profesional
