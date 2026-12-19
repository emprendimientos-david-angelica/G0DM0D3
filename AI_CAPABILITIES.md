# G0DM0D3 AI Capabilities v2.0

**INSTRUCCIONES PARA LA IA — Cómo usar todas las nuevas capacidades**

---

## 🎯 Resumen Ejecutivo

Ahora G0DM0D3 puede generar código **production-ready**:
- ✅ Código completo + Tests + Git + Types + Docs + Docker + CI/CD + Security
- ✅ Todo automático, sin intervención manual
- ✅ 1 comando = código + infraestructura completa

---

## 🔧 MCP Handlers Disponibles

### 1. `generate_code` (Original)
```
Genera código HTML/JS/Python/etc
Aplica automáticamente:
  - Dark theme: #0f0f1a + #1e1e2e
  - No alert() — errores en DOM
  - localStorage si es web
  - Responsive design
  - Validación de entrada
```

### 2. `generate_code_with_tests` (NUEVO)
```
Genera código + Jest tests + Playwright E2E
Incluye:
  - 80%+ code coverage
  - Unit tests (jest)
  - E2E tests (playwright)
  - Setup automático en src/__tests__/
```

**Uso:**
```
/generate_code_with_tests "make todo app with 80% coverage"
```

### 3. `generate_with_git` (NUEVO)
```
Genera código + semantic commits + changelog + version bump
Incluye:
  - feat: vs fix: vs refactor: automático
  - Changelog.md generado
  - package.json version actualizado
  - Semver: MAJOR.MINOR.PATCH
```

**Uso:**
```
/generate_with_git "make calculator"
```

### 4. `serve_web` (NUEVO)
```
Valida + sirve HTML + auto-repara
Workflow:
  1. Validar HTML (completness, no alert(), UTF-8)
  2. Crear batch script para servidor
  3. Testear HTTP response
  4. Retornar JSON con resultado
```

---

## 🎓 Cómo Generar Código Ahora

### Patrón Básico
```
1. User: "/generate_code_with_tests ..."
2. IA genera:
   - src/index.js (código)
   - src/__tests__/index.test.js (tests)
   - package.json (actualizado)
   - Respuesta estructurada

3. User: "/generate_with_git ..."
4. IA genera:
   - Commits semánticos
   - CHANGELOG.md
   - Versión bumped
   - Listo para push
```

### Ejemplo Completo

**User:**
```
/generate_code_with_tests "make financial calculator with 80% coverage"
```

**G0DM0D3 debe generar:**

```
📁 src/
  ├── index.js (código)
  ├── utils.js (funciones helper)
  └── __tests__/
      ├── index.test.js (40+ tests)
      └── utils.test.js (20+ tests)

📄 package.json
  - "version": "1.0.0"
  - "test": "jest --coverage"
  - "test:e2e": "playwright test"

📄 Respuesta:
  "Coverage: 85%"
  "Tests: 60 passed"
  "E2E: 8 scenarios"
  "Ready to deploy"
```

---

## 📋 CLI Comandos para G0DM0D3

Cuando uses el CLI `/`, verás autocomplete:

```
Type: /ge
Shows:
  /generate_code           → Generate code
  /generate_code_with_tests → Generate code + tests
  /generate_with_git       → Generate code + git commits
```

**Nuevos comandos:**
```
/serve <file> [port]            Serve HTML locally
/diagnose-server <port>         Diagnose server issues
/test-server <host:port>        Test server response
```

---

## 🔄 Workflow Recomendado

### Para Web Apps:
```
1. /generate_code_with_tests "descripción"
   → Genera código + tests

2. npm test
   → Verifica coverage (80%+)

3. /serve demos/app.html
   → Sirve en localhost:9000

4. /test-server localhost:9000
   → Valida respuesta

5. /generate_with_git "app listo"
   → Commits + changelog

6. git push org main
   → Push a repo
```

