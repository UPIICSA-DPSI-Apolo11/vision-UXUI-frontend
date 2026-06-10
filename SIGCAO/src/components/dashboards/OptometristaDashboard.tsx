import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle,
  Clock,
  Eye,
  FileText,
  Stethoscope,
  UserCheck,
  Users,
} from 'lucide-react';
import { Card } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Select } from '../ui/Select';

type PatientQueueStatus =
  | 'ASIGNADO'
  | 'EN_CONSULTA'
  | 'FINALIZADO';

type OptometristStatus = 'DISPONIBLE' | 'NO_DISPONIBLE';

type BackendSujeto = {
  idSujeto?: number;
  nombre?: string;
  apellidoPaterno?: string;
  apellidoMaterno?: string;
  curp?: string;
  fechaNacimiento?: string;
  genero?: string;
  idEstatus?: number;
};

type BackendAsignacionPaciente = {
  idAsignacion: number;
  paciente?: BackendSujeto;
  optometrista?: BackendSujeto;
  estadoAsignacion?: string;
  fechaAsignacion?: string;
  fechaFin?: string | null;
  creadoPor?: string;
  fechaCreacion?: string;
};

type QueuePatient = {
  id: string;
  idAsignacion: number;
  idPaciente?: number;
  name: string;
  curp: string;
  fechaNacimiento: string;
  genero: string;
  estadoAsignacion: string;
  fechaAsignacion: string;
  queueStatus: PatientQueueStatus;
};

type EyeGraduation = {
  esfera: string;
  cilindro: string;
  eje: string;
  prisma: string;
  eje_prisma: string;
};

type EssentialClinicalForm = {
  idAsignacion: number;
  tipoExamen: 'OPTOMETRICO_GENERAL';

  interrogatorio: {
    heredofamiliares: string;
    no_patologicos: string;
    patologicos: string;
    visuales_oculares: string;
    padecimiento_actual: string;
    prediagnostico: string;
  };

  agudezaVisual: {
    sinRxLejosOD: string;
    sinRxLejosOI: string;
    sinRxLejosAO: string;
    sinRxCercaOD: string;
    sinRxCercaOI: string;
    sinRxCercaAO: string;
    conRxLejosOD: string;
    conRxLejosOI: string;
    conRxLejosAO: string;
  };

  lensometria: {
    od: Pick<EyeGraduation, 'esfera' | 'cilindro' | 'eje'>;
    oi: Pick<EyeGraduation, 'esfera' | 'cilindro' | 'eje'>;
    add: string;
    centro_optico: string;
    tipo_bifocal_multifocal: string;
  };

  estadoRefractivo: {
    queratometriaOD: string;
    queratometriaOI: string;
    retinoscopiaOD: string;
    retinoscopiaOI: string;
    subjetivoOD: string;
    subjetivoOI: string;
    av_lejana: string;
  };

  tonometria: {
    fecha: string;
    hora: string;
    od: string;
    oi: string;
    metodo: string;
  };

  diagnostico: {
    refractivoOD: string;
    refractivoOI: string;
    patologicoOD: string;
    patologicoOI: string;
    binocular: string;
    sensorial: string;
  };

  plan_tratamiento: string;
  pronostico: string;
  recomendaciones_proxima_cita: string;

  recetaFinal: {
    od: EyeGraduation;
    oi: EyeGraduation;
    di: string;
    add: string;
  };

  requiresManufacture: 'SI' | 'NO';

  fabricacion: {
    tipo_add: string;
    tipo_lente: string;
    material: string;
    tratamiento: string;
    filtro: string;
    diseno: string;
    color_tinte: string;
    indice_refraccion: string;
    observaciones_fabricacion: string;
  };

  prescription: string;
  lastSavedAt?: string;
};

type ConsultationRecord = {
  id: string;
  patientId: string;
  patientName: string;
  closedAt: string;
  diagnosis: string;
  observations: string;
  prescription: string;
  recommendations: string;
};

type SalesTransferTask = {
  id: string;
  patientId: string;
  patientName: string;
  createdAt: string;
  message: string;
};

type DashboardState = {
  optometristStatus: OptometristStatus;
  patients: QueuePatient[];
  tempStorage: Record<string, EssentialClinicalForm>;
  records: ConsultationRecord[];
  salesTasks: SalesTransferTask[];
};

const STORAGE_KEY = 'sigcao-optometrista-state-v8';

const API_BASE =
  import.meta.env.VITE_API_URL ||
  'https://sigcao-optometria.lemonrock-426a7f42.westus2.azurecontainerapps.io';

const API_ENDPOINTS = {
  pacientesAsignados: `${API_BASE}/api/optometrista/pacientes/asignados`,
  iniciarConsulta: `${API_BASE}/api/optometrista/consulta/iniciar`,
  registrarExamen: `${API_BASE}/api/optometrista/consulta/examen`,
  registrarEspecificacionesLentes: `${API_BASE}/api/optometrista/lentes/especificaciones`,
  finalizarConsulta: `${API_BASE}/api/optometrista/consulta/finalizar`,
};

const emptyEyeGraduation: EyeGraduation = {
  esfera: '',
  cilindro: '',
  eje: '',
  prisma: '',
  eje_prisma: '',
};

const initialState: DashboardState = {
  optometristStatus: 'DISPONIBLE',
  patients: [],
  tempStorage: {},
  records: [],
  salesTasks: [],
};

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value));
}

function nowString() {
  return new Date().toLocaleString('es-MX', { hour12: false });
}

