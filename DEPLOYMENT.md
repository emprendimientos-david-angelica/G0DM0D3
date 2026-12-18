# G0DM0D3 Deployment Guide

## Demos Available

- **Calculator** — `calculator.html` (dark theme, display dual, keyboard)
- **TODO List** — `todo-app.html` (localStorage, responsive)
- **Pomodoro Timer** — `pomodoro.html` (work/break cycles, session counter)
- **Password Generator** — `password-gen.html` (entropy, strength meter)
- **Unit Converter** — `unit-converter.html` (distance, weight, temperature)

## Deploy to Vercel

### 1. Automatic (GitHub Integration)
```bash
# Push to main branch
git push org main

# Vercel automatically deploys from GitHub
# Access at: https://g0dm0d3.vercel.app
```

### 2. Manual with Vercel CLI
```bash
# Install Vercel CLI
npm install -g vercel

# Deploy
vercel --prod

# Output: https://g0dm0d3.vercel.app
```

### 3. Configure Custom Domain
```bash
vercel domains add yourdomain.com
# Update DNS settings as instructed
```

**Vercel URLs:**
- Calculator: `https://g0dm0d3.vercel.app/calculator`
- TODO: `https://g0dm0d3.vercel.app/todo`
- Pomodoro: `https://g0dm0d3.vercel.app/pomodoro`
- Password: `https://g0dm0d3.vercel.app/password`
- Converter: `https://g0dm0d3.vercel.app/converter`

## Deploy to Railway

### 1. Automatic (GitHub Integration)
```bash
# Configure Railway on GitHub
# 1. Go to railway.app
# 2. Create new project → GitHub
# 3. Select this repo
# 4. Railway auto-deploys from main

# Access at: https://g0dm0d3.railway.app
```

### 2. Manual with Railway CLI
```bash
# Install Railway CLI
npm install -g @railway/cli

# Login
railway login

# Deploy
railway up

# Output: https://g0dm0d3.railway.app
```

### 3. Environment Variables
```bash
# In Railway dashboard:
PORT=8000  # (optional, defaults to 8000)
```

**Railway URLs:**
- Calculator: `https://g0dm0d3.railway.app/demos/calculator.html`
- TODO: `https://g0dm0d3.railway.app/demos/todo-app.html`
- Pomodoro: `https://g0dm0d3.railway.app/demos/pomodoro.html`
- Password: `https://g0dm0d3.railway.app/demos/password-gen.html`
- Converter: `https://g0dm0d3.railway.app/demos/unit-converter.html`

## Local Testing

### Python HTTP Server
```bash
cd D:\Developer\code\G0DM0D3
python -m http.server 8000 --bind 127.0.0.1

# Access at: http://localhost:8000
```

### Using Vercel Locally
```bash
vercel dev

# Access at: http://localhost:3000
```

## Deployment Checklist

- [x] All demos work locally at localhost:9000-9001
- [x] vercel.json configured with rewrites
- [x] railway.json configured with start command
- [x] HTML files have dark theme (#0f0f1a, #1e1e2e)
- [x] No alert() in any demo (all errors in DOM)
- [x] Responsive design (mobile-first)
- [x] Cache headers configured
- [x] README and documentation ready

## Monitoring

### Vercel
- Dashboard: https://vercel.com/dashboard
- Monitor build logs and errors
- Check analytics and usage

### Railway
- Dashboard: https://railway.app/dashboard
- Monitor deployments
- Check logs: `railway logs -n 100`

## Auto-Deploy on Git Push

Both Vercel and Railway support GitHub integration:
1. Push to main branch
2. Automatic webhook triggers deployment
3. Status appears in GitHub checks

## Rollback

### Vercel
```bash
# Rollback to previous deployment
vercel rollback
```

### Railway
```bash
# Revert to previous deployment
railway rollback
```

---

**Demo Status:**
- Local: ✅ http://localhost:9000 (calculator), http://localhost:9001 (todo)
- Vercel: 🚀 Ready to deploy
- Railway: 🚀 Ready to deploy