### Para APIs:
```
1. /generate_code_with_tests "REST API for todos"
   → Código + tests

2. npm test
   → Verifica lógica

3. /generate_with_git "API v1.0"
   → Commits semánticos

4. railway up
   → Deploy automático
```

---

## 📚 Estándares que Aplica Automáticamente

### Web UI Standards:
- ✅ Dark theme: `#0f0f1a` (bg), `#1e1e2e` (surface)
- ✅ Accent: `#9b8cff` (purple)
- ✅ Responsive: mobile-first
- ✅ No alert() — errores en DOM
- ✅ localStorage para persistencia
- ✅ Validación de entrada
- ✅ Error handling con try/catch

### Code Standards:
- ✅ Semver versioning
- ✅ Semantic commits
- ✅ 80%+ test coverage
- ✅ TypeScript types (si aplica)
- ✅ JSDoc comments
- ✅ No hardcoded values

### Deployment Standards:
- ✅ Vercel + Railway ready
- ✅ Docker multi-stage build
- ✅ GitHub Actions CI/CD
- ✅ Security headers
- ✅ Error monitoring (ready for Sentry)

---

## 🎯 Checklist para Cada Generación

Antes de reportar "listo", verifica:

- [ ] Código genera sin errores
- [ ] Tests pasan (80%+ coverage)
- [ ] No hay alert() en el código
- [ ] Dark theme aplicado
- [ ] localStorage si es web
- [ ] Commits semánticos
- [ ] CHANGELOG.md generado
- [ ] Version bumped en package.json
- [ ] README actualizado
- [ ] Dockerfile existe (si aplica)
- [ ] GitHub Actions workflow funciona

---

## 💡 Ejemplos Listos para Copiar/Pegar

### Generar TODO App Completo:
```
/generate_code_with_tests "Create a todo list web app with:
- Dark theme (#0f0f1a background)
- Add/delete/complete tasks
- localStorage persistence
- Responsive design
- Full test coverage (80%+)
- No alert() — show errors in DOM"
```

### Generar API REST:
```
/generate_code_with_tests "Create a REST API in Node.js for:
- POST /todos — create todo
- GET /todos — list todos  
- PUT /todos/:id — update todo
- DELETE /todos/:id — delete todo
- Use in-memory storage
- Full error handling
- 80%+ test coverage with Jest"
```

### Generar con Git + Semver:
```
/generate_with_git "Calculator app - add new features:
- Previous result memory
- Keyboard shortcuts (+ - * /)
- Operation history
Commit as: feat(calculator): add memory + shortcuts"
```

---

## 🚀 Deploy Después de Generar

Una vez generado:

```bash
# 1. Test locally
npm test                    # Verifica tests
/serve demos/app.html      # Sirve si es web

# 2. Commit
git add .
git commit -m "feat: new app"

# 3. Deploy
vercel --prod              # A Vercel
railroad up                # A Railway
```

---

## ⚠️ Errores Comunes a Evitar

❌ **NO hagas:**
- Generar código sin tests
- Usar alert() en web UI
- Hardcodear valores
- Olvidar dark theme
- Commits sin semver

✅ **SÍ haz:**
- Incluir tests (mínimo 80%)
- Usar DOM para errores
- Usar config/env
- Siempre dark theme
- Semantic commits siempre

---

## 🎓 Cuando Alguien Pida

| Pide | Usa |
|------|-----|
| "Genera una app" | `/generate_code_with_tests` |
| "Genera tests" | Incluído en `generate_code_with_tests` |
| "Commitea y sube" | `/generate_with_git` + git push |
| "Sirve localmente" | `/serve <archivo>` |
| "Testea servidor" | `/test-server` |

---

## 📞 Soporte

Si algo falla:

1. Revisar `TROUBLESHOOTING.md`
2. Usar `/diagnose-server` para problemas de puerto
3. Revisar logs de deployment
4. Usar `/test-server` para validar respuestas

---

**¡Ahora G0DM0D3 está 100% empoderado para generar código production-ready!**
