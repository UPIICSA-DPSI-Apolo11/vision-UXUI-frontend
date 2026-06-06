import { useState, useEffect, useMemo, useCallback } from 'react';
import { Package, AlertTriangle, CheckCircle2, Clock, Wrench, X, AlertCircle } from 'lucide-react';
import { Card } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Select } from '../ui/Select';
import type { Order, Material, MermaRecord, WorkOrderDraft, TecnicoState, WorkOrderTask } from '../../types';

const API_BASE_URL =
  'https://sigcao-taller-biselador.lemonrock-426a7f42.westus2.azurecontainerapps.io/api/taller/ordenes';

interface OrdenTrabajoBackend {
  idOrden: number;
  idVenta: number;
  idExamen: number;
  idTecnico?: number | null;
  estadoTaller: string;
  prioridad?: number | null;
  fechaInicio?: string | null;
  fechaTermino?: string | null;
  fechaEntrega?: string | null;
  comentarios?: string | null;
}

interface MensajeResponse {
  mensaje: string;
}

interface WorkOrder extends Order, WorkOrderDraft {
  backendId?: number;
  idVenta?: number;
  idExamen?: number;
  idTecnico?: number | null;
  estadoTallerBackend?: string;
}

type BackendStep = 'SIN_ORDEN' | 'DETALLE_CARGADO' | 'FABRICACION_INICIADA' | 'MERMA_REGISTRADA';

const initialMaterials: Material[] = [
  { id: 'mat1', name: 'Mica Antirreflejante', type: 'Mica', category: 'Óptico', stockActual: 45, stockMinimo: 10 },
  { id: 'mat2', name: 'Mica Fotocromática', type: 'Mica', category: 'Óptico', stockActual: 32, stockMinimo: 10 },
  { id: 'mat3', name: 'Policarbonato', type: 'Mica', category: 'Óptico', stockActual: 28, stockMinimo: 15 },
  { id: 'mat4', name: 'Alto Índice 1.67', type: 'Mica', category: 'Óptico', stockActual: 18, stockMinimo: 8 },
  { id: 'mat5', name: 'Armazón Metal', type: 'Armazón', category: 'Marco', stockActual: 22, stockMinimo: 5 },
  { id: 'mat6', name: 'Armazón Acetato', type: 'Armazón', category: 'Marco', stockActual: 15, stockMinimo: 5 },
];

const initialState: TecnicoState = {
  tecnicoStatus: 'LIBRE',
  orders: [],
  materials: initialMaterials,
  mermaRecords: [],
  completedOrders: [],
  notificationTasks: [],
};

const loadState = (): TecnicoState => {
  const stored = localStorage.getItem('sigcao-tecnico-state-v1');

  if (!stored) {
    return initialState;
  }

  try {
    const parsed = JSON.parse(stored);
    return {
      ...initialState,
      ...parsed,
      orders: [],
    };
  } catch {
    return initialState;
  }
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
  return `${prefix}-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
};

const soloNumeros = (value: string): string => {
  return value.replace(/\D/g, '');
};

const toNumber = (value: unknown): number => {
  const num = Number(value);
  return Number.isNaN(num) ? 0 : num;
};

const prioridadTexto = (prioridad?: number | null): 'ALTA' | 'MEDIA' | 'BAJA' => {
  if (prioridad === 1) return 'ALTA';
  if (prioridad === 2) return 'MEDIA';
  return 'BAJA';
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

const mapBackendStatusToFrontend = (estado: string): any => {
  if (estado === 'EN_PROCESO') return 'EN_PROCESO';
  if (estado === 'COMPLETADO') return 'LISTO_PARA_ENTREGA';
  return 'PENDIENTE_PAGO';
};

const mapBackendToWorkOrder = (orden: OrdenTrabajoBackend): WorkOrder => {
  const prioridad = prioridadTexto(orden.prioridad);

  return {
    id: String(orden.idOrden),
    backendId: orden.idOrden,
    idVenta: orden.idVenta,
    idExamen: orden.idExamen,
    idTecnico: orden.idTecnico ?? null,
    estadoTallerBackend: orden.estadoTaller,

    patientName: `Orden #${orden.idOrden}`,
    patientId: String(orden.idExamen),
    product: `Venta #${orden.idVenta} | Examen #${orden.idExamen}`,
    status: mapBackendStatusToFrontend(orden.estadoTaller),
    priority: prioridad as any,
    date: orden.fechaInicio || new Date().toISOString(),

    paymentStatus: 'ANTICIPO' as any,
    paymentMethod: 'EFECTIVO' as any,
    finalTotal: 0,
    paidAmount: 0,

    workshopNotes: orden.comentarios || 'Sin comentarios',
    startedAt: orden.fechaInicio || undefined,
    finishedAt: orden.fechaTermino || undefined,
    mermas: [],
  } as WorkOrder;
};

