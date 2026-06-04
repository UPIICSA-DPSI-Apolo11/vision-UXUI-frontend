export type UserRole = 'AdminA1' | 'AdminA2' | 'Optometrista' | 'AsesorVentas' | 'TecnicoBiselado';

export interface User {
  id: string;
  name: string;
  role: UserRole;
}

export interface Patient {
  id: string;
  firstName?: string;
  lastName1?: string;
  lastName2?: string;
  name: string;
  phone: string;
  symptoms?: string;
  surgeriesOrTraumas?: string;
  hasPreviousExam?: boolean;
  lastExamDate?: string;
  hasFamilyRelation?: boolean;
  familyRelation?: string;
  registeredBy?: 'ASESOR_VENTAS';
  assignedOptometristId?: string;
  idPaciente?: number;
  idExamen?: number;
  assignedOptometrist?: string;
  consultationStatus?: 'REGISTRADO' | 'EN_ESPERA_CONSULTA' | 'EN_CONSULTA' | 'FINALIZADO';
  diagnosis?: string;
  prescription?: string;
  clinicalFindings?: string;
  additionalRecommendations?: string;
  consultationClosedAt?: string;
  postConsultationReady?: boolean;
  recommendationSavedAt?: string;
  recommendation?: Recommendation;
  status: 'REGISTRADO' | 'EN_ESPERA' | 'EN_CONSULTA' | 'FINALIZADO';
}

export interface Order {
  id: string;
  patientName: string;
  patientPhone?: string;
  patientId?: string;
  status: 'PENDIENTE_PAGO' | 'EN_PROCESO' | 'LISTO_PARA_ENTREGA' | 'ENTREGADO';
  priority: 'ALTA' | 'MEDIA' | 'BAJA';
  product: string;
  items?: string[];
  subtotal?: number;
  paymentStatus?: 'COMPLETO' | 'ANTICIPO' | 'PENDIENTE';
  paymentMethod?: 'Efectivo' | 'Tarjeta' | 'Transferencia' | 'Mixto';
  paymentDetail?: string;
  paidAmount?: number;
  discount?: number;
  finalTotal?: number;
  workshopNotes?: string;
  deliveryNotes?: string;
  date: string;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  priority: 'ALTA' | 'MEDIA' | 'BAJA';
  status: 'PENDIENTE' | 'COMPLETADA';
}

export interface Optometrist {
  id: string;
  name: string;
  specialty: string;
  status: 'LIBRE' | 'OCUPADO';
  queue: number;
  availableSince: string;
}

export interface Recommendation {
  diagnosis: string;
  clinicalFindings?: string;
  additionalRecommendations?: string;
  mica?: string;
  material?: string;
  accessories?: string[];
}

export interface ProductItem {
  id: string;
  name: string;
  category: 'Armazón' | 'Mica' | 'Accesorio';
  price: number;
}

export interface CartItem extends ProductItem {
  quantity: number;
}

export interface NotificationTask {
  id: string;
  patientId: string;
  patientName: string;
  orderId: string;
  type: 'PRODUCTO_TERMINADO' | 'SEGUIMIENTO' | 'Llamada';
  priority: 'ALTA' | 'MEDIA' | 'BAJA';
  status: 'PENDIENTE' | 'NOTIFICADO' | 'PROGRAMADO' | 'COMPLETADA';
  method?: 'Correo' | 'WhatsApp' | 'Llamada' | 'Recordatorio';
  scheduledFor?: string;
  notes?: string;
}

// ============================================================
// TIPOS PARA TÉCNICO DE TALLER/BISELADO
// ============================================================

export type WorkOrderStatus = 'PENDIENTE_PAGO' | 'EN_PROCESO' | 'LISTO_PARA_ENTREGA' | 'ENTREGADO' | 'EN_ESPERA_MATERIAL';

export interface Material {
  id: string;
  name: string;
  type: 'Mica' | 'Armazón' | 'Accesorio' | 'Insumo';
  category?: string;
  stockActual: number;
  stockMinimo: number;
  lastRestocked?: string;
}

export interface MermaRecord {
  id: string;
  workOrderId: string;
  materialName: string;
  materialType: string;
  quantityWasted: number;
  reason: 'Error_de_corte' | 'Material_defectuoso' | 'Rotura_accidental' | 'Otro';
  otherReason?: string;
  recordedAt: string;
  recordedBy?: string;
}

export interface WorkOrderDraft {
  materialUnitUsed?: number;
  mermas: MermaRecord[];
  startedAt?: string;
  finishedAt?: string;
  timeSpentMinutes?: number;
  qualityCheckPassed?: boolean;
  qualityNotes?: string;
  lastSavedAt?: string;
}

export interface WorkOrderTask {
  id: string;
  patientId: string;
  patientName: string;
  orderId: string;
  asesorId?: string;
  asesorName?: string;
  createdAt: string;
  message: string;
}

export interface TecnicoState {
  tecnicoStatus: 'LIBRE' | 'OCUPADO' | 'DESCANSO';
  orders: (Order & WorkOrderDraft)[];
  materials: Material[];
  mermaRecords: MermaRecord[];
  completedOrders: (Order & WorkOrderDraft)[];
  notificationTasks: WorkOrderTask[];
}
