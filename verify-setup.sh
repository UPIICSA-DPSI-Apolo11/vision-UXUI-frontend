#!/bin/bash
# Script de Verificación - SIGCAO Frontend
# Verifica que todo esté correctamente instalado

echo "🔍 Verificando instalación de SIGCAO Frontend..."
echo "=================================================="
echo ""

# Colores
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Contador de verificaciones
CHECKS_PASSED=0
CHECKS_FAILED=0

# Función para verificar
check() {
    local description=$1
    local command=$2
    
    if eval "$command" > /dev/null 2>&1; then
        echo -e "${GREEN}✓${NC} $description"
        ((CHECKS_PASSED++))
    else
        echo -e "${RED}✗${NC} $description"
        ((CHECKS_FAILED++))
    fi
}

# Función para información
info() {
    echo -e "${BLUE}ℹ${NC} $1"
}

# Función para advertencia
warning() {
    echo -e "${YELLOW}⚠${NC} $1"
}

echo "1️⃣  VERIFICANDO NODE.JS Y NPM"
echo "=================================================="
check "Node.js instalado (v16+)" "node --version | grep -E 'v(1[6-9]|[2-9][0-9])'"
check "npm instalado (v8+)" "npm --version | grep -E '^[8-9]|^1[0-9]'"
echo ""

echo "2️⃣  VERIFICANDO ARCHIVOS IMPORTANTES"
echo "=================================================="
check "package.json existe" "[ -f package.json ]"
check ".env existe" "[ -f .env ]"
check ".env.example existe" "[ -f .env.example ]"
check "tsconfig.json existe" "[ -f tsconfig.json ]"
check "vite.config.ts existe" "[ -f vite.config.ts ]"
check "tailwind.config.js existe" "[ -f tailwind.config.js ]"
echo ""

echo "3️⃣  VERIFICANDO CARPETAS"
echo "=================================================="
check "Carpeta src/ existe" "[ -d src ]"
check "Carpeta node_modules/ existe" "[ -d node_modules ]"
check "src/components existe" "[ -d src/components ]"
check "src/types existe" "[ -d src/types ]"
echo ""

echo "4️⃣  VERIFICANDO DEPENDENCIAS CLAVE"
echo "=================================================="
check "React instalado" "[ -d node_modules/react ]"
check "React-DOM instalado" "[ -d node_modules/react-dom ]"
check "TypeScript instalado" "[ -d node_modules/typescript ]"
check "Vite instalado" "[ -d node_modules/vite ]"
check "Tailwind CSS instalado" "[ -d node_modules/tailwindcss ]"
check "ESLint instalado" "[ -d node_modules/eslint ]"
echo ""

echo "5️⃣  VERIFICANDO CONFIGURACIÓN"
echo "=================================================="
check "package.json contiene scripts válidos" "grep -q 'npm run dev' package.json || grep -q '\"dev\"' package.json"
check ".env tiene VITE_API_URL" "grep -q VITE_API_URL .env"

# Verificar contenido de .env
if [ -f .env ]; then
    API_URL=$(grep VITE_API_URL .env | cut -d'=' -f2)
    if [ -z "$API_URL" ]; then
        warning ".env → VITE_API_URL está vacía"
    else
        info ".env → VITE_API_URL = $API_URL"
    fi
fi
echo ""

echo "6️⃣  VERIFICANDO CONTENIDO DEL PROYECTO"
echo "=================================================="
check "App.tsx existe" "[ -f src/App.tsx ]"
check "main.tsx existe" "[ -f src/main.tsx ]"
check "index.css existe" "[ -f src/index.css ]"
check "types/index.ts existe" "[ -f src/types/index.ts ]"
check "components/SigcaoLogin.tsx existe" "[ -f src/components/SigcaoLogin.tsx ]"
check "contexts/AuthContext.tsx existe" "[ -f src/contexts/AuthContext.tsx ]"
check "services/api.ts existe" "[ -f src/services/api.ts ]"
echo ""

echo "7️⃣  VERIFICANDO DOCUMENTACIÓN"
echo "=================================================="
check "README.md existe" "[ -f README.md ]"
check "QUICK_START.md existe" "[ -f QUICK_START.md ]"
check "GETTING_STARTED.md existe" "[ -f GETTING_STARTED.md ]"
check "INSTALL_BY_OS.md existe" "[ -f INSTALL_BY_OS.md ]"
check "FAQ_INSTALL.md existe" "[ -f FAQ_INSTALL.md ]"
echo ""

# Resumen
echo "=================================================="
echo "📊 RESUMEN"
echo "=================================================="
echo -e "${GREEN}Verificaciones pasadas: $CHECKS_PASSED${NC}"
echo -e "${RED}Verificaciones fallidas: $CHECKS_FAILED${NC}"
echo ""

# Resultado final
TOTAL=$((CHECKS_PASSED + CHECKS_FAILED))
if [ $CHECKS_FAILED -eq 0 ]; then
    echo -e "${GREEN}🎉 ¡INSTALACIÓN COMPLETA Y CORRECTA!${NC}"
    echo ""
    echo "📝 Próximos pasos:"
    echo "  1. npm run dev          (Inicia servidor)"
    echo "  2. Abre http://localhost:5174 en navegador"
    echo "  3. Lee GETTING_STARTED.md para aprender a usar"
    echo ""
    exit 0
else
    echo -e "${RED}⚠️  PROBLEMAS DETECTADOS${NC}"
    echo ""
    echo "🔧 Soluciones:"
    echo "  • npm install          (Reinstala dependencias)"
    echo "  • rm -rf node_modules  (Limpia y reinstala todo)"
    echo "  • npm cache clean      (Limpia cache de npm)"
    echo ""
    echo "📖 Lee README.md sección 'Solución de Problemas' para más ayuda"
    echo ""
    exit 1
fi
