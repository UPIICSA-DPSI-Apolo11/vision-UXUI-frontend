import { useState, useEffect, useMemo, useCallback } from 'react';
import { Package, AlertTriangle, CheckCircle2, Clock, Wrench, X, AlertCircle } from 'lucide-react';
import { Card } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Select } from '../ui/Select';
import type { Order, Material, MermaRecord, WorkOrderDraft, TecnicoState, WorkOrderTask } from '../../types';

// ============================================================
// TIPOS INTERIORES
// ============================================================

interface WorkOrder extends Order, WorkOrderDraft {}

// ============================================================
// ESTADO INICIAL Y UTILIDADES
// ============================================================

const initialMaterials: Material[] = [
  { id: 'mat1', name: 'Mica Antirreflejante', type: 'Mica', category: 'Óptico', stockActual: 45, stockMinimo: 10 },
  { id: 'mat2', name: 'Mica Fotocromática', type: 'Mica', category: 'Óptico', stockActual: 32, stockMinimo: 10 },
  { id: 'mat3', name: 'Policarbonato', type: 'Mica', category: 'Óptico', stockActual: 28, stockMinimo: 15 },
  { id: 'mat4', name: 'Alto Índice 1.67', type: 'Mica', category: 'Óptico', stockActual: 18, stockMinimo: 8 },
  { id: 'mat5', name: 'Armazón Metal', type: 'Armazón', category: 'Marco', stockActual: 22, stockMinimo: 5 },
  { id: 'mat6', name: 'Armazón Acetato', type: 'Armazón', category: 'Marco', stockActual: 15, stockMinimo: 5 },
];

const initialOrders: WorkOrder[] = [
  {
    id: 'ord1',
    patientName: 'Ana García López',
    patientId: 'pat1',
    product: 'Micas progresivas',
    status: 'PENDIENTE_PAGO',
    priority: 'ALTA',
    date: new Date().toISOString(),
    paymentStatus: 'COMPLETO',
    paymentMethod: 'Tarjeta',
    finalTotal: 320,
    workshopNotes: 'Cliente con receta completa',
    paidAmount: 320,
    mermas: [],
  },
  {
    id: 'ord2',
    patientName: 'Luis Torres Martínez',
    patientId: 'pat2',
    product: 'Armazón + Micas antirreflejantes',
    status: 'PENDIENTE_PAGO',
    priority: 'MEDIA',
    date: new Date().toISOString(),
    paymentStatus: 'ANTICIPO',
    paymentMethod: 'Efectivo',
    finalTotal: 280,
    paidAmount: 140,
    workshopNotes: 'Esperar confirmación de acabado premium',
    mermas: [],
  },
  {
    id: 'ord3',
    patientName: 'Rosa Méndez Castillo',
    patientId: 'pat3',
    product: 'Micas fotocromáticas',
    status: 'PENDIENTE_PAGO',
    priority: 'ALTA',
    date: new Date().toISOString(),
    paymentStatus: 'COMPLETO',
    paymentMethod: 'Tarjeta',
    finalTotal: 290,
    paidAmount: 290,
    workshopNotes: 'Biselado a medida, cilindro negativo',
    mermas: [],
  },
];

const initialState: TecnicoState = {
  tecnicoStatus: 'LIBRE',
  orders: initialOrders,
  materials: initialMaterials,
  mermaRecords: [],
  completedOrders: [],
  notificationTasks: [],
};

// ============================================================
// FUNCIONES HELPER
// ============================================================

const loadState = (): TecnicoState => {
  const stored = localStorage.getItem('sigcao-tecnico-state-v1');
  return stored ? JSON.parse(stored) : initialState;
};

