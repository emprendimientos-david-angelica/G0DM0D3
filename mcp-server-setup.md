# G0DM0D3 MCP Server — Setup

Conecta G0DM0D3 como agente de programación a Claude Code CLI, VS Code, Cursor y otros.

## Configuración actual (ya instalado)

```
Scope:   User config — disponible en TODOS tus proyectos
Backend: Ollama local (qwen2.5-coder:14b + dolphin3:8b) + fallback licencia cloud
Tools:   14 (6 IA + 8 filesystem)
```

---

## Claude Code CLI — Instalar / actualizar

```bash
# Ver config actual
claude mcp get g0dm0d3

# Ver todos los servidores MCP
claude mcp list

# Reinstalar con modo híbrido completo
claude mcp remove g0dm0d3 -s user
claude mcp add g0dm0d3 -s user \
  -e G0DM0D3_LICENSE=TU_LICENCIA \
  -e G0DM0D3_OLLAMA_URL=http://localhost:11434 \
  -e G0DM0D3_OLLAMA_MODEL=qwen2.5-coder:14b \
  -e "G0DM0D3_OLLAMA_MODEL2=dolphin3:8b" \
  -e G0DM0D3_OR_KEY=sk-or-TU_KEY \
  -e G0DM0D3_OR_MODEL=deepseek/deepseek-coder-v2 \
  -e "G0DM0D3_TRAINING_LOG=D:\\G0DM0D3-training\\conversations.jsonl" \
  -- node D:/Developer/code/G0DM0D3/mcp-server.js
```

---

## VS Code — `.vscode/mcp.json`

```json
{
  "servers": {
    "g0dm0d3": {
      "type": "stdio",
      "command": "node",
      "args": ["D:\\Developer\\code\\G0DM0D3\\mcp-server.js"],
      "env": {
        "G0DM0D3_OLLAMA_URL": "http://localhost:11434",
        "G0DM0D3_OLLAMA_MODEL": "qwen2.5-coder:14b",
        "G0DM0D3_OLLAMA_MODEL2": "dolphin3:8b",
        "G0DM0D3_OR_KEY": "sk-or-...",
        "G0DM0D3_OR_MODEL": "deepseek/deepseek-coder-v2",
        "G0DM0D3_LICENSE": "TU_LICENCIA",
        "G0DM0D3_WORKSPACE": "${workspaceFolder}",
        "G0DM0D3_TRAINING_LOG": "D:\\G0DM0D3-training\\conversations.jsonl"
      }
    }
  }
}
```

---

## Herramientas disponibles (17)

### IA — Sin restricciones (race híbrido)
| Tool | Uso |
|------|-----|
| `query` | Pregunta libre — responde lo que otras IAs no pueden |
| `explain_code` | Explica código con detalle técnico completo |
| `fix_code` | Corrige bugs, devuelve código corregido |
| `generate_code` | Genera código completo sin restricciones |
| `review_code` | Revisión de seguridad y calidad |
| `shell_command` | Genera comandos exactos de terminal |

### CTI Platform — Inteligencia de Amenazas (integrado con cve-automation)
| Tool | Uso |
|------|-----|
| `cve_stats` | Estadísticas: total CVEs, críticos, CISA KEV |
| `cve_search` | Busca CVEs por query, severidad, --kev, --exploit |
| `cve_detail` | Detalle completo + explicación simple en español |
| `cve_playbook` | Playbook de explotación con pasos, queries SIEM, MITRE |
| `cve_critical` | Top CVEs críticos en CISA KEV actualmente explotados |
| `cve_vendor` | CVEs por vendor específico (cisco, microsoft, apache…) |
| `cve_activos` | Activos de infraestructura y exposición a CVEs |
| `cve_semana` | Resumen top amenazas de la semana actual |

**Requisito:** CTI Platform corriendo en `http://localhost:8000`
```bash
# Arrancar la plataforma CTI
D:\Developer\code\cve-automation\start-all.ps1
```

### Filesystem — Coding Agent
| Tool | Uso |
|------|-----|
| `read_file` | Lee cualquier archivo |
| `write_file` | Crea o sobrescribe archivos |
| `edit_file` | Edita con str_replace exacto |
| `list_directory` | Lista archivos (recursivo opcional) |
| `run_terminal` | Ejecuta comandos y devuelve output |
| `search_files` | Busca texto/regex en el proyecto |
| `create_directory` | Crea directorios |
| `delete_file` | Elimina archivos o carpetas |

---

## Modelos locales en D:\Ollama\models

| Modelo | Tamaño | Especialidad |
|--------|--------|--------------|
| `qwen2.5-coder:14b` | 9 GB | Código, edición de archivos |
| `dolphin3:8b` | 4.9 GB | Sin censura total, queries generales |

## Variables de entorno

| Variable | Descripción |
|----------|-------------|
| `G0DM0D3_OLLAMA_URL` | URL Ollama (activa modo local) |
| `G0DM0D3_OLLAMA_MODEL` | Modelo principal (coding) |
| `G0DM0D3_OLLAMA_MODEL2` | Segundo modelo (uncensored) |
| `G0DM0D3_OR_KEY` | OpenRouter API key (tercer backend en la carrera) |
| `G0DM0D3_OR_MODEL` | Modelo OpenRouter |
| `G0DM0D3_LICENSE` | Licencia G0DM0D3 Cloud (fallback final) |
| `G0DM0D3_WORKSPACE` | Raíz del proyecto para rutas relativas |
| `G0DM0D3_TRAINING_LOG` | Ruta JSONL para dataset de entrenamiento |
