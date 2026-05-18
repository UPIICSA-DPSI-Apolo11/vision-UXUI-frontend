
---

## 1️⃣ Verificar Node.js y npm

Abre terminal/PowerShell y ejecuta:

```bash
node --version
npm --version
```

Si no está instalado, [descarga Node.js LTS](https://nodejs.org/)

---

## 2️⃣ Descargar Proyecto

```bash
# Opción A: Si tienes Git
git clone https://github.com/tu-usuario/vision-UXUI-frontend.git
cd vision-UXUI-frontend

# Opción B: Si descargaste ZIP
# 1. Extrae el archivo
# 2. Abre terminal en esa carpeta
```

---

## 3️⃣ Instalar Dependencias

```bash
npm install
```

⏱️ Espera 1-3 minutos (descarga ~500 MB)

---

## 4️⃣ Configurar Backend

Edita el archivo `.env`:

```env
VITE_API_URL=http://localhost:8080
```

(Reemplaza con la URL de tu backend)

---

## 5️⃣ Iniciar Servidor

```bash
npm run dev
```

Abre en navegador: **http://localhost:5174**

---

## 🎉 ¡Listo!

Deberías ver la pantalla de login.

**Próximas veces solo necesitas:**

```bash
npm run dev
```

---

## 📚 Comandos Útiles

```bash
npm run dev              # Iniciar desarrollo
npm run build            # Compilar para producción
npm run lint             # Verificar código
npm run typecheck        # Verificar tipos TypeScript
npm run preview          # Ver cómo se ve en producción
```

---

## ❓ ¿Problemas?

### "npm: command not found"
→ Reinicia terminal. Si persiste, reinstala Node.js

### "Port 5174 in use"
→ Usa otro puerto: `npm run dev -- --port 5175`

### "Cannot find module"
→ Ejecuta `npm install` de nuevo

### Más problemas
→ Ve a la sección "Solución de Problemas" en [README.md](./README.md)

---

## 🚀 Próximo Paso

Lee [GETTING_STARTED.md](./GETTING_STARTED.md) para aprender a usar la aplicación.
