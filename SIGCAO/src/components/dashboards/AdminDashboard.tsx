import { useEffect, useState } from 'react';
import { TrendingUp, 
        Users, 
        Package, 
        DollarSign, 
        Crown, 
        AlertCircle, 
        Award, 
        Settings } 
    from 'lucide-react';
import { Card } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Select } from '../ui/Select';
import { apiFetch } from '../../services/apiClient';

interface AdminDashboardProps {
  role: 'AdminA1' | 'AdminA2';
}

type Section = 'dashboard' | 'reportes' | 'configuracion' | 'inventario' | 'usuarios';

interface DashboardData {
  ventasHoy?: string;
  ventasMes?: string;
  pacientesHoy?: string;
  ordenesActivas?: string;
}

type UserManagementTab = 'Todos' | 'Administradores' | 'Asesores' | 'Optometristas' | 'Técnicos';

interface AdminUser {
  id: number;
  nombres: string;
  apellidos: string;
  email: string;
  telefono?: string;
  role: 'AdminA1' | 'AdminA2' | 'AsesorVentas' | 'Optometrista' | 'TecnicoBiselado';
  fechaRegistro: string;
  estado: 'DISPONIBLE' | 'NO_DISPONIBLE';
  ventasMes?: string;
  clientesAtendidos?: number;
  productividad?: 'Alta' | 'Media' | 'Baja';
  especializaciones?: string[];
  pacientesHoy?: number;
  tiempoConsulta?: string;
}

const STORAGE_KEY = 'sigcao-admin-dashboard-data';

const API_BASE = 
      import.meta.env.VITE_API_URL || 
    'https://sigcao-admin.lemonrock-426a7f42.westus2.azurecontainerapps.io';

const API_ENDPOINTS = {
  dashboard: `${API_BASE}/api/admin/dashboard`,
  usuarios: `${API_BASE}/api/admin/usuarios`,
  usuariosCreate: `${API_BASE}/api/admin/usuarios/create`,
  usuariosID: (id: number) => `${API_BASE}/api/admin/usuarios/${id}`,
  usuariosUpdate: `${API_BASE}/api/admin/usuarios/update`,
  usuariosArchivar: (id: string) => `${API_BASE}/api/admin/usuarios/${id}/archivar`,
  usuariosAdministradores: `${API_BASE}/api/admin/usuarios/administradores`,
  usuariosAsesores: `${API_BASE}/api/admin/usuarios/asesores`,
  usuariosOptometristas: `${API_BASE}/api/admin/usuarios/optometristas`,
  usuariosTecnicos: `${API_BASE}/api/admin/usuarios/tecnicos`,
  inventario: `${API_BASE}/api/admin/inventario`,
  inventarioMovimientos: `${API_BASE}/api/admin/inventario/movimientos`,
  reportesOperativos: `${API_BASE}/api/admin/reportes/operativos`,
  configuracion: `${API_BASE}/api/admin/configuracion`,
  auditoria: `${API_BASE}/api/admin/auditoria`,
};

