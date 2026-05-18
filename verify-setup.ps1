# Script de Verificación - SIGCAO Frontend (Windows)
# Verifica que todo esté correctamente instalado

Write-Host "🔍 Verificando instalación de SIGCAO Frontend..." -ForegroundColor Cyan
Write-Host "=================================================="  -ForegroundColor Cyan
Write-Host ""

# Contador de verificaciones
$checksPass = 0
$checksFail = 0

# Función para verificar
function Check {
    param(
        [string]$description,
        [scriptblock]$condition
    )
    
    if (& $condition) {
        Write-Host "✓" -ForegroundColor Green -NoNewline
        Write-Host " $description"
        $script:checksPass++
    } else {
        Write-Host "✗" -ForegroundColor Red -NoNewline
        Write-Host " $description"
        $script:checksFail++
    }
}

# Función para información
function Info {
    Write-Host "ℹ $($args -join ' ')" -ForegroundColor Blue
}

# Función para advertencia
function Warn {
    Write-Host "⚠ $($args -join ' ')" -ForegroundColor Yellow
}

Write-Host "1️⃣  VERIFICANDO NODE.JS Y NPM"  -ForegroundColor Cyan
Write-Host "=================================================="  -ForegroundColor Cyan

# Verificar Node.js
$nodeVersion = node --version 2>$null
if ($nodeVersion) {
    Write-Host "✓ Node.js instalado: $nodeVersion"
    $script:checksPass++
} else {
    Write-Host "✗ Node.js no encontrado"
    $script:checksFail++
}

# Verificar npm
$npmVersion = npm --version 2>$null
if ($npmVersion) {
    Write-Host "✓ npm instalado: $npmVersion"
    $script:checksPass++
} else {
    Write-Host "✗ npm no encontrado"
    $script:checksFail++
}

Write-Host ""

Write-Host "2️⃣  VERIFICANDO ARCHIVOS IMPORTANTES"  -ForegroundColor Cyan
Write-Host "=================================================="  -ForegroundColor Cyan

Check "package.json existe" { Test-Path "package.json" }
Check ".env existe" { Test-Path ".env" }
Check ".env.example existe" { Test-Path ".env.example" }
Check "tsconfig.json existe" { Test-Path "tsconfig.json" }
Check "vite.config.ts existe" { Test-Path "vite.config.ts" }
Check "tailwind.config.js existe" { Test-Path "tailwind.config.js" }

Write-Host ""

Write-Host "3️⃣  VERIFICANDO CARPETAS"  -ForegroundColor Cyan
Write-Host "=================================================="  -ForegroundColor Cyan

Check "Carpeta src/ existe" { Test-Path "src" -PathType Container }
Check "Carpeta node_modules/ existe" { Test-Path "node_modules" -PathType Container }
Check "src/components existe" { Test-Path "src/components" -PathType Container }
Check "src/types existe" { Test-Path "src/types" -PathType Container }

Write-Host ""

Write-Host "4️⃣  VERIFICANDO DEPENDENCIAS CLAVE"  -ForegroundColor Cyan
Write-Host "=================================================="  -ForegroundColor Cyan

Check "React instalado" { Test-Path "node_modules/react" -PathType Container }
Check "React-DOM instalado" { Test-Path "node_modules/react-dom" -PathType Container }
Check "TypeScript instalado" { Test-Path "node_modules/typescript" -PathType Container }
Check "Vite instalado" { Test-Path "node_modules/vite" -PathType Container }
Check "Tailwind CSS instalado" { Test-Path "node_modules/tailwindcss" -PathType Container }
Check "ESLint instalado" { Test-Path "node_modules/eslint" -PathType Container }

Write-Host ""

Write-Host "5️⃣  VERIFICANDO CONFIGURACIÓN"  -ForegroundColor Cyan
Write-Host "=================================================="  -ForegroundColor Cyan

Check ".env tiene VITE_API_URL" { 
    $envContent = Get-Content ".env" 2>$null
    $envContent -match "VITE_API_URL"
}

# Leer contenido de .env
if (Test-Path ".env") {
    $envContent = Get-Content ".env" 2>$null
    $apiUrl = $envContent | Select-String "VITE_API_URL" | ForEach-Object { $_ -replace ".*=", "" }
    if ($apiUrl) {
        Info ".env → VITE_API_URL = $apiUrl"
    } else {
        Warn ".env → VITE_API_URL está vacía"
    }
}

Write-Host ""

Write-Host "6️⃣  VERIFICANDO CONTENIDO DEL PROYECTO"  -ForegroundColor Cyan
Write-Host "=================================================="  -ForegroundColor Cyan

Check "App.tsx existe" { Test-Path "src/App.tsx" }
Check "main.tsx existe" { Test-Path "src/main.tsx" }
Check "index.css existe" { Test-Path "src/index.css" }
Check "types/index.ts existe" { Test-Path "src/types/index.ts" }
Check "components/SigcaoLogin.tsx existe" { Test-Path "src/components/SigcaoLogin.tsx" }
Check "contexts/AuthContext.tsx existe" { Test-Path "src/contexts/AuthContext.tsx" }
Check "services/api.ts existe" { Test-Path "src/services/api.ts" }

Write-Host ""

Write-Host "7️⃣  VERIFICANDO DOCUMENTACIÓN"  -ForegroundColor Cyan
Write-Host "=================================================="  -ForegroundColor Cyan

Check "README.md existe" { Test-Path "README.md" }
Check "QUICK_START.md existe" { Test-Path "QUICK_START.md" }
Check "GETTING_STARTED.md existe" { Test-Path "GETTING_STARTED.md" }
Check "INSTALL_BY_OS.md existe" { Test-Path "INSTALL_BY_OS.md" }
Check "FAQ_INSTALL.md existe" { Test-Path "FAQ_INSTALL.md" }

Write-Host ""

# Resumen
Write-Host "=================================================="  -ForegroundColor Cyan
Write-Host "📊 RESUMEN"  -ForegroundColor Cyan
Write-Host "=================================================="  -ForegroundColor Cyan

Write-Host "Verificaciones pasadas: " -NoNewline
Write-Host "$checksPass" -ForegroundColor Green
Write-Host "Verificaciones fallidas: " -NoNewline
Write-Host "$checksFail" -ForegroundColor Red

Write-Host ""

# Resultado final
if ($checksFail -eq 0) {
    Write-Host "🎉 ¡INSTALACIÓN COMPLETA Y CORRECTA!" -ForegroundColor Green -BackgroundColor DarkGreen
    Write-Host ""
    Write-Host "📝 Próximos pasos:"
    Write-Host "  1. npm run dev          (Inicia servidor)"
    Write-Host "  2. Abre http://localhost:5174 en navegador"
    Write-Host "  3. Lee GETTING_STARTED.md para aprender a usar"
    Write-Host ""
    Exit 0
} else {
    Write-Host "⚠️  PROBLEMAS DETECTADOS" -ForegroundColor Red -BackgroundColor DarkRed
    Write-Host ""
    Write-Host "🔧 Soluciones:"
    Write-Host "  • npm install                    (Reinstala dependencias)"
    Write-Host "  • rmdir node_modules /s /q       (Limpia y reinstala todo)"
    Write-Host "  • npm cache clean --force        (Limpia cache de npm)"
    Write-Host ""
    Write-Host "📖 Lee README.md sección 'Solución de Problemas' para más ayuda"
    Write-Host ""
    Exit 1
}
