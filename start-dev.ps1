#!/usr/bin/env powershell

# Start backend in background
Write-Host "🚀 Starting backend server..." -ForegroundColor Green
Start-Process powershell -ArgumentList "cd backend; npm start" -NoNewWindow

# Wait for server to start
Write-Host "⏳ Waiting for server to start..." -ForegroundColor Yellow
Start-Sleep -Seconds 3

# Test API
Write-Host "🧪 Testing search API..." -ForegroundColor Cyan
try {
    $result = Invoke-RestMethod -Uri "http://localhost:3001/api/search?q=chao" -Method Get
    Write-Host "✅ Search API Response:" -ForegroundColor Green
    $result | ConvertTo-Json -Depth 3 | Write-Host
} catch {
    Write-Host "❌ Error: $_" -ForegroundColor Red
}

Write-Host "🌐 Frontend: http://localhost:3000" -ForegroundColor Green
Write-Host "🔌 Backend: http://localhost:3001" -ForegroundColor Green
