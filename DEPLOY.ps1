# G0DM0D3 Deployment Script — Vercel + Railway
# Use this script to deploy to both platforms

param(
    [ValidateSet("vercel", "railway", "both")]
    [string]$Platform = "both"
)

$ErrorActionPreference = "Stop"

function Deploy-Vercel {
    Write-Host "🚀 Deploying to Vercel..." -ForegroundColor Green
    Write-Host "Scope: davids-projects-d7737c6a" -ForegroundColor Cyan
    
    # Link project (first time only)
    # vercel link --yes --scope davids-projects-d7737c6a
    
    # Deploy to production
    vercel --prod --yes --scope davids-projects-d7737c6a
    
    Write-Host "✅ Vercel deployment complete!" -ForegroundColor Green
    Write-Host "URL: https://g0dm0d3.vercel.app" -ForegroundColor Cyan
}

function Deploy-Railway {
    Write-Host "🚀 Deploying to Railway..." -ForegroundColor Green
    
    # Login if needed
    # railway login
    
    # Deploy
    railway up --detach
    
    Write-Host "✅ Railway deployment initiated!" -ForegroundColor Green
    Write-Host "Monitor at: https://railway.app/dashboard" -ForegroundColor Cyan
}

# Main
Write-Host "
╔════════════════════════════════════════════════╗
║  G0DM0D3 Multi-Platform Deployment             ║
║  ✅ Vercel    ✅ Railway                        ║
╚════════════════════════════════════════════════╝
" -ForegroundColor Magenta

if ($Platform -eq "vercel" -or $Platform -eq "both") {
    Deploy-Vercel
    Write-Host ""
}

if ($Platform -eq "railway" -or $Platform -eq "both") {
    Deploy-Railway
    Write-Host ""
}

Write-Host "
📊 Deployment Summary:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Platform   │ URL
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Vercel     │ https://g0dm0d3.vercel.app
Railway    │ https://g0dm0d3.railway.app
Local      │ http://localhost:9000
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

🎯 Demos Available:
  • /calculator    — Dark theme calculator
  • /todo          — TODO list with localStorage
  • /pomodoro      — Pomodoro timer
  • /password      — Password generator
  • /converter     — Unit converter

📝 Usage:
  .\DEPLOY.ps1 -Platform vercel    # Deploy to Vercel only
  .\DEPLOY.ps1 -Platform railway   # Deploy to Railway only
  .\DEPLOY.ps1 -Platform both      # Deploy to both (default)
" -ForegroundColor Cyan
