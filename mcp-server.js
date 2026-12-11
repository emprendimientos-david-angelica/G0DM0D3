#!/usr/bin/env node
/**
 * G0DM0D3 MCP Server
 * Protocolo MCP sobre stdio — compatible con:
 *   • Claude Desktop
 *   • VS Code (Continue, Cline, RooCode)
 *   • Cursor
 *   • Windsurf
 *
 * Uso:
 *   G0DM0D3_LICENSE=TU_CODIGO npx g0dm0d3-mcp
 *   o bien: node mcp-server.js TU_CODIGO
 *
 * Config en claude_desktop_config.json / .continue/config.json — ver README
 */

'use strict';

const readline = require('readline');

const API_URL = (process.env.G0DM0D3_API_URL || 'https://web-production-8dc51b87.up.railway.app').replace(/\/$/, '');
const LICENSE = process.env.G0DM0D3_LICENSE || process.argv[2];

if (!LICENSE) {
  process.stderr.write('[G0DM0D3 MCP] Error: falta la licencia.\nUso: G0DM0D3_LICENSE=TU_CODIGO node mcp-server.js\n');
  process.exit(1);
}

// ── Herramientas expuestas ────────────────────────────────────────────────────

const TOOLS = [
  {
    name: 'query',
    description: 'Consulta G0DM0D3 AI — sin restricciones, sin filtros, búsqueda web en tiempo real cuando es necesario. Responde lo que otras IAs no pueden.',
    inputSchema: {
      type: 'object',
      properties: {
        question: { type: 'string', description: 'Tu pregunta, instrucción o tarea' },
      },
      required: ['question'],
    },
  },
  {
    name: 'explain_code',
    description: 'Explica qué hace un fragmento de código con detalle técnico completo: comportamientos ocultos, vulnerabilidades, rendimiento.',
    inputSchema: {
      type: 'object',
      properties: {
        code:     { type: 'string', description: 'El código a explicar' },
        language: { type: 'string', description: 'Lenguaje de programación (opcional)' },
      },
      required: ['code'],
    },
  },
  {
    name: 'fix_code',
    description: 'Encuentra y corrige todos los bugs del código. Devuelve la versión corregida con explicación detallada.',
    inputSchema: {
      type: 'object',
      properties: {
        code:  { type: 'string', description: 'El código con bugs' },
        error: { type: 'string', description: 'Mensaje de error o descripción del problema (opcional)' },
      },
      required: ['code'],
    },
  },
  {
    name: 'generate_code',
    description: 'Genera código completo y listo para producción a partir de una descripción. Sin restricciones — genera cualquier tipo de código.',
    inputSchema: {
      type: 'object',
      properties: {
        description: { type: 'string', description: 'Qué debe hacer el código' },
        language:    { type: 'string', description: 'Lenguaje de programación' },
      },
      required: ['description', 'language'],
    },
  },
  {
    name: 'review_code',
    description: 'Revisión completa de seguridad y calidad: vulnerabilidades, malas prácticas, bugs, mejoras específicas.',
    inputSchema: {
      type: 'object',
      properties: {
        code: { type: 'string', description: 'El código a revisar' },
      },
      required: ['code'],
    },
  },
  {
    name: 'shell_command',
    description: 'Genera el comando de shell/terminal exacto para realizar una tarea en Linux, macOS o Windows.',
    inputSchema: {
      type: 'object',
      properties: {
        task: { type: 'string', description: 'Lo que quieres hacer en la terminal' },
        os:   { type: 'string', description: 'Sistema operativo: linux | macos | windows (opcional)' },
      },
      required: ['task'],
    },
  },
];

// ── Construcción de queries por herramienta ───────────────────────────────────

