import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Bell,
  Package,
  Search,
  ShoppingBag,
  Stethoscope,
  UserPlus,
  Wallet,
  Truck,
  ClipboardList,
  MessageCircle,
  Eye,
  Users,
  Sparkles,
  RefreshCw,
  Loader2,
} from 'lucide-react';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { Input } from '../ui/Input';
import { Select } from '../ui/Select';
import type { CartItem, NotificationTask, Order, Patient, ProductItem, Recommendation } from '../../types';
import { salesService, type ProductoCatalogo } from '../../services/salesService';
import { limboService } from '../../services/limboService';

type TabKey = 'panel' | 'registro' | 'postconsulta' | 'venta' | 'notificaciones' | 'entrega';

type AppState = {
  patients: Patient[];
  orders: Order[];
  notifications: NotificationTask[];
  recommendations: Record<string, Recommendation>;
};

type Props = {
  idAsesor?: number;
  displayName?: string;
};

const emptyState: AppState = {
  patients: [],
  orders: [],
  notifications: [],
  recommendations: {},
};

function currency(value: number) {
  return new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(value);
}

function normalizePhone(phone: string) {
  return phone.replace(/\D/g, '');
}

function getOrderPriority(paymentStatus: 'COMPLETO' | 'ANTICIPO' | 'PENDIENTE') {
  if (paymentStatus === 'COMPLETO') return 'ALTA' as const;
  if (paymentStatus === 'ANTICIPO') return 'MEDIA' as const;
  return 'BAJA' as const;
}

function badgeVariantForStatus(status: string) {
  if (status === 'EN_CONSULTA' || status === 'LISTO_PARA_ENTREGA') return 'warning';
  if (status === 'FINALIZADO' || status === 'ENTREGADO') return 'success';
  if (status.includes('PENDIENTE') || status.includes('EN_PROCESO')) return 'default';
  if (status.includes('ALTA')) return 'danger';
  return 'default';
}

function mapApiPatient(raw: Record<string, unknown>, fallbackPhone = ''): Patient {
  const idPaciente = Number(raw.idPaciente ?? raw.idSujeto ?? raw.id_sujeto ?? raw.id ?? 0);
  const nombre = String(raw.nombre ?? raw.firstName ?? '');
  const ap1 = String(raw.apellidoPaterno ?? raw.apellido_paterno ?? raw.lastName1 ?? '');
  const ap2 = String(raw.apellidoMaterno ?? raw.apellido_materno ?? raw.lastName2 ?? '');
  const name = [nombre, ap1, ap2].filter(Boolean).join(' ') || String(raw.nombreCompleto ?? 'Paciente');
  const estado = String(raw.estadoAsignacion ?? raw.estado ?? raw.consultationStatus ?? 'EN_ESPERA_CONSULTA');

  let consultationStatus: Patient['consultationStatus'] = 'EN_ESPERA_CONSULTA';
  if (estado.includes('CONSULTA') && !estado.includes('ESPERA')) consultationStatus = 'EN_CONSULTA';
  if (estado.includes('FINALIZ') || estado === 'COMPLETADA') consultationStatus = 'FINALIZADO';

  const optoNombre = raw.nombreOptometrista
    ? `${raw.nombreOptometrista} ${raw.apellidoOptometrista ?? ''}`.trim()
    : String(raw.optometristaNombre ?? raw.assignedOptometrist ?? '');

  return {
    id: String(idPaciente),
    idPaciente,
    firstName: nombre,
    lastName1: ap1,
    lastName2: ap2,
    name,
    phone: String(raw.telefono ?? raw.phone ?? fallbackPhone),
    symptoms: String(raw.sintomatologia ?? raw.symptoms ?? ''),
    assignedOptometrist: optoNombre || undefined,
    assignedOptometristId: raw.idOptometrista != null ? String(raw.idOptometrista) : undefined,
    registeredBy: 'ASESOR_VENTAS',
    consultationStatus,
    status: consultationStatus === 'FINALIZADO' ? 'FINALIZADO' : consultationStatus === 'EN_CONSULTA' ? 'EN_CONSULTA' : 'EN_ESPERA',
    postConsultationReady: consultationStatus === 'FINALIZADO',
  } as Patient & { idPaciente?: number };
}

function extractDiagnostico(resultados?: Record<string, unknown>): string {
  if (!resultados) return '';
  const diag = resultados.diagnostico;
  if (typeof diag === 'string') return diag;
  if (diag && typeof diag === 'object') {
    const d = diag as Record<string, unknown>;
    const refractivo = d.refractivo as Record<string, unknown> | undefined;
    if (refractivo) {
      return [refractivo.od, refractivo.oi, d.binocular].filter(Boolean).join(' · ');
    }
    return JSON.stringify(diag);
  }
  return String(resultados.observaciones ?? resultados.motivo_consulta ?? '');
}

