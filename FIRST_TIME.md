# 🎯 Primera Vez - Guía Completa

> Has descargado el proyecto. Aquí está TODO lo que necesitas saber antes de empezar.

---

## ✅ Requisitos Previos

Antes de hacer nada, verifica que tengas:

- **Node.js 18+** instalado (incluye npm)
- **Git** instalado (opcional, para clonar)
- **Navegador moderno** (Chrome, Firefox, Safari, Edge)
- **500 MB de espacio** en disco duro
- **Conexión a internet** (para descargar dependencias)

**¿No lo tienes?** Instala Node.js desde https://nodejs.org/

```bash
# Verificar instalación
node --version      # Debe ser v18.0.0 o superior
npm --version       # Debe ser 8.0.0 o superior
```

---

## 🔥 Los 5 Comandos Que Necesitas

### 1️⃣ Instalar (SOLO UNA VEZ)

```bash
npm install
```

**¿Qué hace?**
- Descarga todas las librerías necesarias
- Crea carpeta `node_modules/` (~500 MB)
- Toma 1-3 minutos

**¿Qué significa si toma tiempo?**
Es normal. Es la única vez que tardará.

**¿Qué hacer si falla?**
```bash
rm -rf node_modules package-lock.json
npm install --force
```

---

### 2️⃣ Configurar (SOLO UNA VEZ)

Abre el archivo `.env` con tu editor favorito y edita:

```env
VITE_API_URL=http://localhost:8080
```

**¿Qué es esto?**
La dirección del servidor backend. Pídele al equipo backend que te dé la URL correcta.

**¿Dónde está `.env`?**
En la carpeta raíz del proyecto, junto a `package.json`

**¿Por qué es un punto al inicio?**
Archivo oculto. En VS Code está visible, en explorador normal clic derecho → "Mostrar archivos ocultos"

---

### 3️⃣ Iniciar (CADA VEZ QUE TRABAJES)

```bash
npm run dev
```

**¿Qué hace?**
- Inicia servidor local en http://localhost:5174
- Recompila cuando haces cambios
- Muestra errores en tiempo real

**Espera 5 segundos, luego abre en navegador:**

```
http://localhost:5174
```

Deberías ver la pantalla de login.

---

### 4️⃣ Detener (CUANDO TERMINES)

En la terminal donde corre `npm run dev`, presiona:

```bash
Ctrl + C
```

Se cerrará el servidor.

---

### 5️⃣ Compilar (ANTES DE DEPLOY)

```bash
npm run build
```

**¿Qué hace?**
- Optimiza todo el código
- Genera carpeta `dist/`
- Listo para subir a servidor

**¿Cuándo lo hago?**
Solo cuando vayas a publicar. En desarrollo no.

---

## 📋 Checklist de Primera Vez

- [ ] ✅ Tengo Node.js v18+ (`node --version`)
- [ ] ✅ Tengo npm 8+ (`npm --version`)
- [ ] ✅ Ejecuté `npm install` sin errores
- [ ] ✅ Edité `.env` con URL correcta del backend
- [ ] ✅ Ejecuté `npm run dev` sin errores
- [ ] ✅ Abrí http://localhost:5174 en navegador
- [ ] ✅ Veo pantalla de login
- [ ] ✅ Navegador abre sin errores en la consola (F12)

Si todos están ✅, **¡estás listo!**

---

## 🆘 Errores Comunes en Primera Vez

### Error: "npm: command not found"

```
✗ Node.js no está instalado o no en el PATH
✓ Instala desde https://nodejs.org/
✓ Reinicia terminal/computadora después
```

### Error: "ENOENT: no such file or directory"

```
✗ No estás en la carpeta correcta
✓ Abre terminal/PowerShell EN la carpeta del proyecto
✓ Verifica con: ls (en terminal debe mostrar package.json)
```

### Error: "Port 5174 already in use"

```
✗ Algo más está usando ese puerto
✓ Cierra otras apps que usen el puerto
✓ O usa otro: npm run dev -- --port 3000
```

### Error: "Cannot find module 'react'"

```
✗ npm install no se completó bien
✓ Intenta de nuevo: npm install
✓ Si falla: npm install --force
```

### Cambios en el código no se ven

```
✗ El navegador está cacheando
✓ Refresh fuerza: Ctrl + Shift + R (Windows/Linux) o Cmd + Shift + R (Mac)
✓ O reinicia: presiona Ctrl + C en terminal, ejecuta npm run dev
```

---

## 📂 ¿Qué Es Cada Cosa?

```
vision-UXUI-frontend/
├── package.json              ← Lista de librerías
├── .env                      ← Tu configuración local
├── .env.example              ← Template de .env
├── node_modules/             ← Librerías descargadas (no tocar)
├── dist/                     ← Build compilado (se genera con npm run build)
├── src/                      ← Todo el código que escribimos
│   ├── App.tsx              ← Componente principal
│   ├── main.tsx             ← Punto de entrada
│   ├── components/          ← Componentes React
│   ├── services/            ← Comunicación con backend
│   ├── types/               ← Tipos TypeScript
│   └── ...
└── README.md, QUICK_START.md, etc.  ← Documentación
```