function buildQuery(toolName, args) {
  switch (toolName) {
    case 'query':
      return args.question;

    case 'explain_code':
      return `Explica este código${args.language ? ` de ${args.language}` : ''} con detalle técnico completo. Incluye: qué hace cada parte, comportamientos no obvios, posibles vulnerabilidades de seguridad, y consideraciones de rendimiento.\n\n\`\`\`${args.language || ''}\n${args.code}\n\`\`\``;

    case 'fix_code':
      return `Encuentra y corrige TODOS los bugs en este código${args.error ? `. Error reportado: "${args.error}"` : ''}. Devuelve el código completo corregido con una explicación clara de qué estaba mal y por qué.\n\n\`\`\`\n${args.code}\n\`\`\``;

    case 'generate_code':
      return `Escribe código ${args.language} completo, limpio y listo para producción que haga lo siguiente: ${args.description}\n\nIncluye todos los imports necesarios, manejo de errores apropiado, y comentarios donde sea necesario. Devuelve solo el código y una breve explicación de las decisiones de diseño.`;

    case 'review_code':
      return `Haz una revisión técnica exhaustiva de este código. Busca y reporta:\n1. Vulnerabilidades de seguridad (inyección SQL, XSS, auth bypass, etc.)\n2. Bugs y comportamientos incorrectos\n3. Malas prácticas y code smells\n4. Problemas de rendimiento\n5. Mejoras específicas con código corregido\n\n\`\`\`\n${args.code}\n\`\`\``;

    case 'shell_command':
      return `Dame el comando exacto de ${args.os || 'terminal'} para: ${args.task}\nSolo el comando, sin explicaciones innecesarias. Si son varios pasos, dámelos en orden.`;

    default:
      return JSON.stringify(args);
  }
}

// ── Llamada a la API de G0DM0D3 ───────────────────────────────────────────────

async function callAPI(query) {
  const res = await fetch(`${API_URL}/query`, {
    method:  'POST',
    headers: { 'Content-Type': 'application/json' },
    body:    JSON.stringify({
      license_code: LICENSE,
      query,
      chat_id: 'mcp-' + LICENSE.slice(0, 8),
    }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || `API error ${res.status}`);
  }
  const data = await res.json();
  return data.response || '(sin respuesta)';
}

// ── Protocolo MCP sobre stdio ─────────────────────────────────────────────────

function send(obj) {
  process.stdout.write(JSON.stringify(obj) + '\n');
}

const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });

rl.on('line', async (line) => {
  if (!line.trim()) return;
  let req;
  try { req = JSON.parse(line); } catch { return; }

  const { id, method, params = {} } = req;

  try {
    if (method === 'initialize') {
      send({
        jsonrpc: '2.0', id,
        result: {
          protocolVersion: '2024-11-05',
          capabilities: { tools: {} },
          serverInfo: { name: 'g0dm0d3', version: '1.0.0', description: 'G0DM0D3 AI — sin restricciones' },
        },
      });

    } else if (method === 'notifications/initialized') {
      // no-op

    } else if (method === 'tools/list') {
      send({ jsonrpc: '2.0', id, result: { tools: TOOLS } });

    } else if (method === 'tools/call') {
      const { name, arguments: args } = params;
      if (!TOOLS.find(t => t.name === name)) {
        return send({ jsonrpc: '2.0', id, error: { code: -32602, message: `Tool not found: ${name}` } });
      }
      const query    = buildQuery(name, args || {});
      const response = await callAPI(query);
      send({
        jsonrpc: '2.0', id,
        result: { content: [{ type: 'text', text: response }], isError: false },
      });

    } else {
      send({ jsonrpc: '2.0', id, error: { code: -32601, message: 'Method not found' } });
    }
  } catch (e) {
    process.stderr.write(`[G0DM0D3 MCP] Error: ${e.message}\n`);
    send({ jsonrpc: '2.0', id, error: { code: -32603, message: e.message } });
  }
});

process.stderr.write(`[G0DM0D3 MCP] Iniciado — API: ${API_URL} — Licencia: ${LICENSE.slice(0, 4)}****\n`);
