# 📋 Preguntas Frecuentes - Instalación y Setup

## 🔧 Instalación de Node.js y npm

### P: ¿Qué versión de Node.js debo instalar?

**R:** Instala **Node.js LTS** (Long Term Support):
- Versión actual LTS: **18.17.0** o superior
- Descarga desde: https://nodejs.org/

La versión LTS es más estable para producción.

```bash
node --version        # Debe ser v18.x.x o v20.x.x
npm --version         # Debe ser 9.x.x o superior
```

---

### P: ¿npm se instala automáticamente con Node.js?

**R:** Sí, npm viene incluido. Cuando instalas Node.js, npm se instala automáticamente.

Sin embargo, npm puede estar desactualizado. **Actualiza npm:**

```bash
npm install -g npm@latest     # Windows/macOS/Linux
npm -v                        # Verifica versión
```

---

### P: ¿Qué pasa si tengo varias versiones de Node.js?

**R:** Usa **NVM** (Node Version Manager) para manejar múltiples versiones:

**En macOS/Linux:**
```bash
# Instalar NVM
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash

# Recargar terminal
source ~/.bashrc

# Instalar versión específica
nvm install 18

# Cambiar a esa versión
nvm use 18

# Verificar
node --version
```

**En Windows:**
- Descarga [nvm-windows](https://github.com/coreybutler/nvm-windows)
- Instala y reinicia terminal
- Usa los mismos comandos

---

### P: ¿Cómo verifico que Node.js está instalado correctamente?

**R:** Ejecuta estos comandos:

```bash
node --version        # Debe mostrar v18.0.0 o superior
npm --version         # Debe mostrar 9.0.0 o superior
node -e "console.log('Node.js funciona!')"   # Debe imprimir el mensaje
npm list -g           # Lista paquetes globales instalados
```

---

## 📥 Instalación del Proyecto

### P: ¿Qué hace `npm install`?

**R:** Lee el archivo `package.json` y descarga todas las dependencias necesarias en la carpeta `node_modules/`:

- **Dependencias de producción** (runtime): React, React-DOM, etc.
- **Dependencias de desarrollo** (dev): Vite, TypeScript, ESLint, etc.

```bash
npm install
# Esto descarga:
# - 500+ paquetes
# - ~500 MB en disk
# - Genera package-lock.json (no modificar)
```

---

### P: ¿Cuánto tiempo toma `npm install`?

**R:** Depende de tu conexión:
- **Conexión rápida (100 Mbps+):** 1-2 minutos
- **Conexión normal (20-50 Mbps):** 2-5 minutos
- **Conexión lenta:** 5-15 minutos

```bash
# Ver progreso
npm install --verbose        # Muestra cada descarga
npm install --no-save-optional  # Más rápido (omite algunos paquetes)
```

---

### P: ¿Qué es `package-lock.json`?

**R:** Archivo generado automáticamente que asegura que todos los desarrolladores tengan exactamente las mismas versiones de dependencias.

**NUNCA lo modifiques manualmente.**

```bash
# Si tienes problemas, elimina ambos:
rm -rf node_modules package-lock.json
npm install   # Regenera package-lock.json
```

---

### P: ¿Puedo saltarme `npm install` y descargar paquetes después?

**R:** No, `npm install` es **obligatorio** antes de ejecutar la app.

```bash
# Orden correcto:
npm install          # Primero instala
npm run dev          # Después ejecuta
npm run build        # Después compila
```

---

### P: ¿Qué hago si `npm install` falla?

**R:** Intenta estos pasos en orden:

```bash
# Opción 1: Borrar cache
npm cache clean --force

# Opción 2: Reinstalar todo
rm -rf node_modules package-lock.json
npm install

# Opción 3: Instalar con --force
npm install --force

# Opción 4: Instalar con legacy peer deps
npm install --legacy-peer-deps

# Opción 5: Usar Yarn en lugar de npm
npm install -g yarn
yarn install
```

---

## ⚙️ Configuración

### P: ¿Qué es el archivo `.env`?

**R:** Variables de entorno que configuran la aplicación:

```env
# Ubicación del backend
VITE_API_URL=http://localhost:8080

# Ambiente (dev/prod)
VITE_ENV=development
```

Accesibles en el código como `import.meta.env.VITE_API_URL`

---

### P: ¿Dónde obtengo la URL del backend?

**R:** El equipo backend te debe proporcionar:
- **En desarrollo:** `http://localhost:8080` o similar
- **En producción:** URL del servidor remoto

```env
# Pregunta al equipo backend:
"¿Cuál es la URL de la API?"
```

---

### P: ¿Qué pasa si la URL del backend es incorrecta?

**R:** Verás errores en la consola como:

```
Failed to fetch from http://localhost:8080
TypeError: Network request failed
```

**Soluciones:**
1. Verifica que el backend está ejecutándose
2. Verifica la URL en `.env`
3. Verifica que no hay firewall bloqueando
4. Verifica CORS en el backend

```bash
# Probar si el backend está accesible
curl http://localhost:8080/api/v1/auth/login
```

---

### P: ¿Necesito un archivo `.env` en producción?

**R:** **No**, en producción las variables se configuran en el servidor:

- **Vercel:** Variables de entorno en dashboard
- **Heroku:** Config Vars
- **Servidor propio:** Variables de sistema o archivo `.env` localmente
- **Docker:** Pasar como -e flags

Nunca commits `.env` en Git (ya está en `.gitignore`)

---

## 🚀 Ejecutar la Aplicación

### P: ¿Qué hace `npm run dev`?

**R:** Inicia el servidor de desarrollo Vite:

```bash
npm run dev

# Salida:
VITE v5.4.2  ready in 245 ms

  ➜  Local:   http://localhost:5174/
  ➜  press h + enter to show help
```

- Servidor activo en `http://localhost:5174`
- Hot reload automático (cambios en tiempo real)
- TypeScript compilado al vuelo
- Manejo de errores mejorado

---

### P: ¿Puedo usar otro puerto distinto a 5174?

**R:** Sí, especifica el puerto:

```bash
npm run dev -- --port 3000         # Usa puerto 3000
npm run dev -- --port 5175         # Usa puerto 5175
npm run dev -- --host 0.0.0.0      # Accesible desde otra PC
```

---

### P: ¿Cómo accedo desde otra computadora en la red?

**R:** Ejecuta Vite en modo accesible:

```bash
npm run dev -- --host 0.0.0.0
```

Luego accede desde otra PC:

```
http://192.168.1.100:5174    # Reemplaza con tu IP
```

---

### P: ¿Qué significan los errores rojos en la consola?

**R:** Son errores TypeScript o ESLint **que no detienen** la aplicación.

Aún puedes usarla, pero debes corregir los errores:

```bash
npm run typecheck    # Muestra todos los errores de tipo
npm run lint         # Muestra todos los errores de estilo
```

---

### P: ¿Cómo cierro el servidor?

**R:** Presiona `Ctrl + C` en la terminal:

```bash
npm run dev
^C                  # Ctrl + C

> sigcao-frontend@1.0.0 dev
> vite
```

Verás un mensaje y el servidor se cerrará.

---

## 🏗️ Compilación

### P: ¿Qué hace `npm run build`?

**R:** Compila todo para producción:

- TypeScript → JavaScript
- CSS → Minificado
- Assets → Optimizados
- Genera carpeta `dist/` (~500 KB)

```bash
npm run build

# Salida:
dist/index.html                 0.45 kB
dist/assets/index-abc123.js     150.25 kB
dist/assets/index-xyz789.css    45.30 kB
```

---

### P: ¿Cuándo debo hacer `npm run build`?

**R:** Cuando vas a:
- Hacer deploy a un servidor
- Crear una release
- Preparar para producción
- Revisar el tamaño final

**NO lo hagas** en desarrollo, usa `npm run dev`

---

### P: ¿Qué es `npm run preview`?

**R:** Muestra cómo se vería el build compilado:

```bash
npm run build       # Primero compila
npm run preview     # Luego visualiza
```

Útil para verificar que todo funciona antes de deploy.

---

## 🔍 Verificación de Código

### P: ¿Qué es `npm run lint`?

**R:** Verifica la calidad del código:

```bash
npm run lint

# Puede encontrar:
# - Variables no usadas
# - Punto y coma inconsistentes
# - Espacios en blanco innecesarios
# - Buenas prácticas
```

No compila ni ejecuta, solo analiza.

---

### P: ¿Qué es `npm run typecheck`?

**R:** Verifica que todos los tipos TypeScript sean correctos:

```bash
npm run typecheck

# Puede encontrar:
# - Tipos incorrectos
# - Propiedades que no existen
# - Argumentos de función incorrectos
```

Es lo que hace VS Code, pero desde línea de comandos.

---

### P: ¿Qué hago si tengo errores de lint?

**R:** Corrígelos manualmente o usa auto-fix:

```bash
npm run lint -- --fix     # Corrige automáticamente lo que pueda
```

Algunos errores requieren corrección manual.

---

## 🆘 Solución de Problemas

### P: "npm: command not found" en terminal

**R:** Node.js/npm no está en el PATH del sistema.

```bash
# Windows:
# 1. Instala Node.js de nuevo (marca "Add to PATH")
# 2. Reinicia terminal/computadora

# macOS:
# 1. Reinstala con Homebrew: brew install node
# 2. O actualiza PATH en ~/.bash_profile o ~/.zshrc

# Linux:
# 1. Reinstala: sudo apt install nodejs npm
```

---

### P: "Port 5174 already in use"

**R:** Otro proceso usa ese puerto.

```bash
# Windows:
netstat -ano | findstr :5174
taskkill /PID [PID] /F

# macOS/Linux:
lsof -i :5174
kill -9 [PID]

# O usa otro puerto:
npm run dev -- --port 5175
```

---

### P: "Cannot find module 'react'"

**R:** Dependencias no están instaladas.

```bash
npm install
```

Si persiste:

```bash
rm -rf node_modules package-lock.json
npm install --force
```

---

### P: "Module not found: ENOENT"

**R:** Falta un archivo o está mal la ruta.

```bash
# Verifica que el archivo existe:
ls -la src/components/SigcaoLogin.tsx

# Verifica que la importación es correcta:
# ❌ import Login from '../Login'
# ✅ import { SigcaoLogin } from '../components/SigcaoLogin'
```

---

### P: Cambios no se reflejan en navegador

**R:** El hot reload no funcionó.

```bash
# Opción 1: Refresh fuerza en navegador
Ctrl + Shift + R      # Windows/Linux
Cmd + Shift + R       # macOS

# Opción 2: Reiniciar servidor
# 1. Ctrl + C en terminal
# 2. npm run dev

# Opción 3: Limpiar cache
npm cache clean --force
npm install
npm run dev
```

---

## 💾 Git y Versionamiento

### P: ¿Qué archivos NO debo hacer commit?

**R:** El archivo `.gitignore` ya lo especifica:

```
node_modules/       # Nunca commits (~500 MB)
dist/              # Se regenera con npm run build
.env               # Contiene URLs/credenciales locales
.env.local         # Configuración personal
.DS_Store          # Archivos del SO
*.log              # Archivos de log
```

---

### P: ¿Cómo trabajo en equipo?

**R:** Flujo recomendado:

```bash
# 1. Clonar
git clone https://github.com/...

# 2. Instalar
npm install

# 3. Crear rama
git checkout -b feature/mi-cambio

# 4. Hacer cambios
# (editar archivos)

# 5. Verificar
npm run lint
npm run typecheck

# 6. Hacer commit
git add .
git commit -m "feat: descripción del cambio"

# 7. Push
git push origin feature/mi-cambio

# 8. Pull Request en GitHub
# (abrir en GitHub)
```

---

## 📊 Información del Proyecto

### P: ¿Cuál es el tamaño del proyecto?

**R:**
- Código fuente: ~10 MB (incluyendo `node_modules`)
- Bundle compilado: ~500 KB (gzipped)
- `node_modules`: ~500 MB (no se sube a Git)

---

### P: ¿Cuánto espacio necesito?

**R:**
- Disco duro: 1 GB libre (seguro)
- RAM: 256 MB mínimo, 512 MB recomendado
- Conexión: Cualquiera (npm es rápido)

---

### P: ¿Qué navegadores están soportados?

**R:**

| Navegador | Versión |
|-----------|---------|
| Chrome | 90+ |
| Firefox | 88+ |
| Safari | 14+ |
| Edge | 90+ |
| Opera | 76+ |

No soporta Internet Explorer 11.

---

## 📞 Más Ayuda

- **README.md**: Documentación completa
- **GETTING_STARTED.md**: Guía de uso
- **QUICK_START.md**: Instalación en 10 minutos
- **CHANGES.md**: Cambios del proyecto

¿Aún tienes dudas? Contacta al equipo.
