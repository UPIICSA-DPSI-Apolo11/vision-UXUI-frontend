import { useState } from 'react';
import { TrendingUp, Users, Package, DollarSign, Crown, AlertCircle, Award, Settings, UserPlus, UserCog, UserMinus } from 'lucide-react';
import { Card } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { apiFetch } from '../../services/apiClient';

interface AdminDashboardProps {
  role: 'AdminA1' | 'AdminA2';
}

type AdminPanel = 'overview' | 'reportes' | 'inventario' | 'configuracion' | 'usuarios' | 'pendiente';

type AdminResult = {
  panel: Exclude<AdminPanel, 'overview' | 'pendiente'>;
  ok: boolean;
  status: number;
  body: unknown;
};

type UsersPanelData = {
  administradores: unknown[];
  asesores: unknown[];
  optometristas: unknown[];
  tecnicos: unknown[];
};

type UserAction = 'create' | 'update' | 'archive';

type UserTab = 'todos' | 'administradores' | 'asesores' | 'optometristas' | 'tecnicos';

type InventoryMovementForm = {
  idInventario: string;
  tipoMovimiento: string;
  cantidad: string;
  motivo: string;
  referenciaExterna: string;
};

type InventorySummary = {
  totalStock: number;
  criticos: number;
  bajos: number;
  normales: number;
};

type UserFormState = {
  nombre: string;
  apellidoPaterno: string;
  apellidoMaterno: string;
  curp: string;
  fechaNacimiento: string;
  genero: string;
  matricula: string;
  cedulaProfesional: string;
  idRol: string;
  idSucursal: string;
  fechaIngreso: string;
  username: string;
  password: string;
  correo: string;
  telefono: string;
};

const emptyUserForm: UserFormState = {
  nombre: '',
  apellidoPaterno: '',
  apellidoMaterno: '',
  curp: '',
  fechaNacimiento: '',
  genero: '',
  matricula: '',
  cedulaProfesional: '',
  idRol: '',
  idSucursal: '',
  fechaIngreso: '',
  username: '',
  password: '',
  correo: '',
  telefono: '',
};

const roleOptions = [
  { id: '3', label: 'Asesor de Ventas' },
  { id: '4', label: 'Optometrista' },
  { id: '5', label: 'Técnico de Taller' },
];

const emptyInventoryMovementForm: InventoryMovementForm = {
  idInventario: '',
  tipoMovimiento: 'ENTRADA',
  cantidad: '',
  motivo: '',
  referenciaExterna: '',
};

const inventoryMovementOptions = [
  { value: 'ENTRADA', label: 'Entrada' },
  { value: 'SALIDA', label: 'Salida' },
  { value: 'VENTA', label: 'Venta' },
  { value: 'MERMA', label: 'Merma' },
  { value: 'AJUSTE', label: 'Ajuste exacto' },
];