export function AdminDashboard({ role }: AdminDashboardProps) {
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [selectedSection, setSelectedSection] = useState<Section>('dashboard');
  const [sectionData, setSectionData] = useState<unknown | null>(null);
  const [sectionError, setSectionError] = useState<string | null>(null);
  const [isLoadingSection, setIsLoadingSection] = useState(false);

  const [users, setUsers] = useState<AdminUser[]>([]);
  const [userTab, setUserTab] = useState<UserManagementTab>('Todos');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'DISPONIBLE' | 'NO_DISPONIBLE' >('all');
  const [userSectionError, setUserSectionError] = useState<string | null>(null);
  const [usersLoading, setUsersLoading] = useState(false);

  const isAdminA1 = role === 'AdminA1';

  const userTabRoles: Record<UserManagementTab, AdminUser['role'][]> = {
    Todos: ['AdminA1', 'AdminA2', 'AsesorVentas', 'Optometrista', 'TecnicoBiselado'],
    Administradores: ['AdminA1', 'AdminA2'],
    Asesores: ['AsesorVentas'],
    Optometristas: ['Optometrista'],
    Técnicos: ['TecnicoBiselado'],
  };

  const availableUserTabs: UserManagementTab[] = isAdminA1
    ? ['Todos', 'Administradores', 'Asesores', 'Optometristas', 'Técnicos']
    : ['Todos', 'Asesores', 'Optometristas', 'Técnicos'];

  const roleLabelMap = {
    AdminA1: 'Administrador A1',
    AdminA2: 'Administrador A2',
    AsesorVentas: 'Asesor de Ventas',
    Optometrista: 'Optometrista',
    TecnicoBiselado: 'Técnico de Taller',
  } as const;

  const loadUsers = async () => {
    setUserSectionError(null);
    setUsersLoading(true);
    const { ok, status, body } = await apiFetch<Record<string, unknown>>(API_ENDPOINTS.usuarios, {
      method: 'GET',
    });
    setUsersLoading(false);

    if (!ok) {
      setUserSectionError(`No se pudo cargar usuarios (${status}).`);
      setUsers([]);
      return;
    }

    const bodyAny = body as any;
    let loadedUsers: AdminUser[] | null = null;

    if (Array.isArray(bodyAny)) {
      loadedUsers = bodyAny as AdminUser[];
    } else if (bodyAny && Array.isArray(bodyAny.usuarios)) {
      loadedUsers = bodyAny.usuarios as AdminUser[];
    } else if (bodyAny && Array.isArray(bodyAny.data)) {
      loadedUsers = bodyAny.data as AdminUser[];
    }

    if (!loadedUsers) {
      setUserSectionError('Respuesta de usuarios inesperada.');
      setUsers([]);
      return;
    }

    setUsers(loadedUsers);
  };

  const handleManageUsers = () => {
    setSelectedSection('usuarios');
    setUserTab('Todos');
    setSearchTerm('');
    setStatusFilter('all');
    loadUsers();
  };

  const filterUsers = (userList: AdminUser[]) => {
    const byRole = userList.filter((user) => userTabRoles[userTab].includes(user.role));

    return byRole.filter((user) => {
      const normalizedSearch = searchTerm.toLowerCase().trim();
      const matchesSearch =
        !normalizedSearch ||
        `${user.nombres} ${user.apellidos}`.toLowerCase().includes(normalizedSearch) ||
        user.email.toLowerCase().includes(normalizedSearch);

      const matchesStatus =
        statusFilter === 'all' ? true : user.estado === statusFilter;

      return matchesSearch && matchesStatus;
    });
  };

  const filteredUsers = filterUsers(users);

  const sectionUsersCount = availableUserTabs.reduce((acc, tab) => {
    const count = users.filter((user) => userTabRoles[tab].includes(user.role)).length;
    acc[tab] = count;
    return acc;
  }, {} as Record<UserManagementTab, number>);

  const createButtonLabel = () => {
    switch (userTab) {
      case 'Administradores':
        return '+ Nuevo Administrador';
      case 'Asesores':
        return '+ Nuevo Asesor de Ventas';
      case 'Optometristas':
        return '+ Nuevo Optometrista';
      case 'Técnicos':
        return '+ Nuevo Técnico de Taller';
      default:
        return '+ Nuevo Usuario';
    }
  };

  const selectedTabLabel = () => {
    switch (userTab) {
      case 'Administradores':
        return 'Administradores';
      case 'Asesores':
        return 'Asesores de Ventas';
      case 'Optometristas':
        return 'Optometristas';
      case 'Técnicos':
        return 'Técnicos de Taller';
      default:
        return 'Todos';
    }
  };

  const userTableHeaders = () => {
    if (userTab === 'Administradores') {
      return ['Nombre', 'Correo', 'Rol', 'Registro', 'Estado', 'Acciones'];
    }
    if (userTab === 'Asesores') {
      return ['Nombre', 'Correo', 'Teléfono', 'Registro', 'Estado', 'Ventas Mes', 'Clientes', 'Productividad', 'Acciones'];
    }
    if (userTab === 'Optometristas') {
      return ['Nombre', 'Correo', 'Teléfono', 'Registro', 'Estado', 'Especializaciones', 'Pacientes Hoy', 'Tiempo', 'Acciones'];
    }
    if (userTab === 'Técnicos') {
      return ['Nombre', 'Correo', 'Teléfono', 'Registro', 'Estado', 'Acciones'];
    }

    return ['Nombre', 'Correo', 'Rol', 'Registro', 'Estado', 'Acciones'];
  };

  const formatUserRow = (user: AdminUser) => {
    if (userTab === 'Administradores') {
      return [
        `${user.nombres} ${user.apellidos}`,
        user.email,
        roleLabelMap[user.role],
        user.fechaRegistro,
        user.estado,
      ];
    }

    if (userTab === 'Asesores') {
      return [
        `${user.nombres} ${user.apellidos}`,
        user.email,
        user.telefono ?? '-',
        user.fechaRegistro,
        user.estado,
        user.ventasMes ?? '-',
        user.clientesAtendidos?.toString() ?? '-',
        user.productividad ?? '-',
      ];
    }

    if (userTab === 'Optometristas') {
      return [
        `${user.nombres} ${user.apellidos}`,
        user.email,
        user.telefono ?? '-',
        user.fechaRegistro,
        user.estado,
        user.especializaciones?.join(', ') ?? '-',
        user.pacientesHoy?.toString() ?? '-',
        user.tiempoConsulta ?? '-',
      ];
    }

    if (userTab === 'Técnicos') {
      return [
        `${user.nombres} ${user.apellidos}`,
        user.email,
        user.telefono ?? '-',
        user.fechaRegistro,
        user.estado,
      ];
    }

    return [
      `${user.nombres} ${user.apellidos}`,
      user.email,
      roleLabelMap[user.role],
      user.fechaRegistro,
      user.estado,
    ];
  };

  const handleCreateUser = () => {
    console.log('Abrir formulario para:', createButtonLabel());
  };

  const handleAction = (action: string, user: AdminUser) => {
    console.log(`${action} usuario`, user);
  };

  const userStatusOptions = [
    { value: 'all', label: 'Todos' },
    { value: 'DISPONIBLE', label: 'Disponibles' },
    { value: 'NO_DISPONIBLE', label: 'No disponibles' },
    { value: 'MO_DISPONIBLE', label: 'MO_DISPONIBLE' },
  ];

  const selectedCreateButton = userTab === 'Administradores' ? 'Nuevo Administrador' : createButtonLabel();

  const renderUserSection = () => (
    <div className="min-h-screen bg-[#e8edf5] p-6">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-[#0a1f5c]">Gestión de Usuarios</h1>
            <p className="text-[#7a8ba6] mt-1">Módulo principal de gestión por rol y estado.</p>
          </div>
          <div className="flex flex-wrap gap-3 items-center">
            <Button variant="outline" onClick={() => setSelectedSection('dashboard')}>
              Volver al dashboard
            </Button>
            <Button onClick={handleCreateUser}>{selectedCreateButton}</Button>
          </div>
        </div>

        <Card className="p-6 mb-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap gap-2">
              {availableUserTabs.map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setUserTab(tab)}
                  className={`rounded-full border px-4 py-2 text-sm font-semibold transition ${
                    userTab === tab
                      ? 'bg-[#2952b3] text-white border-transparent'
                      : 'bg-white text-[#1a2e50] border-[#dce5f0] hover:border-[#2952b3]'
                  }`}
                >
                  {tab} ({sectionUsersCount[tab]})
                </button>
              ))}
            </div>
            <div className="grid w-full gap-3 sm:grid-cols-2 lg:w-auto">
              <Input
                placeholder="Buscar nombre o correo"
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
              />
              <Select
                options={userStatusOptions}
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value as typeof statusFilter)}
                placeholder="Estado"
              />
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="text-xl font-semibold text-[#0a1f5c]">{selectedTabLabel()}</h2>
              <p className="text-[#7a8ba6] mt-1">Usuarios filtrados: {filteredUsers.length}</p>
            </div>
            <div className="text-sm text-[#7a8ba6]">{userSectionError ? 'Este contenido se muestra con datos de ejemplo.' : 'Datos cargados desde el backend cuando esté disponible.'}</div>
          </div>
          {userSectionError && (
            <div className="mb-6 rounded-2xl bg-red-50 border border-red-200 p-4 text-sm text-red-700">
              {userSectionError}
            </div>
          )}
          {usersLoading ? (
            <p className="text-[#4a5e7a]">Cargando usuarios…</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full border-separate border-spacing-y-3">
                <thead>
                  <tr className="text-left text-sm uppercase text-[#7a8ba6]">
                    {userTableHeaders().map((header) => (
                      <th key={header} className="pb-3 pr-4 font-medium">{header}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.map((user) => (
                    <tr key={user.id} className="bg-white rounded-[20px] shadow-sm mb-3 align-top border border-[#e5e7eb]">
                      {formatUserRow(user).map((cell, index) => (
                        <td key={`${user.id}-${index}`} className="px-4 py-4 align-top text-sm text-[#1a2e50]">
                          {cell}
                        </td>
                      ))}
                      <td className="px-4 py-4 align-top space-x-2">
                        <Button variant="secondary" onClick={() => handleAction('Editar', user)}>Editar</Button>
                        <Button variant="secondary" onClick={() => handleAction('Ver detalle', user)}>Ver</Button>
                        <Button variant="secondary" onClick={() => handleAction('Eliminar', user)}>Eliminar</Button>
                      </td>
                    </tr>
                  ))}
                  {filteredUsers.length === 0 && (
                    <tr>
                      <td colSpan={userTableHeaders().length} className="px-4 py-6 text-sm text-[#4a5e7a]">
                        No se encontraron usuarios para estos filtros.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </div>
    </div>
  );

  const mockSalesData = [
    { label: 'Ventas Hoy', value: dashboardData?.ventasHoy ?? '', change: '', icon: DollarSign, color: 'text-green-600' },
    { label: 'Ventas Mes', value: dashboardData?.ventasMes ?? '', change: '', icon: TrendingUp, color: 'text-blue-600' },
    { label: 'Pacientes Hoy', value: dashboardData?.pacientesHoy ?? '', change: '', icon: Users, color: 'text-purple-600' },
    { label: 'Órdenes Activas', value: dashboardData?.ordenesActivas ?? '', change: '', icon: Package, color: 'text-orange-600' },
  ];

  const topSellers = [
    { name: '', sales: '', orders: '', medal: '🥇' },
    { name: '', sales: '', orders: '', medal: '🥈' },
    { name: '', sales: '', orders: '', medal: '🥉' },
  ];

  const topProducts = [
    { name: '', units: '', revenue: '' },
    { name: '', units: '', revenue: '' },
    { name: '', units: '', revenue: '' },
  ];

  const stockAlerts = [
    { product: '', current: '', min: '', status: '' },
    { product: '', current: '', min: '', status: '' },
  ];

  const teamMembers = [
    { name: '', role: '', patients: '', status: '' },
    { name: '', role: '', patients: '', status: '' },
    { name: '', role: '', orders: '', status: '' },
  ];

  useEffect(() => {
    const fetchDashboard = async () => {
      const { ok, status, body } = await apiFetch<Record<string, string>>(API_ENDPOINTS.dashboard, {
        method: 'GET',
      });

      if (!ok) {
        console.error('Error cargando dashboard:', status, body);
        return;
      }

      setDashboardData(body);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(body));
    };

    fetchDashboard();
  }, []);

  const openSection = async (section: Section, endpoint: string) => {
    setSelectedSection(section);
    setSectionData(null);
    setSectionError(null);
    setIsLoadingSection(true);

    const { ok, status, body } = await apiFetch<Record<string, unknown>>(endpoint, {
      method: 'GET',
    });

    setIsLoadingSection(false);

    if (!ok) {
      const payload = typeof body === 'object' && body !== null ? JSON.stringify(body, null, 2) : String(body);
      const errorMessage = `Error ${status}: ${payload || 'No se pudo cargar la sección.'}`;
      console.error(`Sección ${section} falló:`, status, body);
      setSectionError(errorMessage);
      setSectionData(body);
      return;
    }

    setSectionData(body);
  };

  const handleViewReports = () => openSection('reportes', API_ENDPOINTS.reportesOperativos);
  const handleConfiguracion = () => openSection('configuracion', API_ENDPOINTS.configuracion);
  const handleManageInventory = () => openSection('inventario', API_ENDPOINTS.inventario);

  if (selectedSection !== 'dashboard') {
    if (selectedSection === 'usuarios') {
      return renderUserSection();
    }

    const sectionTitles: Record<Section, string> = {
      dashboard: 'Dashboard Ejecutivo',
      reportes: 'Reportes Operativos',
      configuracion: 'Configuración del Sistema',
      inventario: 'Inventario',
      usuarios: 'Gestión de Usuarios',
    };

    return (
      <div className="min-h-screen bg-[#e8edf5] p-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-3xl font-bold text-[#0a1f5c]">{sectionTitles[selectedSection]}</h1>
              <p className="text-[#7a8ba6] mt-1">Gestión administrativa para tu rol</p>
            </div>
            <Button variant="outline" onClick={() => setSelectedSection('dashboard')}>
              Volver al dashboard
            </Button>
          </div>

          <Card className="p-6 mb-6">
            {isLoadingSection ? (
              <p className="text-[#4a5e7a]">Cargando información...</p>
            ) : sectionError ? (
              <div className="space-y-3">
                <p className="text-red-700 font-semibold">Error al cargar la sección</p>
                <pre className="whitespace-pre-wrap text-sm text-[#1a2e50]">{sectionError}</pre>
              </div>
            ) : sectionData ? (
              <pre className="whitespace-pre-wrap text-sm text-[#1a2e50]">{JSON.stringify(sectionData, null, 2)}</pre>
            ) : (
              <p className="text-[#4a5e7a]">Si el contenido no se carga, revisa la consola o el token de sesión.</p>
            )}
          </Card>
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
            <Button variant="outline" onClick={handleViewReports}>Ver Reportes</Button>
            {role === 'AdminA1' && (
              <Button onClick={handleConfiguracion}>
                <Settings className="w-5 h-5 mr-2" />
                Configuración
              </Button>
            )}
          </div>
        </div>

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
            <Button fullWidth variant="outline" onClick={handleManageInventory}>
              <Package className="w-5 h-5 mr-2" />
              Gestionar Inventario
            </Button>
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
            <Button fullWidth onClick={handleManageUsers}>
              <Users className="w-5 h-5 mr-2" />
              Gestionar Usuarios
            </Button>
          </Card>
        </div>
      </div>
    </div>
  );
}
