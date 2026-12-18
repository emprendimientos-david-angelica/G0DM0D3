# ⚡ Quick Deployment Guide — G0DM0D3

## Status
- ✅ Code ready to deploy
- ✅ All 5 demos working locally
- ✅ Config files for Vercel & Railway
- 🔄 Ready to push live

## Deploy Now

### Option 1: PowerShell Script (Easiest)
```powershell
cd D:\Developer\code\G0DM0D3

# Deploy to both Vercel + Railway
.\DEPLOY.ps1 -Platform both

# Or individual
.\DEPLOY.ps1 -Platform vercel
.\DEPLOY.ps1 -Platform railway
```

### Option 2: Manual Commands

#### Vercel
```powershell
vercel --prod --yes --scope davids-projects-d7737c6a
```

**Result:** https://g0dm0d3.vercel.app

#### Railway
```bash
railway up --detach
```

**Result:** https://g0dm0d3.railway.app

## Demos After Deploy

| App | Vercel URL | Railway URL |
|-----|-----------|-----------|
| Calculator | /calculator | /demos/calculator.html |
| TODO List | /todo | /demos/todo-app.html |
| Pomodoro | /pomodoro | /demos/pomodoro.html |
| Password Gen | /password | /demos/password-gen.html |
| Unit Converter | /converter | /demos/unit-converter.html |

## Monitor Deployments

**Vercel Dashboard:** https://vercel.com/dashboard
- Check build status
- View logs
- Monitor traffic

**Railway Dashboard:** https://railway.app/dashboard
- View deployments
- Check logs: `railway logs`
- Monitor resources

## Rollback if Needed

**Vercel:**
```powershell
vercel rollback --yes --scope davids-projects-d7737c6a
```

**Railway:**
```bash
railway rollback
```

## Setup (First Time Only)

If not already linked:

```powershell
# Link Vercel
vercel link --yes --scope davids-projects-d7737c6a

# Login Railway
railway login
```

---

**Whenever you're ready:**
```powershell
.\DEPLOY.ps1
```

That's it! 🚀
