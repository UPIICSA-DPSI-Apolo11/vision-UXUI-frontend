import { useEffect, useMemo, useState } from 'react';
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
  CheckCircle2,
  Eye,
  Users,
  Sparkles,
  FileText,
  Send,
} from 'lucide-react';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { Input } from '../ui/Input';
import { Select } from '../ui/Select';
import type {
  CartItem,
  NotificationTask,
  Optometrist,
  Order,
  Patient,
  ProductItem,
  Recommendation,
} from '../../types';

type TabKey = 'panel' | 'registro' | 'postconsulta' | 'venta' | 'notificaciones' | 'entrega';

type AppState = {
  patients: Patient[];
  optometrists: Optometrist[];
  orders: Order[];
  notifications: NotificationTask[];
  recommendations: Record<string, Recommendation>;
};

const STORAGE_KEY = 'sigcao-asesor-ventas-state-v1';

const productCatalog: ProductItem[] = [
  { id: 'arm-1', name: 'Armazón Titanio', category: 'Armazón', price: 1450 },
  { id: 'arm-2', name: 'Armazón Acetato', category: 'Armazón', price: 980 },
  { id: 'mica-1', name: 'Mica Antirreflejante', category: 'Mica', price: 1750 },
  { id: 'mica-2', name: 'Mica Fotocromática', category: 'Mica', price: 2390 },
  { id: 'acc-1', name: 'Estuche rígido', category: 'Accesorio', price: 220 },
  { id: 'acc-2', name: 'Kit de limpieza', category: 'Accesorio', price: 180 },
];

const initialState: AppState = {
  patients: [
    {
      id: 'P-1001',
      name: 'Juan Pérez',
      phone: '5551112233',
      symptoms: 'Visión borrosa de lejos',
      lastExamDate: '2024-11-20',
      assignedOptometrist: 'Dra. Laura Mejía',
      consultationStatus: 'EN_ESPERA_CONSULTA',
      status: 'EN_ESPERA',
    },
    {
      id: 'P-1002',
      name: 'María García',
      phone: '5551113344',
      symptoms: 'Ojos secos y cansancio visual',
      lastExamDate: '2024-08-10',
      assignedOptometrist: 'Dr. Sergio Campos',
      consultationStatus: 'FINALIZADO',
      status: 'FINALIZADO',
    },
  ],
  optometrists: [
    { id: 'O-1', name: 'Dra. Laura Mejía', specialty: 'General', status: 'LIBRE', queue: 0, availableSince: '08:00' },
    { id: 'O-2', name: 'Dr. Sergio Campos', specialty: 'Contactología', status: 'OCUPADO', queue: 2, availableSince: '08:30' },
    { id: 'O-3', name: 'Dra. Elena Torres', specialty: 'Pediatría', status: 'LIBRE', queue: 1, availableSince: '09:00' },
  ],
  orders: [
    {
      id: 'OT-5001',
      patientId: 'P-1002',
      patientName: 'María García',
      patientPhone: '5551113344',
      status: 'LISTO_PARA_ENTREGA',
      priority: 'ALTA',
      product: 'Armazón + Micas fotocromáticas',
      items: ['Armazón Acetato', 'Mica Fotocromática', 'Estuche rígido'],
      subtotal: 3590,
      paymentStatus: 'COMPLETO',
      workshopNotes: 'Revisión final aprobada por taller',
      date: '2026-04-15',
    },
  ],
  notifications: [
    {
      id: 'N-1',
      patientId: 'P-1002',
      patientName: 'María García',
      orderId: 'OT-5001',
      type: 'PRODUCTO_TERMINADO',
      priority: 'ALTA',
      status: 'PENDIENTE',
    },
  ],
  recommendations: {
    'P-1002': {
      diagnosis: 'Astigmatismo leve con ojo seco',
      mica: 'Fotocromática',
      material: 'Alto índice',
      accessories: ['Estuche rígido', 'Kit de limpieza'],
    },
  },
};

function loadState(): AppState {
  if (typeof window === 'undefined') {
    return initialState;
  }

  const saved = window.localStorage.getItem(STORAGE_KEY);
  if (!saved) {
    return initialState;
  }

  try {
    return { ...initialState, ...JSON.parse(saved) } as AppState;
  } catch {
    return initialState;
  }
}

function currency(value: number) {
  return new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(value);
}

