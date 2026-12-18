# G0DM0D3 Troubleshooting & Auto-Repair Guide

## Problemas Comunes de Servidor HTTP

### Problema 1: Puerto en Conflicto (`EADDRINUSE`)
**Síntomas:**
```
Error: listen EADDRINUSE :::8000
```

**Diagnosis:**
- Verificar qué proceso usa el puerto: `netstat -ano | findstr :8000`
- O en bash: `lsof -i :8000`

**Repair:**
1. Cambiar a puerto diferente (9000, 9001, etc)
2. O matar el proceso: `taskkill /PID <pid> /F`
3. O usar batch script con `python -m http.server <puerto>`

**Ejemplo Automatizado:**
```python
import socket

def find_available_port(start_port=9000):
    for port in range(start_port, start_port + 20):
        try:
            s = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
            s.bind(('127.0.0.1', port))
            s.close()
            return port
        except OSError:
            continue
    return None

port = find_available_port()
print(f"Use port: {port}")
```

### Problema 2: Socket Crash
**Síntomas:**
- Servidor comienza pero luego se cierra
- "Connection terminated unexpectedly"

**Diagnosis:**
- Código HTML malformado → validar con `html5validator`
- Headers HTTP incorrectos → asegurar `Content-Length`
- Charset o encoding issue → usar UTF-8

**Repair:**
```python
# Validar antes de servir
def validate_html(filepath):
    with open(filepath, 'r', encoding='utf-8') as f:
        content = f.read()
    # Verificar que tiene </html>
    if not content.lower().endswith('</html>'):
        raise ValueError("HTML incomplete")
    # Contar bytes
    return len(content.encode('utf-8'))
```

### Problema 3: Errores en Display (No usar alert())
**Síntomas:**
- JavaScript lanza `alert()` en lugar de mostrar en DOM

**Repair:**
```javascript
// ❌ MALO
alert('Error!');

// ✅ BUENO
document.getElementById('error-display').textContent = 'Error!';
document.getElementById('error-display').classList.add('error');
```

### Problema 4: MIME Types Incorrectos
**Síntomas:**
- Archivo se descarga en lugar de ejecutarse
- CSS no se carga
- JavaScript no funciona

**Repair:**
```python
import mimetypes

MIME_TYPES = {
    '.html': 'text/html',
    '.css': 'text/css',
    '.js': 'application/javascript',
    '.json': 'application/json',
    '.png': 'image/png',
}

def get_mime_type(filepath):
    ext = Path(filepath).suffix.lower()
    return MIME_TYPES.get(ext, 'application/octet-stream')

# En response:
content_type = get_mime_type(filepath)
response_headers.append(f'Content-Type: {content_type}')
```

## Auto-Repair Pattern para G0DM0D3

Cuando generes código web, implementa este patrón:

```python
#!/usr/bin/env python3
import sys, os, time
from pathlib import Path

# 1. VALIDATE
def validate_code(filepath):
    with open(filepath) as f:
        code = f.read()
    checks = [
        ('HTML complete', code.lower().count('</html>') > 0),
        ('No alert()', 'alert(' not in code),
        ('Valid UTF-8', True),  # Python handles this
    ]
    for name, result in checks:
        status = '✅' if result else '❌'
        print(f"{status} {name}")
        if not result:
            raise ValueError(f"Validation failed: {name}")

# 2. FIND PORT
def find_port(start=9000):
    import socket
    for p in range(start, start+20):
        try:
            s = socket.socket()
            s.bind(('127.0.0.1', p))
            s.close()
            return p
        except OSError:
            continue
    return None

# 3. SERVE
port = find_port()
print(f"🚀 Serving on http://localhost:{port}")
os.system(f'python -m http.server {port} --bind 127.0.0.1')

# 4. MONITOR (opcional)
#    Cuando requests fallan, re-validate y retry
```

## CLI Commands para Troubleshooting

Propuestas para agregar a `g0d-cli.js`:

```javascript
// /serve <archivo> [puerto]
case '/serve': {
  if (!arg) { pl(`Usage: /serve <file.html> [port]`); break; }
  const [file, port = 9000] = arg.split(/\s+/);
  if (!fs.existsSync(file)) { pl(`❌ File not found: ${file}`); break; }
  
  // Validate
  const content = fs.readFileSync(file, 'utf8');
  if (!content.toLowerCase().includes('</html>')) {
    pl(`❌ Invalid HTML: missing </html>`); break;
  }
  
  // Serve
  pl(`🚀 Serving ${file} on http://localhost:${port}`);
  shellRun(`cd ${path.dirname(file)} && python -m http.server ${port}`);
  break;
}

// /diagnose-server <port>
case '/diagnose-server': {
  if (!arg) { pl(`Usage: /diagnose-server <port>`); break; }
  const port = arg.trim();
  const res = shellRun(`netstat -ano | findstr :${port}`);
  if (res.out) {
    pl(`⚠️ Port ${port} in use:\n${res.out}`);
    pl(`Try: /serve <file> ${parseInt(port)+1}`);
  } else {
    pl(`✅ Port ${port} is available`);
  }
  break;
}

// /test-server <host:port>
case '/test-server': {
  if (!arg) { pl(`Usage: /test-server <host:port>`); break; }
  const [host, portStr] = arg.split(':');
  const port = parseInt(portStr);
  pl(`Testing ${host}:${port}...`);
  const sock = require('net').createConnection({host, port, timeout: 3000});
  sock.once('connect', () => {
    sock.destroy();
    pl(`✅ ${host}:${port} is responding`);
  });
  sock.once('error', () => {
    pl(`❌ ${host}:${port} is not responding`);
  });
  break;
}
```

## MCP Server Changes

En `mcp-server.js`, agregar a `generate_code` prompt:

```javascript
const troubleshooting = isWeb ? `\n\nSI OCURREN ERRORES AL SERVIR:
1. Puerto en conflicto: Cambiar a puerto diferente (9000, 9001, etc)
2. Socket crash: Validar que el código está completo y bien formado
3. NUNCA usar alert() en JavaScript - mostrar errores en DOM
4. Verificar MIME types: HTML/CSS/JS se sirven correctamente
5. Si el servidor crashea: usar python -m http.server en batch script
6. Siempre incluir manejo de errores con try/catch` : '';
```

## Testing Checklist

- [x] HTML válido (`</html>` al final)
- [x] No contiene `alert()`
- [x] CSS dark theme: `#0f0f1a`, `#1e1e2e`
- [x] Display dual en inputs numéricos
- [x] Botón ⌫ incluido
- [x] Símbolos: ×, ÷, −
- [x] Historial: prepend (más reciente primero)
- [x] Errores en DOM, no alert()
- [x] Responsive (mobile-friendly)
- [x] Event handlers previenen defaults
- [x] Transitions: CSS 0.15s

## Lessons Learned

1. **Nunca confiar en `python -m http.server` en subprocesos** — usar batch script o mantenerloen foreground
2. **Puerto 8000 suele estar ocupado** — saltar a 9000+
3. **UTF-8 encoding es crítico** — especificar en HTML meta charset
4. **Headers HTTP completos** — Content-Type y Content-Length son obligatorios
5. **Validar antes de servir** — una línea de validación ahorra 30 min de debugging

---

**Ref:** Troubleshooting session 2026-12-18, demo calculator auto-repair
