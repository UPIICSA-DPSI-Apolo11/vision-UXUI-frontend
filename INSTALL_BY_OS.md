# 🎯 Guía de Instalación Paso a Paso por Sistema Operativo

> Selecciona tu sistema operativo y copia-pega cada comando

---

## 🪟 Windows (CMD o PowerShell)

### Paso 1: Verificar Node.js

```bash
node --version
npm --version
```

**Esperado:**
```
v18.17.0
9.6.7
```

**Si da error:** Descarga e instala desde https://nodejs.org/

---

### Paso 2: Descargar Proyecto

**Opción A: Con Git**

```bash
git clone https://github.com/tu-usuario/vision-UXUI-frontend.git
cd vision-UXUI-frontend
```

**Opción B: Descargar ZIP manualmente**

1. Ve a GitHub y descarga como ZIP
2. Extrae el archivo
3. Abre PowerShell en esa carpeta (clic derecho → "Open PowerShell here")

---

### Paso 3: Instalar Dependencias

```bash
npm install
```

**Esperado:** Toma 1-3 minutos, termina sin errores

---

### Paso 4: Configurar Backend

Abre el archivo `.env` en Notepad:

```bash
notepad .env
```

Edita el contenido:

```env
VITE_API_URL=http://localhost:8080
VITE_ENV=development
```

Guarda (Ctrl + S)

---

### Paso 5: Iniciar Servidor

```bash
npm run dev
```

**Esperado:**
```
VITE v5.4.2  ready in 245 ms
➜  Local:   http://localhost:5174/
```

---

### Paso 6: Abrir en Navegador

1. Haz clic en el link: **http://localhost:5174**
2. O copia-pega en navegador

Deberías ver la pantalla de login.

---

### Parar el Servidor

```bash
Ctrl + C
```

---

## 🍎 macOS (Terminal)

### Paso 1: Verificar Node.js

```bash
node --version
npm --version
```

**Esperado:**
```
v18.17.0
9.6.7
```

**Si da error:** Instala Node.js

```bash
# Opción 1: Descargar desde nodejs.org
# Opción 2: Con Homebrew (si lo tienes)
brew install node@18
```

---

### Paso 2: Descargar Proyecto

**Opción A: Con Git**

```bash
git clone https://github.com/tu-usuario/vision-UXUI-frontend.git
cd vision-UXUI-frontend
```

**Opción B: Descargar ZIP**

1. Descarga el ZIP desde GitHub
2. Extrae el archivo
3. Abre Terminal en esa carpeta (`Cmd + Space`, escribe "Terminal")

---

### Paso 3: Instalar Dependencias

```bash
npm install
```

---

### Paso 4: Configurar Backend

```bash
nano .env
```

O abre con editor:

```bash
open -a TextEdit .env
```

Edita:

```env
VITE_API_URL=http://localhost:8080
VITE_ENV=development
```

Guarda: `Cmd + S`

---

### Paso 5: Iniciar Servidor

```bash
npm run dev
```

---

### Paso 6: Abrir en Navegador

Presiona Cmd + Click en el link o copia en navegador:

```
http://localhost:5174
```

---

### Parar Servidor

```bash
Ctrl + C
```

---

## 🐧 Linux (Ubuntu/Debian)

### Paso 1: Verificar Node.js

```bash
node --version
npm --version
```

**Si no está instalado:**

```bash
# Opción 1: NodeSource repository
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Opción 2: Desde repositorio oficial
sudo apt-get update
sudo apt-get install -y nodejs npm

# Verificar
node --version
npm --version
```

---

### Paso 2: Descargar Proyecto

**Opción A: Con Git**

```bash
git clone https://github.com/tu-usuario/vision-UXUI-frontend.git
cd vision-UXUI-frontend
```

**Opción B: Descargar ZIP**

```bash
# Si descargaste el ZIP
cd ~/Descargas
unzip vision-UXUI-frontend.zip
cd vision-UXUI-frontend
```

---

### Paso 3: Instalar Dependencias

```bash
npm install
```

---

### Paso 4: Configurar Backend

```bash
# Con nano (más fácil)
nano .env

# O con vim
vim .env

# O con tu editor favorito
gedit .env
```

Edita:

```env
VITE_API_URL=http://localhost:8080
VITE_ENV=development
```

**En nano:** 
- Edita
- Presiona `Ctrl + O` para guardar
- Presiona `Enter`
- Presiona `Ctrl + X` para salir

---

### Paso 5: Iniciar Servidor

```bash
npm run dev
```

---

### Paso 6: Abrir en Navegador

Abre navegador y ve a:

```
http://localhost:5174
```

---

### Parar Servidor

```bash
Ctrl + C
```

---

## ⚡ Solución Rápida de Problemas

### "npm: command not found"

**Windows:**
```bash
# Reinstala Node.js desde nodejs.org
# Marca "Add to PATH"
# Reinicia terminal
```

**macOS:**
```bash
# Reinstala con Homebrew
brew install node

# O descarga desde nodejs.org
```

**Linux:**
```bash
# Reinstala
sudo apt-get install nodejs npm
```

---

### "Port 5174 already in use"

```bash
# Windows
netstat -ano | findstr :5174
taskkill /PID [número] /F

# macOS/Linux
lsof -i :5174 | grep LISTEN
kill -9 [número]

# O usa otro puerto
npm run dev -- --port 5175
```

---

### "npm install" falla

```bash
# Limpiar cache
npm cache clean --force

# Borrar e instalar de nuevo
rm -rf node_modules package-lock.json
npm install

# Si aún falla
npm install --force
```

---

### Cambios no se ven en navegador

```bash
# Refresh fuerza
Ctrl + Shift + R    (Windows/Linux)
Cmd + Shift + R     (macOS)

# O reiniciar servidor
# Presiona Ctrl + C
# Ejecuta npm run dev de nuevo
```

---

## ✅ Verificación Final

Después de instalar, verifica:

```bash
# Esto debe funcionar sin errores
npm run typecheck
npm run lint
npm run build
```

Si todo está ✅, **¡estás listo!**

```bash
npm run dev
```

---

## 📊 Resumen por SO

### Windows
```bash
node --version
git clone https://github.com/...
cd vision-UXUI-frontend
npm install
notepad .env                # Edita URL backend
npm run dev
# Abre http://localhost:5174
```

### macOS
```bash
node --version
git clone https://github.com/...
cd vision-UXUI-frontend
npm install
open -a TextEdit .env       # Edita URL backend
npm run dev
# Abre http://localhost:5174
```

### Linux
```bash
node --version
git clone https://github.com/...
cd vision-UXUI-frontend
npm install
nano .env                   # Edita URL backend
npm run dev
# Abre http://localhost:5174
```

---

## 🎓 Próximos Pasos

Después de instalar y verificar:

1. Lee [QUICK_START.md](./QUICK_START.md) - 5 minutos
2. Lee [GETTING_STARTED.md](./GETTING_STARTED.md) - Cómo usar
3. Consulta [FAQ_INSTALL.md](./FAQ_INSTALL.md) - Preguntas comunes
4. Lee [README.md](./README.md) - Documentación completa

---

## 💬 Dudas Frecuentes

**P: ¿Es normal que tarde 3 minutos en instalar?**  
A: Sí, descarga 500+ paquetes.

**P: ¿El archivo .env debe estar en la raíz?**  
A: Sí, junto a package.json

**P: ¿Puedo cambiar el puerto 5174?**  
A: Sí, con `npm run dev -- --port 3000`

**P: ¿Funciona en Windows 7?**  
A: No, necesitas Windows 10+

---

¿Listo? ¡Comienza: `npm run dev` 🚀