const getErrorMessage = async (response: Response, fallback: string): Promise<string> => {
  try {
    const text = await response.text();

    if (!text) return fallback;

    try {
      const json = JSON.parse(text);
      return json.mensaje || json.message || fallback;
    } catch {
      return text;
    }
  } catch {
    return fallback;
  }
};

const obtenerOrdenesTrabajo = async (): Promise<OrdenTrabajoBackend[]> => {
  const response = await fetch(API_BASE_URL);

  if (!response.ok) {
    throw new Error(await getErrorMessage(response, 'Error al obtener órdenes de trabajo'));
  }

  return response.json();
};

const obtenerOrdenPorId = async (idOrden: number): Promise<OrdenTrabajoBackend> => {
  const response = await fetch(`${API_BASE_URL}/${idOrden}`);

  if (!response.ok) {
    throw new Error(await getErrorMessage(response, 'Error al obtener detalle de la orden'));
  }

  return response.json();
};

const iniciarFabricacionBackend = async (idOrden: number, idTecnico: number): Promise<MensajeResponse> => {
  const response = await fetch(`${API_BASE_URL}/${idOrden}/iniciar-fabricacion`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ idTecnico }),
  });

  if (!response.ok) {
    throw new Error(await getErrorMessage(response, 'Error al iniciar fabricación'));
  }

  return response.json();
};

const registrarMermaBackend = async (idOrden: number, idTecnico: number): Promise<MensajeResponse> => {
  const response = await fetch(`${API_BASE_URL}/${idOrden}/registrar-merma`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ idTecnico }),
  });

  if (!response.ok) {
    throw new Error(await getErrorMessage(response, 'Error al registrar merma'));
  }

  return response.json();
};

const completarOrdenBackend = async (idOrden: number): Promise<MensajeResponse> => {
  const response = await fetch(`${API_BASE_URL}/${idOrden}/completar`, {
    method: 'PUT',
  });

  if (!response.ok) {
    throw new Error(await getErrorMessage(response, 'Error al completar orden'));
  }

  return response.json();
};