export function AdminDashboard({ role }: AdminDashboardProps) {
  const [activePanel, setActivePanel] = useState<AdminPanel>('overview');
  const [apiOutput, setApiOutput] = useState<AdminResult | null>(null);
  const [reportFrom, setReportFrom] = useState('2026-01-01');
  const [reportTo, setReportTo] = useState(new Date().toISOString().slice(0, 10));
  const [reportError, setReportError] = useState<string | null>(null);
  const [userAction, setUserAction] = useState<UserAction | null>(null);
  const [userTab, setUserTab] = useState<UserTab>('todos');
  const [userSearch, setUserSearch] = useState('');
  const [userStatusFilter, setUserStatusFilter] = useState('TODOS');
  const [userForm, setUserForm] = useState<UserFormState>(emptyUserForm);
  const [targetUserId, setTargetUserId] = useState('');
  const [forceArchive, setForceArchive] = useState(false);
  const [userActionResult, setUserActionResult] = useState<Record<string, unknown> | null>(null);
  const [userActionError, setUserActionError] = useState<string | null>(null);
  const [inventorySearch, setInventorySearch] = useState('');
  const [inventoryStatusFilter, setInventoryStatusFilter] = useState('TODOS');
  const [inventoryMovementForm, setInventoryMovementForm] = useState<InventoryMovementForm>(emptyInventoryMovementForm);
  const [inventoryMovementResult, setInventoryMovementResult] = useState<Record<string, unknown> | null>(null);
  const [inventoryMovementError, setInventoryMovementError] = useState<string | null>(null);
  const mockSalesData = [
    { label: 'Ventas Hoy', value: '$45,230', change: '+12%', icon: DollarSign, color: 'text-green-600' },
    { label: 'Ventas Mes', value: '$456,890', change: '+8%', icon: TrendingUp, color: 'text-blue-600' },
    { label: 'Pacientes Hoy', value: '28', change: '+5', icon: Users, color: 'text-purple-600' },
    { label: 'Órdenes Activas', value: '15', change: '-3', icon: Package, color: 'text-orange-600' },
  ];

  const topSellers = [
    { name: 'Laura Rebeca', sales: '$23,450', orders: 45, medal: '🥇' },
    { name: 'Rogelio García', sales: '$19,200', orders: 38, medal: '🥈' },
    { name: 'Luis Alberto', sales: '$15,800', orders: 32, medal: '🥉' },
  ];

  const topProducts = [
    { name: 'Armazones', units: 78, revenue: '$45,600' },
    { name: 'Micas antirreflejantes', units: 65, revenue: '$38,200' },
    { name: 'Lentes de contacto', units: 42, revenue: '$28,900' },
  ];

  const stockAlerts = [
    { product: 'Micas 1.75', current: 3, min: 5, status: 'LOW' },
    { product: 'Armazones talle M', current: 0, min: 3, status: 'CRITICAL' },
  ];

  const teamMembers = [
    { name: 'Dr. Martínez', role: 'Optometrista', patients: 145, status: 'ACTIVO' },
    { name: 'Dra. De la Cruz', role: 'Optometrista', patients: 132, status: 'ACTIVO' },
    { name: 'Ernesto Zuriel', role: 'Técnico Taller', orders: 89, status: 'ACTIVO' },
  ];

  const openPanel = (panel: AdminPanel) => {
    setActivePanel(panel);
  };

  const updateUserForm = (field: keyof UserFormState, value: string) => {
    setUserForm((current) => ({ ...current, [field]: value }));
  };

  const updateInventoryMovementForm = (field: keyof InventoryMovementForm, value: string) => {
    setInventoryMovementForm((current) => ({ ...current, [field]: value }));
  };

  const readUserField = (value: string) => {
    const trimmed = value.trim();
    return trimmed === '' ? null : trimmed;
  };

  const readUserNumber = (value: string) => {
    const trimmed = value.trim();
    return trimmed === '' ? null : Number(trimmed);
  };

  const buildUserPayload = () => ({
    nombre: readUserField(userForm.nombre),
    apellidoPaterno: readUserField(userForm.apellidoPaterno),
    apellidoMaterno: readUserField(userForm.apellidoMaterno),
    curp: readUserField(userForm.curp),
    fechaNacimiento: readUserField(userForm.fechaNacimiento),
    genero: readUserField(userForm.genero),
    matricula: readUserField(userForm.matricula),
    cedulaProfesional: readUserField(userForm.cedulaProfesional),
    idRol: readUserNumber(userForm.idRol),
    idSucursal: readUserNumber(userForm.idSucursal),
    fechaIngreso: readUserField(userForm.fechaIngreso),
    username: readUserField(userForm.username),
    password: readUserField(userForm.password),
    correo: readUserField(userForm.correo),
    telefono: readUserField(userForm.telefono),
  });

  const readFormField = (value: string) => {
    const trimmed = value.trim();
    return trimmed === '' ? null : trimmed;
  };

  const readFormNumber = (value: string) => {
    const trimmed = value.trim();
    return trimmed === '' ? null : Number(trimmed);
  };

  const buildInventoryMovementPayload = () => ({
    idInventario: readFormNumber(inventoryMovementForm.idInventario),
    tipoMovimiento: inventoryMovementForm.tipoMovimiento,
    cantidad: readFormNumber(inventoryMovementForm.cantidad),
    motivo: readFormField(inventoryMovementForm.motivo),
    referenciaExterna: readFormField(inventoryMovementForm.referenciaExterna),
  });

  async function submitInventoryMovement() {
    if (!inventoryMovementForm.idInventario.trim()) {
      setInventoryMovementError('Selecciona el producto de inventario.');
      return;
    }
    if (!inventoryMovementForm.cantidad.trim() || Number(inventoryMovementForm.cantidad) < 0) {
      setInventoryMovementError('Captura una cantidad válida.');
      return;
    }

    setInventoryMovementError(null);
    const { ok, status, body } = await apiFetch<any>('/api-admin/admin/inventario/movimientos', {
      method: 'POST',
      body: JSON.stringify(buildInventoryMovementPayload()),
    });
    setInventoryMovementResult({ ok, status, body });
    if (!ok) {
      setInventoryMovementError('No se pudo registrar el movimiento. Código: ' + status);
      return;
    }

    setInventoryMovementForm(emptyInventoryMovementForm);
    await loadInventario();
  }

  async function openUserAction(action: UserAction, presetRoleId?: string, targetId?: string) {
    setUserAction(action);
    setUserActionResult(null);
    setUserActionError(null);
    setTargetUserId(targetId ?? '');
    setForceArchive(false);
    setUserForm(action === 'create' ? { ...emptyUserForm, idRol: presetRoleId ?? '3' } : emptyUserForm);
    await loadUsuarios();
  }

  async function submitCreateUser() {
    setUserActionError(null);
    const { ok, status, body } = await apiFetch<any>('/api-admin/admin/usuarios', {
      method: 'POST',
      body: JSON.stringify(buildUserPayload()),
    });
    setUserActionResult({ ok, status, body });
    if (!ok) {
      setUserActionError('No se pudo crear el usuario. Código: ' + status);
      return;
    }
    setUserForm({ ...emptyUserForm, idRol: '3' });
    await loadUsuarios();
  }

  async function submitUpdateUser() {
    const userId = targetUserId.trim();
    if (!userId) {
      setUserActionError('Captura el ID del usuario que quieres modificar.');
      return;
    }

    setUserActionError(null);
    const { ok, status, body } = await apiFetch<any>(`/api-admin/admin/usuarios/${userId}`, {
      method: 'PUT',
      body: JSON.stringify(buildUserPayload()),
    });
    setUserActionResult({ ok, status, body });
    if (!ok) {
      setUserActionError('No se pudo modificar el usuario. Código: ' + status);
      return;
    }
    await loadUsuarios();
  }

  async function submitArchiveUser() {
    const userId = targetUserId.trim();
    if (!userId) {
      setUserActionError('Captura el ID del usuario que quieres deshabilitar.');
      return;
    }

    setUserActionError(null);
    const { ok, status, body } = await apiFetch<any>(
      `/api-admin/admin/usuarios/${userId}/archivar?force=${forceArchive}`,
      { method: 'PATCH' }
    );
    setUserActionResult({ ok, status, body });
    if (!ok) {
      setUserActionError('No se pudo deshabilitar el usuario. Código: ' + status);
      return;
    }
    await loadUsuarios();
  }

  async function loadReportes() {
    const from = reportFrom;
    const to = reportTo;

    const regex = /^\d{4}-\d{2}-\d{2}$/;
    if (!regex.test(from) || !regex.test(to)) {
      const message = 'Formato de fecha inválido. Use YYYY-MM-DD.';
      setReportError(message);
      alert(message);
      console.error('Formato de fecha inválido:', { from, to });
      return;
    }

    openPanel('reportes');
    setReportError(null);
    try {
      console.log('Consultando API de reportes', { from, to });
      const { ok, status, body } = await apiFetch<any>(
        `/api-admin/admin/reportes/operativo?from=${from}&to=${to}`
      );

      if (!ok || status !== 200) {
        const message = 'No se pudieron cargar los reportes. Código: ' + status;
        console.error('Error al cargar reportes:', status);
        alert(message);
        setApiOutput({ panel: 'reportes', ok: false, status, body: null });
        return;
      }

      setApiOutput({ panel: 'reportes', ok, status, body });
    } catch (error) {
      console.error('Excepción al cargar reportes:', error);
      alert('Ocurrió un error inesperado al cargar los reportes.');
      setApiOutput({ panel: 'reportes', ok: false, status: 500, body: null });
    }
  }

  async function loadInventario() {
    openPanel('inventario');
    const { ok, status, body } = await apiFetch<any>('/api-admin/admin/inventario');
    setApiOutput({ panel: 'inventario', ok, status, body });
  }

  async function loadConfiguracion() {
    openPanel('configuracion');
    try {
      const { ok, status, body } = await apiFetch<any>('/api-admin/admin/configuracion');
      if (!ok || status !== 200) {
        console.error('Error al cargar configuración:', status);
        setApiOutput({ panel: 'configuracion', ok: false, status, body: null });
        return;
      }

      setApiOutput({ panel: 'configuracion', ok, status, body });
    } catch (error) {
      console.error('Excepción al cargar configuración:', error);
      setApiOutput({ panel: 'configuracion', ok: false, status: 500, body: null });
    }
  }

  async function loadUsuarios() {
    openPanel('usuarios');
    const [administradores, asesores, optometristas, tecnicos] = await Promise.all([
      apiFetch<any>('/api-admin/admin/usuarios/administradores'),
      apiFetch<any>('/api-admin/admin/usuarios/asesores'),
      apiFetch<any>('/api-admin/admin/usuarios/optometristas'),
      apiFetch<any>('/api-admin/admin/usuarios/tecnicos'),
    ]);

    const body: UsersPanelData = {
      administradores: Array.isArray(administradores.body) ? administradores.body : [],
      asesores: Array.isArray(asesores.body) ? asesores.body : [],
      optometristas: Array.isArray(optometristas.body) ? optometristas.body : [],
      tecnicos: Array.isArray(tecnicos.body) ? tecnicos.body : [],
    };

    const ok = administradores.ok && asesores.ok && optometristas.ok && tecnicos.ok;
    const status = !administradores.ok
      ? administradores.status
      : !asesores.ok
        ? asesores.status
        : !optometristas.ok
          ? optometristas.status
          : !tecnicos.ok
            ? tecnicos.status
            : 200;

    setApiOutput({ panel: 'usuarios', ok, status, body });
  }

  const panelTitles: Record<AdminPanel, string> = {
    overview: 'Dashboard Ejecutivo',
    reportes: 'Reportes operativos',
    inventario: 'Inventario',
    configuracion: 'Configuración del sistema',
    usuarios: 'Gestión de usuarios',
    pendiente: 'Funcionalidad pendiente',
  };

  function renderAdminDetail() {
    if (!apiOutput) {
      if (activePanel === 'reportes') {
        return (
          <Card className="p-6 mb-6 border-dashed border-[#cfd9e8] bg-white/70">
            <div className="grid gap-4 md:grid-cols-2 mb-4">
              <label className="flex flex-col gap-2 text-sm text-[#1a2e50]">
                Fecha desde
                <input
                  type="date"
                  value={reportFrom}
                  onChange={(event) => setReportFrom(event.target.value)}
                  className="rounded-lg border border-[#dce5f0] bg-white px-4 py-3 text-sm text-[#0a1f5c]"
                />
              </label>
              <label className="flex flex-col gap-2 text-sm text-[#1a2e50]">
                Fecha hasta
                <input
                  type="date"
                  value={reportTo}
                  onChange={(event) => setReportTo(event.target.value)}
                  className="rounded-lg border border-[#dce5f0] bg-white px-4 py-3 text-sm text-[#0a1f5c]"
                />
              </label>
            </div>
            {reportError && (
              <div className="mb-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
                {reportError}
              </div>
            )}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm text-[#7a8ba6] mb-2">Configura el rango de fechas y presiona Cargar reportes.</p>
                <Button onClick={loadReportes}>Cargar reportes</Button>
              </div>
              <Button variant="outline" onClick={() => setActivePanel('overview')}>
                Volver al dashboard
              </Button>
            </div>
          </Card>
        );
      }

      return (
        <Card className="p-6 mb-6 border-dashed border-[#cfd9e8] bg-white/70">
          <p className="text-sm text-[#7a8ba6]">
            Selecciona una acción para abrir un panel interno con datos reales.
          </p>
        </Card>
      );
    }

    const body = apiOutput.body as Record<string, unknown> | Record<string, unknown>[];

    if (apiOutput.panel === 'reportes' && !Array.isArray(body)) {
      return (
        <Card className="p-6 mb-6 bg-white">
          <div className="flex items-start justify-between gap-4 mb-4">
            <div>
              <h2 className="text-xl font-semibold text-[#0a1f5c]">Reporte operativo</h2>
              <p className="text-sm text-[#7a8ba6]">Resumen ejecutivo del periodo solicitado</p>
            </div>
            <Badge variant={apiOutput.ok ? 'success' : 'danger'}>{apiOutput.status}</Badge>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-4 rounded-xl border border-[#dce5f0] bg-[#f8fbff]">
              <p className="text-xs uppercase tracking-wide text-[#7a8ba6]">Ventas</p>
              <p className="text-2xl font-bold text-[#0a1f5c] mt-1">{String(body.totalVentas ?? 0)}</p>
            </div>
            <div className="p-4 rounded-xl border border-[#dce5f0] bg-[#f8fbff]">
              <p className="text-xs uppercase tracking-wide text-[#7a8ba6]">Operaciones</p>
              <p className="text-2xl font-bold text-[#0a1f5c] mt-1">{String(body.ventas ?? 0)}</p>
            </div>
            <div className="p-4 rounded-xl border border-[#dce5f0] bg-[#f8fbff]">
              <p className="text-xs uppercase tracking-wide text-[#7a8ba6]">Movimientos inventario</p>
              <p className="text-2xl font-bold text-[#0a1f5c] mt-1">{String(body.movimientosInventario ?? 0)}</p>
            </div>
          </div>
        </Card>
      );
    }

    if (apiOutput.panel === 'inventario' && Array.isArray(body)) {
      const inventoryItems = body as Record<string, unknown>[];
      const inputClass = 'rounded-lg border border-[#dce5f0] bg-white px-4 py-3 text-sm text-[#0a1f5c]';
      const getNumberValue = (value: unknown) => {
        const parsed = Number(value);
        return Number.isFinite(parsed) ? parsed : 0;
      };
      const getStatusVariant = (status: string) => {
        if (status === 'CRITICO') return 'danger' as const;
        if (status === 'BAJO') return 'warning' as const;
        return 'success' as const;
      };
      const inventorySummary = inventoryItems.reduce<InventorySummary>(
        (summary, item) => {
          const stock = getNumberValue(item.stockActual);
          const estado = String(item.estado ?? 'NORMAL');
          summary.totalStock += stock;
          if (estado === 'CRITICO') summary.criticos += 1;
          if (estado === 'BAJO') summary.bajos += 1;
          if (estado === 'NORMAL') summary.normales += 1;
          return summary;
        },
        { totalStock: 0, criticos: 0, bajos: 0, normales: 0 }
      );
      const normalizedSearch = inventorySearch.trim().toLowerCase();
      const filteredInventory = inventoryItems.filter((item) => {
        const estado = String(item.estado ?? 'NORMAL');
        const matchesStatus = inventoryStatusFilter === 'TODOS' || estado === inventoryStatusFilter;
        const searchable = [
          item.idInventario,
          item.idProducto,
          item.codigoFolio,
          item.nombreModelo,
          item.marca,
          item.categoria,
          item.ubicacion,
        ]
          .map((value) => String(value ?? '').toLowerCase())
          .join(' ');
        return matchesStatus && (!normalizedSearch || searchable.includes(normalizedSearch));
      });

      return (
        <Card className="p-6 mb-6 bg-white">
          <div className="flex flex-col gap-4 mb-6 lg:flex-row lg:items-start lg:justify-between">
            <div>
              <h2 className="text-xl font-semibold text-[#0a1f5c]">Inventario</h2>
              <p className="text-sm text-[#7a8ba6]">Consulta stock, detecta faltantes y registra movimientos.</p>
            </div>
            <div className="flex items-center gap-3">
              <Button variant="outline" onClick={() => void loadInventario()}>Actualizar</Button>
              <Badge variant={apiOutput.ok ? 'success' : 'danger'}>{apiOutput.status}</Badge>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 mb-6 md:grid-cols-4">
            <div className="rounded-xl border border-[#dce5f0] bg-[#f8fbff] p-4">
              <p className="text-xs uppercase tracking-wide text-[#7a8ba6]">Productos</p>
              <p className="mt-1 text-2xl font-bold text-[#0a1f5c]">{inventoryItems.length}</p>
            </div>
            <div className="rounded-xl border border-[#dce5f0] bg-[#f8fbff] p-4">
              <p className="text-xs uppercase tracking-wide text-[#7a8ba6]">Unidades</p>
              <p className="mt-1 text-2xl font-bold text-[#0a1f5c]">{inventorySummary.totalStock}</p>
            </div>
            <div className="rounded-xl border border-yellow-200 bg-yellow-50 p-4">
              <p className="text-xs uppercase tracking-wide text-yellow-700">Stock bajo</p>
              <p className="mt-1 text-2xl font-bold text-yellow-700">{inventorySummary.bajos}</p>
            </div>
            <div className="rounded-xl border border-red-200 bg-red-50 p-4">
              <p className="text-xs uppercase tracking-wide text-red-700">Críticos</p>
              <p className="mt-1 text-2xl font-bold text-red-700">{inventorySummary.criticos}</p>
            </div>
          </div>

          {role === 'AdminA2' && (
            <div className="mb-6 rounded-xl border border-[#dce5f0] bg-[#f8fbff] p-5">
              <div className="mb-4">
                <h3 className="text-lg font-semibold text-[#0a1f5c]">Registrar movimiento</h3>
                <p className="text-sm text-[#7a8ba6]">Usa entradas, salidas, mermas o ajustes para actualizar el stock.</p>
              </div>
              <form
                className="space-y-4"
                onSubmit={(event) => {
                  event.preventDefault();
                  void submitInventoryMovement();
                }}
              >
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
                  <label className="flex flex-col gap-2 text-sm text-[#1a2e50] lg:col-span-2">
                    Producto
                    <select
                      className={inputClass}
                      value={inventoryMovementForm.idInventario}
                      onChange={(event) => updateInventoryMovementForm('idInventario', event.target.value)}
                    >
                      <option value="">Selecciona inventario</option>
                      {inventoryItems.map((item) => (
                        <option key={String(item.idInventario)} value={String(item.idInventario)}>
                          {String(item.idInventario)} - {String(item.nombreModelo ?? item.codigoFolio ?? 'Producto')} ({String(item.stockActual ?? 0)})
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="flex flex-col gap-2 text-sm text-[#1a2e50]">
                    Movimiento
                    <select
                      className={inputClass}
                      value={inventoryMovementForm.tipoMovimiento}
                      onChange={(event) => updateInventoryMovementForm('tipoMovimiento', event.target.value)}
                    >
                      {inventoryMovementOptions.map((option) => (
                        <option key={option.value} value={option.value}>{option.label}</option>
                      ))}
                    </select>
                  </label>
                  <label className="flex flex-col gap-2 text-sm text-[#1a2e50]">
                    Cantidad
                    <input
                      type="number"
                      min="0"
                      className={inputClass}
                      value={inventoryMovementForm.cantidad}
                      onChange={(event) => updateInventoryMovementForm('cantidad', event.target.value)}
                    />
                  </label>
                  <label className="flex flex-col gap-2 text-sm text-[#1a2e50]">
                    Referencia
                    <input
                      className={inputClass}
                      value={inventoryMovementForm.referenciaExterna}
                      onChange={(event) => updateInventoryMovementForm('referenciaExterna', event.target.value)}
                      placeholder="Factura, ajuste, orden"
                    />
                  </label>
                </div>
                <label className="flex flex-col gap-2 text-sm text-[#1a2e50]">
                  Motivo
                  <textarea
                    className="min-h-[88px] rounded-lg border border-[#dce5f0] bg-white px-4 py-3 text-sm text-[#0a1f5c]"
                    value={inventoryMovementForm.motivo}
                    onChange={(event) => updateInventoryMovementForm('motivo', event.target.value)}
                    placeholder="Detalle del movimiento"
                  />
                </label>
                {inventoryMovementError && (
                  <div className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
                    {inventoryMovementError}
                  </div>
                )}
                {inventoryMovementResult && (
                  <div className="rounded-lg border border-[#dce5f0] bg-white px-4 py-3 text-sm text-[#1a2e50]">
                    <p className="font-semibold">Respuesta: {String(inventoryMovementResult.status)}</p>
                    <pre className="mt-2 text-xs overflow-x-auto">{JSON.stringify(inventoryMovementResult.body, null, 2)}</pre>
                  </div>
                )}
                <div className="flex flex-col gap-3 sm:flex-row">
                  <Button type="submit">Guardar movimiento</Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setInventoryMovementForm(emptyInventoryMovementForm);
                      setInventoryMovementError(null);
                      setInventoryMovementResult(null);
                    }}
                  >
                    Limpiar
                  </Button>
                </div>
              </form>
            </div>
          )}

          <div className="mb-4 grid gap-4 md:grid-cols-[1fr_220px]">
            <label className="flex flex-col gap-2 text-sm text-[#1a2e50]">
              Buscar
              <input
                className={inputClass}
                value={inventorySearch}
                onChange={(event) => setInventorySearch(event.target.value)}
                placeholder="Modelo, folio, marca, categoría, ubicación o ID"
              />
            </label>
            <label className="flex flex-col gap-2 text-sm text-[#1a2e50]">
              Estado
              <select
                className={inputClass}
                value={inventoryStatusFilter}
                onChange={(event) => setInventoryStatusFilter(event.target.value)}
              >
                <option value="TODOS">Todos</option>
                <option value="NORMAL">Normal</option>
                <option value="BAJO">Bajo</option>
                <option value="CRITICO">Crítico</option>
              </select>
            </label>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="text-left border-b border-[#dce5f0] text-[#7a8ba6]">
                  <th className="py-2 pr-4">ID</th>
                  <th className="py-2 pr-4">Folio</th>
                  <th className="py-2 pr-4">Modelo</th>
                  <th className="py-2 pr-4">Marca</th>
                  <th className="py-2 pr-4">Categoría</th>
                  <th className="py-2 pr-4">Precio</th>
                  <th className="py-2 pr-4">Stock</th>
                  <th className="py-2 pr-4">Mínimo</th>
                  <th className="py-2 pr-4">Ubicación</th>
                  <th className="py-2 pr-4">Estado</th>
                  {role === 'AdminA2' && <th className="py-2 pr-4">Acción</th>}
                </tr>
              </thead>
              <tbody>
                {filteredInventory.map((item) => {
                  const inventoryItem = item as Record<string, unknown>;
                  const estado = String(inventoryItem.estado ?? 'NORMAL');
                  return (
                    <tr key={String(inventoryItem.idInventario ?? inventoryItem.idProducto ?? inventoryItem.codigoFolio)} className="border-b border-[#edf2f7]">
                      <td className="py-3 pr-4 font-semibold text-[#1a2e50]">{String(inventoryItem.idInventario ?? '-')}</td>
                      <td className="py-3 pr-4">{String(inventoryItem.codigoFolio ?? '-')}</td>
                      <td className="py-3 pr-4 font-medium text-[#1a2e50]">{String(inventoryItem.nombreModelo ?? '-')}</td>
                      <td className="py-3 pr-4">{String(inventoryItem.marca ?? '-')}</td>
                      <td className="py-3 pr-4">{String(inventoryItem.categoria ?? '-')}</td>
                      <td className="py-3 pr-4">{String(inventoryItem.precioVenta ?? '-')}</td>
                      <td className="py-3 pr-4">{String(inventoryItem.stockActual ?? '-')}</td>
                      <td className="py-3 pr-4">{String(inventoryItem.stockMinimo ?? '-')}</td>
                      <td className="py-3 pr-4">{String(inventoryItem.ubicacion ?? '-')}</td>
                      <td className="py-3 pr-4">
                        <Badge variant={getStatusVariant(estado)}>
                          {estado === 'CRITICO' ? 'CRÍTICO' : estado}
                        </Badge>
                      </td>
                      {role === 'AdminA2' && (
                        <td className="py-3 pr-4">
                          <button
                            type="button"
                            className="rounded-lg border border-[#2952b3] px-3 py-2 text-xs font-semibold text-[#2952b3] hover:bg-[#e8eef8]"
                            onClick={() => {
                              updateInventoryMovementForm('idInventario', String(inventoryItem.idInventario ?? ''));
                              setInventoryMovementError(null);
                              setInventoryMovementResult(null);
                            }}
                          >
                            Mover
                          </button>
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {filteredInventory.length === 0 && (
              <p className="py-6 text-center text-sm text-[#7a8ba6]">No hay productos que coincidan con el filtro.</p>
            )}
          </div>
        </Card>
      );
    }

    if (apiOutput.panel === 'configuracion' && !Array.isArray(body)) {
      return (
        <Card className="p-6 mb-6 bg-white">
          <div className="flex items-start justify-between gap-4 mb-4">
            <div>
              <h2 className="text-xl font-semibold text-[#0a1f5c]">Configuración del sistema</h2>
              <p className="text-sm text-[#7a8ba6]">Parámetros activos del backend</p>
            </div>
            <Badge variant={apiOutput.ok ? 'success' : 'danger'}>{apiOutput.status}</Badge>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div className="p-4 rounded-xl border border-[#dce5f0]">
              <p className="font-semibold text-[#1a2e50] mb-2">Facturación</p>
              <p className="text-[#4a5e7a]">Serie: {String((body.facturacion as Record<string, unknown> | undefined)?.serieFactura ?? '-')}</p>
              <p className="text-[#4a5e7a]">RFC: {String((body.facturacion as Record<string, unknown> | undefined)?.rfcEmisor ?? '-')}</p>
            </div>
            <div className="p-4 rounded-xl border border-[#dce5f0]">
              <p className="font-semibold text-[#1a2e50] mb-2">Horarios de atención</p>
              <p className="text-[#4a5e7a]">L-V: {String((body.horariosAtencion as Record<string, unknown> | undefined)?.lunesViernes ?? '-')}</p>
              <p className="text-[#4a5e7a]">Sábado: {String((body.horariosAtencion as Record<string, unknown> | undefined)?.sabado ?? '-')}</p>
            </div>
          </div>
        </Card>
      );
    }

    if (apiOutput.panel === 'usuarios') {
      const usersBody = body as Partial<UsersPanelData> | Record<string, unknown>[];
      const groupedUsers = {
        administradores: Array.isArray(usersBody) ? usersBody : usersBody.administradores ?? [],
        asesores: Array.isArray(usersBody) ? [] : usersBody.asesores ?? [],
        optometristas: Array.isArray(usersBody) ? [] : usersBody.optometristas ?? [],
        tecnicos: Array.isArray(usersBody) ? [] : usersBody.tecnicos ?? [],
      };
      const allOperationalUsers = [
        ...groupedUsers.asesores,
        ...groupedUsers.optometristas,
        ...groupedUsers.tecnicos,
      ];
      const allUsers = role === 'AdminA1'
        ? [...groupedUsers.administradores, ...allOperationalUsers]
        : allOperationalUsers;
      const tabs: Array<{ key: UserTab; label: string; count: number; roleId?: string }> = [
        { key: 'todos', label: 'Todos', count: allUsers.length },
        ...(role === 'AdminA1'
          ? [{ key: 'administradores' as const, label: 'Administradores', count: groupedUsers.administradores.length }]
          : []),
        { key: 'asesores', label: 'Asesores de Ventas', count: groupedUsers.asesores.length, roleId: '3' },
        { key: 'optometristas', label: 'Optometristas', count: groupedUsers.optometristas.length, roleId: '4' },
        { key: 'tecnicos', label: 'Técnicos de Taller', count: groupedUsers.tecnicos.length, roleId: '5' },
      ];
      const visibleTab = tabs.some((tab) => tab.key === userTab) ? userTab : 'todos';
      const selectedTab = tabs.find((tab) => tab.key === visibleTab) ?? tabs[0];
      const selectedUsers = visibleTab === 'todos'
        ? allUsers
        : visibleTab === 'administradores'
          ? groupedUsers.administradores
          : visibleTab === 'asesores'
            ? groupedUsers.asesores
            : visibleTab === 'optometristas'
              ? groupedUsers.optometristas
              : groupedUsers.tecnicos;
      const getUserFullName = (user: Record<string, unknown>) => {
        const fragmentedName = [user.nombre, user.apellidoPaterno, user.apellidoMaterno].filter(Boolean).join(' ').trim();
        return String(user.nombreCompleto ?? (fragmentedName || user.username) ?? 'Usuario').trim() || 'Usuario';
      };
      const getUserStatus = (user: Record<string, unknown>) => {
        const rawStatus = user.estado ?? user.estatus ?? user.idEstatus;
        const isInactive = rawStatus === 0 || rawStatus === '0' || String(rawStatus).toUpperCase() === 'NO_DISPONIBLE' || String(rawStatus).toUpperCase() === 'INACTIVO';
        return isInactive ? 'NO_DISPONIBLE' : 'DISPONIBLE';
      };
      const normalizedUserSearch = userSearch.trim().toLowerCase();
      const filteredUsers = selectedUsers.filter((item) => {
        const user = item as Record<string, unknown>;
        const status = getUserStatus(user);
        const matchesStatus = userStatusFilter === 'TODOS' || status === userStatusFilter;
        const searchable = [
          getUserFullName(user),
          user.correo,
          user.email,
          user.username,
          user.telefono,
          user.rol,
          user.role,
        ]
          .map((value) => String(value ?? '').toLowerCase())
          .join(' ');
        return matchesStatus && (!normalizedUserSearch || searchable.includes(normalizedUserSearch));
      });
      const createButtonLabels: Record<UserTab, string> = {
        todos: 'Nuevo usuario',
        administradores: 'Nuevo administrador',
        asesores: 'Nuevo Asesor de Ventas',
        optometristas: 'Nuevo Optometrista',
        tecnicos: 'Nuevo Técnico de Taller',
      };
      const createButtonLabel = createButtonLabels[selectedTab.key];
      const inputClass = 'rounded-lg border border-[#dce5f0] bg-white px-4 py-3 text-sm text-[#0a1f5c]';
      const renderUserFormFields = () => (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <label className="flex flex-col gap-2 text-sm text-[#1a2e50]">
            Nombre
            <input className={inputClass} value={userForm.nombre} onChange={(event) => updateUserForm('nombre', event.target.value)} />
          </label>
          <label className="flex flex-col gap-2 text-sm text-[#1a2e50]">
            Apellido paterno
            <input className={inputClass} value={userForm.apellidoPaterno} onChange={(event) => updateUserForm('apellidoPaterno', event.target.value)} />
          </label>
          <label className="flex flex-col gap-2 text-sm text-[#1a2e50]">
            Apellido materno
            <input className={inputClass} value={userForm.apellidoMaterno} onChange={(event) => updateUserForm('apellidoMaterno', event.target.value)} />
          </label>
          <label className="flex flex-col gap-2 text-sm text-[#1a2e50]">
            CURP
            <input className={inputClass} value={userForm.curp} onChange={(event) => updateUserForm('curp', event.target.value)} maxLength={18} />
          </label>
          <label className="flex flex-col gap-2 text-sm text-[#1a2e50]">
            Fecha nacimiento
            <input type="date" className={inputClass} value={userForm.fechaNacimiento} onChange={(event) => updateUserForm('fechaNacimiento', event.target.value)} />
          </label>
          <label className="flex flex-col gap-2 text-sm text-[#1a2e50]">
            Género
            <select className={inputClass} value={userForm.genero} onChange={(event) => updateUserForm('genero', event.target.value)}>
              <option value="">Sin especificar</option>
              <option value="M">M</option>
              <option value="F">F</option>
            </select>
          </label>
          <label className="flex flex-col gap-2 text-sm text-[#1a2e50]">
            Rol
            <select className={inputClass} value={userForm.idRol} onChange={(event) => updateUserForm('idRol', event.target.value)}>
              <option value="">{userAction === 'update' ? 'Sin cambio' : 'Selecciona un rol'}</option>
              {roleOptions.map((option) => (
                <option key={option.id} value={option.id}>{option.label}</option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-2 text-sm text-[#1a2e50]">
            ID sucursal
            <input type="number" className={inputClass} value={userForm.idSucursal} onChange={(event) => updateUserForm('idSucursal', event.target.value)} />
          </label>
          <label className="flex flex-col gap-2 text-sm text-[#1a2e50]">
            Fecha ingreso
            <input type="date" className={inputClass} value={userForm.fechaIngreso} onChange={(event) => updateUserForm('fechaIngreso', event.target.value)} />
          </label>
          <label className="flex flex-col gap-2 text-sm text-[#1a2e50]">
            Username
            <input className={inputClass} value={userForm.username} onChange={(event) => updateUserForm('username', event.target.value)} />
          </label>
          <label className="flex flex-col gap-2 text-sm text-[#1a2e50]">
            Password
            <input type="password" className={inputClass} value={userForm.password} onChange={(event) => updateUserForm('password', event.target.value)} />
          </label>
          <label className="flex flex-col gap-2 text-sm text-[#1a2e50]">
            Correo
            <input type="email" className={inputClass} value={userForm.correo} onChange={(event) => updateUserForm('correo', event.target.value)} />
          </label>
          <label className="flex flex-col gap-2 text-sm text-[#1a2e50]">
            Teléfono
            <input className={inputClass} value={userForm.telefono} onChange={(event) => updateUserForm('telefono', event.target.value)} maxLength={10} />
          </label>
          <label className="flex flex-col gap-2 text-sm text-[#1a2e50]">
            Matrícula
            <input className={inputClass} value={userForm.matricula} onChange={(event) => updateUserForm('matricula', event.target.value)} />
          </label>
          <label className="flex flex-col gap-2 text-sm text-[#1a2e50]">
            Cédula profesional
            <input className={inputClass} value={userForm.cedulaProfesional} onChange={(event) => updateUserForm('cedulaProfesional', event.target.value)} />
          </label>
        </div>
      );

      const renderUserActionPanel = () => {
        if (!userAction) return null;

        const isCreate = userAction === 'create';
        const isUpdate = userAction === 'update';
        const title = isCreate ? 'Crear usuario' : isUpdate ? 'Modificar usuario' : 'Deshabilitar usuario';
        const description = isCreate
          ? 'Alta de usuario operativo mediante POST /usuarios.'
          : isUpdate
            ? 'Actualización de usuario mediante PUT /usuarios/{id}. Deja en blanco los campos que no quieras cambiar.'
            : 'Archivado de usuario mediante PATCH /usuarios/{id}/archivar.';
        const submitAction = isCreate ? submitCreateUser : isUpdate ? submitUpdateUser : submitArchiveUser;

        return (
          <div className="p-5 mb-6 rounded-xl border border-[#dce5f0] bg-[#f8fbff]">
            <div className="flex flex-col gap-2 mb-4">
              <h3 className="text-lg font-semibold text-[#0a1f5c]">{title}</h3>
              <p className="text-sm text-[#7a8ba6]">{description}</p>
            </div>
            <form
              className="space-y-4"
              onSubmit={(event) => {
                event.preventDefault();
                void submitAction();
              }}
            >
              {!isCreate && (
                <label className="flex flex-col gap-2 text-sm text-[#1a2e50] max-w-xs">
                  ID usuario
                  <input type="number" className={inputClass} value={targetUserId} onChange={(event) => setTargetUserId(event.target.value)} />
                </label>
              )}
              {(isCreate || isUpdate) && renderUserFormFields()}
              {userAction === 'archive' && (
                <label className="flex items-center gap-3 text-sm text-[#1a2e50]">
                  <input type="checkbox" checked={forceArchive} onChange={(event) => setForceArchive(event.target.checked)} />
                  Forzar deshabilitado si tiene actividad reciente
                </label>
              )}
              {userActionError && (
                <div className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
                  {userActionError}
                </div>
              )}
              {userActionResult && (
                <div className="rounded-lg bg-white px-4 py-3 text-sm text-[#1a2e50] border border-[#dce5f0]">
                  <p className="font-semibold">Respuesta: {String(userActionResult.status)}</p>
                  <pre className="mt-2 text-xs overflow-x-auto">{JSON.stringify(userActionResult.body, null, 2)}</pre>
                </div>
              )}
              <div className="flex flex-col gap-3 sm:flex-row">
                <Button type="submit">{title}</Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setUserAction(null);
                    setUserActionError(null);
                    setUserActionResult(null);
                  }}
                >
                  Cancelar
                </Button>
              </div>
            </form>
          </div>
        );
      };

      return (
        <Card className="p-6 mb-6 bg-white">
          <div className="flex flex-col gap-4 mb-5 lg:flex-row lg:items-start lg:justify-between">
            <div>
              <h2 className="text-xl font-semibold text-[#0a1f5c]">Gestión de usuarios</h2>
              <p className="text-sm text-[#7a8ba6]">Pestañas por rol, búsqueda y acciones según permisos.</p>
            </div>
            <div className="flex items-center gap-3">
              <Button variant="outline" onClick={() => void loadUsuarios()}>Actualizar</Button>
              <Badge variant={apiOutput.ok ? 'success' : 'danger'}>{apiOutput.status}</Badge>
            </div>
          </div>

          <div className="mb-5 flex gap-2 overflow-x-auto pb-1">
            {tabs.map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setUserTab(tab.key)}
                className={`whitespace-nowrap rounded-lg border px-4 py-3 text-sm font-semibold transition-colors ${
                  visibleTab === tab.key
                    ? 'border-[#2952b3] bg-[#e8eef8] text-[#0a1f5c]'
                    : 'border-[#dce5f0] bg-white text-[#5a7299] hover:bg-[#f8fbff]'
                }`}
              >
                {tab.label} ({tab.count})
              </button>
            ))}
          </div>

          <div className="mb-5 grid gap-4 lg:grid-cols-[1fr_220px_auto] lg:items-end">
            <label className="flex flex-col gap-2 text-sm text-[#1a2e50]">
              Buscar por nombre o correo
              <input
                className={inputClass}
                value={userSearch}
                onChange={(event) => setUserSearch(event.target.value)}
                placeholder="Nombre, correo, usuario o teléfono"
              />
            </label>
            <label className="flex flex-col gap-2 text-sm text-[#1a2e50]">
              Estado
              <select
                className={inputClass}
                value={userStatusFilter}
                onChange={(event) => setUserStatusFilter(event.target.value)}
              >
                <option value="TODOS">Todos</option>
                <option value="DISPONIBLE">Activos</option>
                <option value="NO_DISPONIBLE">Inactivos</option>
              </select>
            </label>
            <Button
              onClick={() => void openUserAction('create', selectedTab.roleId)}
              disabled={selectedTab.key === 'administradores'}
              title={selectedTab.key === 'administradores' ? 'El formulario actual no incluye roles administrativos' : undefined}
            >
              + {createButtonLabel}
            </Button>
          </div>

          {renderUserActionPanel()}

          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="border-b border-[#dce5f0] text-left text-[#7a8ba6]">
                  <th className="py-2 pr-4">ID</th>
                  <th className="py-2 pr-4">Nombre completo</th>
                  <th className="py-2 pr-4">Correo</th>
                  <th className="py-2 pr-4">Teléfono</th>
                  <th className="py-2 pr-4">Rol</th>
                  <th className="py-2 pr-4">Registro</th>
                  <th className="py-2 pr-4">Estado</th>
                  <th className="py-2 pr-4">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((item) => {
                  const user = item as Record<string, unknown>;
                  const status = getUserStatus(user);
                  const userId = String(user.id ?? user.idUsuario ?? '');
                  return (
                    <tr key={userId || String(user.correo ?? user.username ?? getUserFullName(user))} className="border-b border-[#edf2f7]">
                      <td className="py-3 pr-4 font-semibold text-[#1a2e50]">{userId || '-'}</td>
                      <td className="py-3 pr-4 font-medium text-[#1a2e50]">{getUserFullName(user)}</td>
                      <td className="py-3 pr-4">{String(user.correo ?? user.email ?? '-')}</td>
                      <td className="py-3 pr-4">{String(user.telefono ?? '-')}</td>
                      <td className="py-3 pr-4">{String(user.rolAplicacion ?? user.rol ?? user.role ?? 'Sin rol')}</td>
                      <td className="py-3 pr-4">{String(user.fechaCreacion ?? user.fechaRegistro ?? '-')}</td>
                      <td className="py-3 pr-4">
                        <Badge variant={status === 'DISPONIBLE' ? 'success' : 'danger'}>
                          {status === 'DISPONIBLE' ? 'DISPONIBLE' : 'NO DISPONIBLE'}
                        </Badge>
                      </td>
                      <td className="py-3 pr-4">
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            className="rounded-lg border border-[#2952b3] px-3 py-2 text-xs font-semibold text-[#2952b3] hover:bg-[#e8eef8]"
                            onClick={() => {
                              void openUserAction('update', undefined, userId);
                            }}
                          >
                            Editar
                          </button>
                          <button
                            type="button"
                            className="rounded-lg border border-red-300 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-50"
                            onClick={() => {
                              void openUserAction('archive', undefined, userId);
                            }}
                          >
                            Eliminar
                          </button>
                          <button
                            type="button"
                            className="rounded-lg border border-[#dce5f0] px-3 py-2 text-xs font-semibold text-[#5a7299] hover:bg-[#f8fbff]"
                            onClick={() => {
                              setUserActionResult({ ok: true, status: 200, body: user });
                              setUserActionError(null);
                              setUserAction(null);
                            }}
                          >
                            Ver detalle
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {filteredUsers.length === 0 && (
              <p className="py-6 text-center text-sm text-[#7a8ba6]">No hay usuarios que coincidan con los filtros.</p>
            )}
          </div>
        </Card>
      );
    }

    return (
      <Card className="p-6 mb-6 bg-white">
        <div className="flex items-start justify-between gap-4 mb-4">
          <div>
            <h2 className="text-xl font-semibold text-[#0a1f5c]">Resultado</h2>
            <p className="text-sm text-[#7a8ba6]">Respuesta sin formato específico para esta acción</p>
          </div>
          <Badge variant={apiOutput.ok ? 'success' : 'danger'}>{apiOutput.status}</Badge>
        </div>
        <pre className="text-xs overflow-x-auto bg-[#f8fbff] p-4 rounded-xl border border-[#dce5f0]">{JSON.stringify(apiOutput.body, null, 2)}</pre>
      </Card>
    );
  }

  if (activePanel !== 'overview') {
    return (
      <div className="min-h-screen bg-[#e8edf5] p-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
            <div>
              <h1 className="text-3xl font-bold text-[#0a1f5c]">{panelTitles[activePanel]}</h1>
              <p className="text-[#7a8ba6] mt-2">
                {activePanel === 'reportes' && 'Consulta y visualiza los resultados operativos del periodo solicitado.'}
                {activePanel === 'inventario' && 'Revisa el stock actual y el estado de los productos en inventario.'}
                {activePanel === 'usuarios' && 'Administra los roles y usuarios registrados en el sistema.'}
                {activePanel === 'configuracion' && 'Ajustes de configuración del backend y parámetros del sistema.'}
                {activePanel === 'pendiente' && 'Funcionalidad pendiente de implementar.'}
              </p>
            </div>
            <Button variant="outline" onClick={() => setActivePanel('overview')}>
              Volver al dashboard
            </Button>
          </div>
          {renderAdminDetail()}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#e8edf5] p-6">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-3xl font-bold text-[#0a1f5c]">Dashboard Ejecutivo</h1>
              {role === 'AdminA1' && <Badge><Crown className="w-3 h-3 mr-1" /> A1 - Dueño</Badge>}
              {role === 'AdminA2' && <Badge>A2 - Gerente</Badge>}
            </div>
            <p className="text-[#7a8ba6] mt-1">Vista general del sistema</p>
          </div>
          <div className="flex gap-3">
            <Button
              variant="outline"
              onClick={() => {
                setApiOutput(null);
                setReportError(null);
                openPanel('reportes');
              }}
            >
              Ver Reportes
            </Button>
            <Button
              onClick={role === 'AdminA1' ? loadConfiguracion : undefined}
              disabled={role === 'AdminA2'}
              variant={role === 'AdminA2' ? 'secondary' : 'primary'}
              title={role === 'AdminA2' ? 'No tienes permiso para acceder a configuración' : undefined}
            >
              <Settings className="w-5 h-5 mr-2" />
              Configuración
            </Button>
          </div>
        </div>

        {activePanel !== 'overview' && renderAdminDetail()}

        {role === 'AdminA2' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <Button variant="outline" onClick={() => void openUserAction('create')}>
              <UserPlus className="w-5 h-5 mr-2" />
              Crear usuarios
            </Button>
            <Button variant="outline" onClick={() => void openUserAction('update')}>
              <UserCog className="w-5 h-5 mr-2" />
              Modificar usuarios
            </Button>
            <Button variant="outline" onClick={() => void openUserAction('archive')}>
              <UserMinus className="w-5 h-5 mr-2" />
              Deshabilitar usuarios
            </Button>
            <Button variant="outline" onClick={() => void loadInventario()}>
              <Package className="w-5 h-5 mr-2" />
              Gestionar inventario
            </Button>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {mockSalesData.map((stat) => (
            <Card key={stat.label} className="p-6">
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1">
                  <p className="text-[#7a8ba6] text-sm">{stat.label}</p>
                  <p className="text-2xl font-bold text-[#0a1f5c] mt-2">{stat.value}</p>
                </div>
                <stat.icon className={`w-10 h-10 ${stat.color}`} />
              </div>
              <Badge variant={stat.change.startsWith('+') ? 'success' : 'warning'}>{stat.change}</Badge>
            </Card>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          <Card className="p-6 lg:col-span-2">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-[#0a1f5c]">Top Asesores de Ventas</h2>
              <Award className="w-6 h-6 text-[#2952b3]" />
            </div>
            <div className="space-y-3">
              {topSellers.map((seller) => (
                <div key={seller.name} className="p-4 bg-white rounded-xl border border-[#dce5f0] flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <span className="text-3xl">{seller.medal}</span>
                    <div>
                      <p className="font-semibold text-[#1a2e50]">{seller.name}</p>
                      <p className="text-sm text-[#7a8ba6]">{seller.orders} ventas</p>
                    </div>
                  </div>
                  <p className="text-xl font-bold text-green-600">{seller.sales}</p>
                </div>
              ))}
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-[#0a1f5c]">Productos Top</h2>
              <Package className="w-6 h-6 text-[#2952b3]" />
            </div>
            <div className="space-y-4">
              {topProducts.map((product, index) => (
                <div key={product.name} className="p-4 bg-white rounded-xl border border-[#dce5f0]">
                  <div className="flex items-center justify-between mb-2">
                    <p className="font-medium text-[#1a2e50] text-sm">{product.name}</p>
                    <Badge>{index + 1}</Badge>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-[#7a8ba6]">{product.units} unidades</span>
                    <span className="text-green-600 font-semibold">{product.revenue}</span>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-[#0a1f5c]">Alertas de Inventario</h2>
              <AlertCircle className="w-6 h-6 text-red-500" />
            </div>
            <div className="space-y-3">
              {stockAlerts.map((alert) => (
                <div
                  key={alert.product}
                  className={`p-4 rounded-xl border-2 ${
                    alert.status === 'CRITICAL' ? 'bg-red-50 border-red-300' : 'bg-yellow-50 border-yellow-300'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <p className="font-semibold text-[#1a2e50]">{alert.product}</p>
                    <Badge variant={alert.status === 'CRITICAL' ? 'danger' : 'warning'}>
                      {alert.status === 'CRITICAL' ? 'CRÍTICO' : 'BAJO'}
                    </Badge>
                  </div>
                  <p className="text-sm text-[#7a8ba6]">
                    Stock actual: <span className="font-semibold">{alert.current}</span> | Mínimo: {alert.min}
                  </p>
                </div>
              ))}
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-[#0a1f5c]">Equipo de Trabajo</h2>
              <Users className="w-6 h-6 text-[#2952b3]" />
            </div>
            <div className="space-y-3 mb-4">
              {teamMembers.map((member) => (
                <div key={member.name} className="p-4 bg-white rounded-xl border border-[#dce5f0]">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-[#1a2e50]">{member.name}</p>
                      <p className="text-sm text-[#7a8ba6]">{member.role}</p>
                      <p className="text-xs text-[#8da0ba] mt-1">
                        {'patients' in member ? `${member.patients} pacientes` : `${member.orders} órdenes`}
                      </p>
                    </div>
                    <Badge variant="success">{member.status}</Badge>
                  </div>
                </div>
              ))}
            </div>
            <Button fullWidth onClick={() => void loadUsuarios()}>
              <Users className="w-5 h-5 mr-2" />
              Gestionar Usuarios
            </Button>
          </Card>
        </div>
      </div>
    </div>
  );
}