export function AsesorVentasDashboard({ idAsesor = 5, displayName = 'asesor' }: Props) {
  const creadoPor = displayName.replace(/\s+/g, '.').toLowerCase() || 'asesor';

  const [activeTab, setActiveTab] = useState<TabKey>('panel');
  const [state, setState] = useState<AppState>(emptyState);
  const [products, setProducts] = useState<ProductItem[]>([]);
  const [formMessage, setFormMessage] = useState('');
  const [messageType, setMessageType] = useState<'ok' | 'error' | 'info'>('info');
  const [searchPhone, setSearchPhone] = useState('');
  const [selectedPatientId, setSelectedPatientId] = useState('');
  const [deliveryPhone, setDeliveryPhone] = useState('');
  const [paymentStatus, setPaymentStatus] = useState<'COMPLETO' | 'ANTICIPO' | 'PENDIENTE'>('COMPLETO');
  const [paymentMethod, setPaymentMethod] = useState('Efectivo');
  const [cashAmount, setCashAmount] = useState('');
  const [showCashModal, setShowCashModal] = useState(false);
  const [cashAmountDraft, setCashAmountDraft] = useState('');
  const [transferReference, setTransferReference] = useState('');
  const [cardLast4, setCardLast4] = useState('');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [registerForm, setRegisterForm] = useState({
    firstName: '',
    lastName1: '',
    lastName2: '',
    curp: '',
    fechaNacimiento: '',
    genero: 'X',
    phone: '',
    symptoms: '',
    hasPreviousExam: false,
    lastExamDate: '',
    hasFamilyRelation: false,
    familyRelation: '',
  });

  const [registering, setRegistering] = useState(false);
  const [loadingPatients, setLoadingPatients] = useState(false);
  const [loadingProducts, setLoadingProducts] = useState(false);
  const [loadingExam, setLoadingExam] = useState(false);
  const [creatingOrder, setCreatingOrder] = useState(false);
  const [loadedExam, setLoadedExam] = useState<Record<string, unknown> | null>(null);

  const showMsg = useCallback((text: string, type: 'ok' | 'error' | 'info' = 'info') => {
    setFormMessage(text);
    setMessageType(type);
  }, []);

  const loadProducts = useCallback(async () => {
    setLoadingProducts(true);
    try {
      const res = await salesService.getProductos();
      if (res.productos.length > 0) {
        setProducts(
          res.productos.map((p: ProductoCatalogo) => ({
            id: p.id,
            name: p.name,
            category: (['Armazón', 'Mica', 'Accesorio'].includes(p.category) ? p.category : 'Accesorio') as ProductItem['category'],
            price: p.price,
          }))
        );
      }
    } finally {
      setLoadingProducts(false);
    }
  }, []);

  const loadPatients = useCallback(async () => {
    setLoadingPatients(true);
    try {
      const res = await salesService.listarMisPacientes(idAsesor);
      if (res.exito && res.pacientes.length > 0) {
        setState((prev) => ({
          ...prev,
          patients: res.pacientes.map((p) => mapApiPatient(p)),
        }));
      }
    } catch {
      /* mantiene pacientes registrados en sesión */
    } finally {
      setLoadingPatients(false);
    }
  }, [idAsesor]);

  useEffect(() => {
    void loadProducts();
    void loadPatients();
  }, [loadProducts, loadPatients]);

  const stats = useMemo(() => {
    const waitingConsult = state.patients.filter((p) => p.consultationStatus === 'EN_ESPERA_CONSULTA').length;
    const readyOrders = state.orders.filter((o) => o.status === 'LISTO_PARA_ENTREGA').length;
    const todaySales = state.orders.reduce((sum, o) => sum + (o.subtotal ?? 0), 0);
    const pendingTasks = state.notifications.filter((t) => t.status !== 'COMPLETADA').length;
    return [
      { label: 'Pacientes en espera', value: waitingConsult, icon: Users, color: 'text-blue-600' },
      { label: 'Órdenes listas', value: readyOrders, icon: Package, color: 'text-orange-600' },
      { label: 'Ventas registradas', value: currency(todaySales), icon: Wallet, color: 'text-green-600' },
      { label: 'Tareas pendientes', value: pendingTasks, icon: ClipboardList, color: 'text-purple-600' },
    ];
  }, [state]);

  const filteredPatients = useMemo(() => {
    const q = searchPhone.trim();
    if (!q) return state.patients;
    return state.patients.filter(
      (p) =>
        normalizePhone(p.phone).includes(normalizePhone(q)) ||
        p.name.toLowerCase().includes(q.toLowerCase())
    );
  }, [searchPhone, state.patients]);

  const selectedPatient = state.patients.find((p) => p.id === selectedPatientId);

  useEffect(() => {
    if (!selectedPatientId && state.patients[0]) {
      setSelectedPatientId(state.patients[0].id);
    }
  }, [selectedPatientId, state.patients]);

  const saleEligiblePatients = useMemo(
    () =>
      state.patients.filter(
        (p) => p.registeredBy === 'ASESOR_VENTAS' && p.postConsultationReady && p.consultationStatus === 'FINALIZADO'
      ),
    [state.patients]
  );

  const handleRegisterPatient = async () => {
    const fullName = `${registerForm.firstName} ${registerForm.lastName1} ${registerForm.lastName2}`.replace(/\s+/g, ' ').trim();
    const normalizedPhone = normalizePhone(registerForm.phone);

    if (!registerForm.firstName.trim() || !registerForm.lastName1.trim() || !normalizedPhone || !registerForm.symptoms.trim() || !registerForm.fechaNacimiento) {
      showMsg('Completa Nombre(s), Primer Apellido, Fecha de Nacimiento, Teléfono y Sintomatología.', 'error');
      return;
    }
    if (normalizedPhone.length < 10) {
      showMsg('El teléfono debe tener al menos 10 dígitos.', 'error');
      return;
    }
    if (registerForm.hasPreviousExam && !registerForm.lastExamDate) {
      showMsg('Captura la fecha del último examen visual.', 'error');
      return;
    }
    if (registerForm.hasFamilyRelation && !registerForm.familyRelation.trim()) {
      showMsg('Especifica la relación familiar.', 'error');
      return;
    }

    setRegistering(true);
    showMsg('Registrando paciente y asignando optometrista…', 'info');

    try {
      const dup = await salesService.buscarPorTelefono(normalizedPhone);
      if (dup.pacientes.length > 0 && !registerForm.hasFamilyRelation) {
        showMsg('Ese teléfono ya existe. Activa relación familiar o usa otro número.', 'error');
        return;
      }

      const reg = await salesService.registrarPaciente({
        nombre: registerForm.firstName.trim(),
        apellidoPaterno: registerForm.lastName1.trim(),
        apellidoMaterno: registerForm.lastName2.trim() || undefined,
        curp: registerForm.curp.trim(),
        fechaNacimiento: registerForm.fechaNacimiento,
        genero: registerForm.genero,
        telefono: normalizedPhone,
        sintomatologia: registerForm.symptoms.trim(),
        tieneExamenPrevio: registerForm.hasPreviousExam,
        fechaUltimoExamen: registerForm.hasPreviousExam ? registerForm.lastExamDate : undefined,
        relacionFamiliar: registerForm.hasFamilyRelation,
        parentesco: registerForm.hasFamilyRelation ? registerForm.familyRelation.trim() : undefined,
        idAsesor,
        creadoPor,
      });

      if (!reg.exito || !reg.paciente?.idPaciente) {
        showMsg(reg.mensaje, 'error');
        return;
      }

      const idPaciente = reg.paciente.idPaciente;
      const limbo = await limboService.asignarOptometrista({
        idPaciente,
        motivo: registerForm.symptoms.trim() || 'Registro en mostrador',
        creadoPor,
        nombrePaciente: registerForm.firstName.trim(),
        apellidoPaciente: registerForm.lastName1.trim(),
      });

      const optoNombre = limbo.exito && limbo.idOptometrista
        ? [limbo.nombreOptometrista, limbo.apellidoOptometrista].filter(Boolean).join(' ')
        : 'la cola de espera (LIMBO)';

      const newPatient: Patient = {
        id: String(idPaciente),
        firstName: registerForm.firstName.trim(),
        lastName1: registerForm.lastName1.trim(),
        lastName2: registerForm.lastName2.trim(),
        name: fullName,
        phone: normalizedPhone,
        symptoms: registerForm.symptoms.trim(),
        hasPreviousExam: registerForm.hasPreviousExam,
        lastExamDate: registerForm.hasPreviousExam ? registerForm.lastExamDate : undefined,
        hasFamilyRelation: registerForm.hasFamilyRelation,
        familyRelation: registerForm.hasFamilyRelation ? registerForm.familyRelation.trim() : undefined,
        assignedOptometristId: limbo.idOptometrista != null ? String(limbo.idOptometrista) : undefined,
        assignedOptometrist: limbo.idOptometrista != null ? optoNombre : undefined,
        registeredBy: 'ASESOR_VENTAS',
        consultationStatus: 'EN_ESPERA_CONSULTA',
        status: 'EN_ESPERA',
      };

      setState((prev) => ({
        ...prev,
        patients: [newPatient, ...prev.patients.filter((p) => p.id !== String(idPaciente))],
        notifications: [
          {
            id: `N-${Date.now()}`,
            patientId: String(idPaciente),
            patientName: fullName,
            orderId: '',
            type: 'SEGUIMIENTO',
            priority: 'MEDIA',
            status: 'PENDIENTE',
            notes: limbo.exito
              ? (limbo.idOptometrista ? `Paciente ${fullName} (ID ${idPaciente}) → ${optoNombre} (ID ${limbo.idOptometrista})` : `Paciente ${fullName} (ID ${idPaciente}) en cola de espera.`)
              : limbo.mensaje,
          },
          ...prev.notifications,
        ],
      }));

      setSelectedPatientId(String(idPaciente));
      setRegisterForm({
        firstName: '',
        lastName1: '',
        lastName2: '',
        curp: '',
        fechaNacimiento: '',
        genero: 'X',
        phone: '',
        symptoms: '',
        hasPreviousExam: false,
        lastExamDate: '',
        hasFamilyRelation: false,
        familyRelation: '',
      });

      if (limbo.exito) {
        if (limbo.idOptometrista) {
          showMsg(`✅ ${fullName} (ID ${idPaciente}) asignado a ${optoNombre}. El optometrista lo verá en su cola.`, 'ok');
        } else {
          showMsg(`✅ ${fullName} (ID ${idPaciente}) registrado. ${limbo.mensaje}`, 'ok');
        }
      } else {
        showMsg(`Paciente registrado (ID ${idPaciente}), pero LIMBO falló: ${limbo.mensaje}`, 'error');
      }
    } catch (err) {
      console.error(err);
      showMsg('Error de conexión al registrar o asignar.', 'error');
    } finally {
      setRegistering(false);
    }
  };

  const loadExamenForPatient = async (patient: Patient) => {
    const idPaciente = Number(patient.id);
    if (!idPaciente) return;

    setLoadingExam(true);
    setLoadedExam(null);
    try {
      const exam = await salesService.getExamenPaciente(idPaciente);
      if (!exam.exito || !exam.idExamen) {
        showMsg(exam.mensaje ?? 'El optometrista aún no finaliza la consulta o no hay examen.', 'info');
        return;
      }

      setLoadedExam({
        resultados: exam.resultados,
        especificaciones: exam.especificacionesLentes,
        idExamen: exam.idExamen,
        tipoExamen: exam.tipoExamen,
      });

      const diagnosis = extractDiagnostico(exam.resultados);
      const recommendation: Recommendation = {
        diagnosis: diagnosis || 'Diagnóstico del optometrista',
        clinicalFindings: JSON.stringify(exam.resultados ?? {}, null, 2),
        additionalRecommendations: String(
          (exam.resultados as Record<string, unknown>)?.recomendaciones_proxima_cita ??
            (exam.resultados as Record<string, unknown>)?.plan_tratamiento ??
            ''
        ),
      };

      setState((prev) => ({
        ...prev,
        recommendations: { ...prev.recommendations, [patient.id]: recommendation },
        patients: prev.patients.map((p) =>
          p.id === patient.id
            ? {
                ...p,
                consultationStatus: 'FINALIZADO',
                status: 'FINALIZADO',
                postConsultationReady: true,
                diagnosis: recommendation.diagnosis,
                clinicalFindings: recommendation.clinicalFindings,
              }
            : p
        ),
        notifications: [
          {
            id: `N-${Date.now()}`,
            patientId: patient.id,
            patientName: patient.name,
            orderId: '',
            type: 'SEGUIMIENTO',
            priority: 'ALTA',
            status: 'PENDIENTE',
            notes: 'Consulta finalizada por optometrista. Revisa Post-Consulta.',
          },
          ...prev.notifications,
        ],
      }));

      showMsg(`Examen #${exam.idExamen} cargado. Puedes continuar a venta.`, 'ok');
    } finally {
      setLoadingExam(false);
    }
  };

  const confirmPostConsulta = () => {
    if (!selectedPatient?.postConsultationReady) {
      showMsg('Primero carga el examen del optometrista (botón Actualizar examen).', 'error');
      return;
    }
    showMsg('Paciente listo para venta.', 'ok');
    setActiveTab('venta');
  };

  const completeWithoutSale = async () => {
    if (!selectedPatient) return;
    const idPaciente = Number(selectedPatient.id);
    
    setCreatingOrder(true);
    try {
      await limboService.procesarVentaFinalizada({
        idVenta: 0,
        idPaciente,
        idAsesor,
        totalVenta: 0,
        creadoPor,
      });

      setState((prev) => ({
        ...prev,
        patients: prev.patients.filter((p) => p.id !== selectedPatient.id),
      }));

      showMsg(`Proceso finalizado. El paciente no requirió lentes.`, 'ok');
      setActiveTab('panel');
      setSelectedPatientId('');
    } catch (err) {
      showMsg('Error al finalizar proceso sin venta.', 'error');
    } finally {
      setCreatingOrder(false);
    }
  };

  const addProduct = (product: ProductItem) => {
    setCart((current) => {
      const existing = current.find((item) => item.id === product.id);
      if (existing) {
        return current.map((item) => (item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item));
      }
      return [...current, { ...product, quantity: 1 }];
    });
  };

  const createOrder = async () => {
    if (!selectedPatient || cart.length === 0) {
      showMsg('Selecciona un paciente y agrega productos.', 'error');
      return;
    }
    if (!saleEligiblePatients.some((p) => p.id === selectedPatient.id)) {
      showMsg('Este paciente no ha finalizado consulta con optometrista.', 'error');
      return;
    }
    if (paymentMethod === 'Efectivo' && !cashAmount) {
      setShowCashModal(true);
      return;
    }
    if (paymentMethod === 'Transferencia' && !transferReference.trim()) {
      showMsg('Captura la referencia de transferencia.', 'error');
      return;
    }
    if ((paymentMethod === 'Tarjeta' || paymentMethod === 'Mixto') && cardLast4.trim().length < 4) {
      showMsg('Captura los últimos 4 dígitos de tarjeta.', 'error');
      return;
    }

    const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const idPaciente = Number(selectedPatient.id);
    const idExamen = loadedExam?.idExamen != null ? Number(loadedExam.idExamen) : undefined;

    setCreatingOrder(true);
    try {
      const venta = await salesService.crearVenta({
        idPaciente,
        idExamen,
        idAsesor,
        items: cart.map((item) => ({
          idProducto: Number(item.id),
          cantidad: item.quantity,
          precioUnitario: item.price,
        })),
        total: subtotal,
        estadoPago: paymentStatus,
        metodoPago: paymentMethod,
        detallePago:
          paymentMethod === 'Efectivo'
            ? `Efectivo: ${cashAmount}`
            : paymentMethod === 'Transferencia'
              ? `Ref: ${transferReference}`
              : `Tarjeta ****${cardLast4}`,
        montoPagado: paymentStatus === 'COMPLETO' ? subtotal : paymentStatus === 'ANTICIPO' ? Number(cashAmount) || subtotal * 0.5 : 0,
        creadoPor,
      });

      if (!venta.exito || !venta.idVenta) {
        showMsg(venta.mensaje, 'error');
        return;
      }

      const limbo = await limboService.procesarVentaFinalizada({
        idVenta: venta.idVenta,
        idPaciente,
        idExamen: loadedExam?.idExamen != null ? Number(loadedExam.idExamen) : undefined,
        idAsesor,
        totalVenta: subtotal,
        creadoPor,
      });

      const order: Order = {
        id: String(venta.idVenta),
        patientId: selectedPatient.id,
        patientName: selectedPatient.name,
        patientPhone: selectedPatient.phone,
        status: paymentStatus === 'PENDIENTE' ? 'PENDIENTE_PAGO' : 'EN_PROCESO',
        priority: getOrderPriority(paymentStatus),
        product: cart.map((i) => i.name).join(' + '),
        items: cart.map((i) => `${i.name} x${i.quantity}`),
        subtotal,
        paymentStatus,
        paymentMethod: paymentMethod as Order['paymentMethod'],
        workshopNotes: limbo.exito ? `Orden taller #${limbo.idOrden ?? '?'}` : limbo.mensaje,
        date: new Date().toISOString().slice(0, 10),
      };

      setState((prev) => ({ ...prev, orders: [order, ...prev.orders] }));
      setCart([]);

      if (limbo.exito) {
        showMsg(`Venta #${venta.idVenta} registrada. Orden de taller #${limbo.idOrden ?? '—'} creada.`, 'ok');
      } else {
        showMsg(`Venta #${venta.idVenta} registrada. LIMBO: ${limbo.mensaje}`, 'error');
      }
      setActiveTab('notificaciones');
    } finally {
      setCreatingOrder(false);
    }
  };

  const completeDelivery = (orderId: string) => {
    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((o) => (o.id === orderId ? { ...o, status: 'ENTREGADO' } : o)),
      notifications: prev.notifications.map((t) =>
        t.orderId === orderId ? { ...t, status: 'COMPLETADA' } : t
      ),
    }));
    showMsg(`Orden ${orderId} entregada.`, 'ok');
  };

  const currentRecommendation = selectedPatient ? state.recommendations[selectedPatient.id] : undefined;
  const messageBg =
    messageType === 'ok' ? 'bg-green-50 border-green-200' : messageType === 'error' ? 'bg-red-50 border-red-200' : 'bg-blue-50 border-blue-200';

  return (
    <div className="min-h-screen bg-[#e8edf5] p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
          <div>
            <p className="text-sm uppercase tracking-[0.3em] text-[#5a7299] mb-2">SIGCAO · Asesor de Ventas</p>
            <h1 className="text-3xl font-bold text-[#0a1f5c]">Panel operativo del asesor</h1>
            <p className="text-[#7a8ba6] mt-1">
              Registro → LIMBO asigna optometrista → Post-consulta (Sales) → Venta → Taller
            </p>
            <p className="text-xs text-[#8da0ba] mt-1">Asesor ID: {idAsesor} · {displayName}</p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" onClick={() => void loadPatients()} disabled={loadingPatients}>
              {loadingPatients ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
            </Button>
            <button type="button" className="relative p-3 bg-white rounded-xl shadow-sm">
              <Bell className="w-6 h-6 text-[#4a5e7a]" />
            </button>
          </div>
        </div>

        {formMessage && (
          <Card className={`p-4 border ${messageBg}`}>
            <div className="flex items-center gap-2 text-[#1a3a8a]">
              <Sparkles className="w-5 h-5 shrink-0" />
              <span className="text-sm font-medium">{formMessage}</span>
            </div>
          </Card>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          {stats.map((stat) => (
            <Card key={stat.label} className="p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[#7a8ba6] text-sm">{stat.label}</p>
                  <p className="text-2xl font-bold text-[#0a1f5c] mt-2">{stat.value}</p>
                </div>
                <stat.icon className={`w-10 h-10 ${stat.color}`} />
              </div>
            </Card>
          ))}
        </div>

        <Card className="p-6">
          <h2 className="text-xl font-semibold text-[#0a1f5c] mb-4">Acciones rápidas</h2>
          <div className="flex flex-wrap gap-3">
            <Button variant="outline" onClick={() => setActiveTab('registro')}>Nuevo registro</Button>
            <Button variant="outline" onClick={() => setActiveTab('postconsulta')}>Post-consulta</Button>
            <Button variant="outline" onClick={() => setActiveTab('venta')}>Crear venta</Button>
            <Button variant="outline" onClick={() => setActiveTab('notificaciones')}>Notificaciones</Button>
            <Button variant="outline" onClick={() => setActiveTab('entrega')}>Entrega</Button>
          </div>
        </Card>

        <Card className="p-3">
          <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-2">
            {(
              [
                ['panel', 'Panel', Eye],
                ['registro', 'Registro', UserPlus],
                ['postconsulta', 'Post-Consulta', Stethoscope],
                ['venta', 'Venta', ShoppingBag],
                ['notificaciones', 'Notificaciones', MessageCircle],
                ['entrega', 'Entrega', Truck],
              ] as const
            ).map(([key, label, Icon]) => (
              <button
                key={key}
                type="button"
                onClick={() => setActiveTab(key)}
                className={`flex items-center justify-center gap-2 rounded-xl px-4 py-3 font-medium transition-colors ${
                  activeTab === key ? 'bg-[#1a3a8a] text-white' : 'bg-white text-[#4a5e7a] hover:bg-[#f5f7fa]'
                }`}
              >
                <Icon className="w-4 h-4" />
                {label}
              </button>
            ))}
          </div>
        </Card>

        {activeTab === 'panel' && (
          <Card className="p-6">
            <h2 className="text-xl font-semibold text-[#0a1f5c] mb-4">Mis registros recientes</h2>
            {state.patients.length === 0 ? (
              <p className="text-[#7a8ba6]">Sin pacientes. Registra uno en la pestaña Registro.</p>
            ) : (
              <div className="space-y-3">
                {state.patients.slice(0, 8).map((patient) => (
                  <div key={patient.id} className="flex items-center justify-between p-4 bg-white rounded-xl border border-[#dce5f0]">
                    <div>
                      <p className="font-medium text-[#1a2e50]">{patient.name}</p>
                      <p className="text-xs text-[#7a8ba6]">ID {patient.id} · {patient.phone}</p>
                      <p className="text-xs text-[#7a8ba6]">Opto: {patient.assignedOptometrist ?? 'Pendiente LIMBO'}</p>
                    </div>
                    <Badge variant={badgeVariantForStatus(patient.consultationStatus ?? patient.status) as 'default' | 'success' | 'warning'}>
                      {patient.consultationStatus ?? patient.status}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </Card>
        )}

        {activeTab === 'registro' && (
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            <Card className="p-6">
              <h2 className="text-xl font-semibold text-[#0a1f5c] mb-5">Registrar paciente</h2>
              <div className="space-y-4">
                <Input label="Nombre(s)" value={registerForm.firstName} onChange={(e) => setRegisterForm((c) => ({ ...c, firstName: e.target.value }))} />
                <Input label="Primer Apellido" value={registerForm.lastName1} onChange={(e) => setRegisterForm((c) => ({ ...c, lastName1: e.target.value }))} />
                <Input label="Segundo Apellido" value={registerForm.lastName2} onChange={(e) => setRegisterForm((c) => ({ ...c, lastName2: e.target.value }))} />
                <Input label="CURP (Opcional, autogenerado si se deja vacío)" value={registerForm.curp} onChange={(e) => setRegisterForm((c) => ({ ...c, curp: e.target.value.toUpperCase() }))} />
                <Input label="Fecha de Nacimiento" type="date" value={registerForm.fechaNacimiento} onChange={(e) => setRegisterForm((c) => ({ ...c, fechaNacimiento: e.target.value }))} />
                <Select label="Género" options={[{value: 'M', label: 'Masculino'}, {value: 'F', label: 'Femenino'}, {value: 'X', label: 'Otro / No especificado'}]} value={registerForm.genero} onChange={(e) => setRegisterForm((c) => ({ ...c, genero: e.target.value }))} />
                <Input label="Teléfono" type="tel" value={registerForm.phone} onChange={(e) => setRegisterForm((c) => ({ ...c, phone: e.target.value }))} />
                <textarea
                  className="w-full h-24 border border-[#dce5f0] rounded-lg px-4 py-3 text-sm"
                  placeholder="Sintomatología"
                  value={registerForm.symptoms}
                  onChange={(e) => setRegisterForm((c) => ({ ...c, symptoms: e.target.value }))}
                />
                <label className="flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={registerForm.hasPreviousExam} onChange={(e) => setRegisterForm((c) => ({ ...c, hasPreviousExam: e.target.checked, lastExamDate: e.target.checked ? c.lastExamDate : '' }))} />
                  ¿Último examen visual?
                </label>
                {registerForm.hasPreviousExam && (
                  <Input type="date" label="Fecha último examen" value={registerForm.lastExamDate} onChange={(e) => setRegisterForm((c) => ({ ...c, lastExamDate: e.target.value }))} />
                )}
                <label className="flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={registerForm.hasFamilyRelation} onChange={(e) => setRegisterForm((c) => ({ ...c, hasFamilyRelation: e.target.checked }))} />
                  ¿Relación familiar (mismo teléfono)?
                </label>
                {registerForm.hasFamilyRelation && (
                  <Input label="Relación" value={registerForm.familyRelation} onChange={(e) => setRegisterForm((c) => ({ ...c, familyRelation: e.target.value }))} />
                )}
                <Button fullWidth onClick={() => void handleRegisterPatient()} disabled={registering}>
                  {registering ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                  Registrar y enviar a optometría (LIMBO)
                </Button>
              </div>
            </Card>

            <Card className="p-6">
              <div className="flex items-center justify-between mb-5">
                <h2 className="text-xl font-semibold text-[#0a1f5c]">Pacientes registrados</h2>
                <Search className="w-6 h-6 text-[#2952b3]" />
              </div>
              <Input placeholder="Buscar…" value={searchPhone} onChange={(e) => setSearchPhone(e.target.value)} />
              <div className="space-y-3 mt-4 max-h-[520px] overflow-auto">
                {filteredPatients.map((patient) => (
                  <div
                    key={patient.id}
                    className={`p-4 rounded-xl border ${selectedPatientId === patient.id ? 'border-[#2952b3] bg-[#eef4ff]' : 'border-[#dce5f0] bg-white'}`}
                  >
                    <div className="flex justify-between gap-2">
                      <div>
                        <p className="font-medium text-[#1a2e50]">{patient.name}</p>
                        <p className="text-sm text-[#7a8ba6]">ID {patient.id} · {patient.phone}</p>
                        <p className="text-sm text-[#7a8ba6]">→ {patient.assignedOptometrist ?? 'Asignación pendiente'}</p>
                      </div>
                      <Badge variant={badgeVariantForStatus(patient.consultationStatus ?? '') as 'default' | 'success' | 'warning'}>
                        {patient.consultationStatus ?? 'REGISTRADO'}
                      </Badge>
                    </div>
                    <Button variant="outline" onClick={() => setSelectedPatientId(patient.id)}>
                      Seleccionar
                    </Button>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        )}

        {activeTab === 'postconsulta' && (
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            <Card className="p-6">
              <h2 className="text-xl font-semibold text-[#0a1f5c] mb-4">Cierre de consulta (solo lectura)</h2>
              <Select
                label="Paciente"
                options={state.patients.filter((p) => p.registeredBy === 'ASESOR_VENTAS').map((p) => ({ value: p.id, label: `${p.name} · ID ${p.id}` }))}
                value={selectedPatientId}
                onChange={(e) => setSelectedPatientId(e.target.value)}
              />
              <div className="mt-4 flex gap-2">
                <Button variant="outline" disabled={!selectedPatient || loadingExam} onClick={() => selectedPatient && void loadExamenForPatient(selectedPatient)}>
                  {loadingExam ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4 mr-2" />}
                  Cargar examen del optometrista
                </Button>
              </div>
              <p className="text-xs text-[#7a8ba6] mt-3 mb-4">
                El estado EN_CONSULTA lo marca el optometrista al iniciar consulta. Aquí solo ves el examen cuando finaliza.
              </p>
              {(() => {
                const isNoSale = loadedExam && (loadedExam.resultados as any)?.requiresManufacture === 'NO' && !loadedExam.especificaciones;
                if (isNoSale) {
                  return (
                    <Button fullWidth onClick={() => void completeWithoutSale()} disabled={creatingOrder} variant="outline" className="border-gray-400 text-gray-700 bg-gray-50 hover:bg-gray-100">
                      {creatingOrder ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                      Finalizar proceso (Sin Venta)
                    </Button>
                  );
                }
                return (
                  <Button fullWidth onClick={confirmPostConsulta} disabled={!selectedPatient?.postConsultationReady}>
                    Continuar a venta
                  </Button>
                );
              })()}
            </Card>
            <Card className="p-6">
              <h2 className="text-xl font-semibold text-[#0a1f5c] mb-4">Datos clínicos</h2>
              {currentRecommendation ? (
                <div className="space-y-3 text-sm">
                  <div className="p-4 bg-white rounded-xl border">
                    <p className="text-[#7a8ba6]">Diagnóstico</p>
                    <p className="font-medium">{currentRecommendation.diagnosis}</p>
                  </div>
                  {(() => {
                    const reqFabricacion = (loadedExam?.resultados as any)?.requiresManufacture === 'SI' || loadedExam?.especificaciones != null;
                    const spec = loadedExam?.especificaciones as Record<string, any> | undefined;
                    return (
                      <div className="p-4 bg-white rounded-xl border">
                        <p className="text-[#7a8ba6] text-xs font-semibold uppercase mb-1">¿Requiere fabricación de lentes?</p>
                        <p className="font-medium text-[#1a2e50] mb-4">{reqFabricacion ? 'Sí' : 'No'}</p>
                        
                        {reqFabricacion && spec && (
                          <>
                            <p className="text-[#0a1f5c] font-semibold mb-3">Requerimientos de fabricación de lentes</p>
                            <div className="grid grid-cols-2 gap-4">
                              <div>
                                <p className="text-[#7a8ba6] text-xs">Tipo ADD</p>
                                <p className="font-medium">{spec.tipo_add || 'N/A'}</p>
                              </div>
                              <div>
                                <p className="text-[#7a8ba6] text-xs">Tipo de lente</p>
                                <p className="font-medium">{spec.tipo_lente || 'N/A'}</p>
                              </div>
                              <div>
                                <p className="text-[#7a8ba6] text-xs">Material</p>
                                <p className="font-medium">{spec.material || 'N/A'}</p>
                              </div>
                              <div>
                                <p className="text-[#7a8ba6] text-xs">Tratamiento</p>
                                <p className="font-medium">{spec.tratamiento || 'N/A'}</p>
                              </div>
                              <div>
                                <p className="text-[#7a8ba6] text-xs">Filtro</p>
                                <p className="font-medium">{spec.filtro || 'N/A'}</p>
                              </div>
                              <div>
                                <p className="text-[#7a8ba6] text-xs">Diseño</p>
                                <p className="font-medium">{spec.diseno || 'N/A'}</p>
                              </div>
                              <div>
                                <p className="text-[#7a8ba6] text-xs">Color / tinte</p>
                                <p className="font-medium">{spec.color_tinte || 'N/A'}</p>
                              </div>
                              <div>
                                <p className="text-[#7a8ba6] text-xs">Índice de refracción</p>
                                <p className="font-medium">{spec.indice_refraccion || 'N/A'}</p>
                              </div>
                              <div className="col-span-2">
                                <p className="text-[#7a8ba6] text-xs">Observaciones fabricación</p>
                                <p className="font-medium">{spec.observaciones_fabricacion || 'Ninguna'}</p>
                              </div>
                            </div>
                          </>
                        )}
                      </div>
                    );
                  })()}
                </div>
              ) : (
                <p className="text-[#7a8ba6]">Carga el examen cuando el optometrista haya finalizado la consulta.</p>
              )}
            </Card>
          </div>
        )}

        {activeTab === 'venta' && (
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
            <Card className="p-6 xl:col-span-2">
              <h2 className="text-xl font-semibold text-[#0a1f5c] mb-4">Catálogo</h2>
              {loadingProducts && <Loader2 className="w-6 h-6 animate-spin" />}
              {products.length === 0 && !loadingProducts && (
                <p className="text-[#7a8ba6] text-sm">No se cargó catálogo desde Sales ({API_SALES_hint()}).</p>
              )}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {products.map((product) => (
                  <div key={product.id} className="p-4 bg-white rounded-xl border flex justify-between items-center">
                    <div>
                      <p className="font-medium">{product.name}</p>
                      <p className="text-sm text-[#7a8ba6]">{product.category} · {currency(product.price)}</p>
                    </div>
                    <Button variant="outline" onClick={() => addProduct(product)}>Agregar</Button>
                  </div>
                ))}
              </div>
            </Card>
            <Card className="p-6">
              <h2 className="text-xl font-semibold text-[#0a1f5c] mb-4">Carrito y pago</h2>
              <Select
                label="Paciente (solo post-consulta)"
                options={saleEligiblePatients.map((p) => ({ value: p.id, label: `${p.name} · ID ${p.id}` }))}
                value={selectedPatientId}
                onChange={(e) => setSelectedPatientId(e.target.value)}
              />
              <Select label="Estatus de pago" options={[{ value: 'COMPLETO', label: 'Completo' }, { value: 'ANTICIPO', label: 'Anticipo' }, { value: 'PENDIENTE', label: 'Pendiente' }]} value={paymentStatus} onChange={(e) => setPaymentStatus(e.target.value as typeof paymentStatus)} />
              <Select label="Método" options={[{ value: 'Efectivo', label: 'Efectivo' }, { value: 'Tarjeta', label: 'Tarjeta' }, { value: 'Transferencia', label: 'Transferencia' }, { value: 'Mixto', label: 'Mixto' }]} value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)} />
              {paymentMethod === 'Transferencia' && (
                <Input label="Referencia" value={transferReference} onChange={(e) => setTransferReference(e.target.value)} />
              )}
              {(paymentMethod === 'Tarjeta' || paymentMethod === 'Mixto') && (
                <Input label="Últimos 4 dígitos" value={cardLast4} onChange={(e) => setCardLast4(e.target.value)} />
              )}
              <div className="mt-4 p-4 bg-white rounded-xl border text-sm">
                {cart.map((item) => (
                  <div key={item.id} className="flex justify-between py-1">
                    <span>{item.name} x{item.quantity}</span>
                    <span>{currency(item.price * item.quantity)}</span>
                  </div>
                ))}
                <p className="font-bold mt-2">Total: {currency(cart.reduce((s, i) => s + i.price * i.quantity, 0))}</p>
              </div>
              <Button fullWidth onClick={() => void createOrder()} disabled={creatingOrder}>
                {creatingOrder ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Generar venta y enviar a taller'}
              </Button>
            </Card>
          </div>
        )}

        {activeTab === 'notificaciones' && (
          <Card className="p-6">
            <h2 className="text-xl font-semibold text-[#0a1f5c] mb-4">Notificaciones</h2>
            {state.notifications.length === 0 ? (
              <p className="text-[#7a8ba6]">Sin notificaciones.</p>
            ) : (
              state.notifications.map((task) => (
                <div key={task.id} className="p-4 mb-3 bg-white rounded-xl border flex flex-wrap justify-between gap-2">
                  <div>
                    <p className="font-medium">{task.patientName}</p>
                    <p className="text-sm text-[#7a8ba6]">{task.notes ?? task.type}</p>
                  </div>
                  <Badge>{task.status}</Badge>
                </div>
              ))
            )}
          </Card>
        )}

        {activeTab === 'entrega' && (
          <Card className="p-6">
            <h2 className="text-xl font-semibold text-[#0a1f5c] mb-4">Entrega</h2>
            <Input label="Teléfono" value={deliveryPhone} onChange={(e) => setDeliveryPhone(e.target.value)} />
            {state.orders
              .filter((o) => o.status === 'LISTO_PARA_ENTREGA' || o.patientPhone?.includes(deliveryPhone))
              .map((order) => (
                <div key={order.id} className="p-4 mt-3 bg-white rounded-xl border flex justify-between">
                  <span>{order.patientName} · {order.product}</span>
                  <Button onClick={() => completeDelivery(order.id)}>Entregar</Button>
                </div>
              ))}
          </Card>
        )}

        {showCashModal && (
          <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
            <Card className="w-full max-w-md p-6">
              <Input type="number" label="Monto efectivo" value={cashAmountDraft} onChange={(e) => setCashAmountDraft(e.target.value)} />
              <div className="grid grid-cols-2 gap-3 mt-4">
                <Button variant="outline" onClick={() => setShowCashModal(false)}>Cancelar</Button>
                <Button onClick={() => { setCashAmount(cashAmountDraft); setShowCashModal(false); }}>Continuar</Button>
              </div>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}

function API_SALES_hint() {
  return import.meta.env.VITE_API_SALES ?? 'Sales API';
}
