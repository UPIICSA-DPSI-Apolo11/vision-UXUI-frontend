# SIGCAO - Estructura Base del Frontend

## Descripción
Este es el frontend base del **Sistema Integral de Gestión y Administración para el Sector Optométrico (SIGCAO)**.

## Estructura del Proyecto

```
src/
├── components/
│   ├── ui/                      # Componentes reutilizables
│   │   ├── Button.tsx          # Botón con variantes (primary, secondary, outline)
│   │   ├── Card.tsx            # Card con sombra y estilos del design system
│   │   ├── Badge.tsx           # Badge para estados (default, success, warning, danger)
│   │   ├── Input.tsx           # Input de texto con label
│   │   └── Select.tsx          # Select/dropdown personalizado
│   │
│   ├── dashboards/              # Dashboards por rol
│   │   ├── AsesorVentasDashboard.tsx     # Panel de Asesor de Ventas
│   │   ├── OptometristaDashboard.tsx     # Panel de Optometrista
│   │   ├── TecnicoBiseladoDashboard.tsx  # Panel de Técnico Biselado
│   │   └── AdminDashboard.tsx            # Panel de Administrador (A1/A2)
│   │
│   └── RoleSelector.tsx         # Pantalla de selección de rol (login simulado)
│
├── types/
│   └── index.ts                 # Tipos TypeScript (User, Patient, Order, Task, etc.)
│
├── App.tsx                      # Componente principal con manejo de roles
├── main.tsx                     # Punto de entrada
└── index.css                    # Estilos globales + Design System (variables CSS)
```

## Roles del Sistema

1. **AdminA1** - Jefe (acceso total)
2. **AdminA2** - Encargado de Sucursal (acceso parcial)
3. **Optometrista** - Gestión de consultas
4. **AsesorVentas** - Registro de pacientes y ventas
5. **TecnicoBiselado** - Órdenes de trabajo en taller

## Design System Aplicado

### Colores
- **Azules principales**: `#0a1f5c`, `#1a3a8a`, `#2952b3`, `#3b6fd4`
- **Grises y fondos**: `#e8edf5`, `#f5f7fa`, `#e8eef8`, `#dce5f0`
- **Textos**: `#0a1f5c` (títulos), `#1a2e50` (campos), `#4a5e7a` (etiquetas)

### Tipografía
- **Fuente**: Outfit (Google Fonts)
- **Pesos**: 300, 400, 500, 600, 700

### Componentes
- **Inputs**: 48px altura, border 1.5px, radius 10px
- **Botones**: 50px altura, radius 10px, degradado azul
- **Cards**: radius 16px, sombra suave
- **Badges**: radius 20px, padding 3px 10px

## Datos Mock
Actualmente todos los dashboards usan datos de prueba (mock). Estos datos están hardcodeados en cada componente para permitir el desarrollo del frontend sin necesidad de backend.

## Próximos Pasos (Para Implementar)

### 1. Asesor de Ventas
- [ ] Formulario completo de registro de pacientes
- [ ] Búsqueda de pacientes por teléfono
- [ ] Sistema de notificaciones (correo, WhatsApp, llamada)
- [ ] Proceso completo de venta (selección de productos)
- [ ] Gestión de entregas

### 2. Optometrista
- [ ] Formulario de examen visual completo
- [ ] Generación de recetas
- [ ] Control de pacientes ausentes
- [ ] Almacenamiento temporal de datos de examen
- [ ] Integración con sistema de asignación (LIMBO)

### 3. Técnico Biselado
- [ ] Sistema de priorización de órdenes (ALTA/MEDIA/BAJA)
- [ ] Control de materiales e inventario
- [ ] Registro de mermas
- [ ] Alertas de stock bajo

### 4. Administrador
- [ ] Gestión completa de usuarios (CRUD)
- [ ] Diferenciación de permisos A1 vs A2
- [ ] Reportes detallados con gráficas
- [ ] Gestión de inventario
- [ ] Sistema de auditoría (logs)
- [ ] Configuración del sistema (solo A1)

### 5. Funcionalidades Generales
- [ ] Sistema de autenticación real
- [ ] Integración con backend/API
- [ ] Base de datos (Supabase)
- [ ] Sistema LIMBO (orquestación de eventos)
- [ ] Notificaciones en tiempo real
- [ ] Sistema de tareas y asignaciones

## Cómo Usar

1. Selecciona un rol en la pantalla inicial
2. Explora el dashboard correspondiente
3. Usa el botón "Cambiar Rol" para probar otros dashboards
4. Los datos mostrados son de prueba (mock)

## Tecnologías

- **React 18** con TypeScript
- **Tailwind CSS** para estilos
- **Lucide React** para iconos
- **Vite** como bundler

## Variables de Entorno

Por ahora no se requieren variables de entorno. Cuando se implemente el backend, se necesitarán:

```env
VITE_SUPABASE_URL=tu_url_de_supabase
VITE_SUPABASE_ANON_KEY=tu_clave_anonima
```

## Comandos

```bash
npm install          # Instalar dependencias
npm run dev         # Modo desarrollo
npm run build       # Compilar para producción
npm run preview     # Vista previa de producción
```

## Notas Importantes

- **Sin autenticación real**: El sistema usa acceso genérico por ahora
- **Datos mock**: Todos los datos son de prueba
- **Base modular**: Fácil de extender y mejorar
- **Design system estricto**: Seguir las variables CSS definidas
- **Responsive**: Diseño adaptable a móviles y tablets