const nowString = (): string => {
  return new Date().toLocaleString('es-MX', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const createId = (prefix: string): string => {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
};

const priorityColorMap = (priority: string): string => {
  switch (priority) {
    case 'ALTA':
      return 'border-red-300 bg-red-50';
    case 'MEDIA':
      return 'border-yellow-300 bg-yellow-50';
    default:
      return 'border-gray-200 bg-gray-50';
  }
};

const getPriorityBadgeVariant = (priority: string): 'danger' | 'warning' | 'default' => {
  switch (priority) {
    case 'ALTA':
      return 'danger';
    case 'MEDIA':
      return 'warning';
    default:
      return 'default';
  }
};

const prioritizeOrders = (orders: WorkOrder[]): WorkOrder[] => {
  return [...orders].sort((a, b) => {
    const priorityOrder = { ALTA: 0, MEDIA: 1, BAJA: 2 };
    return (priorityOrder[a.priority as keyof typeof priorityOrder] || 3) -
           (priorityOrder[b.priority as keyof typeof priorityOrder] || 3);
  });
};

const toNumber = (value: any): number => {
  const num = Number(value);
  return isNaN(num) ? 0 : num;
};

// ============================================================
// COMPONENTE PRINCIPAL
// ============================================================

export function TecnicoBiseladoDashboard() {
  const [state, setState] = useState<TecnicoState>(loadState);
  const [selectedOrderId, setSelectedOrderId] = useState('');
  const [message, setMessage] = useState('');
  const [showMermaModal, setShowMermaModal] = useState(false);
  const [mermaForm, setMermaForm] = useState({
    materialName: '',
    materialType: '',
    quantityWasted: '',
    reason: 'Error_de_corte',
    otherReason: '',
  });

  // Guardar estado en localStorage
  useEffect(() => {
    localStorage.setItem('sigcao-tecnico-state-v1', JSON.stringify(state));
  }, [state]);

  // Auto-seleccionar primera orden pendiente
  useEffect(() => {
    const pendingOrders = state.orders.filter(o => o.status === 'PENDIENTE_PAGO' || o.status === 'EN_PROCESO');
    if (pendingOrders.length > 0 && !selectedOrderId) {
      setSelectedOrderId(pendingOrders[0].id);
    }
  }, [state.orders, selectedOrderId]);

  // Memos para cálculos
  const pendingOrders = useMemo(() => prioritizeOrders(state.orders.filter(o => o.status === 'PENDIENTE_PAGO')), [state.orders]);
  const inProcessOrders = useMemo(() => state.orders.filter(o => o.status === 'EN_PROCESO'), [state.orders]);
  const completedToday = useMemo(() => state.completedOrders.length, [state.completedOrders]);
  const currentOrder = useMemo(() => state.orders.find(o => o.id === selectedOrderId), [state.orders, selectedOrderId]);
  const lowStockMaterials = useMemo(
    () => state.materials.filter(m => m.stockActual <= m.stockMinimo),
    [state.materials]
  );

  // ============================================================
  // FUNCIONES DE NEGOCIO
  // ============================================================

  const startManufacturing = useCallback((orderId: string) => {
    setState(prev => ({
      ...prev,
      orders: prev.orders.map(o =>
        o.id === orderId
          ? { ...o, status: 'EN_PROCESO' as const, startedAt: new Date().toISOString() }
          : o
      ),
      tecnicoStatus: 'OCUPADO',
    }));
    setMessage(`✓ Fabricación iniciada para ${currentOrder?.patientName || ''}`);
    setTimeout(() => setMessage(''), 5000);
  }, [currentOrder?.patientName]);

  const recordMerma = useCallback(() => {
    if (!selectedOrderId || !mermaForm.materialName || !mermaForm.quantityWasted) {
      setMessage('⚠ Completa todos los campos de la merma');
      return;
    }

    const newMerma: MermaRecord = {
      id: createId('merma'),
      workOrderId: selectedOrderId,
      materialName: mermaForm.materialName,
      materialType: mermaForm.materialType,
      quantityWasted: toNumber(mermaForm.quantityWasted),
      reason: mermaForm.reason as any,
      otherReason: mermaForm.otherReason || undefined,
      recordedAt: nowString(),
    };

    setState(prev => {
      const newState = { ...prev };
      newState.orders = prev.orders.map(o =>
        o.id === selectedOrderId
          ? { ...o, mermas: [...(o.mermas || []), newMerma] }
          : o
      );
      newState.mermaRecords = [...prev.mermaRecords, newMerma];

      // Actualizar inventario
      newState.materials = prev.materials.map(m =>
        m.name === mermaForm.materialName
          ? { ...m, stockActual: Math.max(0, m.stockActual - toNumber(mermaForm.quantityWasted)) }
          : m
      );

      // Verificar stock bajo
      const updated = newState.materials.find(m => m.name === mermaForm.materialName);
      if (updated && updated.stockActual <= updated.stockMinimo) {
        setMessage(`⚠ ALERTA: Stock de ${mermaForm.materialName} por debajo del mínimo (${updated.stockActual} / ${updated.stockMinimo})`);
      }

      return newState;
    });

    setMermaForm({ materialName: '', materialType: '', quantityWasted: '', reason: 'Error_de_corte', otherReason: '' });
    setShowMermaModal(false);
    setTimeout(() => setMessage(''), 5000);
  }, [selectedOrderId, mermaForm]);

  const finishManufacturing = useCallback((orderId: string) => {
    const order = state.orders.find(o => o.id === orderId);
    if (!order) return;

    setState(prev => {
      const completed = { ...order, status: 'LISTO_PARA_ENTREGA' as const, finishedAt: new Date().toISOString() };
      const newTask: WorkOrderTask = {
        id: createId('task'),
        patientId: order.patientId || '',
        patientName: order.patientName,
        orderId: order.id,
        createdAt: nowString(),
        message: `Producto listo para entrega: ${order.product}`,
      };

      return {
        ...prev,
        orders: prev.orders.filter(o => o.id !== orderId),
        completedOrders: [...prev.completedOrders, completed],
        notificationTasks: [...prev.notificationTasks, newTask],
        tecnicoStatus: 'LIBRE',
      };
    });

    setMessage(`✓ Fabricación terminada para ${order.patientName}`);
    setTimeout(() => setMessage(''), 5000);
  }, [state.orders]);

  // ============================================================
  // RENDER
  // ============================================================

  return (
    <div className="min-h-screen bg-[#e8edf5] p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-[#0a1f5c]">Panel de Técnico de Taller</h1>
            <div className="flex items-center gap-3 mt-2">
              <p className="text-[#7a8ba6]">Estado del técnico:</p>
              <Badge variant={state.tecnicoStatus === 'LIBRE' ? 'success' : state.tecnicoStatus === 'OCUPADO' ? 'warning' : 'default'}>
                {state.tecnicoStatus}
              </Badge>
            </div>
          </div>
          <Button onClick={() => setShowMermaModal(true)} variant="outline">
            <AlertTriangle className="w-5 h-5 mr-2" />
            Registrar Merma
          </Button>
        </div>

        {/* Mensaje */}
        {message && (
          <Card className="mb-6 p-4 bg-blue-50 border border-blue-200">
            <p className="text-[#0a1f5c]">{message}</p>
          </Card>
        )}

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[#7a8ba6] text-sm">Órdenes Pendientes</p>
                <p className="text-3xl font-bold text-[#0a1f5c] mt-2">{pendingOrders.length}</p>
              </div>
              <Clock className="w-12 h-12 text-orange-600" />
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[#7a8ba6] text-sm">En Proceso</p>
                <p className="text-3xl font-bold text-[#0a1f5c] mt-2">{inProcessOrders.length}</p>
              </div>
              <Wrench className="w-12 h-12 text-blue-600" />
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[#7a8ba6] text-sm">Completadas Hoy</p>
                <p className="text-3xl font-bold text-[#0a1f5c] mt-2">{completedToday}</p>
              </div>
              <CheckCircle2 className="w-12 h-12 text-green-600" />
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[#7a8ba6] text-sm">Stock Bajo</p>
                <p className="text-3xl font-bold text-[#0a1f5c] mt-2">{lowStockMaterials.length}</p>
              </div>
              <AlertCircle className="w-12 h-12 text-red-600" />
            </div>
          </Card>
        </div>

        {/* Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {/* Órdenes Pendientes */}
          <Card className="p-6 lg:col-span-1">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-[#0a1f5c]">Órdenes Pendientes</h2>
              <Package className="w-6 h-6 text-[#2952b3]" />
            </div>
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {pendingOrders.length === 0 ? (
                <p className="text-[#7a8ba6] text-sm">No hay órdenes pendientes</p>
              ) : (
                pendingOrders.map(order => (
                  <div
                    key={order.id}
                    onClick={() => setSelectedOrderId(order.id)}
                    className={`p-4 bg-white rounded-xl border-2 cursor-pointer transition ${
                      selectedOrderId === order.id ? 'border-[#2952b3] bg-blue-50' : priorityColorMap(order.priority)
                    }`}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex-1">
                        <p className="font-semibold text-[#1a2e50] text-sm">{order.patientName}</p>
                        <p className="text-xs text-[#7a8ba6] mt-1">{order.product}</p>
                      </div>
                      <Badge variant={getPriorityBadgeVariant(order.priority)}>
                        {order.priority}
                      </Badge>
                    </div>
                    <p className="text-xs text-[#8da0ba]">Pago: {order.paymentStatus}</p>
                  </div>
                ))
              )}
            </div>
          </Card>

          {/* Detalles de Orden Seleccionada */}
          <Card className="p-6 lg:col-span-2">
            <h2 className="text-xl font-semibold text-[#0a1f5c] mb-6">
              {currentOrder ? 'Detalles de Orden' : 'Selecciona una orden'}
            </h2>
            {currentOrder ? (
              <div className="space-y-6">
                {/* Datos del paciente */}
                <div className="border-b border-[#dce5f0] pb-4">
                  <p className="text-sm text-[#7a8ba6] mb-2">Información del Paciente</p>
                  <div className="space-y-2">
                    <p className="font-semibold text-[#1a2e50]">{currentOrder.patientName}</p>
                    <p className="text-sm text-[#7a8ba6]">Producto: {currentOrder.product}</p>
                    <p className="text-sm text-[#7a8ba6]">Total: ${currentOrder.finalTotal || 0}</p>
                    <p className="text-sm text-[#8da0ba]">Notas: {currentOrder.workshopNotes || 'Sin notas'}</p>
                  </div>
                </div>

                {/* Estado de fabricación */}
                {currentOrder.status === 'EN_PROCESO' && (
                  <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
                    <p className="text-sm font-semibold text-[#0a1f5c] mb-3">Fabricación en Proceso</p>
                    <div className="space-y-3">
                      <div>
                        <p className="text-xs text-[#7a8ba6]">Iniciada:</p>
                        <p className="text-sm text-[#1a2e50]">{currentOrder.startedAt ? new Date(currentOrder.startedAt).toLocaleString('es-MX') : 'N/A'}</p>
                      </div>
                      <div>
                        <p className="text-xs text-[#7a8ba6]">Mermas Registradas: {currentOrder.mermas?.length || 0}</p>
                      </div>
                      {currentOrder.mermas && currentOrder.mermas.length > 0 && (
                        <div className="bg-white p-3 rounded-lg text-xs space-y-1">
                          {currentOrder.mermas.map((m, i) => (
                            <p key={i} className="text-[#7a8ba6]">
                              • {m.materialName}: {m.quantityWasted}x ({m.reason.replace(/_/g, ' ')})
                            </p>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Botones de acción */}
                <div className="flex gap-3">
                  {currentOrder.status === 'PENDIENTE_PAGO' && (
                    <Button fullWidth onClick={() => startManufacturing(currentOrder.id)}>
                      <Wrench className="w-4 h-4 mr-2" />
                      Iniciar Fabricación
                    </Button>
                  )}
                  {currentOrder.status === 'EN_PROCESO' && (
                    <Button fullWidth variant="secondary" onClick={() => finishManufacturing(currentOrder.id)}>
                      <CheckCircle2 className="w-4 h-4 mr-2" />
                      Marcar como Terminada
                    </Button>
                  )}
                </div>
              </div>
            ) : (
              <p className="text-[#7a8ba6]">Selecciona una orden de la lista para ver detalles</p>
            )}
          </Card>
        </div>

        {/* En Proceso y Historial */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* En Proceso */}
          <Card className="p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-[#0a1f5c]">En Proceso</h2>
              <Wrench className="w-6 h-6 text-[#2952b3]" />
            </div>
            {inProcessOrders.length === 0 ? (
              <p className="text-[#7a8ba6] text-sm">No hay órdenes en proceso</p>
            ) : (
              <div className="space-y-3">
                {inProcessOrders.map(order => (
                  <div key={order.id} className="p-4 bg-white rounded-xl border-2 border-blue-300">
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex-1">
                        <p className="font-semibold text-[#1a2e50] text-sm">{order.patientName}</p>
                        <p className="text-xs text-[#7a8ba6] mt-1">{order.product}</p>
                        {order.startedAt && (
                          <p className="text-xs text-[#8da0ba] mt-1">
                            Iniciada: {new Date(order.startedAt).toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' })}
                          </p>
                        )}
                      </div>
                      <Badge variant="warning">EN PROCESO</Badge>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>

          {/* Completadas Hoy */}
          <Card className="p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-[#0a1f5c]">Completadas Hoy</h2>
              <CheckCircle2 className="w-6 h-6 text-green-600" />
            </div>
            {state.completedOrders.length === 0 ? (
              <p className="text-[#7a8ba6] text-sm">No hay órdenes completadas</p>
            ) : (
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {state.completedOrders.map(order => (
                  <div key={order.id} className="p-4 bg-white rounded-xl border border-[#dce5f0]">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <p className="font-medium text-[#1a2e50] text-sm">{order.patientName}</p>
                        <p className="text-xs text-[#7a8ba6] mt-1">{order.product}</p>
                        {order.finishedAt && (
                          <p className="text-xs text-[#8da0ba] mt-1">
                            Terminada: {new Date(order.finishedAt).toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' })}
                          </p>
                        )}
                      </div>
                      <Badge variant="success">✓</Badge>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>

        {/* Inventario */}
        <Card className="p-6 mt-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-[#0a1f5c]">Estado de Inventario</h2>
            <Package className="w-6 h-6 text-[#2952b3]" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {state.materials.map(material => (
              <div
                key={material.id}
                className={`p-4 rounded-xl border-2 ${
                  material.stockActual <= material.stockMinimo ? 'border-red-300 bg-red-50' : 'border-[#dce5f0] bg-white'
                }`}
              >
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <p className="font-semibold text-[#1a2e50] text-sm">{material.name}</p>
                    <p className="text-xs text-[#7a8ba6]">{material.type}</p>
                  </div>
                  {material.stockActual <= material.stockMinimo && (
                    <AlertTriangle className="w-4 h-4 text-red-600" />
                  )}
                </div>
                <div className="mt-3 pt-3 border-t border-[#dce5f0]">
                  <p className="text-xs text-[#7a8ba6]">Stock: {material.stockActual} / {material.stockMinimo}</p>
                  <div className="w-full bg-gray-200 rounded-full h-2 mt-1">
                    <div
                      className={`h-2 rounded-full ${material.stockActual <= material.stockMinimo ? 'bg-red-500' : 'bg-green-500'}`}
                      style={{ width: `${Math.min((material.stockActual / (material.stockMinimo * 2)) * 100, 100)}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Modal Merma */}
      {showMermaModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <Card className="w-full max-w-md p-6 relative">
            <button
              onClick={() => setShowMermaModal(false)}
              className="absolute top-4 right-4 text-[#7a8ba6] hover:text-[#1a2e50]"
            >
              <X className="w-6 h-6" />
            </button>

            <h3 className="text-xl font-semibold text-[#0a1f5c] mb-4">Registrar Merma</h3>

            <div className="space-y-4">
              <div>
                <label className="text-sm text-[#7a8ba6] mb-1 block">Orden</label>
                <Select
                  value={selectedOrderId}
                  onChange={e => setSelectedOrderId(e.target.value)}
                  options={state.orders
                    .filter(o => o.status === 'EN_PROCESO')
                    .map(o => ({ value: o.id, label: o.patientName }))}
                />
              </div>

              <div>
                <label className="text-sm text-[#7a8ba6] mb-1 block">Material</label>
                <Select
                  value={mermaForm.materialName}
                  onChange={e => {
                    const material = state.materials.find(m => m.name === e.target.value);
                    setMermaForm({
                      ...mermaForm,
                      materialName: e.target.value,
                      materialType: material?.type || '',
                    });
                  }}
                  options={state.materials.map(m => ({ value: m.name, label: `${m.name} (${m.stockActual})` }))}
                />
              </div>

              <div>
                <label className="text-sm text-[#7a8ba6] mb-1 block">Cantidad Desperdiciada</label>
                <Input
                  type="number"
                  value={mermaForm.quantityWasted}
                  onChange={e => setMermaForm({ ...mermaForm, quantityWasted: e.target.value })}
                  placeholder="0"
                />
              </div>

              <div>
                <label className="text-sm text-[#7a8ba6] mb-1 block">Motivo</label>
                <Select
                  value={mermaForm.reason}
                  onChange={e => setMermaForm({ ...mermaForm, reason: e.target.value as any })}
                  options={[
                    { value: 'Error_de_corte', label: 'Error de corte' },
                    { value: 'Material_defectuoso', label: 'Material defectuoso' },
                    { value: 'Rotura_accidental', label: 'Rotura accidental' },
                    { value: 'Otro', label: 'Otro' },
                  ]}
                />
              </div>

              {(mermaForm.reason as string) === 'Otro' && (
                <div>
                  <label className="text-sm text-[#7a8ba6] mb-1 block">Especificar</label>
                  <Input
                    value={mermaForm.otherReason}
                    onChange={e => setMermaForm({ ...mermaForm, otherReason: e.target.value })}
                    placeholder="Describe el motivo"
                  />
                </div>
              )}

              <div className="flex gap-3 pt-4">
                <Button fullWidth variant="secondary" onClick={() => setShowMermaModal(false)}>
                  Cancelar
                </Button>
                <Button fullWidth onClick={recordMerma}>
                  Registrar
                </Button>
              </div>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