**Regla de oro:** 
- ✅ Edita: `src/`
- ❌ No edites: `node_modules/`, `dist/`, `.env.example`
- ⚠️ Ten cuidado: `.env` (datos sensibles)

---

## 🎨 Estructura de Carpetas Important

Donde escribirás código:

```
src/
├── components/
│   ├── ui/                          ← Botones, inputs, cards
│   └── dashboards/                  ← Pantallas por rol
├── services/                        ← Hablar con backend
├── contexts/                        ← Estado global
├── types/                           ← Tipos TypeScript
└── lib/                             ← Utilidades
```

**No modificarás:**
- `public/` - Archivos estáticos
- `dist/` - Build compilado

---

## 💡 Consejos para Principiantes

### 1. Mantén `npm run dev` corriendo

Mientras trabajas, deja una terminal con:

```bash
npm run dev
```

Así ves los cambios en tiempo real.

---

### 2. Abre VS Code EN la carpeta

```bash
# Correcto
code vision-UXUI-frontend/
# VS Code abre y está listo

# No hagas esto
cd Desktop
code .
# Abre la carpeta incorrecta
```

---

### 3. Usa Git para guardar

```bash
# Ver cambios
git status

# Guardar cambios
git add .
git commit -m "Descripción de qué cambió"

# Enviar a GitHub
git push
```

---

### 4. Lee la Documentación Cuando Dudes

- **QUICK_START.md** - Si necesitas recordar comandos
- **GETTING_STARTED.md** - Si quieres aprender a usar
- **README.md** - Si necesitas referencia completa
- **FAQ_INSTALL.md** - Si tienes una duda específica

---

## 🚀 Próximos Pasos

### Inmediatos (Hoy)

1. ✅ Sigue este documento
2. ✅ Verifica que funciona: `npm run dev`
3. ✅ Lee [QUICK_START.md](./QUICK_START.md)

### En Esta Semana

1. ✅ Lee [GETTING_STARTED.md](./GETTING_STARTED.md)
2. ✅ Crea tu primer componente simple
3. ✅ Haz cambios y ve cómo se actualizan
4. ✅ Aprende la estructura del proyecto

### En Las Próximas Semanas

1. ✅ Entiende cómo se conecta con el backend
2. ✅ Aprende los tipos TypeScript
3. ✅ Crea componentes más complejos
4. ✅ Contribuye al proyecto

---

## 📞 ¿Necesitas Ayuda?

### Problema de Instalación
→ [FAQ_INSTALL.md](./FAQ_INSTALL.md)

### Problema con el SO
→ [INSTALL_BY_OS.md](./INSTALL_BY_OS.md)

### Quiero aprender a programar esto
→ [GETTING_STARTED.md](./GETTING_STARTED.md)

### Documentación completa
→ [README.md](./README.md)

### Dudas rápidas
→ [QUICK_START.md](./QUICK_START.md)

---

## 🎓 Conceptos Importantes

### ¿Qué es npm?

Package manager de Node.js. Descarga librerías:

```bash
npm install            # Descarga lo que necesita el proyecto
npm run dev            # Ejecuta el script "dev" (específico nuestro)
npm run build          # Ejecuta el script "build" (específico nuestro)
```

### ¿Qué es TypeScript?

JavaScript pero con tipos. `npm run dev` lo convierte a JavaScript automáticamente.

```typescript
// TypeScript (lo escribes)
const name: string = "Juan";
const age: number = 25;

// JavaScript (lo que se ejecuta)
const name = "Juan";
const age = 25;
```

### ¿Qué es React?

Framework para hacer interfaces (lo que ves en pantalla).

```typescript
function App() {
  return <div>Hola mundo</div>;
}
```

### ¿Qué es Vite?

Build tool. Hace que React + TypeScript funcione rápidamente en desarrollo.

---

## 🔐 Seguridad

### ❌ NUNCA

- ❌ Commits `.env` a Git (ya está en `.gitignore`)
- ❌ Comparte `.env` con otros sin necesidad
- ❌ Edita `node_modules/` manualmente
- ❌ Edita `dist/` manualmente

### ✅ SIEMPRE

- ✅ Actualiza `.env` con info local
- ✅ Usa variables de entorno para datos sensibles
- ✅ Mantén `.env.example` actualizado (sin valores reales)

---

## ✨ ¡Listo!

Ejecuta en terminal:

```bash
npm install
npm run dev
```

Abre en navegador:

```
http://localhost:5174
```

**Deberías ver la pantalla de login.** 🎉

Si no, lee la sección "Errores Comunes" arriba.

---

<div align="center">

## 🤔 ¿Algo más?

**1. Verifica que todo está bien:**
```bash
# Si tienes bash/zsh (macOS/Linux)
./verify-setup.sh

# Si tienes PowerShell (Windows)
.\verify-setup.ps1
```

**2. Lee [DOCS.md](./DOCS.md) para navegación rápida de documentación**

**3. ¡Adelante!** 🚀

</div>