function createId(prefix: string) {
  return `${prefix}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
}

function createEmptyForm(idAsignacion = 0): EssentialClinicalForm {
  return {
    idAsignacion,
    tipoExamen: 'OPTOMETRICO_GENERAL',

    interrogatorio: {
      heredofamiliares: '',
      no_patologicos: '',
      patologicos: '',
      visuales_oculares: '',
      padecimiento_actual: '',
      prediagnostico: '',
    },

    agudezaVisual: {
      sinRxLejosOD: '',
      sinRxLejosOI: '',
      sinRxLejosAO: '',
      sinRxCercaOD: '',
      sinRxCercaOI: '',
      sinRxCercaAO: '',
      conRxLejosOD: '',
      conRxLejosOI: '',
      conRxLejosAO: '',
    },

    lensometria: {
      od: { esfera: '', cilindro: '', eje: '' },
      oi: { esfera: '', cilindro: '', eje: '' },
      add: '',
      centro_optico: '',
      tipo_bifocal_multifocal: '',
    },

    estadoRefractivo: {
      queratometriaOD: '',
      queratometriaOI: '',
      retinoscopiaOD: '',
      retinoscopiaOI: '',
      subjetivoOD: '',
      subjetivoOI: '',
      av_lejana: '',
    },

    tonometria: {
      fecha: '',
      hora: '',
      od: '',
      oi: '',
      metodo: '',
    },

    diagnostico: {
      refractivoOD: '',
      refractivoOI: '',
      patologicoOD: '',
      patologicoOI: '',
      binocular: '',
      sensorial: '',
    },

    plan_tratamiento: '',
    pronostico: '',
    recomendaciones_proxima_cita: '',

    recetaFinal: {
      od: { ...emptyEyeGraduation },
      oi: { ...emptyEyeGraduation },
      di: '',
      add: '',
    },

    requiresManufacture: 'NO',

    fabricacion: {
      tipo_add: '',
      tipo_lente: '',
      material: '',
      tratamiento: '',
      filtro: '',
      diseno: '',
      color_tinte: '',
      indice_refraccion: '',
      observaciones_fabricacion: '',
    },

    prescription: '',
  };
}

function loadState(): DashboardState {
  if (typeof window === 'undefined') return initialState;

  const saved = window.localStorage.getItem(STORAGE_KEY);
  if (!saved) return initialState;

  try {
    const parsed = JSON.parse(saved) as DashboardState;
    return {
      ...initialState,
      ...parsed,
      optometristStatus:
        parsed.optometristStatus === 'NO_DISPONIBLE' ? 'NO_DISPONIBLE' : 'DISPONIBLE',
    };
  } catch {
    return initialState;
  }
}

function fullName(sujeto?: BackendSujeto) {
  return [
    sujeto?.nombre,
    sujeto?.apellidoPaterno,
    sujeto?.apellidoMaterno,
  ]
    .filter(Boolean)
    .join(' ')
    .trim() || 'Paciente sin nombre';
}

function formatDate(value?: string) {
  if (!value) return 'Sin fecha';
  try {
    return new Date(value).toLocaleDateString('es-MX');
  } catch {
    return value;
  }
}

function normalizePatientFromBackend(asignacion: BackendAsignacionPaciente): QueuePatient {
  const paciente = asignacion.paciente;

  return {
    id: `ASG-${asignacion.idAsignacion}`,
    idAsignacion: asignacion.idAsignacion,
    idPaciente: paciente?.idSujeto,
    name: fullName(paciente),
    curp: paciente?.curp || 'Sin CURP',
    fechaNacimiento: paciente?.fechaNacimiento || '',
    genero: paciente?.genero || 'Sin género',
    estadoAsignacion: asignacion.estadoAsignacion || 'ACTIVA',
    fechaAsignacion: asignacion.fechaAsignacion || asignacion.fechaCreacion || '',
    queueStatus: 'ASIGNADO',
  };
}

function getAuthHeaders(includeJson = false): HeadersInit {
  const token = localStorage.getItem('sigcao_token');

  const headers: Record<string, string> = {};

  if (includeJson) {
    headers['Content-Type'] = 'application/json';
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  return headers;
}

async function readErrorMessage(response: Response) {
  const text = await response.text();

  if (!text) {
    return `HTTP ${response.status} ${response.statusText}`;
  }

  try {
    const json = JSON.parse(text);
    return json.message || json.error || text;
  } catch {
    return text;
  }
}

async function getJson<T>(url: string): Promise<T> {
  const response = await fetch(url, {
    method: 'GET',
    headers: getAuthHeaders(false),
  });

  if (!response.ok) {
    throw new Error(await readErrorMessage(response));
  }

  return response.json() as Promise<T>;
}

async function postJson<T>(url: string, body?: unknown): Promise<T> {
  const response = await fetch(url, {
    method: 'POST',
    headers: getAuthHeaders(body !== undefined),
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (!response.ok) {
    throw new Error(await readErrorMessage(response));
  }

  const text = await response.text();

  if (!text) {
    return {} as T;
  }

  return JSON.parse(text) as T;
}

function toNumberString(value: string) {
  return value.replace(/,/g, '.').replace(/[^0-9.+-]/g, '');
}

function toIntegerString(value: string) {
  return value.replace(/[^0-9]/g, '');
}

function textOnly(value: string) {
  return value.replace(/[^A-Za-zÁÉÍÓÚáéíóúÑñÜü\s.,;:()\-]/g, '');
}

function interrogationTextOnly(value: string) {
  return value.replace(/[^A-Za-zÁÉÍÓÚáéíóúÑñÜü\s.,;:()\-]/g, '');
}

function visualValue(value: string) {
  return value.replace(/[^A-Za-z0-9/]/g, '').toUpperCase();
}

function snellenValue(value: string) {
  const digits = value.replace(/\D/g, '').slice(0, 4);

  if (digits.length <= 2) {
    return digits;
  }

  return `${digits.slice(0, 2)}/${digits.slice(2)}`;
}

function opticalCenterValue(value: string) {
  const digits = value.replace(/\D/g, '').slice(0, 4);

  if (digits.length <= 2) {
    return digits;
  }

  return `${digits.slice(0, 2)}/${digits.slice(2)}`;
}

function lettersOnly(value: string) {
  return value.replace(/[^A-Za-zÁÉÍÓÚáéíóúÑñÜü\s]/g, '');
}

function updateNumber(value: string) {
  const cleaned = toNumberString(value);
  const firstMinus = cleaned.startsWith('-') ? '-' : '';
  const firstPlus = !firstMinus && cleaned.startsWith('+') ? '+' : '';
  const withoutSigns = cleaned.replace(/[+-]/g, '');
  const parts = withoutSigns.split('.');
  const normalized =
    parts.length > 2 ? `${parts[0]}.${parts.slice(1).join('')}` : withoutSigns;

  return `${firstMinus || firstPlus}${normalized}`;
}

function updateSignedNumber(value: string, sign: 'positive' | 'negative') {
  const cleaned = toNumberString(value);
  const withoutSigns = cleaned.replace(/[+-]/g, '');
  const parts = withoutSigns.split('.');
  const normalized =
    parts.length > 2 ? `${parts[0]}.${parts.slice(1).join('')}` : withoutSigns;

  if (!normalized) {
    return '';
  }

  return sign === 'negative' ? `-${normalized}` : normalized;
}

function validateForm(form: EssentialClinicalForm) {
  const errors: string[] = [];

  if (!form.idAsignacion) errors.push('No se encontró el ID de asignación.');
  if (!form.interrogatorio.padecimiento_actual.trim()) {
    errors.push('Captura el padecimiento actual.');
  }
  if (!form.interrogatorio.prediagnostico.trim()) {
    errors.push('Captura el prediagnóstico.');
  }
  if (!form.recetaFinal.od.esfera.trim()) errors.push('Captura esfera OD en receta final.');
  if (!form.recetaFinal.od.cilindro.trim()) errors.push('Captura cilindro OD en receta final.');
  if (!form.recetaFinal.od.eje.trim()) errors.push('Captura eje OD en receta final.');
  if (!form.recetaFinal.oi.esfera.trim()) errors.push('Captura esfera OI en receta final.');
  if (!form.recetaFinal.oi.cilindro.trim()) errors.push('Captura cilindro OI en receta final.');
  if (!form.recetaFinal.oi.eje.trim()) errors.push('Captura eje OI en receta final.');
  if (!form.recetaFinal.di.trim()) errors.push('Captura DI en receta final.');
  if (!form.diagnostico.refractivoOD.trim() && !form.diagnostico.refractivoOI.trim()) {
    errors.push('Captura al menos un diagnóstico refractivo.');
  }

  const axisValues = [
    ['Eje OD', form.recetaFinal.od.eje],
    ['Eje OI', form.recetaFinal.oi.eje],
    ['Eje prisma OD', form.recetaFinal.od.eje_prisma],
    ['Eje prisma OI', form.recetaFinal.oi.eje_prisma],
  ] as const;

  axisValues.forEach(([label, raw]) => {
    if (!raw.trim()) return;
    const value = Number(raw);
    if (!Number.isInteger(value) || value < 0 || value > 180) {
      errors.push(`${label} debe ser entero entre 0 y 180.`);
    }
  });

  if (form.requiresManufacture === 'SI') {
    if (!form.fabricacion.tipo_lente.trim()) errors.push('Captura tipo de lente.');
    if (!form.fabricacion.material.trim()) errors.push('Captura material.');
    if (!form.fabricacion.tratamiento.trim()) errors.push('Captura tratamiento.');
    if (!form.fabricacion.diseno.trim()) errors.push('Captura diseño.');
    if (!form.fabricacion.indice_refraccion.trim()) errors.push('Captura índice de refracción.');
  }

  return errors;
}

function buildPrescriptionText(form: EssentialClinicalForm) {
  return [
    `OD: Esf ${form.recetaFinal.od.esfera || '-'}, Cil ${form.recetaFinal.od.cilindro || '-'}, Eje ${form.recetaFinal.od.eje || '-'}`,
    `OI: Esf ${form.recetaFinal.oi.esfera || '-'}, Cil ${form.recetaFinal.oi.cilindro || '-'}, Eje ${form.recetaFinal.oi.eje || '-'}`,
    `DI: ${form.recetaFinal.di || '-'}`,
    `ADD: ${form.recetaFinal.add || '-'}`,
  ].join(' | ');
}

function buildExamPayload(form: EssentialClinicalForm) {
  return {
    idAsignacion: form.idAsignacion,
    tipoExamen: form.tipoExamen,
    resultados: {
      interrogatorio: form.interrogatorio,
      agudeza_visual: {
        sin_rx_lejos: {
          od: { snellen: form.agudezaVisual.sinRxLejosOD, metros: '', decimal: '', mar: '' },
          oi: { snellen: form.agudezaVisual.sinRxLejosOI, metros: '', decimal: '', mar: '' },
          ao: { snellen: form.agudezaVisual.sinRxLejosAO, metros: '', decimal: '', mar: '' },
        },
        sin_rx_cerca: {
          od: { m: '', jaeger: form.agudezaVisual.sinRxCercaOD, puntos: '', snellen: '' },
          oi: { m: '', jaeger: form.agudezaVisual.sinRxCercaOI, puntos: '', snellen: '' },
          ao: { m: '', jaeger: form.agudezaVisual.sinRxCercaAO, puntos: '', snellen: '' },
        },
        con_rx_lejos: {
          od: { snellen: form.agudezaVisual.conRxLejosOD, metros: '', decimal: '', mar: '' },
          oi: { snellen: form.agudezaVisual.conRxLejosOI, metros: '', decimal: '', mar: '' },
          ao: { snellen: form.agudezaVisual.conRxLejosAO, metros: '', decimal: '', mar: '' },
        },
        capacidad_visual: {
          diametro: '',
          od: '',
          ao: '',
        },
      },
      lensometria: {
        od: {
          esfera: form.lensometria.od.esfera,
          cilindro: form.lensometria.od.cilindro,
          eje: form.lensometria.od.eje,
          mar: '',
          base: '',
        },
        oi: {
          esfera: form.lensometria.oi.esfera,
          cilindro: form.lensometria.oi.cilindro,
          eje: form.lensometria.oi.eje,
          mar: '',
          base: '',
        },
        add: form.lensometria.add,
        distancia_rango: '',
        centro_optico: form.lensometria.centro_optico,
        tipo_bifocal_multifocal: form.lensometria.tipo_bifocal_multifocal,
      },
      alineacion_ocular: { lejos: '', cerca: '', metodo: '' },
      motilidad: { versiones: '', ducciones: '', sacadicos: '', persecucion: '' },
      exploracion_segmento_anterior: {
        anexos: { od: '', oi: '' },
        segmento_anterior: { od: '', oi: '' },
      },
      via_pupilar: {
        diametro_pupilar: { od: '', oi: '' },
        fotomotor: { od: true, oi: true },
        consensual: { od: true, oi: true },
        acomodativo: { od: true, oi: true },
        pupila_anisocorica: false,
        pupila_isocorica: true,
        respuesta_acomodacion: {
          iguales: true,
          redondas: true,
          responde_luz: true,
        },
      },
      dip: {
        valor: form.recetaFinal.di,
        unidad: 'mm',
      },
      dominancia_ocular: { od: false, oi: false },
      estado_refractivo: {
        queratometria: {
          od: form.estadoRefractivo.queratometriaOD,
          oi: form.estadoRefractivo.queratometriaOI,
        },
        astigmatismo_corneal: { od: '', oi: '' },
        astigmatismo_javal: { od: '', oi: '' },
        retinoscopia: {
          od: form.estadoRefractivo.retinoscopiaOD,
          oi: form.estadoRefractivo.retinoscopiaOI,
        },
        subjetivo: {
          od: form.estadoRefractivo.subjetivoOD,
          oi: form.estadoRefractivo.subjetivoOI,
        },
        balance_binocular: '',
        av_lejana: form.estadoRefractivo.av_lejana,
      },
      subjetivo_cerca: {
        rx_lejos: {
          od: { m: '', jaeger: '', puntos: '', snellen: '' },
          oi: { m: '', jaeger: '', puntos: '', snellen: '' },
          ao: { m: '', jaeger: '', puntos: '', snellen: '' },
        },
        add: form.recetaFinal.add,
        av: '',
        distancia: '',
        rango: '',
      },
      binocularidad: {
        ppc: '',
        arn: '',
        arp: '',
        metodo: '',
        hab_acom: '',
        amp_acom: { od: '', oi: '', ao: '' },
      },
      forias: {
        con_rx: {
          horizontales: { lejos: '', cerca: '' },
          verticales: { lejos: '', cerca: '' },
        },
        metodo: '',
      },
      vergencias: {
        positivas: { lejos: [], cerca: [] },
        negativas: { lejos: [], cerca: [] },
        supravergencias: { lejos: '', cerca: '' },
        infravergencias: { lejos: '', cerca: '' },
      },
      metodo_grafico: {
        integracion_binocular: '',
        vision_estereoscopica: '',
        prueba: '',
      },
      grid_amsler: { od: '', oi: '' },
      sensibilidad_contraste: '',
      vision_cromatica: '',
      tonometria: {
        metodo_anestesico: '',
        fecha: form.tonometria.fecha,
        hora: form.tonometria.hora,
        od: form.tonometria.od,
        oi: form.tonometria.oi,
        metodo: form.tonometria.metodo,
      },
      paquimetria: {
        od: { cct: '', pio_corregida: '' },
        oi: { cct: '', pio_corregida: '' },
      },
      campimetria: {
        distancia: '',
        tamano_color_indice: '',
        tamano_color_punto_fijacion: '',
        od: '',
        oi: '',
        observaciones: '',
      },
      biomicroscopia: {
        od: {
          pestanas: '',
          parpados: '',
          borde_palpebral: '',
          linea_gris: '',
          canto_externo: '',
          canto_interno: '',
          puntos_lagrimales: '',
          conjuntiva_tarsal: '',
          conjuntiva_bulbar: '',
          fondo_saco: '',
          limbo: '',
          cornea: '',
          camara_anterior: '',
          iris: '',
          cristalino: '',
        },
        oi: {
          pestanas: '',
          parpados: '',
          borde_palpebral: '',
          linea_gris: '',
          canto_externo: '',
          canto_interno: '',
          puntos_lagrimales: '',
          conjuntiva_tarsal: '',
          conjuntiva_bulbar: '',
          fondo_saco: '',
          limbo: '',
          cornea: '',
          camara_anterior: '',
          iris: '',
          cristalino: '',
        },
      },
      oftalmoscopia: {
        od: {
          papila: '',
          excavacion: '',
          radio: '',
          profundidad: '',
          vasos: '',
          relacion_av: '',
          macula: '',
          reflejo: '',
          retina_periferica: '',
          observaciones: '',
        },
        oi: {
          papila: '',
          excavacion: '',
          radio: '',
          profundidad: '',
          vasos: '',
          relacion_av: '',
          macula: '',
          reflejo: '',
          retina_periferica: '',
          observaciones: '',
        },
      },
      diagnostico: {
        refractivo: {
          od: form.diagnostico.refractivoOD,
          oi: form.diagnostico.refractivoOI,
        },
        patologico: {
          od: form.diagnostico.patologicoOD,
          oi: form.diagnostico.patologicoOI,
        },
        binocular: form.diagnostico.binocular,
        sensorial: form.diagnostico.sensorial,
      },
      plan_tratamiento: form.plan_tratamiento,
      pronostico: form.pronostico,
      recomendaciones_proxima_cita: form.recomendaciones_proxima_cita,
      receta_final: {
        od: form.recetaFinal.od,
        oi: form.recetaFinal.oi,
        di: form.recetaFinal.di,
        add: form.recetaFinal.add,
      },
    },
  };
}

function getIdExamenFromResponse(response: unknown) {
  if (typeof response === 'number') return response;

  if (!response || typeof response !== 'object') return null;

  const data = response as Record<string, unknown>;

  const direct =
    data.idExamen ??
    data.ID_Examen ??
    data.id ??
    data.id_examen;

  if (typeof direct === 'number') return direct;
  if (typeof direct === 'string' && direct.trim()) return Number(direct);

  const nested = data.data;
  if (nested && typeof nested === 'object') {
    const nestedData = nested as Record<string, unknown>;
    const nestedId =
      nestedData.idExamen ??
      nestedData.ID_Examen ??
      nestedData.id ??
      nestedData.id_examen;

    if (typeof nestedId === 'number') return nestedId;
    if (typeof nestedId === 'string' && nestedId.trim()) return Number(nestedId);
  }

  return null;
}

function buildManufacturingPayload(form: EssentialClinicalForm, idExamen: number) {
  return {
    idExamen,
    idAsignacion: form.idAsignacion,
    especificacionesLentes: {
      graduacion: {
        od: form.recetaFinal.od,
        oi: form.recetaFinal.oi,
      },
      adicion: {
        add: form.recetaFinal.add,
        tipo_add: form.fabricacion.tipo_add,
      },
      distancia_interpupilar: {
        di: form.recetaFinal.di,
        unidad: 'mm',
      },
      tipo_lente: form.fabricacion.tipo_lente,
      material: form.fabricacion.material,
      tratamiento: form.fabricacion.tratamiento,
      filtro: form.fabricacion.filtro,
      diseno: form.fabricacion.diseno,
      color_tinte: form.fabricacion.color_tinte,
      indice_refraccion: form.fabricacion.indice_refraccion,
      observaciones_fabricacion: form.fabricacion.observaciones_fabricacion,
    },
  };
}

function getPatientId(patient: QueuePatient) {
  return patient.id || `ASG-${patient.idAsignacion}`;
}

export function OptometristaDashboard() {
  const [state, setState] = useState<DashboardState>(loadState);
  const [selectedPatientId, setSelectedPatientId] = useState('');
  const [message, setMessage] = useState('');
  const [recipeWarnings, setRecipeWarnings] = useState<string[]>([]);
  const [loadingAssignedPatients, setLoadingAssignedPatients] = useState(false);
  const [savingFlow, setSavingFlow] = useState(false);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  const currentPatient = useMemo(
    () => state.patients.find((patient) => getPatientId(patient) === selectedPatientId),
    [selectedPatientId, state.patients],
  );

  const draft = currentPatient
    ? state.tempStorage[getPatientId(currentPatient)] ?? createEmptyForm(currentPatient.idAsignacion)
    : createEmptyForm();

  const assignedCount = state.patients.filter((patient) => patient.queueStatus !== 'FINALIZADO').length;
  const attendedToday = state.records.length;

  const updateDraft = (patch: Partial<EssentialClinicalForm>) => {
    if (!currentPatient) return;

    const key = getPatientId(currentPatient);

    setState((current) => ({
      ...current,
      tempStorage: {
        ...current.tempStorage,
        [key]: {
          ...(current.tempStorage[key] ?? createEmptyForm(currentPatient.idAsignacion)),
          ...patch,
          lastSavedAt: nowString(),
        },
      },
    }));
  };

  const updateSection = <K extends keyof EssentialClinicalForm>(
    section: K,
    value: EssentialClinicalForm[K],
  ) => {
    updateDraft({ [section]: value } as Partial<EssentialClinicalForm>);
  };

  const fetchAssignedPatients = async () => {
    setLoadingAssignedPatients(true);
    setMessage('');
    setRecipeWarnings([]);

    try {
      const data = await getJson<BackendAsignacionPaciente[]>(API_ENDPOINTS.pacientesAsignados);
      const normalized = data.map(normalizePatientFromBackend);

      setState((current) => ({
        ...current,
        patients: normalized,
        optometristStatus: current.optometristStatus === 'NO_DISPONIBLE' ? 'NO_DISPONIBLE' : 'DISPONIBLE',
      }));

      setSelectedPatientId(normalized[0] ? getPatientId(normalized[0]) : '');
      setMessage(
        normalized.length > 0
          ? 'Pacientes asignados cargados correctamente.'
          : 'No hay pacientes asignados activos.',
      );
    } catch (error) {
      console.error(error);
      setMessage(
        error instanceof Error
          ? `Error al consultar pacientes asignados: ${error.message}`
          : 'Error al consultar pacientes asignados.',
      );
    } finally {
      setLoadingAssignedPatients(false);
    }
  };

  const startConsultation = async (patient: QueuePatient) => {
    if (state.optometristStatus !== 'DISPONIBLE') {
      setMessage('El optometrista ya está en consulta. Finaliza la consulta actual antes de iniciar otra.');
      return;
    }

    try {
      setMessage('Iniciando consulta...');

      await postJson(
        `${API_ENDPOINTS.iniciarConsulta}/${patient.idAsignacion}`,
      );

      const key = getPatientId(patient);

      setState((current) => ({
        ...current,
        optometristStatus: 'NO_DISPONIBLE',
        patients: current.patients.map((item) =>
          getPatientId(item) === key
            ? { ...item, queueStatus: 'EN_CONSULTA' }
            : item,
        ),
        tempStorage: {
          ...current.tempStorage,
          [key]: current.tempStorage[key] ?? {
            ...createEmptyForm(patient.idAsignacion),
            lastSavedAt: nowString(),
          },
        },
      }));

      setSelectedPatientId(key);
      setMessage('Consulta iniciada. Estado del optometrista: NO DISPONIBLE.');
    } catch (error) {
      console.error(error);
      setMessage(
        error instanceof Error
          ? `Error al iniciar consulta: ${error.message}`
          : 'Error al iniciar consulta.',
      );
    }
  };

  const finalizeConsultation = async () => {
    if (!currentPatient || currentPatient.queueStatus !== 'EN_CONSULTA') {
      setMessage('No hay paciente en consulta para finalizar.');
      return;
    }

    const validationErrors = validateForm(draft);

    if (validationErrors.length > 0) {
      setRecipeWarnings(validationErrors);
      setMessage('Completa los campos obligatorios antes de finalizar la consulta.');
      return;
    }

    try {
      setSavingFlow(true);
      setRecipeWarnings([]);

      const prescription = buildPrescriptionText(draft);
      const draftWithPrescription = {
        ...draft,
        prescription,
      };

      setMessage('Registrando examen clínico...');
      const examPayload = buildExamPayload(draftWithPrescription);
      const examResponse = await postJson<unknown>(API_ENDPOINTS.registrarExamen, examPayload);
      const idExamen = getIdExamenFromResponse(examResponse);

      if (!idExamen) {
        throw new Error('El backend no devolvió idExamen al registrar el examen.');
      }
      
      // WORKAROUND: Guardar el idExamen real en localStorage para que el panel de Ventas
      // pueda consultarlo. Esto resuelve el error 500 de Limbo por no devolver el ID.
      localStorage.setItem(`temp_idExamen_${getPatientId(currentPatient)}`, String(idExamen));

      if (draftWithPrescription.requiresManufacture === 'SI') {
        setMessage('Registrando especificaciones de lentes...');
        const manufacturingPayload = buildManufacturingPayload(draftWithPrescription, idExamen);
        await postJson(API_ENDPOINTS.registrarEspecificacionesLentes, manufacturingPayload);
      }

      setMessage('Finalizando consulta...');
      await postJson(`${API_ENDPOINTS.finalizarConsulta}/${currentPatient.idAsignacion}`);

      const record: ConsultationRecord = {
        id: createId('REC'),
        patientId: currentPatient.id,
        patientName: currentPatient.name,
        closedAt: nowString(),
        diagnosis:
          draftWithPrescription.diagnostico.refractivoOD ||
          draftWithPrescription.diagnostico.refractivoOI ||
          draftWithPrescription.diagnostico.binocular ||
          'Sin diagnóstico registrado',
        observations:
          draftWithPrescription.interrogatorio.padecimiento_actual ||
          draftWithPrescription.plan_tratamiento ||
          'Sin observaciones registradas',
        prescription,
        recommendations:
          draftWithPrescription.recomendaciones_proxima_cita ||
          'Sin recomendaciones',
      };

      const key = getPatientId(currentPatient);

      setState((current) => ({
        ...current,
        optometristStatus: 'DISPONIBLE',
        patients: current.patients.map((patient) =>
          getPatientId(patient) === key
            ? { ...patient, queueStatus: 'FINALIZADO' }
            : patient,
        ),
        tempStorage: {
          ...current.tempStorage,
          [key]: {
            ...draftWithPrescription,
            lastSavedAt: nowString(),
          },
        },
        records: [record, ...current.records],
        salesTasks: [
          {
            id: createId('TASK'),
            patientId: currentPatient.id,
            patientName: currentPatient.name,
            createdAt: nowString(),
            message: `Paciente ${currentPatient.name} sale de consulta. Requiere fabricación: ${draftWithPrescription.requiresManufacture}.`,
          },
          ...current.salesTasks,
        ],
      }));

      setMessage('Consulta finalizada correctamente. Estado del optometrista: DISPONIBLE.');
    } catch (error) {
      console.error(error);
      setMessage(
        error instanceof Error
          ? `Error al finalizar consulta: ${error.message}`
          : 'Error al finalizar consulta.',
      );
    } finally {
      setSavingFlow(false);
    }
  };

  const statusBadgeVariant = state.optometristStatus === 'DISPONIBLE' ? 'success' : 'danger';

  return (
    <div className="min-h-screen bg-[#e8edf5] p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-[#0a1f5c]">Panel de Optometrista</h1>
            <p className="text-[#7a8ba6] mt-1">
              Consulta de pacientes asignados, captura clínica y fabricación de lentes
            </p>
          </div>
          <Badge variant={statusBadgeVariant}>
            {state.optometristStatus === 'DISPONIBLE' ? 'DISPONIBLE' : 'NO DISPONIBLE'}
          </Badge>
        </div>

        {message && (
          <Card className="p-4 border border-[#c8d8f0]">
            <p className="text-sm font-medium text-[#1a3a8a]">{message}</p>
          </Card>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="p-5">
            <p className="text-[#7a8ba6] text-sm">Pacientes atendidos hoy</p>
            <div className="flex items-center justify-between mt-2">
              <p className="text-2xl font-bold text-[#0a1f5c]">{attendedToday}</p>
              <CheckCircle className="w-10 h-10 text-green-600" />
            </div>
          </Card>

          <Card className="p-5">
            <p className="text-[#7a8ba6] text-sm">Pacientes asignados</p>
            <div className="flex items-center justify-between mt-2">
              <p className="text-2xl font-bold text-[#0a1f5c]">{assignedCount}</p>
              <Users className="w-10 h-10 text-orange-600" />
            </div>
          </Card>

          <Card className="p-5">
            <p className="text-[#7a8ba6] text-sm">Guardado temporal</p>
            <div className="flex items-center justify-between mt-2">
              <p className="text-2xl font-bold text-[#0a1f5c]">
                {Object.keys(state.tempStorage).length}
              </p>
              <Clock className="w-10 h-10 text-blue-600" />
            </div>
          </Card>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          <Card className="p-6 xl:col-span-1">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-xl font-semibold text-[#0a1f5c]">Pacientes asignados</h2>
              <Users className="w-6 h-6 text-[#2952b3]" />
            </div>

            <Button onClick={fetchAssignedPatients} disabled={loadingAssignedPatients || savingFlow}>
              {loadingAssignedPatients ? 'Consultando...' : 'Ver pacientes asignados'}
            </Button>

            <p className="text-sm text-[#7a8ba6] mt-4">
              Consulta los pacientes asignados para iniciar el flujo.
            </p>

            <div className="space-y-3 max-h-[620px] overflow-auto pr-1 mt-4">
              {state.patients.length === 0 && (
                <p className="text-sm text-[#7a8ba6]">No hay pacientes cargados.</p>
              )}

              {state.patients.map((patient) => (
                <div key={getPatientId(patient)} className="p-4 bg-white rounded-xl border border-[#dce5f0]">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-semibold text-[#1a2e50]">{patient.name}</p>
                      <p className="text-sm text-[#7a8ba6]">
                        ID Asignación: {patient.idAsignacion}
                      </p>
                      <p className="text-sm text-[#7a8ba6]">
                        ID Paciente: {patient.idPaciente ?? 'Sin ID'}
                      </p>
                      <p className="text-sm text-[#4a5e7a] mt-1">
                        <span className="font-medium">CURP:</span> {patient.curp}
                      </p>
                      <p className="text-sm text-[#4a5e7a]">
                        <span className="font-medium">Nacimiento:</span>{' '}
                        {patient.fechaNacimiento ? formatDate(patient.fechaNacimiento) : 'Sin fecha'}
                      </p>
                      <p className="text-sm text-[#4a5e7a]">
                        <span className="font-medium">Género:</span> {patient.genero}
                      </p>
                      <p className="text-xs text-[#7a8ba6] mt-1">
                        Fecha asignación:{' '}
                        {patient.fechaAsignacion ? formatDate(patient.fechaAsignacion) : 'Sin fecha'}
                      </p>
                    </div>
                    <Badge>{patient.queueStatus}</Badge>
                  </div>

                  {patient.queueStatus !== 'FINALIZADO' && (
                    <div className="mt-3">
                      <Button
                        onClick={() => startConsultation(patient)}
                        disabled={
                          state.optometristStatus !== 'DISPONIBLE' ||
                          savingFlow ||
                          patient.queueStatus === 'EN_CONSULTA'
                        }
                      >
                        Iniciar consulta
                      </Button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </Card>

          <Card className="p-6 xl:col-span-2">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-xl font-semibold text-[#0a1f5c]">Consulta clínica</h2>
              <Stethoscope className="w-6 h-6 text-[#2952b3]" />
            </div>

            {!currentPatient || currentPatient.queueStatus !== 'EN_CONSULTA' ? (
              <p className="text-sm text-[#7a8ba6]">
                Consulta tus pacientes asignados e inicia una consulta para habilitar el formulario clínico.
              </p>
            ) : (
              <>
                <div className="p-4 bg-white rounded-xl border border-[#dce5f0] mb-4">
                  <p className="font-medium text-[#1a2e50]">{currentPatient.name}</p>
                  <p className="text-sm text-[#7a8ba6]">
                    ID Asignación: {currentPatient.idAsignacion} · ID Paciente:{' '}
                    {currentPatient.idPaciente ?? 'Sin ID'}
                  </p>
                  <div className="mt-2">
                    <Badge>{currentPatient.queueStatus}</Badge>
                  </div>
                </div>

                <Card className="p-4 border border-[#dce5f0]">
                  <h3 className="text-lg font-semibold text-[#0a1f5c] mb-4">
                    Examen clínico general
                  </h3>

                  <details open className="mb-4">
                    <summary className="cursor-pointer font-semibold text-[#1a2e50] bg-white rounded-xl border border-[#dce5f0] px-4 py-3">
                      Interrogatorio
                    </summary>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                      <Input
                        label="Heredofamiliares"
                        placeholder="Ej. Diabetes, hipertensión, glaucoma"
                        value={draft.interrogatorio.heredofamiliares}
                        onChange={(event) =>
                          updateSection('interrogatorio', {
                            ...draft.interrogatorio,
                            heredofamiliares: interrogationTextOnly(event.target.value),
                          })
                        }
                      />
                      <Input
                        label="No patológicos"
                        placeholder="Ej. Hábitos, ocupación, uso de pantallas"
                        value={draft.interrogatorio.no_patologicos}
                        onChange={(event) =>
                          updateSection('interrogatorio', {
                            ...draft.interrogatorio,
                            no_patologicos: interrogationTextOnly(event.target.value),
                          })
                        }
                      />
                      <Input
                        label="Patológicos"
                        placeholder="Ej. Alergias, cirugías, enfermedades"
                        value={draft.interrogatorio.patologicos}
                        onChange={(event) =>
                          updateSection('interrogatorio', {
                            ...draft.interrogatorio,
                            patologicos: interrogationTextOnly(event.target.value),
                          })
                        }
                      />
                      <Input
                        label="Visuales / oculares"
                        placeholder="Ej. Uso de lentes, cirugía ocular"
                        value={draft.interrogatorio.visuales_oculares}
                        onChange={(event) =>
                          updateSection('interrogatorio', {
                            ...draft.interrogatorio,
                            visuales_oculares: interrogationTextOnly(event.target.value),
                          })
                        }
                      />
                      <Input
                        label="Padecimiento actual *"
                        placeholder="Ej. Visión borrosa de lejos"
                        value={draft.interrogatorio.padecimiento_actual}
                        onChange={(event) =>
                          updateSection('interrogatorio', {
                            ...draft.interrogatorio,
                            padecimiento_actual: interrogationTextOnly(event.target.value),
                          })
                        }
                      />
                      <Input
                        label="Prediagnóstico *"
                        placeholder="Ej. Miopía leve"
                        value={draft.interrogatorio.prediagnostico}
                        onChange={(event) =>
                          updateSection('interrogatorio', {
                            ...draft.interrogatorio,
                            prediagnostico: interrogationTextOnly(event.target.value),
                          })
                        }
                      />
                    </div>
                  </details>

                  <details className="mb-4">
                    <summary className="cursor-pointer font-semibold text-[#1a2e50] bg-white rounded-xl border border-[#dce5f0] px-4 py-3">
                      Agudeza visual
                    </summary>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
                      <Input
                        label="Sin RX lejos OD"
                        placeholder="Ej. 20/40"
                        value={draft.agudezaVisual.sinRxLejosOD}
                        onChange={(event) =>
                          updateSection('agudezaVisual', {
                            ...draft.agudezaVisual,
                            sinRxLejosOD: snellenValue(event.target.value),
                          })
                        }
                      />
                      <Input
                        label="Sin RX lejos OI"
                        placeholder="Ej. 20/40"
                        value={draft.agudezaVisual.sinRxLejosOI}
                        onChange={(event) =>
                          updateSection('agudezaVisual', {
                            ...draft.agudezaVisual,
                            sinRxLejosOI: snellenValue(event.target.value),
                          })
                        }
                      />
                      <Input
                        label="Sin RX lejos AO"
                        placeholder="Ej. 20/30"
                        value={draft.agudezaVisual.sinRxLejosAO}
                        onChange={(event) =>
                          updateSection('agudezaVisual', {
                            ...draft.agudezaVisual,
                            sinRxLejosAO: snellenValue(event.target.value),
                          })
                        }
                      />
                      <Input
                        label="Sin RX cerca OD"
                        placeholder="Ej. J2"
                        value={draft.agudezaVisual.sinRxCercaOD}
                        onChange={(event) =>
                          updateSection('agudezaVisual', {
                            ...draft.agudezaVisual,
                            sinRxCercaOD: visualValue(event.target.value),
                          })
                        }
                      />
                      <Input
                        label="Sin RX cerca OI"
                        placeholder="Ej. J2"
                        value={draft.agudezaVisual.sinRxCercaOI}
                        onChange={(event) =>
                          updateSection('agudezaVisual', {
                            ...draft.agudezaVisual,
                            sinRxCercaOI: visualValue(event.target.value),
                          })
                        }
                      />
                      <Input
                        label="Sin RX cerca AO"
                        placeholder="Ej. J1"
                        value={draft.agudezaVisual.sinRxCercaAO}
                        onChange={(event) =>
                          updateSection('agudezaVisual', {
                            ...draft.agudezaVisual,
                            sinRxCercaAO: visualValue(event.target.value),
                          })
                        }
                      />
                      <Input
                        label="Con RX lejos OD"
                        placeholder="Ej. 20/20"
                        value={draft.agudezaVisual.conRxLejosOD}
                        onChange={(event) =>
                          updateSection('agudezaVisual', {
                            ...draft.agudezaVisual,
                            conRxLejosOD: snellenValue(event.target.value),
                          })
                        }
                      />
                      <Input
                        label="Con RX lejos OI"
                        placeholder="Ej. 20/20"
                        value={draft.agudezaVisual.conRxLejosOI}
                        onChange={(event) =>
                          updateSection('agudezaVisual', {
                            ...draft.agudezaVisual,
                            conRxLejosOI: snellenValue(event.target.value),
                          })
                        }
                      />
                      <Input
                        label="Con RX lejos AO"
                        placeholder="Ej. 20/20"
                        value={draft.agudezaVisual.conRxLejosAO}
                        onChange={(event) =>
                          updateSection('agudezaVisual', {
                            ...draft.agudezaVisual,
                            conRxLejosAO: snellenValue(event.target.value),
                          })
                        }
                      />
                    </div>
                  </details>

                  <details className="mb-4">
                    <summary className="cursor-pointer font-semibold text-[#1a2e50] bg-white rounded-xl border border-[#dce5f0] px-4 py-3">
                      Lensometría y refracción
                    </summary>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
                      <Input
                        label="Lensometría OD esfera"
                        placeholder="Ej. -1.25"
                        value={draft.lensometria.od.esfera}
                        onChange={(event) =>
                          updateSection('lensometria', {
                            ...draft.lensometria,
                            od: {
                              ...draft.lensometria.od,
                              esfera: updateSignedNumber(event.target.value, 'negative'),
                            },
                          })
                        }
                      />
                      <Input
                        label="Lensometría OD cilindro"
                        placeholder="Ej. -0.75"
                        value={draft.lensometria.od.cilindro}
                        onChange={(event) =>
                          updateSection('lensometria', {
                            ...draft.lensometria,
                            od: {
                              ...draft.lensometria.od,
                              cilindro: updateSignedNumber(event.target.value, 'negative'),
                            },
                          })
                        }
                      />
                      <Input
                        label="Lensometría OD eje"
                        placeholder="Ej. 180"
                        value={draft.lensometria.od.eje}
                        onChange={(event) =>
                          updateSection('lensometria', {
                            ...draft.lensometria,
                            od: {
                              ...draft.lensometria.od,
                              eje: toIntegerString(event.target.value),
                            },
                          })
                        }
                      />
                      <Input
                        label="Lensometría OI esfera"
                        placeholder="Ej. -1.00"
                        value={draft.lensometria.oi.esfera}
                        onChange={(event) =>
                          updateSection('lensometria', {
                            ...draft.lensometria,
                            oi: {
                              ...draft.lensometria.oi,
                              esfera: updateSignedNumber(event.target.value, 'negative'),
                            },
                          })
                        }
                      />
                      <Input
                        label="Lensometría OI cilindro"
                        placeholder="Ej. -0.50"
                        value={draft.lensometria.oi.cilindro}
                        onChange={(event) =>
                          updateSection('lensometria', {
                            ...draft.lensometria,
                            oi: {
                              ...draft.lensometria.oi,
                              cilindro: updateSignedNumber(event.target.value, 'negative'),
                            },
                          })
                        }
                      />
                      <Input
                        label="Lensometría OI eje"
                        placeholder="Ej. 170"
                        value={draft.lensometria.oi.eje}
                        onChange={(event) =>
                          updateSection('lensometria', {
                            ...draft.lensometria,
                            oi: {
                              ...draft.lensometria.oi,
                              eje: toIntegerString(event.target.value),
                            },
                          })
                        }
                      />
                      <Input
                        label="ADD"
                        placeholder="Ej. +1.25"
                        value={draft.lensometria.add}
                        onChange={(event) =>
                          updateSection('lensometria', {
                            ...draft.lensometria,
                            add: updateSignedNumber(event.target.value, 'positive'),
                          })
                        }
                      />
                      <Input
                        label="Centro óptico"
                        placeholder="Ej. 32/31"
                        value={draft.lensometria.centro_optico}
                        onChange={(event) =>
                          updateSection('lensometria', {
                            ...draft.lensometria,
                            centro_optico: opticalCenterValue(event.target.value),
                          })
                        }
                      />
                      <Input
                        label="Tipo bifocal / multifocal"
                        placeholder="Ej. Progresivo"
                        value={draft.lensometria.tipo_bifocal_multifocal}
                        onChange={(event) =>
                          updateSection('lensometria', {
                            ...draft.lensometria,
                            tipo_bifocal_multifocal: lettersOnly(event.target.value),
                          })
                        }
                      />
                    </div>
                  </details>

                  <details className="mb-4">
                    <summary className="cursor-pointer font-semibold text-[#1a2e50] bg-white rounded-xl border border-[#dce5f0] px-4 py-3">
                      Estado refractivo y tonometría
                    </summary>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                      <Input
                        label="Queratometría OD"
                        placeholder="Ej. 43.25"
                        value={draft.estadoRefractivo.queratometriaOD}
                        onChange={(event) =>
                          updateSection('estadoRefractivo', {
                            ...draft.estadoRefractivo,
                            queratometriaOD: updateSignedNumber(event.target.value, 'positive'),
                          })
                        }
                      />
                      <Input
                        label="Queratometría OI"
                        placeholder="Ej. 44.00"
                        value={draft.estadoRefractivo.queratometriaOI}
                        onChange={(event) =>
                          updateSection('estadoRefractivo', {
                            ...draft.estadoRefractivo,
                            queratometriaOI: updateSignedNumber(event.target.value, 'positive'),
                          })
                        }
                      />
                      <Input
                        label="Retinoscopía OD"
                        placeholder="Ej. -1.25"
                        value={draft.estadoRefractivo.retinoscopiaOD}
                        onChange={(event) =>
                          updateSection('estadoRefractivo', {
                            ...draft.estadoRefractivo,
                            retinoscopiaOD: updateSignedNumber(event.target.value, 'negative'),
                          })
                        }
                      />
                      <Input
                        label="Retinoscopía OI"
                        placeholder="Ej. -1.00"
                        value={draft.estadoRefractivo.retinoscopiaOI}
                        onChange={(event) =>
                          updateSection('estadoRefractivo', {
                            ...draft.estadoRefractivo,
                            retinoscopiaOI: updateSignedNumber(event.target.value, 'negative'),
                          })
                        }
                      />
                      <Input
                        label="Subjetivo OD"
                        placeholder="Ej. -1.25"
                        value={draft.estadoRefractivo.subjetivoOD}
                        onChange={(event) =>
                          updateSection('estadoRefractivo', {
                            ...draft.estadoRefractivo,
                            subjetivoOD: updateSignedNumber(event.target.value, 'negative'),
                          })
                        }
                      />
                      <Input
                        label="Subjetivo OI"
                        placeholder="Ej. -1.00"
                        value={draft.estadoRefractivo.subjetivoOI}
                        onChange={(event) =>
                          updateSection('estadoRefractivo', {
                            ...draft.estadoRefractivo,
                            subjetivoOI: updateSignedNumber(event.target.value, 'negative'),
                          })
                        }
                      />
                      <Input
                        label="AV lejana"
                        placeholder="Ej. 20/20"
                        value={draft.estadoRefractivo.av_lejana}
                        onChange={(event) =>
                          updateSection('estadoRefractivo', {
                            ...draft.estadoRefractivo,
                            av_lejana: snellenValue(event.target.value),
                          })
                        }
                      />
                      <Input
                        label="Tonometría OD"
                        placeholder="Ej. 16"
                        value={draft.tonometria.od}
                        onChange={(event) =>
                          updateSection('tonometria', {
                            ...draft.tonometria,
                            od: updateSignedNumber(event.target.value, 'positive'),
                          })
                        }
                      />
                      <Input
                        label="Tonometría OI"
                        placeholder="Ej. 15"
                        value={draft.tonometria.oi}
                        onChange={(event) =>
                          updateSection('tonometria', {
                            ...draft.tonometria,
                            oi: updateSignedNumber(event.target.value, 'positive'),
                          })
                        }
                      />
                      <Input
                        label="Método tonometría"
                        placeholder="Ej. Aire"
                        value={draft.tonometria.metodo}
                        onChange={(event) =>
                          updateSection('tonometria', {
                            ...draft.tonometria,
                            metodo: lettersOnly(event.target.value),
                          })
                        }
                      />
                    </div>
                  </details>

                  <details open className="mb-4">
                    <summary className="cursor-pointer font-semibold text-[#1a2e50] bg-white rounded-xl border border-[#dce5f0] px-4 py-3">
                      Diagnóstico y receta final
                    </summary>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                      <Input
                        label="Diagnóstico refractivo OD *"
                        placeholder="Ej. Miopía leve"
                        value={draft.diagnostico.refractivoOD}
                        onChange={(event) =>
                          updateSection('diagnostico', {
                            ...draft.diagnostico,
                            refractivoOD: textOnly(event.target.value),
                          })
                        }
                      />
                      <Input
                        label="Diagnóstico refractivo OI"
                        placeholder="Ej. Astigmatismo leve"
                        value={draft.diagnostico.refractivoOI}
                        onChange={(event) =>
                          updateSection('diagnostico', {
                            ...draft.diagnostico,
                            refractivoOI: textOnly(event.target.value),
                          })
                        }
                      />
                      <Input
                        label="Diagnóstico patológico OD"
                        placeholder="Ej. Sin hallazgos"
                        value={draft.diagnostico.patologicoOD}
                        onChange={(event) =>
                          updateSection('diagnostico', {
                            ...draft.diagnostico,
                            patologicoOD: textOnly(event.target.value),
                          })
                        }
                      />
                      <Input
                        label="Diagnóstico patológico OI"
                        placeholder="Ej. Sin hallazgos"
                        value={draft.diagnostico.patologicoOI}
                        onChange={(event) =>
                          updateSection('diagnostico', {
                            ...draft.diagnostico,
                            patologicoOI: textOnly(event.target.value),
                          })
                        }
                      />
                      <Input
                        label="Diagnóstico binocular"
                        placeholder="Ej. Sin alteraciones"
                        value={draft.diagnostico.binocular}
                        onChange={(event) =>
                          updateSection('diagnostico', {
                            ...draft.diagnostico,
                            binocular: textOnly(event.target.value),
                          })
                        }
                      />
                      <Input
                        label="Diagnóstico sensorial"
                        placeholder="Ej. Sin alteraciones"
                        value={draft.diagnostico.sensorial}
                        onChange={(event) =>
                          updateSection('diagnostico', {
                            ...draft.diagnostico,
                            sensorial: textOnly(event.target.value),
                          })
                        }
                      />
                      <Input
                        label="Plan de tratamiento"
                        placeholder="Ej. Uso de lentes"
                        value={draft.plan_tratamiento}
                        onChange={(event) => updateDraft({ plan_tratamiento: textOnly(event.target.value) })}
                      />
                      <Input
                        label="Pronóstico"
                        placeholder="Ej. Favorable"
                        value={draft.pronostico}
                        onChange={(event) => updateDraft({ pronostico: textOnly(event.target.value) })}
                      />
                      <Input
                        label="Recomendaciones próxima cita"
                        placeholder="Ej. Revisión en 6 meses"
                        value={draft.recomendaciones_proxima_cita}
                        onChange={(event) =>
                          updateDraft({ recomendaciones_proxima_cita: textOnly(event.target.value) })
                        }
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
                      <Input
                        label="Receta OD esfera *"
                        placeholder="Ej. -1.25"
                        value={draft.recetaFinal.od.esfera}
                        onChange={(event) =>
                          updateSection('recetaFinal', {
                            ...draft.recetaFinal,
                            od: {
                              ...draft.recetaFinal.od,
                              esfera: updateSignedNumber(event.target.value, 'negative'),
                            },
                          })
                        }
                      />
                      <Input
                        label="Receta OD cilindro *"
                        placeholder="Ej. -0.75"
                        value={draft.recetaFinal.od.cilindro}
                        onChange={(event) =>
                          updateSection('recetaFinal', {
                            ...draft.recetaFinal,
                            od: {
                              ...draft.recetaFinal.od,
                              cilindro: updateSignedNumber(event.target.value, 'negative'),
                            },
                          })
                        }
                      />
                      <Input
                        label="Receta OD eje *"
                        placeholder="Ej. 180"
                        value={draft.recetaFinal.od.eje}
                        onChange={(event) =>
                          updateSection('recetaFinal', {
                            ...draft.recetaFinal,
                            od: {
                              ...draft.recetaFinal.od,
                              eje: toIntegerString(event.target.value),
                            },
                          })
                        }
                      />
                      <Input
                        label="Receta OD prisma"
                        placeholder="Ej. 0.50"
                        value={draft.recetaFinal.od.prisma}
                        onChange={(event) =>
                          updateSection('recetaFinal', {
                            ...draft.recetaFinal,
                            od: {
                              ...draft.recetaFinal.od,
                              prisma: updateNumber(event.target.value),
                            },
                          })
                        }
                      />
                      <Input
                        label="Receta OD eje prisma"
                        placeholder="Ej. 90"
                        value={draft.recetaFinal.od.eje_prisma}
                        onChange={(event) =>
                          updateSection('recetaFinal', {
                            ...draft.recetaFinal,
                            od: {
                              ...draft.recetaFinal.od,
                              eje_prisma: toIntegerString(event.target.value),
                            },
                          })
                        }
                      />
                      <Input
                        label="Receta OI esfera *"
                        placeholder="Ej. -1.00"
                        value={draft.recetaFinal.oi.esfera}
                        onChange={(event) =>
                          updateSection('recetaFinal', {
                            ...draft.recetaFinal,
                            oi: {
                              ...draft.recetaFinal.oi,
                              esfera: updateSignedNumber(event.target.value, 'negative'),
                            },
                          })
                        }
                      />
                      <Input
                        label="Receta OI cilindro *"
                        placeholder="Ej. -0.50"
                        value={draft.recetaFinal.oi.cilindro}
                        onChange={(event) =>
                          updateSection('recetaFinal', {
                            ...draft.recetaFinal,
                            oi: {
                              ...draft.recetaFinal.oi,
                              cilindro: updateSignedNumber(event.target.value, 'negative'),
                            },
                          })
                        }
                      />
                      <Input
                        label="Receta OI eje *"
                        placeholder="Ej. 170"
                        value={draft.recetaFinal.oi.eje}
                        onChange={(event) =>
                          updateSection('recetaFinal', {
                            ...draft.recetaFinal,
                            oi: {
                              ...draft.recetaFinal.oi,
                              eje: toIntegerString(event.target.value),
                            },
                          })
                        }
                      />
                      <Input
                        label="Receta OI prisma"
                        placeholder="Ej. 0.50"
                        value={draft.recetaFinal.oi.prisma}
                        onChange={(event) =>
                          updateSection('recetaFinal', {
                            ...draft.recetaFinal,
                            oi: {
                              ...draft.recetaFinal.oi,
                              prisma: updateNumber(event.target.value),
                            },
                          })
                        }
                      />
                      <Input
                        label="Receta OI eje prisma"
                        placeholder="Ej. 90"
                        value={draft.recetaFinal.oi.eje_prisma}
                        onChange={(event) =>
                          updateSection('recetaFinal', {
                            ...draft.recetaFinal,
                            oi: {
                              ...draft.recetaFinal.oi,
                              eje_prisma: toIntegerString(event.target.value),
                            },
                          })
                        }
                      />
                      <Input
                        label="DI *"
                        placeholder="Ej. 63"
                        value={draft.recetaFinal.di}
                        onChange={(event) =>
                          updateSection('recetaFinal', {
                            ...draft.recetaFinal,
                            di: updateSignedNumber(event.target.value, 'positive'),
                          })
                        }
                      />
                      <Input
                        label="ADD"
                        placeholder="Ej. +1.25"
                        value={draft.recetaFinal.add}
                        onChange={(event) =>
                          updateSection('recetaFinal', {
                            ...draft.recetaFinal,
                            add: updateSignedNumber(event.target.value, 'positive'),
                          })
                        }
                      />
                    </div>
                  </details>

                  <div className="mt-4">
                    <Select
                      label="¿Requiere fabricación de lentes?"
                      options={[
                        { value: 'SI', label: 'Sí' },
                        { value: 'NO', label: 'No' },
                      ]}
                      value={draft.requiresManufacture}
                      onChange={(event) =>
                        updateDraft({
                          requiresManufacture: event.target.value as 'SI' | 'NO',
                        })
                      }
                    />
                  </div>

                  {draft.requiresManufacture === 'SI' && (
                    <Card className="p-4 mt-4 border border-[#dce5f0]">
                      <h3 className="text-lg font-semibold text-[#0a1f5c] mb-4">
                        Requerimientos de fabricación de lentes
                      </h3>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <Input
                          label="Tipo ADD"
                          placeholder="Ej. Cerca"
                          value={draft.fabricacion.tipo_add}
                          onChange={(event) =>
                            updateSection('fabricacion', {
                              ...draft.fabricacion,
                              tipo_add: lettersOnly(event.target.value),
                            })
                          }
                        />
                        <Input
                          label="Tipo de lente *"
                          placeholder="Ej. Monofocal"
                          value={draft.fabricacion.tipo_lente}
                          onChange={(event) =>
                            updateSection('fabricacion', {
                              ...draft.fabricacion,
                              tipo_lente: lettersOnly(event.target.value),
                            })
                          }
                        />
                        <Input
                          label="Material *"
                          placeholder="Ej. Policarbonato"
                          value={draft.fabricacion.material}
                          onChange={(event) =>
                            updateSection('fabricacion', {
                              ...draft.fabricacion,
                              material: lettersOnly(event.target.value),
                            })
                          }
                        />
                        <Input
                          label="Tratamiento *"
                          placeholder="Ej. Antirreflejante"
                          value={draft.fabricacion.tratamiento}
                          onChange={(event) =>
                            updateSection('fabricacion', {
                              ...draft.fabricacion,
                              tratamiento: lettersOnly(event.target.value),
                            })
                          }
                        />
                        <Input
                          label="Filtro"
                          placeholder="Ej. Blue Block"
                          value={draft.fabricacion.filtro}
                          onChange={(event) =>
                            updateSection('fabricacion', {
                              ...draft.fabricacion,
                              filtro: lettersOnly(event.target.value),
                            })
                          }
                        />
                        <Input
                          label="Diseño *"
                          placeholder="Ej. Asférico"
                          value={draft.fabricacion.diseno}
                          onChange={(event) =>
                            updateSection('fabricacion', {
                              ...draft.fabricacion,
                              diseno: lettersOnly(event.target.value),
                            })
                          }
                        />
                        <Input
                          label="Color / tinte"
                          placeholder="Ej. Gris"
                          value={draft.fabricacion.color_tinte}
                          onChange={(event) =>
                            updateSection('fabricacion', {
                              ...draft.fabricacion,
                              color_tinte: lettersOnly(event.target.value),
                            })
                          }
                        />
                        <Input
                          label="Índice de refracción *"
                          placeholder="Ej. 1.59"
                          value={draft.fabricacion.indice_refraccion}
                          onChange={(event) =>
                            updateSection('fabricacion', {
                              ...draft.fabricacion,
                              indice_refraccion: updateSignedNumber(event.target.value, 'positive'),
                            })
                          }
                        />
                        <Input
                          label="Observaciones fabricación"
                          placeholder="Ej. Prioridad normal"
                          value={draft.fabricacion.observaciones_fabricacion}
                          onChange={(event) =>
                            updateSection('fabricacion', {
                              ...draft.fabricacion,
                              observaciones_fabricacion: textOnly(event.target.value),
                            })
                          }
                        />
                      </div>
                    </Card>
                  )}
                </Card>

                {recipeWarnings.length > 0 && (
                  <div className="mt-4 p-4 bg-yellow-50 rounded-xl border border-yellow-200">
                    <div className="flex items-center gap-2 text-yellow-800 mb-2">
                      <AlertTriangle className="w-5 h-5" />
                      <p className="font-medium">Validaciones pendientes</p>
                    </div>
                    <ul className="list-disc pl-6 text-sm text-yellow-800">
                      {recipeWarnings.map((warning) => (
                        <li key={warning}>{warning}</li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="mt-5 flex flex-wrap gap-3">
                  <Button
                    onClick={finalizeConsultation}
                    disabled={savingFlow || currentPatient.queueStatus !== 'EN_CONSULTA'}
                  >
                    {savingFlow ? 'Procesando...' : 'Finalizar consulta'}
                  </Button>
                  <Badge>Temp guardado: {draft.lastSavedAt ?? 'Sin guardado'}</Badge>
                </div>
              </>
            )}
          </Card>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          <Card className="p-6">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-xl font-semibold text-[#0a1f5c]">Traspasos a ventas</h2>
              <UserCheck className="w-6 h-6 text-[#2952b3]" />
            </div>

            <div className="space-y-3 max-h-[360px] overflow-auto pr-1">
              {state.salesTasks.length === 0 && (
                <p className="text-sm text-[#7a8ba6]">Sin tareas enviadas a ventas.</p>
              )}
              {state.salesTasks.map((task) => (
                <div key={task.id} className="p-4 bg-white rounded-xl border border-[#dce5f0]">
                  <p className="font-medium text-[#1a2e50]">{task.patientName}</p>
                  <p className="text-sm text-[#7a8ba6]">{task.createdAt}</p>
                  <p className="text-sm text-[#4a5e7a] mt-2">{task.message}</p>
                </div>
              ))}
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-xl font-semibold text-[#0a1f5c]">Historial clínico del día</h2>
              <FileText className="w-6 h-6 text-[#2952b3]" />
            </div>

            <div className="space-y-3 max-h-[360px] overflow-auto pr-1">
              {state.records.length === 0 && (
                <p className="text-sm text-[#7a8ba6]">No hay consultas finalizadas todavía.</p>
              )}
              {state.records.map((record) => (
                <div key={record.id} className="p-4 bg-white rounded-xl border border-[#dce5f0]">
                  <p className="font-medium text-[#1a2e50]">{record.patientName}</p>
                  <p className="text-sm text-[#7a8ba6]">{record.closedAt}</p>
                  <p className="text-sm text-[#4a5e7a] mt-2">
                    <span className="font-medium">Diagnóstico:</span> {record.diagnosis}
                  </p>
                  <p className="text-sm text-[#4a5e7a]">
                    <span className="font-medium">Receta:</span> {record.prescription}
                  </p>
                </div>
              ))}
            </div>
          </Card>
        </div>

        <Card className="p-6">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-xl font-semibold text-[#0a1f5c]">Nota técnica</h2>
            <Eye className="w-6 h-6 text-[#2952b3]" />
          </div>
          <p className="text-sm text-[#4a5e7a]">
            El botón finalizar consulta ejecuta el flujo completo: validación del formulario, registro del examen,
            registro de especificaciones si aplica y cierre de consulta.
          </p>
        </Card>
      </div>
    </div>
  );
}