function createId(prefix: string) {
  return `${prefix}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
}

function normalizePhone(phone: string) {
  return phone.replace(/\D/g, '');
}

function matchOptometrist(symptoms: string, optometrists: Optometrist[]) {
  const symptom = symptoms.toLowerCase();
  const specialtyMatch = optometrists.find((optometrist) => {
    const specialty = optometrist.specialty.toLowerCase();
    return symptom.includes('niñ') ? specialty.includes('pediatr') : symptom.includes('contact') ? specialty.includes('contact') : specialty.includes('general');
  });

  const freeByQueue = [...optometrists].filter((optometrist) => optometrist.status === 'LIBRE').sort((a, b) => a.queue - b.queue);

  if (specialtyMatch && specialtyMatch.status === 'LIBRE') {
    return specialtyMatch;
  }

  if (freeByQueue.length > 0) {
    return freeByQueue[0];
  }

  return [...optometrists].sort((a, b) => a.queue - b.queue)[0];
}

function getOrderPriority(paymentStatus: 'COMPLETO' | 'ANTICIPO' | 'PENDIENTE') {
  if (paymentStatus === 'COMPLETO') {
    return 'ALTA' as const;
  }

  if (paymentStatus === 'ANTICIPO') {
    return 'MEDIA' as const;
  }

  return 'BAJA' as const;
}

function badgeVariantForStatus(status: string) {
  if (status === 'EN_CONSULTA' || status === 'LISTO_PARA_ENTREGA') return 'warning';
  if (status === 'FINALIZADO' || status === 'ENTREGADO') return 'success';
  if (status.includes('PENDIENTE') || status.includes('EN_PROCESO')) return 'default';
  if (status.includes('ALTA')) return 'danger';
  return 'default';
}

export function AsesorVentasDashboard() {
  const [activeTab, setActiveTab] = useState<TabKey>('panel');
  const [state, setState] = useState<AppState>(loadState);
  const [formMessage, setFormMessage] = useState('');
  const [searchPhone, setSearchPhone] = useState('');
  const [selectedPatientId, setSelectedPatientId] = useState('');
  const [consultation, setConsultation] = useState({ diagnosis: '', findings: '', additionalRecommendations: '' });
  const [deliveryPhone, setDeliveryPhone] = useState('');
  const [paymentStatus, setPaymentStatus] = useState<'COMPLETO' | 'ANTICIPO' | 'PENDIENTE'>('COMPLETO');
  const [paymentMethod, setPaymentMethod] = useState('Efectivo');
  const [cashAmount, setCashAmount] = useState('');
  const [showCashModal, setShowCashModal] = useState(false);
  const [cashAmountDraft, setCashAmountDraft] = useState('');
  const [transferReference, setTransferReference] = useState('');
  const [cardLast4, setCardLast4] = useState('');
  const [recordatorioTaskId, setRecordatorioTaskId] = useState('');
  const [recordatorioWhen, setRecordatorioWhen] = useState('');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [registerForm, setRegisterForm] = useState({
    firstName: '',
    lastName1: '',
    lastName2: '',
    phone: '',
    symptoms: '',
    hasPreviousExam: false,
    lastExamDate: '',
    hasFamilyRelation: false,
    familyRelation: '',
  });

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  const stats = useMemo(() => {
    const waitingConsult = state.patients.filter((patient) => patient.consultationStatus === 'EN_ESPERA_CONSULTA').length;
    const readyOrders = state.orders.filter((order) => order.status === 'LISTO_PARA_ENTREGA').length;
    const todaySales = state.orders.reduce((sum, order) => sum + (order.subtotal ?? 0), 0);
    const pendingTasks = state.notifications.filter((task) => task.status !== 'COMPLETADA').length;

    return [
      { label: 'Pacientes en espera', value: waitingConsult, icon: Users, color: 'text-blue-600' },
      { label: 'Órdenes listas', value: readyOrders, icon: Package, color: 'text-orange-600' },
      { label: 'Ventas registradas', value: currency(todaySales), icon: Wallet, color: 'text-green-600' },
      { label: 'Tareas pendientes', value: pendingTasks, icon: ClipboardList, color: 'text-purple-600' },
    ];
  }, [state]);

  const filteredPatients = useMemo(() => {
    const phone = searchPhone.trim();
    if (!phone) {
      return state.patients;
    }

    return state.patients.filter((patient) => normalizePhone(patient.phone).includes(normalizePhone(phone)) || patient.name.toLowerCase().includes(phone.toLowerCase()));
  }, [searchPhone, state.patients]);

  const selectedPatient = state.patients.find((patient) => patient.id === selectedPatientId) ?? state.patients[0];

  useEffect(() => {
    if (!selectedPatientId && state.patients[0]) {
      setSelectedPatientId(state.patients[0].id);
    }
  }, [selectedPatientId, state.patients]);

  const saleEligiblePatients = useMemo(
    () =>
      state.patients.filter(
        (patient) => patient.registeredBy === 'ASESOR_VENTAS' && patient.consultationStatus === 'FINALIZADO' && patient.postConsultationReady,
      ),
    [state.patients],
  );

  const handleRegisterPatient = () => {
    const fullName = `${registerForm.firstName} ${registerForm.lastName1} ${registerForm.lastName2}`.replace(/\s+/g, ' ').trim();
    const normalizedPhone = normalizePhone(registerForm.phone);
    const phoneExists = state.patients.some((patient) => normalizePhone(patient.phone) === normalizedPhone);

    if (!registerForm.firstName.trim() || !registerForm.lastName1.trim() || !normalizedPhone || !registerForm.symptoms.trim()) {
      setFormMessage('Completa Nombre(s), Primer Apellido, Teléfono y Sintomatología.');
      return;
    }

    if (normalizedPhone.length < 10) {
      setFormMessage('El teléfono debe tener al menos 10 dígitos.');
      return;
    }

    if (registerForm.hasPreviousExam && !registerForm.lastExamDate) {
      setFormMessage('Si activas "Último examen visual", debes capturar la fecha.');
      return;
    }

    if (registerForm.hasFamilyRelation && !registerForm.familyRelation.trim()) {
      setFormMessage('Si activas relación familiar, especifica la relación.');
      return;
    }

    if (phoneExists && !registerForm.hasFamilyRelation) {
      setFormMessage('Ese teléfono ya existe. Activa relación familiar o usa otro número.');
      return;
    }

    const assigned = matchOptometrist(registerForm.symptoms, state.optometrists);
    const patientId = createId('P');

    const newPatient: Patient = {
      id: patientId,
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
      assignedOptometristId: assigned?.id,
      assignedOptometrist: assigned?.name,
      registeredBy: 'ASESOR_VENTAS',
      consultationStatus: 'EN_ESPERA_CONSULTA',
      status: 'EN_ESPERA',
    };

    setState((current) => ({
      ...current,
      patients: [newPatient, ...current.patients],
      optometrists: current.optometrists.map((optometrist) =>
        optometrist.id === assigned?.id
          ? { ...optometrist, status: 'OCUPADO', queue: optometrist.queue + 1 }
          : optometrist,
      ),
      notifications: [
        {
          id: createId('N'),
          patientId,
          patientName: newPatient.name,
          orderId: '',
          type: 'SEGUIMIENTO',
          priority: 'MEDIA',
          status: 'PENDIENTE',
          notes: `Paciente ${newPatient.name} (${newPatient.id}) asignado a ${assigned?.name ?? 'optometrista'} (${assigned?.id ?? 'N/A'})`,
        },
        ...current.notifications,
      ],
    }));

    setSelectedPatientId(newPatient.id);
    setFormMessage(`✅ Registro exitoso: ${newPatient.name} (${newPatient.id}) asignado a ${assigned?.name ?? 'optometrista'} (${assigned?.id ?? 'N/A'}).`);
    setRegisterForm({
      firstName: '',
      lastName1: '',
      lastName2: '',
      phone: '',
      symptoms: '',
      hasPreviousExam: false,
      lastExamDate: '',
      hasFamilyRelation: false,
      familyRelation: '',
    });
  };

  const markPatientInConsultation = (patientId: string) => {
    setState((current) => ({
      ...current,
      patients: current.patients.map((patient) =>
        patient.id === patientId
          ? { ...patient, consultationStatus: 'EN_CONSULTA', status: 'EN_CONSULTA' }
          : patient,
      ),
    }));

    setFormMessage('Paciente marcado como EN_CONSULTA.');
  };

  const markPatientConsultationFinished = (patientId: string) => {
    setState((current) => ({
      ...current,
      patients: current.patients.map((patient) =>
        patient.id === patientId
          ? {
              ...patient,
              consultationStatus: 'FINALIZADO',
              status: 'FINALIZADO',
              diagnosis: patient.diagnosis || 'Diagnóstico cargado por optometrista',
              clinicalFindings: patient.clinicalFindings || 'Datos clínicos capturados en consulta',
              additionalRecommendations: patient.additionalRecommendations || 'Recomendaciones adicionales del optometrista',
              prescription: patient.prescription || 'Receta digital disponible',
            }
          : patient,
      ),
      notifications: [
        {
          id: createId('N'),
          patientId,
          patientName: current.patients.find((patient) => patient.id === patientId)?.name ?? 'Paciente',
          orderId: '',
          type: 'SEGUIMIENTO',
          priority: 'ALTA',
          status: 'PENDIENTE',
          notes: '🔔 Consulta finalizada. Paciente enviado a Post-Consulta.',
        },
        ...current.notifications,
      ],
    }));

    setFormMessage('Consulta finalizada por optometrista. Revisa Post-Consulta.');
    setActiveTab('postconsulta');
  };

  const saveRecommendation = () => {
    if (!selectedPatient) {
      return;
    }

    if (selectedPatient.consultationStatus !== 'FINALIZADO') {
      setFormMessage('Solo puedes continuar si el paciente ya FINALIZÓ consulta con optometrista.');
      return;
    }

    const recommendation: Recommendation = {
      diagnosis: consultation.diagnosis.trim() || selectedPatient.diagnosis || 'Sin diagnóstico',
      clinicalFindings: consultation.findings.trim() || selectedPatient.clinicalFindings,
      additionalRecommendations: consultation.additionalRecommendations.trim() || selectedPatient.additionalRecommendations,
    };

    setState((current) => ({
      ...current,
      recommendations: { ...current.recommendations, [selectedPatient.id]: recommendation },
      patients: current.patients.map((patient) =>
        patient.id === selectedPatient.id
          ? { ...patient, consultationStatus: 'FINALIZADO', status: 'FINALIZADO', postConsultationReady: true }
          : patient,
      ),
      notifications: [
        {
          id: createId('N'),
          patientId: selectedPatient.id,
          patientName: selectedPatient.name,
          orderId: '',
          type: 'SEGUIMIENTO',
          priority: 'ALTA',
          status: 'PENDIENTE',
        },
        ...current.notifications,
      ],
    }));

    setFormMessage('Cierre de consulta guardado y paciente enviado a Venta.');
    setActiveTab('venta');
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

  const clearCart = () => {
    setCart([]);
  };

  const createOrder = () => {
    if (!selectedPatient || cart.length === 0) {
      setFormMessage('Selecciona un paciente y agrega al menos un producto.');
      return;
    }

    const canSellToPatient = saleEligiblePatients.some((patient) => patient.id === selectedPatient.id);
    if (!canSellToPatient) {
      setFormMessage('Este paciente no está habilitado para venta. Debe ser tu registro y haber finalizado Post-Consulta.');
      return;
    }

    if (paymentMethod === 'Efectivo' && !cashAmount) {
      setShowCashModal(true);
      setFormMessage('Captura el monto de efectivo para continuar.');
      return;
    }

    if (paymentMethod === 'Transferencia' && !transferReference.trim()) {
      setFormMessage('Captura la referencia de transferencia.');
      return;
    }

    if ((paymentMethod === 'Tarjeta' || paymentMethod === 'Mixto') && cardLast4.trim().length < 4) {
      setFormMessage('Captura los últimos 4 dígitos de tarjeta.');
      return;
    }

    const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const order: Order = {
      id: createId('OT'),
      patientId: selectedPatient.id,
      patientName: selectedPatient.name,
      patientPhone: selectedPatient.phone,
      status: paymentStatus === 'PENDIENTE' ? 'PENDIENTE_PAGO' : 'EN_PROCESO',
      priority: getOrderPriority(paymentStatus),
      product: cart.map((item) => item.name).join(' + '),
      items: cart.map((item) => `${item.name} x${item.quantity}`),
      subtotal,
      paymentStatus,
      paymentMethod: paymentMethod as Order['paymentMethod'],
      paymentDetail:
        paymentMethod === 'Efectivo'
          ? `Efectivo: ${cashAmount}`
          : paymentMethod === 'Transferencia'
            ? `Referencia: ${transferReference}`
            : paymentMethod === 'Tarjeta'
              ? `Tarjeta ****${cardLast4}`
              : `Mixto + tarjeta ****${cardLast4}`,
      workshopNotes: `Método: ${paymentMethod}. Orden enviada a taller.`,
      date: new Date().toISOString().slice(0, 10),
    };

    setState((current) => ({
      ...current,
      orders: [order, ...current.orders],
    }));

    setCart([]);
    setFormMessage(`Orden ${order.id} generada. Queda en taller hasta marcarse LISTO_PARA_ENTREGA.`);
    setActiveTab('notificaciones');
  };

  const markOrderReady = (orderId: string) => {
    setState((current) => ({
      ...current,
      orders: current.orders.map((order) =>
        order.id === orderId
          ? { ...order, status: 'LISTO_PARA_ENTREGA' }
          : order,
      ),
      notifications: current.notifications.some((task) => task.orderId === orderId)
        ? current.notifications
        : [
            {
              id: createId('N'),
              patientId: current.orders.find((order) => order.id === orderId)?.patientId ?? '',
              patientName: current.orders.find((order) => order.id === orderId)?.patientName ?? '',
              orderId,
              type: 'PRODUCTO_TERMINADO',
              priority: 'ALTA',
              status: 'PENDIENTE',
            },
            ...current.notifications,
          ],
    }));
    setFormMessage(`Orden ${orderId} marcada como lista para entrega.`);
  };

  const notifyTask = (taskId: string, method: NotificationTask['method']) => {
    const task = state.notifications.find((item) => item.id === taskId);
    if (!task) {
      return;
    }

    const order = state.orders.find((item) => item.id === task.orderId);
    if (!order || order.status !== 'LISTO_PARA_ENTREGA') {
      setFormMessage('Solo puedes notificar cuando la orden esté LISTO_PARA_ENTREGA.');
      return;
    }

    const patient = state.patients.find((item) => item.id === task.patientId);

    if (method === 'Correo') {
      const subject = encodeURIComponent(`Pedido ${task.orderId} listo para entrega`);
      const body = encodeURIComponent(`Hola ${task.patientName}, tu pedido ya está listo para entrega.`);
      window.open(`mailto:?subject=${subject}&body=${body}`, '_blank');
    }

    if (method === 'WhatsApp') {
      const text = encodeURIComponent(`Hola ${task.patientName}, tu pedido ${task.orderId} ya está listo para entrega.`);
      window.open(`https://wa.me/52${normalizePhone(patient?.phone ?? '')}?text=${text}`, '_blank');
    }

    if (method === 'Llamada') {
      setFormMessage(`Número para llamada: ${patient?.phone ?? 'No disponible'}`);
    }

    if (method === 'Recordatorio') {
      setRecordatorioTaskId(taskId);
      return;
    }

    setState((current) => ({
      ...current,
      notifications: current.notifications.map((task) =>
        task.id === taskId
          ? { ...task, status: method === 'Recordatorio' ? 'PROGRAMADO' : 'NOTIFICADO', method }
          : task,
      ),
    }));
    setFormMessage(`Tarea actualizada con método ${method}.`);
  };

  const completeDelivery = (orderId: string) => {
    const order = state.orders.find((item) => item.id === orderId);
    if (!order) {
      return;
    }

    const confirmIdentity = window.confirm('¿Validaste identidad del cliente?');
    if (!confirmIdentity) {
      setFormMessage('Entrega cancelada: falta validar identidad.');
      return;
    }

    const confirmProduct = window.confirm('¿El cliente confirmó que el producto está correcto?');
    if (!confirmProduct) {
      setFormMessage('Entrega cancelada: valida el producto con el cliente antes de continuar.');
      return;
    }

    setState((current) => ({
      ...current,
      orders: current.orders.map((item) => (item.id === orderId ? { ...item, status: 'ENTREGADO' } : item)),
      notifications: current.notifications.map((task) =>
        task.orderId === orderId ? { ...task, status: 'COMPLETADA' } : task,
      ),
    }));

    setFormMessage(`Orden ${order.id} entregada correctamente.`);
  };

  const currentRecommendation = selectedPatient ? state.recommendations[selectedPatient.id] : undefined;

  return (
    <div className="min-h-screen bg-[#e8edf5] p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
          <div>
            <p className="text-sm uppercase tracking-[0.3em] text-[#5a7299] mb-2">SIGCAO · Asesor de Ventas</p>
            <h1 className="text-3xl font-bold text-[#0a1f5c]">Panel operativo del asesor</h1>
            <p className="text-[#7a8ba6] mt-1 max-w-3xl">
              Registro, post-consulta, venta, notificaciones y entrega funcionando sin backend mediante estado local.
            </p>
          </div>
          <div className="flex items-center gap-3 self-start">
            <button className="relative p-3 bg-white rounded-xl hover:bg-[#f5f7fa] transition-colors shadow-sm">
              <Bell className="w-6 h-6 text-[#4a5e7a]" />
              <span className="absolute top-1 right-1 w-3 h-3 bg-red-500 rounded-full"></span>
            </button>
            <Button variant="outline" onClick={() => setState(loadState)}>
              Restaurar demo
            </Button>
          </div>
        </div>

        {formMessage && (
          <Card className="p-4 border border-[#c8d8f0]">
            <div className="flex items-center gap-2 text-[#1a3a8a]">
              <Sparkles className="w-5 h-5" />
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
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-xl font-semibold text-[#0a1f5c]">Acciones rápidas</h2>
              <p className="text-sm text-[#7a8ba6]">Accesos directos del flujo del asesor</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button variant="outline" onClick={() => setActiveTab('registro')}>Nuevo registro</Button>
            <Button variant="outline" onClick={() => setActiveTab('postconsulta')}>Cierre consulta</Button>
            <Button variant="outline" onClick={() => setActiveTab('venta')}>Crear venta</Button>
            <Button variant="outline" onClick={() => setActiveTab('notificaciones')}>Notificar cliente</Button>
            <Button variant="outline" onClick={() => setActiveTab('entrega')}>Entregar producto</Button>
          </div>
        </Card>

        <Card className="p-3">
          <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-2">
            {[
              { key: 'panel', label: 'Panel', icon: Eye },
              { key: 'registro', label: 'Registro', icon: UserPlus },
              { key: 'postconsulta', label: 'Post-Consulta', icon: Stethoscope },
              { key: 'venta', label: 'Venta', icon: ShoppingBag },
              { key: 'notificaciones', label: 'Notificaciones', icon: MessageCircle },
              { key: 'entrega', label: 'Entrega', icon: Truck },
            ].map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key as TabKey)}
                className={`flex items-center justify-center gap-2 rounded-xl px-4 py-3 font-medium transition-colors ${
                  activeTab === tab.key ? 'bg-[#1a3a8a] text-white' : 'bg-white text-[#4a5e7a] hover:bg-[#f5f7fa]'
                }`}
              >
                <tab.icon className="w-4 h-4" />
                {tab.label}
              </button>
            ))}
          </div>
        </Card>

        {activeTab === 'panel' && (
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
            <Card className="p-6 xl:col-span-2">
              <div className="flex items-center justify-between mb-5">
                <div>
                  <h2 className="text-xl font-semibold text-[#0a1f5c]">Resumen del flujo</h2>
                  <p className="text-sm text-[#7a8ba6]">Vista general de pacientes, órdenes y notificaciones</p>
                </div>
                <ClipboardList className="w-6 h-6 text-[#2952b3]" />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 bg-white rounded-xl border border-[#dce5f0]">
                  <p className="text-sm text-[#7a8ba6] mb-2">Pacientes recientes</p>
                  <div className="space-y-3">
                    {state.patients.slice(0, 3).map((patient) => (
                      <div key={patient.id} className="flex items-center justify-between">
                        <div>
                          <p className="font-medium text-[#1a2e50]">{patient.name}</p>
                          <p className="text-xs text-[#7a8ba6]">{patient.phone} · {patient.assignedOptometrist ?? 'Sin asignación'}</p>
                        </div>
                        <Badge variant={badgeVariantForStatus(patient.consultationStatus ?? patient.status) as 'default' | 'success' | 'warning' | 'danger'}>
                          {patient.consultationStatus ?? patient.status}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="p-4 bg-white rounded-xl border border-[#dce5f0]">
                  <p className="text-sm text-[#7a8ba6] mb-2">Órdenes recientes</p>
                  <div className="space-y-3">
                    {state.orders.slice(0, 3).map((order) => (
                      <div key={order.id} className="flex items-center justify-between">
                        <div>
                          <p className="font-medium text-[#1a2e50]">{order.patientName}</p>
                          <p className="text-xs text-[#7a8ba6]">{order.product}</p>
                        </div>
                        <Badge variant={badgeVariantForStatus(order.status) as 'default' | 'success' | 'warning' | 'danger'}>{order.status}</Badge>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </Card>

            <Card className="p-6">
              <div className="flex items-center justify-between mb-5">
                <div>
                  <h2 className="text-xl font-semibold text-[#0a1f5c]">Optometristas</h2>
                  <p className="text-sm text-[#7a8ba6]">Asignación simulada por estado y especialidad</p>
                </div>
                <Stethoscope className="w-6 h-6 text-[#2952b3]" />
              </div>
              <div className="space-y-3">
                {state.optometrists.map((optometrist) => (
                  <div key={optometrist.id} className="p-4 bg-white rounded-xl border border-[#dce5f0]">
                    <div className="flex items-center justify-between mb-2">
                      <p className="font-medium text-[#1a2e50]">{optometrist.name}</p>
                      <Badge variant={optometrist.status === 'LIBRE' ? 'success' : 'warning'}>{optometrist.status}</Badge>
                    </div>
                    <p className="text-sm text-[#7a8ba6]">{optometrist.specialty} · Cola: {optometrist.queue}</p>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        )}

        {activeTab === 'registro' && (
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            <Card className="p-6">
              <div className="flex items-center justify-between mb-5">
                <div>
                  <h2 className="text-xl font-semibold text-[#0a1f5c]">Registrar paciente</h2>
                  <p className="text-sm text-[#7a8ba6]">Campos completos y asignación automática</p>
                </div>
                <UserPlus className="w-6 h-6 text-[#2952b3]" />
              </div>
              <div className="space-y-4">
                <Input label="Nombre(s)" placeholder="Ingresa nombre(s)" value={registerForm.firstName} onChange={(event) => setRegisterForm((current) => ({ ...current, firstName: event.target.value }))} />
                <Input label="Primer Apellido" placeholder="Ingresa primer apellido" value={registerForm.lastName1} onChange={(event) => setRegisterForm((current) => ({ ...current, lastName1: event.target.value }))} />
                <Input label="Segundo Apellido" placeholder="Ingresa segundo apellido" value={registerForm.lastName2} onChange={(event) => setRegisterForm((current) => ({ ...current, lastName2: event.target.value }))} />
                <Input label="Teléfono" type="tel" placeholder="10 dígitos" value={registerForm.phone} onChange={(event) => setRegisterForm((current) => ({ ...current, phone: event.target.value }))} />
                <div>
                  <label className="block text-[#4a5e7a] text-[14px] font-medium mb-2">Sintomatología</label>
                  <textarea
                    className="w-full h-24 bg-white border-[1.5px] border-[#dce5f0] rounded-[10px] px-4 py-3 text-[14px] text-[#1a2e50] placeholder:text-[#b0bfd0] focus:outline-none focus:border-[#2952b3] focus:ring-4 focus:ring-[#2952b3]/10 transition-all resize-none"
                    placeholder="¿Qué molestias presenta?"
                    value={registerForm.symptoms}
                    onChange={(event) => setRegisterForm((current) => ({ ...current, symptoms: event.target.value }))}
                  />
                </div>

                <div className="p-4 bg-white rounded-xl border border-[#dce5f0] space-y-3">
                  <label className="flex items-center gap-2 text-sm text-[#1a2e50] font-medium">
                    <input
                      type="checkbox"
                      checked={registerForm.hasPreviousExam}
                      onChange={(event) =>
                        setRegisterForm((current) => ({
                          ...current,
                          hasPreviousExam: event.target.checked,
                          lastExamDate: event.target.checked ? current.lastExamDate : '',
                        }))
                      }
                    />
                    ¿Tiene último examen visual?
                  </label>
                  <Input
                    label="Fecha último examen visual"
                    type="date"
                    value={registerForm.lastExamDate}
                    onChange={(event) => setRegisterForm((current) => ({ ...current, lastExamDate: event.target.value }))}
                  />
                </div>

                <div className="p-4 bg-white rounded-xl border border-[#dce5f0] space-y-3">
                  <label className="flex items-center gap-2 text-sm text-[#1a2e50] font-medium">
                    <input
                      type="checkbox"
                      checked={registerForm.hasFamilyRelation}
                      onChange={(event) =>
                        setRegisterForm((current) => ({
                          ...current,
                          hasFamilyRelation: event.target.checked,
                          familyRelation: event.target.checked ? current.familyRelation : '',
                        }))
                      }
                    />
                    ¿Tiene relación familiar?
                  </label>
                  <Input label="Relación familiar" placeholder="Ej. Hija, Esposo" value={registerForm.familyRelation} onChange={(event) => setRegisterForm((current) => ({ ...current, familyRelation: event.target.value }))} />
                </div>
                <Button fullWidth onClick={handleRegisterPatient}>Registrar y asignar</Button>
              </div>
            </Card>

            <Card className="p-6">
              <div className="flex items-center justify-between mb-5">
                <div>
                  <h2 className="text-xl font-semibold text-[#0a1f5c]">Pacientes registrados</h2>
                  <p className="text-sm text-[#7a8ba6]">Busca, revisa y continúa el flujo</p>
                </div>
                <Search className="w-6 h-6 text-[#2952b3]" />
              </div>
              <div className="mb-4 relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[#8da0ba]" />
                <input
                  type="text"
                  placeholder="Buscar por nombre o teléfono..."
                  value={searchPhone}
                  onChange={(event) => setSearchPhone(event.target.value)}
                  className="w-full h-12 bg-white border-[1.5px] border-[#dce5f0] rounded-[10px] pl-12 pr-4 text-[14px] text-[#1a2e50] placeholder:text-[#b0bfd0] focus:outline-none focus:border-[#2952b3] focus:ring-4 focus:ring-[#2952b3]/10 transition-all"
                />
              </div>
              <div className="space-y-3 max-h-[520px] overflow-auto pr-1">
                {filteredPatients.map((patient) => (
                  <div
                    key={patient.id}
                    className={`w-full text-left p-4 rounded-xl border transition-colors ${selectedPatientId === patient.id ? 'bg-[#eef4ff] border-[#2952b3]' : 'bg-white border-[#dce5f0] hover:bg-[#f8fbff]'}`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="font-medium text-[#1a2e50]">{patient.name}</p>
                        <p className="text-sm text-[#7a8ba6]">{patient.id} · {patient.phone}</p>
                        <p className="text-sm text-[#7a8ba6]">Asignado: {patient.assignedOptometrist ?? 'Sin asignar'}</p>
                        <p className="text-sm text-[#7a8ba6]">Estado del optometrista: {state.optometrists.find((optometrist) => optometrist.id === patient.assignedOptometristId)?.status ?? 'N/A'}</p>
                      </div>
                      <Badge variant={badgeVariantForStatus(patient.consultationStatus ?? patient.status) as 'default' | 'success' | 'warning' | 'danger'}>
                        {patient.consultationStatus ?? patient.status}
                      </Badge>
                    </div>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <Button variant="outline" onClick={() => setSelectedPatientId(patient.id)}>Seleccionar</Button>
                      <Button
                        variant="outline"
                        onClick={() => markPatientInConsultation(patient.id)}
                        disabled={patient.consultationStatus !== 'EN_ESPERA_CONSULTA'}
                      >
                        Marcar EN_CONSULTA
                      </Button>
                      <Button
                        variant="outline"
                        onClick={() => markPatientConsultationFinished(patient.id)}
                        disabled={patient.consultationStatus !== 'EN_CONSULTA'}
                      >
                        Finalizar consulta
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        )}

        {activeTab === 'postconsulta' && (
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            <Card className="p-6">
              <div className="flex items-center justify-between mb-5">
                <div>
                  <h2 className="text-xl font-semibold text-[#0a1f5c]">Cierre de consulta</h2>
                  <p className="text-sm text-[#7a8ba6]">Datos clínicos del optometrista para seguimiento de venta</p>
                </div>
                <CheckCircle2 className="w-6 h-6 text-[#2952b3]" />
              </div>
              <div className="space-y-4">
                <Select
                  label="Paciente"
                  options={state.patients.map((patient) => ({ value: patient.id, label: `${patient.name} · ${patient.phone}` }))}
                  value={selectedPatientId}
                  onChange={(event) => setSelectedPatientId(event.target.value)}
                  placeholder="Selecciona un paciente"
                />
                <Input label="Diagnóstico" placeholder="Diagnóstico final" value={consultation.diagnosis} onChange={(event) => setConsultation((current) => ({ ...current, diagnosis: event.target.value }))} />
                <Input label="Datos recolectados por optometrista" placeholder="Resumen clínico" value={consultation.findings} onChange={(event) => setConsultation((current) => ({ ...current, findings: event.target.value }))} />
                <Input label="Recomendaciones adicionales" placeholder="Opcional" value={consultation.additionalRecommendations} onChange={(event) => setConsultation((current) => ({ ...current, additionalRecommendations: event.target.value }))} />
                <Button
                  fullWidth
                  onClick={saveRecommendation}
                  disabled={!selectedPatient || selectedPatient.consultationStatus !== 'FINALIZADO'}
                >
                  Guardar recomendación y pasar a venta
                </Button>
              </div>
            </Card>

            <Card className="p-6">
              <div className="flex items-center justify-between mb-5">
                <div>
                  <h2 className="text-xl font-semibold text-[#0a1f5c]">Recomendación actual</h2>
                  <p className="text-sm text-[#7a8ba6]">Información lista para venta</p>
                </div>
                <FileText className="w-6 h-6 text-[#2952b3]" />
              </div>
              {selectedPatient ? (
                <div className="space-y-4">
                  <div className="p-4 bg-white rounded-xl border border-[#dce5f0]">
                    <p className="font-medium text-[#1a2e50]">{selectedPatient.name}</p>
                    <p className="text-sm text-[#7a8ba6]">{selectedPatient.phone} · {selectedPatient.assignedOptometrist ?? 'Sin asignar'}</p>
                  </div>
                  {currentRecommendation ? (
                    <div className="space-y-3">
                      <div className="p-4 bg-white rounded-xl border border-[#dce5f0]">
                        <p className="text-sm text-[#7a8ba6]">Diagnóstico</p>
                        <p className="text-[#1a2e50] font-medium">{currentRecommendation.diagnosis}</p>
                      </div>
                      <div className="p-4 bg-white rounded-xl border border-[#dce5f0]">
                        <p className="text-sm text-[#7a8ba6]">Datos recolectados</p>
                        <p className="text-[#1a2e50] font-medium">{currentRecommendation.clinicalFindings || selectedPatient.clinicalFindings || 'Sin datos'}</p>
                      </div>
                      <div className="p-4 bg-white rounded-xl border border-[#dce5f0]">
                        <p className="text-sm text-[#7a8ba6] mb-2">Recomendaciones adicionales</p>
                        <p className="text-[#1a2e50] font-medium">{currentRecommendation.additionalRecommendations || selectedPatient.additionalRecommendations || 'Sin recomendaciones adicionales'}</p>
                      </div>
                    </div>
                  ) : (
                    <div className="p-4 bg-white rounded-xl border border-dashed border-[#dce5f0] text-[#7a8ba6]">
                      Aún no hay recomendación guardada para este paciente.
                    </div>
                  )}
                </div>
              ) : null}
            </Card>
          </div>
        )}

        {activeTab === 'venta' && (
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
            <Card className="p-6 xl:col-span-2">
              <div className="flex items-center justify-between mb-5">
                <div>
                  <h2 className="text-xl font-semibold text-[#0a1f5c]">Selección de productos</h2>
                  <p className="text-sm text-[#7a8ba6]">Agrega productos al carrito y genera la orden</p>
                </div>
                <ShoppingBag className="w-6 h-6 text-[#2952b3]" />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {productCatalog.map((product) => (
                  <div key={product.id} className="p-4 bg-white rounded-xl border border-[#dce5f0]">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="font-medium text-[#1a2e50]">{product.name}</p>
                        <p className="text-sm text-[#7a8ba6]">{product.category} · {currency(product.price)}</p>
                      </div>
                      <Button variant="outline" onClick={() => addProduct(product)}>Agregar</Button>
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            <Card className="p-6">
              <div className="flex items-center justify-between mb-5">
                <div>
                  <h2 className="text-xl font-semibold text-[#0a1f5c]">Carrito y pago</h2>
                  <p className="text-sm text-[#7a8ba6]">Genera preorden y orden de taller</p>
                </div>
                <Wallet className="w-6 h-6 text-[#2952b3]" />
              </div>
              <div className="space-y-4">
                <Select
                  label="Paciente"
                  options={saleEligiblePatients.map((patient) => ({ value: patient.id, label: `${patient.name} · ${patient.id}` }))}
                  value={selectedPatientId}
                  onChange={(event) => setSelectedPatientId(event.target.value)}
                  placeholder="Selecciona un paciente"
                />
                <Select
                  label="Estatus de pago"
                  options={[
                    { value: 'COMPLETO', label: 'Pago completo' },
                    { value: 'ANTICIPO', label: 'Anticipo parcial' },
                    { value: 'PENDIENTE', label: 'Solicitud sin pago' },
                  ]}
                  value={paymentStatus}
                  onChange={(event) => setPaymentStatus(event.target.value as typeof paymentStatus)}
                />
                <Select
                  label="Método de pago"
                  options={[
                    { value: 'Efectivo', label: 'Efectivo' },
                    { value: 'Tarjeta', label: 'Tarjeta' },
                    { value: 'Transferencia', label: 'Transferencia' },
                    { value: 'Mixto', label: 'Mixto' },
                  ]}
                  value={paymentMethod}
                  onChange={(event) => setPaymentMethod(event.target.value)}
                />

                {paymentMethod === 'Efectivo' && (
                  <Input label="Monto efectivo recibido" type="number" value={cashAmount} onChange={(event) => setCashAmount(event.target.value)} />
                )}

                {paymentMethod === 'Transferencia' && (
                  <Input label="Referencia de transferencia" value={transferReference} onChange={(event) => setTransferReference(event.target.value)} />
                )}

                {(paymentMethod === 'Tarjeta' || paymentMethod === 'Mixto') && (
                  <Input label="Últimos 4 dígitos de tarjeta" value={cardLast4} onChange={(event) => setCardLast4(event.target.value)} />
                )}
                <div className="p-4 bg-white rounded-xl border border-[#dce5f0]">
                  <p className="text-sm text-[#7a8ba6] mb-2">Resumen del carrito</p>
                  {cart.length > 0 ? (
                    <div className="space-y-2">
                      {cart.map((item) => (
                        <div key={item.id} className="flex items-center justify-between text-sm">
                          <span>{item.name} x{item.quantity}</span>
                          <span>{currency(item.price * item.quantity)}</span>
                        </div>
                      ))}
                      <div className="border-t border-[#dce5f0] pt-2 flex items-center justify-between font-semibold text-[#1a2e50]">
                        <span>Total</span>
                        <span>{currency(cart.reduce((sum, item) => sum + item.price * item.quantity, 0))}</span>
                      </div>
                    </div>
                  ) : (
                    <p className="text-[#7a8ba6]">Sin productos agregados.</p>
                  )}
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <Button variant="outline" fullWidth onClick={clearCart}>Vaciar</Button>
                  <Button fullWidth onClick={createOrder}>Generar pedido</Button>
                </div>
              </div>
            </Card>
          </div>
        )}

        {activeTab === 'notificaciones' && (
          <Card className="p-6">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h2 className="text-xl font-semibold text-[#0a1f5c]">Tareas y notificaciones</h2>
                <p className="text-sm text-[#7a8ba6]">Correo, WhatsApp, llamada y recordatorios</p>
              </div>
              <Send className="w-6 h-6 text-[#2952b3]" />
            </div>
            <div className="space-y-3">
              {state.notifications.map((task) => (
                <div key={task.id} className="p-4 bg-white rounded-xl border border-[#dce5f0] flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                  <div>
                    <p className="font-medium text-[#1a2e50]">{task.patientName || 'Paciente no asignado'}</p>
                    <p className="text-sm text-[#7a8ba6]">Orden {task.orderId || 'sin orden'} · {task.type}</p>
                    {task.scheduledFor && <p className="text-sm text-[#7a8ba6]">Recordatorio: {task.scheduledFor}</p>}
                  </div>
                  <div className="flex flex-wrap items-center gap-3">
                    <Badge variant={badgeVariantForStatus(task.priority) as 'default' | 'success' | 'warning' | 'danger'}>{task.status}</Badge>
                    <Button variant="outline" onClick={() => notifyTask(task.id, 'Correo')} disabled={state.orders.find((order) => order.id === task.orderId)?.status !== 'LISTO_PARA_ENTREGA'}>Correo</Button>
                    <Button variant="outline" onClick={() => notifyTask(task.id, 'WhatsApp')} disabled={state.orders.find((order) => order.id === task.orderId)?.status !== 'LISTO_PARA_ENTREGA'}>WhatsApp</Button>
                    <Button variant="outline" onClick={() => notifyTask(task.id, 'Llamada')} disabled={state.orders.find((order) => order.id === task.orderId)?.status !== 'LISTO_PARA_ENTREGA'}>Llamada</Button>
                    <Button variant="outline" onClick={() => notifyTask(task.id, 'Recordatorio')} disabled={state.orders.find((order) => order.id === task.orderId)?.status !== 'LISTO_PARA_ENTREGA'}>Recordatorio</Button>
                  </div>
                </div>
              ))}
            </div>

            {recordatorioTaskId && (
              <div className="mt-4 p-4 bg-white rounded-xl border border-[#dce5f0]">
                <p className="text-sm text-[#7a8ba6] mb-3">Programar fecha y hora de recordatorio</p>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <Input type="datetime-local" value={recordatorioWhen} onChange={(event) => setRecordatorioWhen(event.target.value)} />
                  <Button
                    onClick={() => {
                      if (!recordatorioWhen) {
                        setFormMessage('Selecciona fecha y hora para programar recordatorio.');
                        return;
                      }

                      setState((current) => ({
                        ...current,
                        notifications: current.notifications.map((task) =>
                          task.id === recordatorioTaskId
                            ? { ...task, method: 'Recordatorio', status: 'PROGRAMADO', scheduledFor: recordatorioWhen }
                            : task,
                        ),
                      }));

                      setFormMessage('Recordatorio programado.');
                      setRecordatorioTaskId('');
                      setRecordatorioWhen('');
                    }}
                  >
                    Guardar
                  </Button>
                  <Button variant="outline" onClick={() => setRecordatorioTaskId('')}>Cancelar</Button>
                </div>
              </div>
            )}
          </Card>
        )}

        {activeTab === 'entrega' && (
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            <Card className="p-6">
              <div className="flex items-center justify-between mb-5">
                <div>
                  <h2 className="text-xl font-semibold text-[#0a1f5c]">Entrega de producto</h2>
                  <p className="text-sm text-[#7a8ba6]">Busca por teléfono y entrega órdenes listas</p>
                </div>
                <Truck className="w-6 h-6 text-[#2952b3]" />
              </div>
              <div className="space-y-4">
                <Input label="Teléfono de búsqueda" placeholder="Ingresa número" value={deliveryPhone} onChange={(event) => setDeliveryPhone(event.target.value)} />
                {state.patients.filter((patient) => patient.phone.includes(deliveryPhone.trim())).map((patient) => (
                  <div key={patient.id} className="p-4 bg-white rounded-xl border border-[#dce5f0]">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-[#1a2e50]">{patient.name}</p>
                        <p className="text-sm text-[#7a8ba6]">{patient.phone}</p>
                      </div>
                      <Badge>{patient.status}</Badge>
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            <Card className="p-6">
              <div className="flex items-center justify-between mb-5">
                <div>
                  <h2 className="text-xl font-semibold text-[#0a1f5c]">Órdenes listas</h2>
                  <p className="text-sm text-[#7a8ba6]">Auto-completa tareas pendientes al entregar</p>
                </div>
                <CheckCircle2 className="w-6 h-6 text-[#2952b3]" />
              </div>
              <div className="space-y-3">
                {state.orders
                  .filter((order) => order.status === 'LISTO_PARA_ENTREGA' || order.status === 'PENDIENTE_PAGO')
                  .map((order) => (
                    <div key={order.id} className="p-4 bg-white rounded-xl border border-[#dce5f0]">
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <p className="font-medium text-[#1a2e50]">{order.patientName}</p>
                          <p className="text-sm text-[#7a8ba6]">{order.product} · {currency(order.subtotal ?? 0)}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant={order.status === 'LISTO_PARA_ENTREGA' ? 'success' : 'warning'}>{order.status}</Badge>
                          <Button variant="outline" onClick={() => markOrderReady(order.id)}>Listo</Button>
                          <Button onClick={() => completeDelivery(order.id)}>Entregar</Button>
                        </div>
                      </div>
                    </div>
                  ))}
              </div>
            </Card>
          </div>
        )}

        {showCashModal && (
          <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
            <div className="w-full max-w-md bg-white rounded-2xl p-6 shadow-2xl">
              <h3 className="text-xl font-semibold text-[#0a1f5c] mb-2">Monto en efectivo</h3>
              <p className="text-sm text-[#7a8ba6] mb-4">Captura el monto entregado por el cliente para continuar.</p>
              <Input
                type="number"
                label="Monto recibido"
                value={cashAmountDraft}
                onChange={(event) => setCashAmountDraft(event.target.value)}
              />
              <div className="grid grid-cols-2 gap-3 mt-4">
                <Button variant="outline" fullWidth onClick={() => setShowCashModal(false)}>Cancelar</Button>
                <Button
                  fullWidth
                  onClick={() => {
                    if (!cashAmountDraft || Number(cashAmountDraft) <= 0) {
                      setFormMessage('Debes capturar un monto de efectivo mayor a 0.');
                      return;
                    }

                    setCashAmount(cashAmountDraft);
                    setCashAmountDraft('');
                    setShowCashModal(false);
                    setFormMessage('Monto de efectivo capturado. Continúa con Generar pedido.');
                  }}
                >
                  Continuar
                </Button>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
