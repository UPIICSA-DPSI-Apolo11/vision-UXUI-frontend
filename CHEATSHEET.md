# 🎴 Tarjeta de Referencia Rápida - SIGCAO Frontend

> Imprime esto o guarda como favorito en tu navegador

---

## 🔧 Primeros Pasos

```bash
# 1. SOLO LA PRIMERA VEZ
npm install

# 2. EDITA .env con URL del backend
# Abre: .env
# Cambia: VITE_API_URL=tu-url-aqui

# 3. CADA VEZ QUE TRABAJES
npm run dev

# 4. Abre en navegador
http://localhost:5174

# 5. CUANDO TERMINES
Ctrl + C
```

---

## 🛠️ Comandos Útiles

```bash
# Desarrollo
npm run dev                    # Inicia servidor (lo que más usarás)
npm run build                  # Compila para producción
npm run preview                # Ver cómo se ve compilado

# Verificación
npm run lint                   # Busca errores de código
npm run typecheck              # Verifica tipos TypeScript

# Limpiar
npm cache clean --force        # Si hay problemas
rm -rf node_modules            # Si todo se rompe, luego npm install
```

---

## 📁 Archivos Importantes

| Archivo | Qué es | Editar? |
|---------|--------|---------|
| `.env` | Tu configuración local | ✅ Sí |
| `package.json` | Dependencias | ❌ No (solo npm add/remove) |
| `src/` | Tu código | ✅ Sí, TODO |
| `node_modules/` | Librerías descargadas | ❌ NUNCA |
| `dist/` | Build compilado | ❌ Se genera con npm run build |
| `.gitignore` | Archivos ignorados en Git | ⚠️ Cuidado |

---

## 🔗 Estructura Básica

```
src/
├── components/           # Los componentes que ves
│   ├── ui/              # Botones, cards, inputs
│   └── dashboards/      # Pantallas principales
├── services/            # Comunicación con backend
├── types/               # Tipos TypeScript
├── contexts/            # Estado global
└── lib/                 # Utilidades
```

**Regla:** Edita en `src/`, el servidor lo compila automáticamente

---

## 📚 Documentos

| Documento | Para | Tiempo |
|-----------|------|--------|
| [FIRST_TIME.md](./FIRST_TIME.md) | Primera instalación | 15 min |
| [QUICK_START.md](./QUICK_START.md) | Empezar rápido | 10 min |
| [INSTALL_BY_OS.md](./INSTALL_BY_OS.md) | Por sistema operativo | 10 min |
| [README.md](./README.md) | Referencia completa | 45 min |
| [FAQ_INSTALL.md](./FAQ_INSTALL.md) | Preguntas frecuentes | Consultable |
| [GETTING_STARTED.md](./GETTING_STARTED.md) | Aprender a desarrollar | 20 min |
| [DOCS.md](./DOCS.md) | Índice de todo | Consultable |

---

## ❓ Problemas Rápidos

| Problema | Solución |
|----------|----------|
| "npm: command not found" | Instala Node.js desde nodejs.org |
| "Port 5174 in use" | `npm run dev -- --port 3000` |
| "Cannot find module" | `npm install` |
| Cambios no se ven | Ctrl + Shift + R (refresh fuerza) |
| Build falla | `npm install --force` |

---

## 📱 Navegador

```
Desarrollo:  http://localhost:5174
Producción:  Tu URL del servidor

Hotkeys
F12 o Ctrl + Shift + I  →  DevTools (ver errores)
Ctrl + Shift + R        →  Refresh fuerza
Ctrl + Shift + Del      →  Clear cache
```

---

## 🎯 Flujo de Trabajo Típico

```
1. npm run dev              # Terminal 1: Inicia servidor
2. Edita código en src/     # Editor: Haz cambios
3. Guarda (Ctrl + S)        # El navegador se actualiza automáticamente
4. Abre http://localhost:5174  # Ver cambios
5. Repite 2-4 hasta terminar
6. Ctrl + C                 # Termina el servidor
7. git add . && git commit  # Guarda cambios en Git
```

---

## 🔐 Seguridad

```
✅ Haz esto:
- Edita .env con info local
- Guarda .env.example sin valores reales
- Hace commits de código, no de .env

❌ No hagas esto:
- Publiques .env en Git
- Dejes credenciales en código
- Modifiques node_modules/
```

---

## 🆘 El "Gran Reset"

Si todo está roto:

```bash
# 1. Para el servidor (Ctrl + C)

# 2. Limpia todo
rm -rf node_modules package-lock.json dist

# 3. Instala de nuevo
npm install

# 4. Verifica .env existe y tiene valores

# 5. Intenta de nuevo
npm run dev
```

---

## 💡 Tips Pro

```bash
# Instala sin pedir confirmación
npm install --silent

# Ver qué paquetes están instalados
npm list

# Buscar errores en tu código
npm run lint -- --fix

# Compila sin optimizar (más rápido)
npm run build -- --mode development

# Actualiza paquetes (cuidado)
npm update

# Usa otro puerto
npm run dev -- --port 3000

# Abre desde otra PC (same network)
npm run dev -- --host 0.0.0.0
```

---

## 🌐 Variables de Entorno

```env
# En desarrollo (.env)
VITE_API_URL=http://localhost:8080
VITE_ENV=development

# En producción (servidor configura)
VITE_API_URL=https://api.tudominio.com
VITE_ENV=production
```

Acceso en código:
```typescript
import.meta.env.VITE_API_URL
import.meta.env.VITE_ENV
```

---

## 📊 Versiones

```
Node.js:     v18.17.0 (mínimo v16)
npm:         9.6.7 (mínimo v8)
React:       18.3.1
TypeScript:  5.5.3
Vite:        5.4.2
Tailwind:    3.4.1
```

Verifica con:
```bash
node --version
npm --version
```

---

## 🔗 Links Útiles

- **Node.js:** https://nodejs.org/
- **React Docs:** https://react.dev/
- **TypeScript:** https://www.typescriptlang.org/
- **Vite:** https://vitejs.dev/
- **Tailwind CSS:** https://tailwindcss.com/

---

## 📝 Git Rápido

```bash
git status                    # Ver qué cambió
git add .                     # Marcar cambios
git commit -m "descripción"   # Guardar cambios
git push                      # Enviar a GitHub
git pull                      # Descargar cambios
git checkout -b feature/name  # Nueva rama
```

---

## 🎓 Antes de Preguntar

1. ¿Ejecuté `npm install`?
2. ¿Es la primera vez? → [FIRST_TIME.md](./FIRST_TIME.md)
3. ¿Tengo un error? → Copia el error completo
4. ¿Mi `.env` tiene valores? → Verifica
5. ¿Está corriendo el backend? → Pregunta al equipo

---

## ✅ Verificación Rápida

```bash
# Ejecuta esto para verificar que todo está bien
# En macOS/Linux:
./verify-setup.sh

# En Windows PowerShell:
.\verify-setup.ps1
```

---

## 🆘 Contacto

- **Documentación:** [DOCS.md](./DOCS.md)
- **Problemas:** [README.md](./README.md) - Solución de Problemas
- **FAQ:** [FAQ_INSTALL.md](./FAQ_INSTALL.md)

---

<div align="center">

## 📌 Guárdalo Como Favorito

**Próxima vez que necesites info:** Vuelve aquí

**Última actualización:** Mayo 2026

</div>