export function TecnicoBiseladoDashboard() {
  const [state, setState] = useState<TecnicoState>(loadState);
  const [selectedOrderId, setSelectedOrderId] = useState('');
  const [message, setMessage] = useState('');
  const [showMermaModal, setShowMermaModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [idTecnico, setIdTecnico] = useState('');
  const [backendStep, setBackendStep] = useState<BackendStep>('SIN_ORDEN');
  const [mermaRegistradaOrdenId, setMermaRegistradaOrdenId] = useState('');
  const [mermaForm, setMermaForm] = useState({
    materialName: '',
    materialType: '',
    quantityWasted: '',
    reason: 'Error_de_corte',
    otherReason: '',
  });

  useEffect(() => {
    localStorage.setItem('sigcao-tecnico-state-v1', JSON.stringify(state));
  }, [state]);

  const pendingOrders = useMemo(
    () => state.orders.filter(o => o.status === 'PENDIENTE_PAGO') as WorkOrder[],
    [state.orders]
  );

  const inProcessOrders = useMemo(
    () => state.orders.filter(o => o.status === 'EN_PROCESO') as WorkOrder[],
    [state.orders]
  );

  const completedToday = useMemo(() => state.completedOrders.length, [state.completedOrders]);

  const currentOrder = useMemo(
    () => state.orders.find(o => o.id === selectedOrderId) as WorkOrder | undefined,
    [state.orders, selectedOrderId]
  );

  const lowStockMaterials = useMemo(
    () => state.materials.filter(m => m.stockActual <= m.stockMinimo),
    [state.materials]
  );

  const mostrarMensaje = useCallback((text: string) => {
    setMessage(text);
    setTimeout(() => setMessage(''), 5000);
  }, []);

  const cargarOrdenesTrabajo = useCallback(async () => {
    try {
      setLoading(true);
      setBackendStep('SIN_ORDEN');
      setSelectedOrderId('');
      setMermaRegistradaOrdenId('');

      const data = await obtenerOrdenesTrabajo();
      const mappedOrders = data.map(mapBackendToWorkOrder);

      setState(prev => ({
        ...prev,
        orders: mappedOrders.filter(o => o.status !== 'LISTO_PARA_ENTREGA') as any,
        completedOrders: [
          ...prev.completedOrders,
          ...(mappedOrders.filter(o => o.status === 'LISTO_PARA_ENTREGA') as any),
        ],
      }));

      mostrarMensaje('✓ Órdenes de trabajo cargadas correctamente');
    } catch (error) {
      mostrarMensaje(`❌ ${error instanceof Error ? error.message : 'Error al cargar órdenes'}`);
    } finally {
      setLoading(false);
    }
  }, [mostrarMensaje]);

  const seleccionarOrden = useCallback(async (order: WorkOrder) => {
    if (!order.backendId) {
      mostrarMensaje('⚠ Esta orden no tiene ID de backend');
      return;
    }

    try {
      setLoading(true);
      const data = await obtenerOrdenPorId(order.backendId);
      const mappedOrder = mapBackendToWorkOrder(data);

      setState(prev => ({
        ...prev,
        orders: prev.orders.map(o => (o.id === mappedOrder.id ? mappedOrder : o)) as any,
      }));

      setSelectedOrderId(mappedOrder.id);
      setBackendStep(mappedOrder.status === 'EN_PROCESO' ? 'FABRICACION_INICIADA' : 'DETALLE_CARGADO');
      setMermaRegistradaOrdenId('');
      mostrarMensaje('✓ Detalle de orden cargado correctamente');
    } catch (error) {
      mostrarMensaje(`❌ ${error instanceof Error ? error.message : 'Error al obtener detalle'}`);
    } finally {
      setLoading(false);
    }
  }, [mostrarMensaje]);

  const iniciarFabricacion = useCallback(async () => {
    if (!currentOrder?.backendId) {
      mostrarMensaje('⚠ Primero selecciona una orden');
      return;
    }

    if (currentOrder.status !== 'PENDIENTE_PAGO') {
      mostrarMensaje('⚠ Solo puedes iniciar fabricación de órdenes pendientes');
      return;
    }

    if (!idTecnico || toNumber(idTecnico) <= 0) {
      mostrarMensaje('⚠ Ingresa un ID de técnico válido');
      return;
    }

    try {
      setLoading(true);
      const response = await iniciarFabricacionBackend(currentOrder.backendId, toNumber(idTecnico));
      const updatedOrder = await obtenerOrdenPorId(currentOrder.backendId);
      const mappedOrder = mapBackendToWorkOrder(updatedOrder);

      setState(prev => ({
        ...prev,
        tecnicoStatus: 'OCUPADO',
        orders: prev.orders.map(o => (o.id === mappedOrder.id ? mappedOrder : o)) as any,
      }));

      setBackendStep('FABRICACION_INICIADA');
      mostrarMensaje(`✓ ${response.mensaje || 'Fabricación iniciada correctamente'}`);
    } catch (error) {
      mostrarMensaje(`❌ ${error instanceof Error ? error.message : 'Error al iniciar fabricación'}`);
    } finally {
      setLoading(false);
    }
  }, [currentOrder, idTecnico, mostrarMensaje]);

  const abrirModalMerma = useCallback(() => {
    if (!currentOrder) {
      mostrarMensaje('⚠ Primero selecciona una orden');
      return;
    }

    if (currentOrder.status !== 'EN_PROCESO') {
      mostrarMensaje('⚠ Primero debes iniciar la fabricación');
      return;
    }

    setShowMermaModal(true);
  }, [currentOrder, mostrarMensaje]);

  const registrarMerma = useCallback(async () => {
    if (!currentOrder?.backendId) {
      mostrarMensaje('⚠ Primero selecciona una orden');
      return;
    }

    if (currentOrder.status !== 'EN_PROCESO') {
      mostrarMensaje('⚠ Primero debes iniciar la fabricación');
      return;
    }

    if (!idTecnico || toNumber(idTecnico) <= 0) {
      mostrarMensaje('⚠ Ingresa un ID de técnico válido');
      return;
    }

    if (!mermaForm.materialName || !mermaForm.quantityWasted || toNumber(mermaForm.quantityWasted) <= 0) {
      mostrarMensaje('⚠ Completa material y cantidad de merma');
      return;
    }

    if (mermaForm.reason === 'Otro' && !mermaForm.otherReason.trim()) {
      mostrarMensaje('⚠ Especifica el motivo de la merma');
      return;
    }

    try {
      setLoading(true);
      const response = await registrarMermaBackend(currentOrder.backendId, toNumber(idTecnico));

      const newMerma: MermaRecord = {
        id: createId('merma'),
        workOrderId: currentOrder.id,
        materialName: mermaForm.materialName,
        materialType: mermaForm.materialType,
        quantityWasted: toNumber(mermaForm.quantityWasted),
        reason: mermaForm.reason as any,
        otherReason: mermaForm.otherReason || undefined,
        recordedAt: nowString(),
      } as MermaRecord;

      setState(prev => {
        return {
          ...prev,
          orders: prev.orders.map(o =>
            o.id === currentOrder.id
              ? { ...(o as any), mermas: [...(((o as any).mermas || []) as MermaRecord[]), newMerma] }
              : o
          ) as any,
          mermaRecords: [...prev.mermaRecords, newMerma],
          materials: prev.materials.map(m =>
            m.name === mermaForm.materialName
              ? { ...m, stockActual: Math.max(0, m.stockActual - toNumber(mermaForm.quantityWasted)) }
              : m
          ),
        };
      });

      setBackendStep('MERMA_REGISTRADA');
      setMermaRegistradaOrdenId(currentOrder.id);
      setMermaForm({
        materialName: '',
        materialType: '',
        quantityWasted: '',
        reason: 'Error_de_corte',
        otherReason: '',
      });
      setShowMermaModal(false);

      mostrarMensaje(`✓ ${response.mensaje || 'Merma registrada correctamente'}`);
    } catch (error) {
      mostrarMensaje(`❌ ${error instanceof Error ? error.message : 'Error al registrar merma'}`);
    } finally {
      setLoading(false);
    }
  }, [currentOrder, idTecnico, mermaForm, mostrarMensaje]);

  const completarOrden = useCallback(async () => {
    if (!currentOrder?.backendId) {
      mostrarMensaje('⚠ Primero selecciona una orden');
      return;
    }

    if (currentOrder.status !== 'EN_PROCESO') {
      mostrarMensaje('⚠ Primero debes iniciar la fabricación');
      return;
    }

    if (mermaRegistradaOrdenId !== currentOrder.id) {
      mostrarMensaje('⚠ Primero debes registrar la merma');
      return;
    }

    try {
      setLoading(true);
      const response = await completarOrdenBackend(currentOrder.backendId);

      const completed = {
        ...currentOrder,
        status: 'LISTO_PARA_ENTREGA',
        finishedAt: new Date().toISOString(),
      } as any;

      const newTask: WorkOrderTask = {
        id: createId('task'),
        patientId: currentOrder.patientId || '',
        patientName: currentOrder.patientName,
        orderId: currentOrder.id,
        createdAt: nowString(),
        message: `Producto listo para entrega: ${currentOrder.product}`,
      } as WorkOrderTask;

      setState(prev => ({
        ...prev,
        tecnicoStatus: 'LIBRE',
        orders: prev.orders.filter(o => o.id !== currentOrder.id),
        completedOrders: [...prev.completedOrders, completed],
        notificationTasks: [...prev.notificationTasks, newTask],
      }));

      setSelectedOrderId('');
      setBackendStep('SIN_ORDEN');
      setMermaRegistradaOrdenId('');

      mostrarMensaje(`✓ ${response.mensaje || 'Orden completada correctamente'}`);
    } catch (error) {
      mostrarMensaje(`❌ ${error instanceof Error ? error.message : 'Error al completar orden'}`);
    } finally {
      setLoading(false);
    }
  }, [currentOrder, mermaRegistradaOrdenId, mostrarMensaje]);

  const resetLocalData = useCallback(() => {
    localStorage.removeItem('sigcao-tecnico-state-v1');
    setState(initialState);
    setSelectedOrderId('');
    setBackendStep('SIN_ORDEN');
    setMermaRegistradaOrdenId('');
    mostrarMensaje('✓ Datos locales reiniciados');
  }, [mostrarMensaje]);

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

          <div className="flex gap-3">
            <Button onClick={cargarOrdenesTrabajo} disabled={loading}>
              <Package className="w-5 h-5 mr-2" />
              {loading ? 'Cargando...' : 'Obtener Órdenes'}
            </Button>

            <Button onClick={abrirModalMerma} variant="outline" disabled={!currentOrder || currentOrder.status !== 'EN_PROCESO' || loading}>
              <AlertTriangle className="w-5 h-5 mr-2" />
              Registrar Merma
            </Button>
          </div>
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

            <div className="mb-4">
              <Button fullWidth onClick={cargarOrdenesTrabajo} disabled={loading}>
                <Package className="w-4 h-4 mr-2" />
                {loading ? 'Cargando...' : 'Consultar órdenes de trabajo'}
              </Button>
            </div>

            <div className="space-y-3 max-h-96 overflow-y-auto">
              {pendingOrders.length === 0 ? (
                <p className="text-[#7a8ba6] text-sm">No hay órdenes pendientes cargadas</p>
              ) : (
                pendingOrders.map(order => (
                  <div
                    key={order.id}
                    onClick={() => seleccionarOrden(order)}
                    className={`p-4 bg-white rounded-xl border-2 cursor-pointer transition ${selectedOrderId === order.id ? 'border-[#2952b3] bg-blue-50' : priorityColorMap(order.priority)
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
                    <p className="text-xs text-[#8da0ba]">Estado: {order.estadoTallerBackend || order.status}</p>
                    <p className="text-xs text-[#8da0ba]">Pago: {order.paymentStatus as any}</p>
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
                <div className="border-b border-[#dce5f0] pb-4">
                  <p className="text-sm text-[#7a8ba6] mb-2">Detalles de fabricación</p>
                  <div className="space-y-2">
                    <p className="font-semibold text-[#1a2e50]">Orden #{currentOrder.backendId || currentOrder.id}</p>
                    <p className="text-sm text-[#7a8ba6]">ID Venta: {currentOrder.idVenta || 'N/A'}</p>
                    <p className="text-sm text-[#7a8ba6]">ID Examen: {currentOrder.idExamen || 'N/A'}</p>
                    <p className="text-sm text-[#7a8ba6]">ID Técnico: {currentOrder.idTecnico || 'Sin asignar'}</p>
                    <p className="text-sm text-[#7a8ba6]">Estado: {currentOrder.estadoTallerBackend || currentOrder.status}</p>
                    <p className="text-sm text-[#8da0ba]">Notas: {currentOrder.workshopNotes || 'Sin notas'}</p>
                  </div>
                </div>

                <div className="bg-white border border-[#dce5f0] rounded-xl p-4">
                  <p className="text-sm font-semibold text-[#0a1f5c] mb-3">Flujo obligatorio</p>
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-3 text-xs">
                    <div className={`p-3 rounded-lg ${backendStep !== 'SIN_ORDEN' ? 'bg-blue-50 text-[#0a1f5c]' : 'bg-gray-50 text-[#7a8ba6]'}`}>
                      1. Detalle cargado
                    </div>
                    <div className={`p-3 rounded-lg ${backendStep === 'FABRICACION_INICIADA' || backendStep === 'MERMA_REGISTRADA' ? 'bg-blue-50 text-[#0a1f5c]' : 'bg-gray-50 text-[#7a8ba6]'}`}>
                      2. Fabricación iniciada
                    </div>
                    <div className={`p-3 rounded-lg ${backendStep === 'MERMA_REGISTRADA' ? 'bg-blue-50 text-[#0a1f5c]' : 'bg-gray-50 text-[#7a8ba6]'}`}>
                      3. Merma registrada
                    </div>
                    <div className="p-3 rounded-lg bg-gray-50 text-[#7a8ba6]">
                      4. Completar orden
                    </div>
                  </div>
                </div>

                {currentOrder.status === 'PENDIENTE_PAGO' ? (
                  <Input
                    type="text"
                    inputMode="numeric"
                    value={idTecnico}
                    onChange={e => setIdTecnico(soloNumeros(e.target.value))}
                    placeholder="Ej. 1"
                  />
                ) : (
                  <Input
                    type="text"
                    inputMode="numeric"
                    value={idTecnico}
                    onChange={() => { }}
                    placeholder="Ej. 1"
                  />
                )}

                {currentOrder.status === 'EN_PROCESO' && (
                  <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
                    <p className="text-sm font-semibold text-[#0a1f5c] mb-3">Fabricación en Proceso</p>
                    <div className="space-y-3">
                      <div>
                        <p className="text-xs text-[#7a8ba6]">Iniciada:</p>
                        <p className="text-sm text-[#1a2e50]">
                          {currentOrder.startedAt ? new Date(currentOrder.startedAt).toLocaleString('es-MX') : 'N/A'}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-[#7a8ba6]">Mermas Registradas: {currentOrder.mermas?.length || 0}</p>
                      </div>
                      {currentOrder.mermas && currentOrder.mermas.length > 0 && (
                        <div className="bg-white p-3 rounded-lg text-xs space-y-1">
                          {currentOrder.mermas.map((m, i) => (
                            <p key={i} className="text-[#7a8ba6]">
                              • {m.materialName}: {m.quantityWasted}x ({String(m.reason).replace(/_/g, ' ')})
                            </p>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}

                <div className="flex flex-col md:flex-row gap-3">
                  {currentOrder.status === 'PENDIENTE_PAGO' && (
                    <Button
                      fullWidth
                      onClick={iniciarFabricacion}
                      disabled={!currentOrder || currentOrder.status !== 'PENDIENTE_PAGO' || loading}
                    >
                      <Wrench className="w-4 h-4 mr-2" />
                      Iniciar Fabricación
                    </Button>
                  )}

                  {currentOrder.status === 'EN_PROCESO' && (
                    <>
                      <Button
                        fullWidth
                        variant="outline"
                        onClick={abrirModalMerma}
                        disabled={!currentOrder || currentOrder.status !== 'EN_PROCESO' || loading}
                      >
                        <AlertTriangle className="w-4 h-4 mr-2" />
                        Registrar Merma
                      </Button>

                      <Button
                        fullWidth
                        variant="secondary"
                        onClick={completarOrden}
                        disabled={!currentOrder || currentOrder.status !== 'EN_PROCESO' || mermaRegistradaOrdenId !== currentOrder.id || loading}
                      >
                        <CheckCircle2 className="w-4 h-4 mr-2" />
                        Marcar Orden como Terminada
                      </Button>
                    </>
                  )}
                </div>
              </div>
            ) : (
              <p className="text-[#7a8ba6]">Primero consulta las órdenes y selecciona una para ver detalles.</p>
            )}
          </Card>
        </div>

        {/* En Proceso y Historial */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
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
                        <p className="font-semibold text-[#1a2e50] text-sm">Orden #{order.backendId || order.id}</p>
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

          <div className="flex justify-end mb-4">
            <Button variant="outline" onClick={resetLocalData} disabled={loading}>
              Reiniciar datos locales
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {state.materials.map(material => (
              <div
                key={material.id}
                className={`p-4 rounded-xl border-2 ${material.stockActual <= material.stockMinimo ? 'border-red-300 bg-red-50' : 'border-[#dce5f0] bg-white'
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
                    />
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
              type="button"
              onClick={() => setShowMermaModal(false)}
              className="absolute top-4 right-4 text-[#7a8ba6] hover:text-[#1a2e50]"
            >
              <X className="w-6 h-6" />
            </button>

            <h3 className="text-xl font-semibold text-[#0a1f5c] mb-4">Registrar Merma</h3>

            <div className="space-y-4">
              <div>
                <label className="text-sm text-[#7a8ba6] mb-1 block">Orden</label>
                <Input
                  type="text"
                  value={currentOrder ? `Orden #${currentOrder.backendId || currentOrder.id}` : ''}
                  placeholder="Selecciona una orden"
                />
              </div>

              <div>
                <label className="text-sm text-[#7a8ba6] mb-1 block">ID Técnico</label>
                <Input
                  type="text"
                  inputMode="numeric"
                  value={idTecnico}
                  onChange={e => setIdTecnico(soloNumeros(e.target.value))}
                  placeholder="Ej. 1"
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
                  options={[
                    { value: '', label: 'Selecciona material' },
                    ...state.materials.map(m => ({ value: m.name, label: `${m.name} (${m.stockActual})` })),
                  ]}
                />
              </div>

              <div>
                <label className="text-sm text-[#7a8ba6] mb-1 block">Cantidad Desperdiciada</label>
                <Input
                  type="text"
                  inputMode="numeric"
                  value={mermaForm.quantityWasted}
                  onChange={e => setMermaForm({ ...mermaForm, quantityWasted: soloNumeros(e.target.value) })}
                  placeholder="0"
                />
              </div>

              <div>
                <label className="text-sm text-[#7a8ba6] mb-1 block">Motivo</label>
                <Select
                  value={mermaForm.reason}
                  onChange={e => setMermaForm({ ...mermaForm, reason: e.target.value })}
                  options={[
                    { value: 'Error_de_corte', label: 'Error de corte' },
                    { value: 'Material_defectuoso', label: 'Material defectuoso' },
                    { value: 'Rotura_accidental', label: 'Rotura accidental' },
                    { value: 'Otro', label: 'Otro' },
                  ]}
                />
              </div>

              {mermaForm.reason === 'Otro' && (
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
                <Button fullWidth variant="secondary" onClick={() => setShowMermaModal(false)} disabled={loading}>
                  Cancelar
                </Button>
                <Button fullWidth onClick={registrarMerma} disabled={loading}>
                  {loading ? 'Registrando...' : 'Registrar'}
                </Button>
              </div>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
