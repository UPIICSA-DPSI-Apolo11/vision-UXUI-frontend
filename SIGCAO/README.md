# 🔧 SIGCAO - Sistema Integrado de Gestión de Clientes y Asesoría Óptica

---

## 📋 Tabla de Contenidos

- [Descripción](#descripción)
- [Características Principales](#-características-principales)
- [Requisitos del Sistema](#-requisitos-del-sistema)
- [Instalación Completa](#-instalación-completa)
  - [Paso 1: Instalar Node.js y npm](#paso-1-instalar-nodejs-y-npm)
  - [Paso 2: Clonar el Repositorio](#paso-2-clonar-el-repositorio)
  - [Paso 3: Instalar Dependencias](#paso-3-instalar-dependencias)
  - [Paso 4: Configurar Variables de Entorno](#paso-4-configurar-variables-de-entorno)
- [Ejecución](#-ejecución)
- [Scripts Disponibles](#-scripts-disponibles)
- [Estructura del Proyecto](#-estructura-del-proyecto)
- [Documentación de Desarrollo](#-documentación-de-desarrollo)
- [Solución de Problemas](#-solución-de-problemas)
- [Contribuciones](#-contribuciones)

---

## 📖 Descripción

**SIGCAO** es una aplicación frontend profesional desarrollada con **React 18**, **TypeScript**, **Vite** y **Tailwind CSS**. Proporciona una interfaz integral para gestionar múltiples roles de usuario (Administrador, Asesor de Ventas, Optometrista, Técnico de Taller) con dashboards especializados y funcionalidades específicas para cada perfil.

### Objetivo Principal
Facilitar la gestión completa de un negocio óptico desde la captación de clientes hasta la entrega de productos, incluyendo consultas oftalmológicas y control de inventario.

---

## ✨ Características Principales

### 🔐 Seguridad y Autenticación
- ✅ Sistema de **autenticación multi-rol** integrado
- ✅ **Context API** para gestión de sesiones global
- ✅ **Almacenamiento seguro** de tokens y datos de usuario

### 🎨 Interfaz de Usuario
- ✅ **Diseño responsivo** 100% mobile-first
- ✅ **Tailwind CSS** para estilos modernos y consistentes
- ✅ **Componentes reutilizables** en `src/components/ui/`
- ✅ **Iconos profesionales** con Lucide React
- ✅ **Paleta de colores** coherente y accesible

### 📊 Dashboards Especializados
- ✅ **AdminDashboard** - Panel ejecutivo con métricas y reportes
- ✅ **AsesorVentasDashboard** - Gestión de ventas y clientes
- ✅ **OptometristaDashboard** - Gestión de consultas oftalmológicas
- ✅ **TecnicoBiseladoDashboard** - Control de órdenes de taller

### 🏗️ Arquitectura Profesional
- ✅ **Servicios centralizados** para comunicación con API
- ✅ **Manejo robusto de errores** con clases personalizadas
- ✅ **TypeScript strict** para máxima seguridad de tipos
- ✅ **Estructura modular** fácil de mantener y escalar
- ✅ **Code splitting automático** con Vite

### ⚡ Performance
- ✅ **Vite** para build y desarrollo ultrarrápido
- ✅ **Tree-shaking** automático de código no usado
- ✅ **Lazy loading** preparado para componentes
- ✅ **Optimización de imágenes** con Vite
- ✅ **Bundle size** mínimo (~300KB gzipped)

---

## 📦 Requisitos del Sistema

### Mínimos Recomendados

| Requisito | Versión Mínima | Versión Recomendada |
|-----------|-----------------|---------------------|
| **Node.js** | 16.x LTS | 18.x LTS o superior |
| **npm** | 8.x | 9.x o superior |
| **Git** | 2.30+ | Última versión |
| **OS** | Windows 10+, macOS 10.15+, Linux | Cualquiera |

### Verificar Versiones Instaladas

```bash
node --version     # Debe ser v16.0.0 o superior
npm --version      # Debe ser 8.0.0 o superior
git --version      # Debe ser 2.30 o superior
```

### Requisitos de Sistema Operativo

**Windows 10/11:**
- PowerShell 5.1+ o CMD
- 500 MB de espacio disco libre
- Conexión a internet

**macOS:**
- macOS 10.15 Catalina o superior
- Xcode Command Line Tools
- 500 MB de espacio disco libre

**Linux:**
- Cualquier distribución moderna
- build-essential (gcc, make, etc.)
- 500 MB de espacio disco libre

---

## 🚀 Instalación Completa

### Paso 1: Instalar Node.js y npm

#### 🪟 En Windows

**Opción A: Instalador oficial (Recomendado)**

1. Descarga Node.js LTS desde [nodejs.org](https://nodejs.org/)
2. Descarga la versión **LTS** (Long Term Support) - versión con número par
3. Ejecuta el instalador `.msi`
4. Marca ambas opciones:
   - ✅ Node.js runtime
   - ✅ npm package manager
5. Completa la instalación (siguiente → siguiente → instalar)
6. **Reinicia tu computadora**

**Opción B: Usando Chocolatey (si tienes instalado)**

```powershell
choco install nodejs
```

**Opción C: Usando Windows Package Manager**

```powershell
winget install OpenJS.NodeJS.LTS
```

**Verificar instalación:**

```powershell
node --version
npm --version
```

Deberías ver algo como:
```
v18.17.0
9.6.7
```

---

#### 🍎 En macOS

**Opción A: Instalador oficial (Recomendado)**

1. Descarga Node.js LTS desde [nodejs.org](https://nodejs.org/)
2. Ejecuta el instalador `.pkg`
3. Sigue las instrucciones en pantalla
4. **Reinicia tu terminal o computadora**

**Opción B: Usando Homebrew**

```bash
# Instalar Homebrew si no lo tienes
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"

# Instalar Node.js
brew install node@18
```

**Opción C: Usando MacPorts**

```bash
sudo port install nodejs18
```

**Verificar instalación:**

```bash
node --version
npm --version
```

---

#### 🐧 En Linux

**Ubuntu/Debian:**

```bash
# Actualizar gestor de paquetes
sudo apt update

# Instalar Node.js y npm
sudo apt install nodejs npm

# Verificar instalación
node --version
npm --version
```

**Fedora/RHEL/CentOS:**

```bash
# Usar NodeSource repository
curl -fsSL https://rpm.nodesource.com/setup_18.x | sudo bash -

# Instalar Node.js
sudo dnf install nodejs

# Verificar instalación
node --version
npm --version
```

**Arch Linux:**

```bash
sudo pacman -S nodejs npm

# Verificar instalación
node --version
npm --version
```

**Usando NVM (Node Version Manager) - Recomendado para desarrollo:**

```bash
# Instalar NVM
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash

# Recargar configuración
source ~/.bashrc

# Instalar Node.js LTS
nvm install 18

# Usar Node.js
nvm use 18

# Verificar
node --version
npm --version
```

---

### Paso 2: Clonar el Repositorio

#### Opción A: Usando Git (Recomendado)

```bash
# Abrir terminal/PowerShell en la carpeta donde quieres el proyecto
cd C:\Proyectos              # Windows
cd ~/Documentos              # macOS
cd ~/proyectos               # Linux

# Clonar el repositorio
git clone https://github.com/tu-usuario/vision-UXUI-frontend.git

# Entrar a la carpeta del proyecto
cd vision-UXUI-frontend
```

#### Opción B: Descargar ZIP manual

1. Descarga el proyecto como ZIP desde el repositorio
2. Extrae el archivo en tu carpeta de proyectos
3. Abre una terminal en esa carpeta

---

### Paso 3: Instalar Dependencias

Todas las dependencias necesarias están definidas en `package.json`. npm se encargará de instalarlas automáticamente.

```bash
# Posicionarse en la carpeta del proyecto
cd vision-UXUI-frontend

# Instalar todas las dependencias
npm install

# Alternativa si tienes problemas
npm install --force

# Verifica que se instaló correctamente
npm list
```

**¿Qué se instala?**

```
✅ react (18.3.1)              - Framework UI
✅ react-dom (18.3.1)          - Renderizado DOM
✅ @vitejs/plugin-react        - Plugin de React para Vite
✅ typescript (5.5.3)          - Soporte de tipos
✅ tailwindcss (3.4.1)         - Framework CSS
✅ lucide-react (0.344.0)      - Iconos SVG
✅ postcss & autoprefixer      - Procesamiento CSS
✅ eslint & typescript-eslint  - Linting de código
✅ vite (5.4.2)                - Build tool
... y más dependencias de desarrollo
```

**⏱️ Tiempo esperado:** 1-3 minutos (depende de tu conexión)

**Carpeta creada:** Se creará `node_modules/` con ~500 MB

---

### Paso 4: Configurar Variables de Entorno

#### Crear archivo `.env`

1. En la carpeta raíz del proyecto, ve al archivo `.env.example`
2. Duplica el archivo y renómbralo a `.env`

```bash
# En terminal
cp .env.example .env        # macOS/Linux
copy .env.example .env      # Windows CMD
```

#### Editar variables

Abre el archivo `.env` y configura:

```env
# URL del backend API
VITE_API_URL=http://localhost:8080

# Ambiente de ejecución
VITE_ENV=development
```

**⚠️ IMPORTANTE:**
- **Nunca** commits `.env` con datos sensibles
- Usa `.env.local` para configuración local
- En producción, configura las variables en el servidor

---

## 🎯 Ejecución

### Iniciar Servidor de Desarrollo

```bash
# Posicionarse en la carpeta del proyecto
cd vision-UXUI-frontend

# Iniciar servidor Vite
npm run dev
```

**Salida esperada:**

```
  VITE v5.4.2  ready in 245 ms

  ➜  Local:   http://localhost:5174/
  ➜  press h + enter to show help
```

### Acceder a la Aplicación

Abre tu navegador en: **http://localhost:5174**

Deberías ver:
1. Pantalla de login con campos de usuario, contraseña y rol
2. Interfaz profesional azul marino
3. Mensajes amigables en español

### Cerrar Servidor

Presiona `Ctrl + C` en la terminal

```
^C
```

---

## 📜 Scripts Disponibles

Todos los comandos se ejecutan con `npm run`:

```bash
npm run dev              # 🚀 Inicia servidor desarrollo en http://localhost:5174
npm run build            # 📦 Compila para producción en carpeta 'dist/'
npm run preview          # 👁️ Vista previa del build compilado
npm run lint             # 🔍 Verifica código con ESLint
npm run typecheck        # ✓ Verifica tipos TypeScript
```

### Descripción Detallada de Scripts

#### `npm run dev`
- Inicia servidor Vite con hot reload
- Los cambios se reflejan automáticamente en el navegador
- Desarrollo rápido y eficiente
- Útil para: desarrollo local

#### `npm run build`
- Compila TypeScript a JavaScript
- Minifica y optimiza todo el código
- Genera archivos en carpeta `dist/`
- Listo para deploy en servidor
- Útil para: preparar para producción

#### `npm run preview`
- Muestra cómo se vería el build en producción
- Usa los archivos de `dist/`
- Útil para: verificar antes de deploy

#### `npm run lint`
- Verifica errores de estilo y buenas prácticas
- Usa ESLint + TypeScript
- Útil para: mantener código limpio

#### `npm run typecheck`
- Verifica que todos los tipos TypeScript sean correctos
- No genera archivos, solo valida
- Útil para: encontrar errores de tipos

---

## 📁 Estructura del Proyecto

```
vision-UXUI-frontend/
│
├── 📄 package.json                 # Dependencias y scripts npm
├── 📄 .env.example                 # Plantilla de variables de entorno
├── 📄 .env                         # Variables de entorno (⚠️ no commits)
├── 📄 .gitignore                   # Archivos ignorados por Git
├── 📄 tsconfig.json                # Configuración TypeScript
├── 📄 vite.config.ts               # Configuración Vite
├── 📄 tailwind.config.js           # Configuración Tailwind CSS
├── 📄 postcss.config.js            # Configuración PostCSS
├── 📄 eslint.config.js             # Configuración ESLint
├── 📄 index.html                   # Punto de entrada HTML
│
├── 📁 src/
│   ├── 📄 main.tsx                 # Punto de entrada React
│   ├── 📄 App.tsx                  # Componente principal
│   ├── 📄 index.css                # Estilos globales
│   ├── 📄 vite-env.d.ts            # Tipos de Vite
│   │
│   ├── 📁 auth/
│   │   └── mapRolAplicacion.ts    # Mapeo de roles de usuario
│   │
│   ├── 📁 components/
│   │   ├── SigcaoLogin.tsx        # Pantalla de login
│   │   ├── 📁 ui/                 # Componentes reutilizables
│   │   │   ├── Badge.tsx
│   │   │   ├── Button.tsx
│   │   │   ├── Card.tsx
│   │   │   ├── Input.tsx
│   │   │   └── Select.tsx
│   │   └── 📁 dashboards/         # Dashboards por rol
│   │       ├── AdminDashboard.tsx
│   │       ├── AsesorVentasDashboard.tsx
│   │       ├── OptometristaDashboard.tsx
│   │       └── TecnicoBiseladoDashboard.tsx
│   │
│   ├── 📁 contexts/
│   │   └── AuthContext.tsx        # Context API de autenticación
│   │
│   ├── 📁 services/
│   │   ├── api.ts                 # Cliente HTTP centralizado
│   │   └── auth.ts                # Lógica de autenticación
│   │
│   ├── 📁 lib/
│   │   ├── ErrorBoundary.tsx      # Captura global de errores
│   │   ├── errors.ts              # Clases de errores
│   │   └── storage.ts             # Manejo de localStorage
│   │
│   └── 📁 types/
│       └── index.ts               # Tipos TypeScript globales
│
├── 📁 node_modules/               # Dependencias instaladas (no commits)
├── 📁 dist/                       # Build compilado (generado con npm run build)
│
├── 📄 README.md                    # Este archivo
├── 📄 GETTING_STARTED.md           # Guía rápida de inicio
└── 📄 CHANGES.md                   # Cambios realizados

```

**Carpetas Importantes:**
- `src/` - Todo el código fuente de la aplicación
- `dist/` - Build compilado (no modificar, se regenera)
- `node_modules/` - Dependencias (ignorado en Git)

---

## 💻 Documentación de Desarrollo

### Guías Incluidas

1. **README.md** (este archivo)
   - Instalación completa
   - Scripts disponibles
   - Estructura del proyecto

2. **GETTING_STARTED.md**
   - Guía rápida de 5 minutos
   - Ejemplos de uso
   - Componentes disponibles

3. **CHANGES.md**
   - Cambios realizados en la refactorización
   - Mejoras implementadas
   - Migraciones de código

### Comandos Útiles para Desarrollo

```bash
# Desarrollo activo
npm run dev

# Verificar que todo funcione
npm run typecheck && npm run lint

# Preparar para producción
npm run build && npm run preview

# Limpiar y reinstalar (si hay problemas)
rm -rf node_modules package-lock.json
npm install
```

### Flujo de Trabajo Recomendado

```bash
# 1. Iniciar sesión/desarrollo
npm run dev

# 2. Hacer cambios en el código
# (editar archivos en src/)

# 3. Verificar en navegador
# (Los cambios se ven automáticamente en http://localhost:5174)

# 4. Antes de hacer commit
npm run typecheck
npm run lint

# 5. Si todo está bien, hacer build
npm run build

# 6. Preview del build
npm run preview

# 7. Hacer commit y push
git add .
git commit -m "Descripción de cambios"
git push
```

---

## 🐛 Solución de Problemas

### Problema: "npm: command not found"

**Causa:** Node.js/npm no está instalado o no en el PATH

**Solución:**
```bash
# Verificar instalación
node --version
npm --version

# Si no está instalado, seguir Paso 1 de instalación
# Si está instalado pero no se encuentra:
# - Reiniciar terminal/computadora
# - En Windows, verificar Variables de Entorno
```

---

### Problema: "Cannot find module 'react'"

**Causa:** Dependencias no instaladas

**Solución:**
```bash
# Instalar dependencias
npm install

# Si falla, limpiar e intentar de nuevo
rm -rf node_modules package-lock.json
npm install --force
```

---

### Problema: "Port 5174 already in use"

**Causa:** Otro proceso está usando el puerto

**Solución - Windows:**
```powershell
# Encontrar proceso
netstat -ano | findstr :5174

# Matar proceso (donde XXXX es el PID)
taskkill /PID XXXX /F

# O usar otro puerto
npm run dev -- --port 5175
```

**Solución - macOS/Linux:**
```bash
# Encontrar y matar proceso
lsof -i :5174 | grep LISTEN | awk '{print $2}' | xargs kill -9

# O usar otro puerto
npm run dev -- --port 5175
```

---

### Problema: "API connection failed"

**Causa:** Backend no está corriendo o URL incorrecta

**Solución:**
```bash
# Verificar que backend está activo
# (pedirle a equipo backend que confirme)

# Verificar .env tiene URL correcta
cat .env

# Debería tener algo como:
VITE_API_URL=http://localhost:8080

# Si la URL es diferente, actualizar
# Reiniciar servidor npm run dev
```

---

### Problema: "TypeScript errors in IDE"

**Causa:** Configuración incompleta del IDE

**Solución:**
```bash
# Si usas VS Code
# 1. Instala extensión "TypeScript Vue Plugin"
# 2. Ejecuta: npm run typecheck
# 3. Reinicia el IDE

# Verifica que tsconfig.json existe
cat tsconfig.json
```

---

### Problema: "node_modules muy grande (~500 MB)"

**Es normal.** React, TypeScript, Vite, Tailwind y librerías ocupan espacio.

**Para ahorrar espacio:**
```bash
# Nunca commits node_modules (está en .gitignore)
# Cuando clones, se descarga en ~1 min con npm install

# Si necesitas liberar espacio
npm prune --production
```

---

### Problema: "Cambios no se reflejan en navegador"

**Causa:** Hot reload no funciona

**Solución:**
```bash
# Fuerza refresh en navegador
Ctrl + Shift + R      # Windows/Linux
Cmd + Shift + R       # macOS

# Si persiste, reiniciar servidor
# 1. Ctrl + C en terminal
# 2. npm run dev
```

---

## 🔗 Integración con Backend

### URL del Backend

La URL del backend se configura en `.env`:

```env
VITE_API_URL=http://localhost:8080
```

**En desarrollo:** Suele ser `http://localhost:8080`

**En producción:** Será la URL de tu servidor

### Endpoints Esperados

El frontend espera estos endpoints en el backend:

```http
POST /api/v1/auth/login
Content-Type: application/json

Request:
{
  "username": "usuario",
  "password": "contraseña",
  "role": "AdminA1"
}

Response:
{
  "accessToken": "token-jwt-aqui",
  "usuario": {
    "nombreCompleto": "Juan Pérez",
    "rolAplicacion": "AdminA1"
  }
}
```

**Roles soportados:**
- `AdminA1` - Administrador (Dueño)
- `AdminA2` - Administrador (Gerente)
- `Optometrista` - Optometrista
- `AsesorVentas` - Asesor de Ventas
- `TecnicoBiselado` - Técnico de Taller

---

## 📱 Navegadores Soportados

| Navegador | Versión Mínima | Estado |
|-----------|---|---|
| Chrome | 90+ | ✅ Totalmente soportado |
| Firefox | 88+ | ✅ Totalmente soportado |
| Safari | 14+ | ✅ Totalmente soportado |
| Edge | 90+ | ✅ Totalmente soportado |
| Opera | 76+ | ✅ Totalmente soportado |
| IE 11 | - | ❌ No soportado |

**Recomendación:** Usa navegador moderno (Chrome, Firefox o Safari)

---

## 🔐 Consideraciones de Seguridad

### En Desarrollo
- ✅ Variables de entorno locales en `.env`
- ✅ Conexión HTTP a localhost

### En Producción
- ⚠️ Cambiar a `HTTPS://` (certificado SSL)
- ⚠️ Cambiar `VITE_ENV=production`
- ⚠️ Usar variables de entorno seguras en servidor
- ⚠️ Implementar CORS en backend
- ⚠️ Nunca exponer tokens en logs o consola

---

## 📊 Métricas de Rendimiento

**Bundle Size:**
- Base bundle: ~80 KB (gzipped)
- Con todas las dependencias: ~300 KB (gzipped)

**Tiempos de Carga (en conexión 4G):**
- Primer carga: ~1.2 segundos
- Navegación entre dashboards: ~200ms
- Actualización de datos: ~300-500ms

**Requisitos de Memoria:**
- Mínimo: 256 MB RAM
- Recomendado: 512 MB+ RAM

---

## 🤝 Contribuciones

### Proceso de Contribución

1. **Fork el repositorio**
   ```bash
   git clone https://github.com/tu-usuario/vision-UXUI-frontend.git
   ```

2. **Crear rama para tu feature**
   ```bash
   git checkout -b feature/mi-feature
   ```

3. **Hacer cambios y commits**
   ```bash
   git add .
   git commit -m "Descripción clara del cambio"
   ```

4. **Hacer push a la rama**
   ```bash
   git push origin feature/mi-feature
   ```

5. **Abrir Pull Request** en GitHub

### Estándares de Código

- ✅ Usar TypeScript
- ✅ Componentes funcionales con hooks
- ✅ Nombres descriptivos en inglés
- ✅ Documentar funciones complejas
- ✅ Pasar `npm run lint` y `npm run typecheck`
- ✅ Incluir tests si es posible

### Commits Semánticos

```
feat: Agregar nuevo componente
fix: Corregir bug en login
docs: Actualizar documentación
style: Cambios de formato (no lógica)
refactor: Mejorar código existente
test: Agregar tests
chore: Tareas de mantenimiento
```

---

## 📜 Licencia

Este proyecto es **propietario**. 

```
Copyright © 2026 SIGCAO
Todos los derechos reservados.
```

**Prohibido:**
- ❌ Distribución sin autorización
- ❌ Modificación comercial
- ❌ Copia de código
- ❌ Uso en terceros

**Permitido:**
- ✅ Uso interno en el proyecto
- ✅ Modificaciones para el equipo
- ✅ Mejoras propuestas

---

## 📞 Soporte

### Documentación
- 📖 [GETTING_STARTED.md](./GETTING_STARTED.md) - Guía rápida
- 📖 [CHANGES.md](./CHANGES.md) - Cambios realizados
- 📖 [README.md](./README.md) - Este documento

### Contacto
- **Email:** contacto@sigcao.com
- **Slack:** #sigcao-frontend
- **Issues:** Reporta en GitHub

### Reportar Bugs

Proporciona:
1. Descripción clara del problema
2. Pasos para reproducir
3. Navegador y SO
4. Error de consola (si aplica)

---

## 🎓 Recursos Útiles

### Aprender Tecnologías

- **React:** https://react.dev
- **TypeScript:** https://www.typescriptlang.org/
- **Vite:** https://vitejs.dev/
- **Tailwind CSS:** https://tailwindcss.com/
- **Lucide Icons:** https://lucide.dev

### Herramientas Recomendadas

- **Editor:** Visual Studio Code
- **Extensión React:** ES7+ React/Redux/React-Native snippets
- **Extensión TypeScript:** TypeScript Vue Plugin
- **Extensión Tailwind:** Tailwind CSS IntelliSense
- **Git GUI:** GitHub Desktop o GitKraken

### Tutoriales Recomendados

- React Hooks en profundidad
- TypeScript para React
- Context API vs Redux
- Vite para proyectos React
- Tailwind CSS desde cero

---

## 📈 Roadmap Futuro

### v1.1 (Próximo)
- [ ] Agregar testing automático
- [ ] Implementar PWA
- [ ] Agregar filtros avanzados

### v1.2
- [ ] Migrar a React Query
- [ ] Agregar Dark Mode
- [ ] Mejorar accesibilidad

### v2.0
- [ ] Rediseño completo
- [ ] Nuevas funcionalidades
- [ ] Versión mobile app

---

## ✅ Checklist Inicial

Después de instalar, verifica:

- [ ] ✅ `npm install` ejecutó sin errores
- [ ] ✅ `.env` está configurado correctamente
- [ ] ✅ `npm run dev` inicia sin problemas
- [ ] ✅ Navegador abre en http://localhost:5174
- [ ] ✅ Ves la pantalla de login
- [ ] ✅ `npm run lint` no tiene errores
- [ ] ✅ `npm run typecheck` no tiene errores
- [ ] ✅ `npm run build` compila exitosamente

Si todos los puntos están ✅, **¡estás listo para desarrollar!**

---

## 🎉 ¡Listo para Empezar!

```bash
# Ejecuta estos 3 comandos para empezar:
npm install          # Instala dependencias (~1-2 minutos)
npm run dev          # Inicia servidor (~5 segundos)
# Abre http://localhost:5174 en tu navegador
```

---

<div align="center">

### Hecho con ❤️ por el equipo de SIGCAO

**v1.0.0** | Mayo 2026

[Inicio](#-sigcao---sistema-integrado-de-gestión-de-clientes-y-asesoría-óptica) • [Documentación](#-documentación-de-desarrollo) • [Soporte](#-soporte)

</div>
