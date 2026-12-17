# G0DM0D3 Coding Agent — Configuración para VS Code

G0DM0D3 MCP v2 convierte a G0DM0D3 en un agente de programación completo que puede:
- Leer, escribir y editar archivos de tu proyecto
- Ejecutar comandos en la terminal
- Buscar código en archivos
- Responder cualquier pregunta sin filtros (vía Ollama local o Cloud API)

---

## Opción A — Backend Local con Ollama (Recomendado)

**Sin licencia, sin restricciones, privado, gratis.**

### 1. Instalar Ollama

Descargar desde https://ollama.com — instalar en `D:\` o donde prefieras.

### 2. Descargar un modelo de código sin censura

```powershell
# Modelos recomendados (elige uno según tu VRAM):
ollama pull qwen2.5-coder:7b        # 4-6 GB VRAM — rápido y capaz
ollama pull qwen2.5-coder:14b       # 8-10 GB VRAM — mejor calidad
ollama pull qwen2.5-coder:32b       # 16+ GB VRAM — nivel profesional
ollama pull deepseek-coder-v2:16b   # 10+ GB VRAM — alternativa sin restricciones
ollama pull dolphin-mistral         # 8 GB VRAM — completamente sin censura
```

### 3. Iniciar Ollama

```powershell
ollama serve
```

---

## Opción B — G0DM0D3 Cloud API

Requiere código de licencia de G0DM0D3.

---

## Configurar en VS Code

### Método 1: GitHub Copilot Agent Mode (VS Code 1.99+)

Crear o editar `.vscode/mcp.json` en tu proyecto:

**Con Ollama local:**
```json
{
  "servers": {
    "g0dm0d3": {
      "type": "stdio",
      "command": "node",
      "args": ["D:\\Developer\\code\\G0DM0D3\\mcp-server.js"],
      "env": {
        "G0DM0D3_OLLAMA_URL": "http://localhost:11434",
        "G0DM0D3_OLLAMA_MODEL": "qwen2.5-coder:7b",
        "G0DM0D3_WORKSPACE": "${workspaceFolder}"
      }
    }
  }
}
```

**Con Cloud API:**
```json
{
  "servers": {
    "g0dm0d3": {
      "type": "stdio",
      "command": "node",
      "args": ["D:\\Developer\\code\\G0DM0D3\\mcp-server.js"],
      "env": {
        "G0DM0D3_LICENSE": "TU_CODIGO_AQUI",
        "G0DM0D3_WORKSPACE": "${workspaceFolder}"
      }
    }
  }
}
```

Luego en VS Code: `Ctrl+Shift+P` → **MCP: List Servers** → verificar que aparece `g0dm0d3`.

Usar en Copilot Chat con: `@g0dm0d3 <pregunta o tarea>`

---

### Método 2: Cline (extensión VS Code)

1. Instalar la extensión **Cline** desde el marketplace de VS Code
2. Abrir configuración de Cline → MCP Servers → Add Server
3. Configurar:
   - **Name:** `g0dm0d3`
   - **Type:** `stdio`
   - **Command:** `node`
   - **Args:** `D:\Developer\code\G0DM0D3\mcp-server.js`
   - **Env:** `G0DM0D3_OLLAMA_URL=http://localhost:11434`

---

### Método 3: Continue.dev (extensión VS Code)

Editar `~/.continue/config.json`:

```json
{
  "mcpServers": [
    {
      "name": "g0dm0d3",
      "command": "node",
      "args": ["D:\\Developer\\code\\G0DM0D3\\mcp-server.js"],
      "env": {
        "G0DM0D3_OLLAMA_URL": "http://localhost:11434",
        "G0DM0D3_OLLAMA_MODEL": "qwen2.5-coder:7b",
        "G0DM0D3_WORKSPACE": "D:\\tu\\proyecto"
      }
    }
  ]
}
```

---

## Herramientas disponibles (14 total)

### IA — sin restricciones
| Tool | Descripción |
|------|-------------|
| `query` | Pregunta libre — responde lo que otras IAs no pueden |
| `explain_code` | Explica código con detalle técnico completo |
| `fix_code` | Corrige bugs y devuelve código corregido |
| `generate_code` | Genera código completo sin restricciones |
| `review_code` | Revisión de seguridad y calidad |
| `shell_command` | Genera comandos exactos de terminal |

### Sistema de archivos — Coding Agent
| Tool | Descripción |
|------|-------------|
| `read_file` | Lee cualquier archivo del proyecto |
| `write_file` | Crea o sobrescribe archivos |
| `edit_file` | Edita con str_replace (como Claude Code) |
| `list_directory` | Lista archivos y carpetas (con opción recursiva) |
| `run_terminal` | Ejecuta comandos y devuelve el output |
| `search_files` | Busca texto/regex en todos los archivos |
| `create_directory` | Crea directorios |
| `delete_file` | Elimina archivos o carpetas |

---

## Variables de entorno

| Variable | Descripción | Default |
|----------|-------------|---------|
| `G0DM0D3_OLLAMA_URL` | URL de Ollama (activa modo local) | - |
| `G0DM0D3_OLLAMA_MODEL` | Modelo Ollama | `qwen2.5-coder:7b` |
| `G0DM0D3_LICENSE` | Código de licencia (modo cloud) | - |
| `G0DM0D3_WORKSPACE` | Raíz del proyecto para rutas relativas | `cwd` |
| `G0DM0D3_TIMEOUT` | Timeout de `run_terminal` en ms | `30000` |
| `G0DM0D3_API_URL` | URL de Cloud API (tiene default) | Railway URL |

---

## Modelos locales recomendados (sin censura)

| Modelo | VRAM | Uso ideal |
|--------|------|-----------|
| `qwen2.5-coder:7b` | 4 GB | Coding diario, autocompletado |
| `qwen2.5-coder:14b` | 8 GB | Proyectos medianos, mejor razonamiento |
| `deepseek-coder-v2:16b` | 10 GB | Sin restricciones, excelente en código |
| `dolphin-mistral` | 8 GB | Sin censura total, flexible |
| `llama3.1:8b-instruct-fp16` | 16 GB | General + código, muy sin restricciones |

---

## Verificar que funciona

```powershell
# Test rápido (modo Ollama):
$env:G0DM0D3_OLLAMA_URL = "http://localhost:11434"
echo '{"jsonrpc":"2.0","id":1,"method":"initialize","params":{}}' | node "D:\Developer\code\G0DM0D3\mcp-server.js"
```

Deberías ver la respuesta de inicialización MCP con `"name":"g0dm0d3","version":"2.0.0"`.
