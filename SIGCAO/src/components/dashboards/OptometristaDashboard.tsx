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
import type { Patient } from '../../types';

type PatientQueueStatus = 'EN_ESPERA' | 'EN_CONSULTA' | 'FINALIZADO';

type QueuePatient = Patient & {
  idAsignacion: number;
  curp?: string;
  fechaNacimiento?: string;
  genero?: string;
  estadoAsignacion?: string;
  fechaAsignacion?: string;
  waitSince: string;
  queueStatus: PatientQueueStatus;
};

type SujetoDTO = {
  idSujeto?: number;
  nombre?: string;
  apellidoPaterno?: string;
  apellidoMaterno?: string;
  curp?: string;
  fechaNacimiento?: string;
  genero?: string;
  idEstatus?: number;
};

type AsignacionPacienteDTO = {
  idAsignacion: number;
  paciente?: SujetoDTO;
  optometrista?: SujetoDTO;
  estadoAsignacion?: string;
  fechaAsignacion?: string;
  fechaFin?: string | null;
  creadoPor?: string;
  fechaCreacion?: string;
};

type ExamDraft = {
  clinicalExam: any;
  requiresManufacture: 'SI' | 'NO';
  manufacturingSpecs: any;

  generatedRecipe: boolean;
  prescription: string;

  examSaved: boolean;
  manufacturingSaved: boolean;
  savedExamId?: number;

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
  optometristStatus: 'DISPONIBLE' | 'NO_DISPONIBLE';
  patients: QueuePatient[];
  tempStorage: Record<string, ExamDraft>;
  records: ConsultationRecord[];
  salesTasks: SalesTransferTask[];
};

const STORAGE_KEY = 'sigcao-optometrista-state-v6';

import { API_OPTOMETRY } from '../../config/env';

const API_BASE = API_OPTOMETRY;

const API_ENDPOINTS = {
  pacientesAsignados:
    `${API_BASE}/optometrista/pacientes/asignados`,

  iniciarConsulta:
    `${API_BASE}/optometrista/consulta/iniciar`,

  registrarExamen:
    `${API_BASE}/optometrista/consulta/examen`,

  registrarEspecificacionesLentes:
    `${API_BASE}/optometrista/lentes/especificaciones`,

  finalizarConsulta:
    `${API_BASE}/optometrista/consulta/finalizar`,
};

const USE_MOCK_ENDPOINTS = false;

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value));
}

const defaultClinicalExam = {
  idAsignacion: 15,
  tipoExamen: 'OPTOMETRICO_GENERAL',
  resultados: {
    interrogatorio: {
      heredofamiliares: '',
      no_patologicos: '',
      patologicos: '',
      visuales_oculares: '',
      padecimiento_actual: '',
      prediagnostico: '',
    },
    agudeza_visual: {
      sin_rx_lejos: {
        od: { snellen: '', metros: '', decimal: '', mar: '' },
        oi: { snellen: '', metros: '', decimal: '', mar: '' },
        ao: { snellen: '', metros: '', decimal: '', mar: '' },
      },
      sin_rx_cerca: {
        od: { m: '', jaeger: '', puntos: '', snellen: '' },
        oi: { m: '', jaeger: '', puntos: '', snellen: '' },
        ao: { m: '', jaeger: '', puntos: '', snellen: '' },
      },
      con_rx_lejos: {
        od: { snellen: '', metros: '', decimal: '', mar: '' },
        oi: { snellen: '', metros: '', decimal: '', mar: '' },
        ao: { snellen: '', metros: '', decimal: '', mar: '' },
      },
      capacidad_visual: {
        diametro: '',
        od: '',
        ao: '',
      },
    },
    lensometria: {
      od: { esfera: '', cilindro: '', eje: '', mar: '', base: '' },
      oi: { esfera: '', cilindro: '', eje: '', mar: '', base: '' },
      add: '',
      distancia_rango: '',
      centro_optico: '',
      tipo_bifocal_multifocal: '',
    },
    alineacion_ocular: {
      lejos: '',
      cerca: '',
      metodo: '',
    },
    motilidad: {
      versiones: '',
      ducciones: '',
      sacadicos: '',
      persecucion: '',
    },
    exploracion_segmento_anterior: {
      anexos: {
        od: '',
        oi: '',
      },
      segmento_anterior: {
        od: '',
        oi: '',
      },
    },
    via_pupilar: {
      diametro_pupilar: {
        od: '',
        oi: '',
      },
      fotomotor: {
        od: true,
        oi: true,
      },
      consensual: {
        od: true,
        oi: true,
      },
      acomodativo: {
        od: true,
        oi: true,
      },
      pupila_anisocorica: false,
      pupila_isocorica: true,
      respuesta_acomodacion: {
        iguales: true,
        redondas: true,
        responde_luz: true,
      },
    },
    dip: {
      valor: '',
      unidad: 'mm',
    },
    dominancia_ocular: {
      od: false,
      oi: false,
    },
    estado_refractivo: {
      queratometria: {
        od: '',
        oi: '',
      },
      astigmatismo_corneal: {
        od: '',
        oi: '',
      },
      astigmatismo_javal: {
        od: '',
        oi: '',
      },
      retinoscopia: {
        od: '',
        oi: '',
      },
      subjetivo: {
        od: '',
        oi: '',
      },
      balance_binocular: '',
      av_lejana: '',
    },
    subjetivo_cerca: {
      rx_lejos: {
        od: { m: '', jaeger: '', puntos: '', snellen: '' },
        oi: { m: '', jaeger: '', puntos: '', snellen: '' },
        ao: { m: '', jaeger: '', puntos: '', snellen: '' },
      },
      add: '',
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
      amp_acom: {
        od: '',
        oi: '',
        ao: '',
      },
    },
    forias: {
      con_rx: {
        horizontales: {
          lejos: '',
          cerca: '',
        },
        verticales: {
          lejos: '',
          cerca: '',
        },
      },
      metodo: '',
    },
    vergencias: {
      positivas: {
        lejos: [],
        cerca: [],
      },
      negativas: {
        lejos: [],
        cerca: [],
      },
      supravergencias: {
        lejos: '',
        cerca: '',
      },
      infravergencias: {
        lejos: '',
        cerca: '',
      },
    },
    metodo_grafico: {
      integracion_binocular: '',
      vision_estereoscopica: '',
      prueba: '',
    },
    grid_amsler: {
      od: '',
      oi: '',
    },
    sensibilidad_contraste: '',
    vision_cromatica: '',
    tonometria: {
      metodo_anestesico: '',
      fecha: '',
      hora: '',
      od: '',
      oi: '',
      metodo: '',
    },
    paquimetria: {
      od: {
        cct: '',
        pio_corregida: '',
      },
      oi: {
        cct: '',
        pio_corregida: '',
      },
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
        od: '',
        oi: '',
      },
      patologico: {
        od: '',
        oi: '',
      },
      binocular: '',
      sensorial: '',
    },
    plan_tratamiento: '',
    pronostico: '',
    recomendaciones_proxima_cita: '',
    receta_final: {
      od: {
        esfera: '',
        cilindro: '',
        eje: '',
        prisma: '',
        eje_prisma: '',
      },
      oi: {
        esfera: '',
        cilindro: '',
        eje: '',
        prisma: '',
        eje_prisma: '',
      },
      di: '',
      add: '',
    },
  },
};

const defaultManufacturingSpecs = {
  idExamen: 1,
  idAsignacion: 15,
  especificacionesLentes: {
    graduacion: {
      od: {
        esfera: '',
        cilindro: '',
        eje: '',
        prisma: '',
        eje_prisma: '',
      },
      oi: {
        esfera: '',
        cilindro: '',
        eje: '',
        prisma: '',
        eje_prisma: '',
      },
    },
    adicion: {
      add: '',
      tipo_add: '',
    },
    distancia_interpupilar: {
      di: '',
      unidad: 'mm',
    },
    tipo_lente: '',
    material: '',
    tratamiento: '',
    filtro: '',
    diseno: '',
    color_tinte: '',
    indice_refraccion: '',
    observaciones_fabricacion: '',
  },
};

const createEmptyDraft = (): ExamDraft => ({
  clinicalExam: clone(defaultClinicalExam),
  requiresManufacture: 'SI',
  manufacturingSpecs: clone(defaultManufacturingSpecs),
  generatedRecipe: false,
  prescription: '',
  examSaved: false,
  manufacturingSaved: false,
  savedExamId: undefined,
});


function buildPatientName(sujeto?: SujetoDTO) {
  return [sujeto?.nombre, sujeto?.apellidoPaterno, sujeto?.apellidoMaterno]
    .filter(Boolean)
    .join(' ') || 'Paciente sin nombre';
}

function mapAsignacionToQueuePatient(asignacion: AsignacionPacienteDTO): QueuePatient {
  const paciente = asignacion.paciente ?? {};
  const fechaAsignacion = asignacion.fechaAsignacion ?? new Date().toISOString();

  return {
    id: String(paciente.idSujeto ?? asignacion.idAsignacion),
    idAsignacion: asignacion.idAsignacion,
    name: buildPatientName(paciente),
    phone: 'Sin teléfono registrado',
    symptoms: 'Paciente asignado a consulta optométrica',
    assignedOptometrist: buildPatientName(asignacion.optometrista),
    consultationStatus: 'EN_ESPERA_CONSULTA',
    status: 'EN_ESPERA',
    curp: paciente.curp,
    fechaNacimiento: paciente.fechaNacimiento,
    genero: paciente.genero,
    estadoAsignacion: asignacion.estadoAsignacion,
    fechaAsignacion,
    waitSince: fechaAsignacion,
    queueStatus: 'EN_ESPERA',
  };
}

function mockAssignedPatients(): QueuePatient[] {
  return [
    {
      id: '2001',
      idAsignacion: 15,
      name: 'Carlos Ramírez López',
      phone: 'Sin teléfono registrado',
      symptoms: 'Paciente asignado a consulta optométrica',
      assignedOptometrist: 'Optometrista Demo',
      consultationStatus: 'EN_ESPERA_CONSULTA',
      status: 'EN_ESPERA',
      curp: 'RALC990101HDFMRS01',
      fechaNacimiento: '1999-01-01',
      genero: 'M',
      estadoAsignacion: 'ACTIVA',
      fechaAsignacion: new Date().toISOString(),
      waitSince: new Date().toISOString(),
      queueStatus: 'EN_ESPERA',
    },
  ];
}

const initialState: DashboardState = {
  optometristStatus: 'DISPONIBLE',
  patients: [],
  tempStorage: {},
  records: [],
  salesTasks: [],
};

const clinicalSections = [
  { title: 'Interrogatorio', path: ['resultados', 'interrogatorio'] },
  { title: 'Agudeza visual', path: ['resultados', 'agudeza_visual'] },
  { title: 'Lensometría', path: ['resultados', 'lensometria'] },
  { title: 'Alineación ocular', path: ['resultados', 'alineacion_ocular'] },
  { title: 'Motilidad', path: ['resultados', 'motilidad'] },
  { title: 'Exploración segmento anterior', path: ['resultados', 'exploracion_segmento_anterior'] },
  { title: 'Vía pupilar', path: ['resultados', 'via_pupilar'] },
  { title: 'DIP', path: ['resultados', 'dip'] },
  { title: 'Dominancia ocular', path: ['resultados', 'dominancia_ocular'] },
  { title: 'Estado refractivo', path: ['resultados', 'estado_refractivo'] },
  { title: 'Subjetivo cerca', path: ['resultados', 'subjetivo_cerca'] },
  { title: 'Binocularidad', path: ['resultados', 'binocularidad'] },
  { title: 'Forias', path: ['resultados', 'forias'] },
  { title: 'Vergencias', path: ['resultados', 'vergencias'] },
  { title: 'Método gráfico', path: ['resultados', 'metodo_grafico'] },
  { title: 'Grid Amsler', path: ['resultados', 'grid_amsler'] },
  { title: 'Sensibilidad y visión cromática', path: ['resultados'] },
  { title: 'Tonometría', path: ['resultados', 'tonometria'] },
  { title: 'Paquimetría', path: ['resultados', 'paquimetria'] },
  { title: 'Campimetría', path: ['resultados', 'campimetria'] },
  { title: 'Biomicroscopia', path: ['resultados', 'biomicroscopia'] },
  { title: 'Oftalmoscopia', path: ['resultados', 'oftalmoscopia'] },
  { title: 'Diagnóstico', path: ['resultados', 'diagnostico'] },
  { title: 'Plan, pronóstico y próxima cita', path: ['resultados'] },
  { title: 'Receta final', path: ['resultados', 'receta_final'] },
];

const manufacturingSections = [
  { title: 'Graduación', path: ['especificacionesLentes', 'graduacion'] },
  { title: 'Adición', path: ['especificacionesLentes', 'adicion'] },
  { title: 'Distancia interpupilar', path: ['especificacionesLentes', 'distancia_interpupilar'] },
  { title: 'Características de lente', path: ['especificacionesLentes'] },
];

function loadState(): DashboardState {
  if (typeof window === 'undefined') return initialState;

  const saved = window.localStorage.getItem(STORAGE_KEY);
  if (!saved) return initialState;

  try {
    return { ...initialState, ...JSON.parse(saved) } as DashboardState;
  } catch {
    return initialState;
  }
}

function nowString() {
  return new Date().toLocaleString('es-MX', { hour12: false });
}

function createId(prefix: string) {
  return `${prefix}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
}

function minutesWaiting(waitSinceIso: string) {
  const diffMs = Date.now() - new Date(waitSinceIso).getTime();
  return Math.max(1, Math.floor(diffMs / 60000));
}

function getByPath(source: any, path: string[]) {
  return path.reduce((acc, key) => acc?.[key], source);
}

function setByPath(source: any, path: string[], value: any) {
  const copy = clone(source);
  let current = copy;

  path.slice(0, -1).forEach((key) => {
    current[key] = Array.isArray(current[key]) ? [...current[key]] : { ...current[key] };
    current = current[key];
  });

  current[path[path.length - 1]] = value;
  return copy;
}

function prettyLabel(key: string) {
  return key
    .replace(/_/g, ' ')
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/\bod\b/gi, 'OD')
    .replace(/\boi\b/gi, 'OI')
    .replace(/\bao\b/gi, 'AO')
    .replace(/\bav\b/gi, 'AV')
    .replace(/\bdi\b/gi, 'DI')
    .replace(/\bpio\b/gi, 'PIO')
    .replace(/\bcct\b/gi, 'CCT')
    .replace(/\brx\b/gi, 'RX')
    .replace(/\badd\b/gi, 'ADD')
    .replace(/\bmar\b/gi, 'MAR')
    .replace(/^\w/, (char) => char.toUpperCase());
}

function shouldSkipField(path: string[]) {
  const joined = path.join('.');

  const hiddenFromSensibilidad = [
    'resultados.interrogatorio',
    'resultados.agudeza_visual',
    'resultados.lensometria',
    'resultados.alineacion_ocular',
    'resultados.motilidad',
    'resultados.exploracion_segmento_anterior',
    'resultados.via_pupilar',
    'resultados.dip',
    'resultados.dominancia_ocular',
    'resultados.estado_refractivo',
    'resultados.subjetivo_cerca',
    'resultados.binocularidad',
    'resultados.forias',
    'resultados.vergencias',
    'resultados.metodo_grafico',
    'resultados.grid_amsler',
    'resultados.tonometria',
    'resultados.paquimetria',
    'resultados.campimetria',
    'resultados.biomicroscopia',
    'resultados.oftalmoscopia',
    'resultados.diagnostico',
    'resultados.receta_final',
  ];

  const hiddenFromPlan = [
    ...hiddenFromSensibilidad,
    'resultados.sensibilidad_contraste',
    'resultados.vision_cromatica',
  ];

  const hiddenFromManufacturingMain = [
    'especificacionesLentes.graduacion',
    'especificacionesLentes.adicion',
    'especificacionesLentes.distancia_interpupilar',
  ];

  if (path[0] === 'resultados' && path.length === 2) {
    return hiddenFromSensibilidad.includes(joined) || hiddenFromPlan.includes(joined);
  }

  if (joined.startsWith('especificacionesLentes.') && path.length === 2) {
    return hiddenFromManufacturingMain.includes(joined);
  }

  return false;
}


type FieldRule = 'text' | 'number' | 'axis' | 'date' | 'time' | 'visual' | 'list';

const opcionesDiagnosticoRefractivo = [
  { value: 'Miopía', label: 'Miopía' },
  { value: 'Hipermetropía', label: 'Hipermetropía' },
  { value: 'Astigmatismo', label: 'Astigmatismo' },
  { value: 'Presbicia', label: 'Presbicia' },
  { value: 'Emétrope', label: 'Emétrope' },
];

const opcionesTipoLente = [
  { value: 'Monofocal', label: 'Monofocal' },
  { value: 'Bifocal', label: 'Bifocal' },
  { value: 'Progresivo', label: 'Progresivo' },
  { value: 'Ocupacional', label: 'Ocupacional' },
];

const opcionesMaterial = [
  { value: 'CR-39', label: 'CR-39' },
  { value: 'Policarbonato', label: 'Policarbonato' },
  { value: 'Alto Índice', label: 'Alto Índice' },
  { value: 'Trivex', label: 'Trivex' },
  { value: 'Cristal', label: 'Cristal' }
];

const opcionesTratamientoLente = [
  { value: 'Antirreflejante', label: 'Antirreflejante' },
  { value: 'Antirayas', label: 'Antirayas' },
  { value: 'Filtro Azul', label: 'Filtro Azul' },
  { value: 'Fotocromático', label: 'Fotocromático' },
  { value: 'Polarizado', label: 'Polarizado' },
  { value: 'Ninguno', label: 'Ninguno' }
];

const opcionesFiltro = [
  { value: 'UV400', label: 'UV400' },
  { value: 'Filtro Azul', label: 'Filtro Azul' },
  { value: 'Ninguno', label: 'Ninguno' }
];

const opcionesDiseno = [
  { value: 'Esférico', label: 'Esférico' },
  { value: 'Asférico', label: 'Asférico' }
];

const opcionesColorTinte = [
  { value: 'Gris', label: 'Gris' },
  { value: 'Café', label: 'Café' },
  { value: 'Verde', label: 'Verde' },
  { value: 'Transparente', label: 'Transparente' },
  { value: 'Otro', label: 'Otro' }
];

const opcionesIndice = [
  { value: '1.50', label: '1.50' },
  { value: '1.56', label: '1.56' },
  { value: '1.59', label: '1.59 (Poly)' },
  { value: '1.60', label: '1.60' },
  { value: '1.67', label: '1.67' },
  { value: '1.74', label: '1.74' }
];

const opcionesTratamiento = [
  { value: 'Uso de lentes aéreo', label: 'Uso de lentes aéreo' },
  { value: 'Lentes de contacto', label: 'Lentes de contacto' },
  { value: 'Terapia visual', label: 'Terapia visual' },
  { value: 'Referencia a oftalmología', label: 'Referencia a oftalmología' }
];

const opcionesPrisma = [
  { value: 'Base Superior', label: 'Base Superior' },
  { value: 'Base Inferior', label: 'Base Inferior' },
  { value: 'Base Interna', label: 'Base Interna' },
  { value: 'Base Externa', label: 'Base Externa' },
  { value: 'Ninguno', label: 'Ninguno' }
];

const pathToSelectOptions: Record<string, { value: string; label: string }[]> = {
  'resultados.diagnostico.refractivo.od': opcionesDiagnosticoRefractivo,
  'resultados.diagnostico.refractivo.oi': opcionesDiagnosticoRefractivo,
  'resultados.plan_tratamiento': opcionesTratamiento,
  'resultados.receta_final.od.prisma': opcionesPrisma,
  'resultados.receta_final.oi.prisma': opcionesPrisma,
  'especificacionesLentes.tipo_lente': opcionesTipoLente,
  'especificacionesLentes.material': opcionesMaterial,
  'especificacionesLentes.tratamiento': opcionesTratamientoLente,
  'especificacionesLentes.filtro': opcionesFiltro,
  'especificacionesLentes.diseno': opcionesDiseno,
  'especificacionesLentes.color_tinte': opcionesColorTinte,
  'especificacionesLentes.indice_refraccion': opcionesIndice,
};

const TEXT_ONLY_REGEX = /^[A-Za-zÁÉÍÓÚáéíóúÑñÜü0-9\s.,;:()\-+/_]*$/;
const VISUAL_REGEX = /^[A-Za-zÁÉÍÓÚáéíóúÑñÜü0-9\s.,;:()\-+/_]*$/;

function normalizePath(path: string[]) {
  return path.join('.').toLowerCase();
}

function getFieldRule(path: string[]): FieldRule {
  const key = path[path.length - 1]?.toLowerCase() ?? '';
  const joined = normalizePath(path);

  if (key === 'fecha') return 'date';
  if (key === 'hora') return 'time';

  if (key === 'eje' || key === 'eje_prisma') return 'axis';

  if (
    [
      'esfera',
      'cilindro',
      'prisma',
      'add',
      'di',
      'valor',
      'decimal',
      'mar',
      'metros',
      'm',
      'puntos',
      'diametro',
      'distancia',
      'rango',
      'cct',
      'pio_corregida',
      'indice_refraccion',
      'idasignacion',
      'idexamen',
    ].includes(key)
  ) {
    return 'number';
  }

  if (key === 'od' || key === 'oi' || key === 'ao') {
    if (
      joined.includes('tonometria') ||
      joined.includes('paquimetria') ||
      joined.includes('diametro_pupilar') ||
      joined.includes('amp_acom') ||
      joined.includes('distancia_interpupilar')
    ) {
      return 'number';
    }

    if (
      joined.includes('snellen') ||
      joined.includes('jaeger') ||
      joined.includes('agudeza_visual') ||
      joined.includes('grid_amsler')
    ) {
      return 'visual';
    }

    return 'text';
  }

  if (
    key === 'snellen' ||
    key === 'jaeger' ||
    key === 'tipo_bifocal_multifocal' ||
    key === 'tipo_add'
  ) {
    return 'visual';
  }

  return 'text';
}

function sanitizeValueByRule(value: string, rule: FieldRule) {
  if (rule === 'number') {
    const cleaned = value.replace(/,/g, '.').replace(/[^0-9.-]/g, '');
    const normalizedMinus = cleaned.replace(/(?!^)-/g, '');
    const parts = normalizedMinus.split('.');
    return parts.length > 2 ? `${parts[0]}.${parts.slice(1).join('')}` : normalizedMinus;
  }

  if (rule === 'axis') {
    return value.replace(/\D/g, '').slice(0, 3);
  }

  if (rule === 'text') {
    return value
      .split('')
      .filter((char) => TEXT_ONLY_REGEX.test(char))
      .join('');
  }

  if (rule === 'visual' || rule === 'list') {
    return value
      .split('')
      .filter((char) => VISUAL_REGEX.test(char))
      .join('');
  }

  return value;
}

function placeholderForPath(path: string[]) {
  const key = path[path.length - 1]?.toLowerCase() ?? '';
  const joined = normalizePath(path);
  const rule = getFieldRule(path);

  if (rule === 'date') return 'Selecciona la fecha';
  if (rule === 'time') return 'Selecciona la hora';
  if (rule === 'axis') return 'Ej. 90 (0 a 180)';
  if (key === 'esfera') return 'Ej. -1.25';
  if (key === 'cilindro') return 'Ej. -0.75';
  if (key === 'prisma') return 'Ej. 1.00';
  if (key === 'add') return 'Ej. 1.50';
  if (key === 'di') return 'Ej. 63';
  if (key === 'indice_refraccion') return 'Ej. 1.56';
  if (key === 'snellen') return 'Ej. 20/20';
  if (key === 'jaeger') return 'Ej. J1';
  if (joined.includes('tonometria')) return 'Ej. 16';
  if (joined.includes('queratometria')) return 'Ej. 43.25 / 44.00';
  if (joined.includes('observaciones')) return 'Ej. Sin hallazgos relevantes';
  if (joined.includes('diagnostico')) return 'Ej. Miopía leve';
  if (joined.includes('material')) return 'Ej. Policarbonato';
  if (joined.includes('tratamiento')) return 'Ej. Antirreflejante';
  if (joined.includes('tipo_lente')) return 'Ej. Monofocal';
  if (joined.includes('color_tinte')) return 'Ej. Gris';
  if (rule === 'number') return 'Solo números. Ej. 10.5';
  return 'Solo letras. Ej. Normal';
}

function inputPropsForRule(rule: FieldRule, path: string[]) {
  const base: any = { type: 'text' };
  if (rule === 'date') base.type = 'date';
  if (rule === 'time') base.type = 'time';
  
  if (rule === 'number') {
    base.type = 'number';
    base.step = '0.01';
    base.inputMode = 'decimal';
    
    const key = path[path.length - 1];
    if (key === 'esfera' || key === 'cilindro' || key === 'add') {
      base.step = '0.25';
    } else if (key === 'di' || path.join('.').includes('tonometria')) {
      base.step = '1';
    }
  }
  
  if (rule === 'axis') {
    base.type = 'number';
    base.step = '1';
    base.min = 0;
    base.max = 180;
    base.inputMode = 'numeric';
  }
  
  return base;
}

function validateSingleValue(path: string[], value: unknown) {
  const label = prettyLabel(path[path.length - 1] ?? 'Campo');
  const rule = getFieldRule(path);

  if (typeof value === 'boolean') return null;

  if (Array.isArray(value)) {
    if (value.length === 0) return `${label} es obligatorio.`;
    return null;
  }

  const stringValue = String(value ?? '').trim();

  if (!stringValue) return `${label} es obligatorio.`;

  if (rule === 'number' && !/^-?\d+(\.\d+)?$/.test(stringValue)) {
    return `${label} debe ser numérico.`;
  }

  if (rule === 'axis') {
    if (!/^\d+$/.test(stringValue)) return `${label} debe ser un número entero.`;
    const axis = Number(stringValue);
    if (axis < 0 || axis > 180) return `${label} debe estar entre 0 y 180.`;
  }

  if (rule === 'text' && !/[A-Za-zÁÉÍÓÚáéíóúÑñÜü]/.test(stringValue)) {
    return `${label} debe contener letras.`;
  }

  if (rule === 'text' && !TEXT_ONLY_REGEX.test(stringValue)) {
    return `${label} solo permite letras y signos básicos.`;
  }

  if (rule === 'visual' && !VISUAL_REGEX.test(stringValue)) {
    return `${label} contiene caracteres no permitidos.`;
  }

  return null;
}

function collectValidationErrors(source: any, basePath: string[] = [], sectionName = 'Formulario') {
  const errors: string[] = [];
  const value = getByPath(source, basePath);

  const walk = (current: any, path: string[]) => {
    if (shouldSkipField(path)) return;

    if (current !== null && typeof current === 'object' && !Array.isArray(current)) {
      Object.keys(current).forEach((key) => walk(current[key], [...path, key]));
      return;
    }

    const error = validateSingleValue(path, current);
    if (error) errors.push(`${sectionName}: ${error}`);
  };

  walk(value, basePath);
  return errors;
}

function renderFields(
  source: any, 
  basePath: string[], 
  onChange: (path: string[], value: any) => void,
  onBlur: (path: string[], value: any) => void,
  errors: Record<string, string>
): JSX.Element[] {
  const value = getByPath(source, basePath);

  if (typeof value === 'boolean') {
    return [
      <Select
        key={basePath.join('.')}
        label={`${prettyLabel(basePath[basePath.length - 1])} *`}
        options={[
          { value: 'true', label: 'Sí' },
          { value: 'false', label: 'No' },
        ]}
        value={String(value)}
        onChange={(event) => onChange(basePath, event.target.value === 'true')}
        onBlur={() => onBlur(basePath, value)}
        error={errors[basePath.join('.')]}
      />,
    ];
  }

  if (Array.isArray(value)) {
    return [
      <Input
        key={basePath.join('.')}
        label={`${prettyLabel(basePath[basePath.length - 1])} *`}
        placeholder="Ej. 10, 12, 15"
        value={value.join(', ')}
        onChange={(event) => {
          const safeValue = sanitizeValueByRule(event.target.value, 'list');
          onChange(
            basePath,
            safeValue
              .split(',')
              .map((item) => item.trim())
              .filter(Boolean),
          );
        }}
        onBlur={() => onBlur(basePath, value)}
        error={errors[basePath.join('.')]}
      />,
    ];
  }

  if (value !== null && typeof value === 'object') {
    return Object.keys(value)
      .filter((key) => !shouldSkipField([...basePath, key]))
      .flatMap((key) => renderFields(source, [...basePath, key], onChange, onBlur, errors));
  }

  const joinedPath = basePath.join('.');
  if (pathToSelectOptions[joinedPath]) {
    return [
      <Select
        key={joinedPath}
        label={`${prettyLabel(basePath[basePath.length - 1])} *`}
        options={pathToSelectOptions[joinedPath]}
        value={value ?? ''}
        onChange={(e) => onChange(basePath, e.target.value)}
        onBlur={() => onBlur(basePath, value)}
        error={errors[joinedPath]}
        placeholder="-- Seleccionar --"
      />
    ];
  }

  const rule = getFieldRule(basePath);
  const inputProps = inputPropsForRule(rule, basePath);

  return [
    <Input
      key={basePath.join('.')}
      label={`${prettyLabel(basePath[basePath.length - 1])} *`}
      placeholder={placeholderForPath(basePath)}
      {...inputProps}
      value={value ?? ''}
      onChange={(event) => {
        const safeValue = sanitizeValueByRule(event.target.value, rule);
        onChange(basePath, safeValue);
      }}
      onBlur={() => onBlur(basePath, value)}
      error={errors[basePath.join('.')]}
    />,
  ];
}

function syncManufacturingFromClinical(draft: ExamDraft) {
  const manufacturing = clone(draft.manufacturingSpecs);
  const receta = draft.clinicalExam.resultados.receta_final;

  manufacturing.idAsignacion = draft.clinicalExam.idAsignacion;
  manufacturing.especificacionesLentes.graduacion.od = { ...receta.od };
  manufacturing.especificacionesLentes.graduacion.oi = { ...receta.oi };
  manufacturing.especificacionesLentes.adicion.add = receta.add;
  manufacturing.especificacionesLentes.distancia_interpupilar.di = receta.di;

  return manufacturing;
}

function buildExamPayload(draft: ExamDraft) {
  return clone(draft.clinicalExam);
}

function buildManufacturingPayload(draft: ExamDraft, idExamen: number) {
  const payload = syncManufacturingFromClinical(draft);
  payload.idExamen = idExamen;
  payload.idAsignacion = draft.clinicalExam.idAsignacion;

  return payload;
}

async function getJson<TResponse>(url: string, headers?: HeadersInit): Promise<TResponse> {
  const response = await fetch(url, { headers });

  if (!response.ok) {
    throw new Error(`Error HTTP ${response.status} al consumir ${url}`);
  }

  return response.json() as Promise<TResponse>;
}

async function postJson<TResponse>(url: string, payload?: unknown): Promise<TResponse> {
  const response = await fetch(url, {
    method: 'POST',
    headers: payload === undefined ? undefined : {
      'Content-Type': 'application/json',
    },
    body: payload === undefined ? undefined : JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error(`Error HTTP ${response.status} al consumir ${url}`);
  }

  const text = await response.text();
  return (text ? JSON.parse(text) : {}) as TResponse;
}

function extractExamId(response: any): number {
  return (
    response?.idExamen ??
    response?.data?.idExamen ??
    response?.examen?.idExamen ??
    response?.id ??
    0
  );
}

function buildRecipeText(draft: ExamDraft) {
  const receta = draft.clinicalExam.resultados.receta_final;

  return [
    `OD: Esf ${receta.od.esfera || '-'}, Cil ${receta.od.cilindro || '-'}, Eje ${receta.od.eje || '-'}`,
    `OI: Esf ${receta.oi.esfera || '-'}, Cil ${receta.oi.cilindro || '-'}, Eje ${receta.oi.eje || '-'}`,
    `DI: ${receta.di || '-'}`,
    `ADD: ${receta.add || '-'}`,
  ].join(' | ');
}

function toNumber(value: string) {
  if (!value.trim()) return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function validateRanges(draft: ExamDraft) {
  const warnings: string[] = [];
  const receta = draft.clinicalExam.resultados.receta_final;

  const odSphere = toNumber(receta.od.esfera);
  const oiSphere = toNumber(receta.oi.esfera);
  const odCylinder = toNumber(receta.od.cilindro);
  const oiCylinder = toNumber(receta.oi.cilindro);
  const odAxis = toNumber(receta.od.eje);
  const oiAxis = toNumber(receta.oi.eje);
  const odIop = toNumber(draft.clinicalExam.resultados.tonometria.od);
  const oiIop = toNumber(draft.clinicalExam.resultados.tonometria.oi);

  if (odSphere !== null && (odSphere < -20 || odSphere > 20)) warnings.push('Esfera OD fuera de rango lógico (-20 a 20).');
  if (oiSphere !== null && (oiSphere < -20 || oiSphere > 20)) warnings.push('Esfera OI fuera de rango lógico (-20 a 20).');
  if (odCylinder !== null && (odCylinder < -10 || odCylinder > 10)) warnings.push('Cilindro OD fuera de rango lógico (-10 a 10).');
  if (oiCylinder !== null && (oiCylinder < -10 || oiCylinder > 10)) warnings.push('Cilindro OI fuera de rango lógico (-10 a 10).');
  if (odAxis !== null && (odAxis < 0 || odAxis > 180)) warnings.push('Eje OD fuera de rango lógico (0 a 180).');
  if (oiAxis !== null && (oiAxis < 0 || oiAxis > 180)) warnings.push('Eje OI fuera de rango lógico (0 a 180).');
  if (odIop !== null && (odIop < 5 || odIop > 40)) warnings.push('PIO OD fuera de rango lógico (5 a 40).');
  if (oiIop !== null && (oiIop < 5 || oiIop > 40)) warnings.push('PIO OI fuera de rango lógico (5 a 40).');

  return warnings;
}

export function OptometristaDashboard() {
  const [state, setState] = useState<DashboardState>(loadState);
  const [selectedPatientId, setSelectedPatientId] = useState('');
  const [message, setMessage] = useState('');
  const [recipeWarnings, setRecipeWarnings] = useState<string[]>([]);
  const [loadingAssignedPatients, setLoadingAssignedPatients] = useState(false);
  const [startingConsultation, setStartingConsultation] = useState(false);
  const [finishingConsultation, setFinishingConsultation] = useState(false);
  
  const [savedDrafts, setSavedDrafts] = useState<{ id: string; date: string; summary: string; data: any }[]>([]);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const validateField = (path: string[], value: any) => {
    const error = validateSingleValue(path, value);
    setFieldErrors((prev) => ({ ...prev, [path.join('.')]: error || '' }));
  };

  const saveSnapshot = () => {
    if (!currentPatient) return;
    const newSnapshot = {
      id: crypto.randomUUID(),
      date: nowString(),
      summary: `Examen ${draft.examSaved ? 'guardado' : 'en progreso'} - ${draft.requiresManufacture === 'SI' ? 'con fabricación' : 'solo examen'}`,
      data: clone(draft)
    };
    const storageKey = `draft-snapshots-${currentPatient.id}`;
    const existing = JSON.parse(localStorage.getItem(storageKey) || '[]');
    existing.unshift(newSnapshot);
    const limited = existing.slice(0, 5);
    localStorage.setItem(storageKey, JSON.stringify(limited));
    setSavedDrafts(limited);
    setMessage('Versión guardada como borrador. Puedes recuperarla más tarde.');
  };

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  const waitingPatients = useMemo(
    () => state.patients.filter((patient) => patient.queueStatus === 'EN_ESPERA'),
    [state.patients],
  );

  const currentPatient = useMemo(
    () => state.patients.find((patient) => patient.id === selectedPatientId),
    [selectedPatientId, state.patients],
  );

  const consultationStarted = currentPatient?.queueStatus === 'EN_CONSULTA';

  const draft = currentPatient ? state.tempStorage[currentPatient.id] ?? createEmptyDraft() : createEmptyDraft();

  const canFinalize = consultationStarted;

  const waitingCount = waitingPatients.length;
  const attendedToday = state.records.length;

  useEffect(() => {
    if (!currentPatient || currentPatient.queueStatus !== 'EN_CONSULTA') return;

    const storageKey = `draft-snapshots-${currentPatient.id}`;
    const existing = JSON.parse(localStorage.getItem(storageKey) || '[]');
    setSavedDrafts(existing);

    const interval = setInterval(() => {
      setState((current) => ({
        ...current,
        tempStorage: {
          ...current.tempStorage,
          [currentPatient.id]: {
            ...(current.tempStorage[currentPatient.id] ?? createEmptyDraft()),
            lastSavedAt: nowString(),
          },
        },
      }));
    }, 30000);

    return () => clearInterval(interval);
  }, [currentPatient]);

  const updateDraft = (patch: Partial<ExamDraft>) => {
    if (!currentPatient || !consultationStarted) return;

    setState((current) => ({
      ...current,
      tempStorage: {
        ...current.tempStorage,
        [currentPatient.id]: {
          ...(current.tempStorage[currentPatient.id] ?? createEmptyDraft()),
          ...patch,
          examSaved: patch.examSaved ?? false,
          manufacturingSaved: patch.manufacturingSaved ?? false,
          lastSavedAt: nowString(),
        },
      },
    }));
  };

  const updateClinicalPath = (path: string[], value: any) => {
    if (!consultationStarted) return;
    updateDraft({ clinicalExam: setByPath(draft.clinicalExam, path, value) });
  };

  const updateManufacturingPath = (path: string[], value: any) => {
    if (!consultationStarted) return;
    updateDraft({ manufacturingSpecs: setByPath(draft.manufacturingSpecs, path, value) });
  };

  const fetchAssignedPatients = async () => {
    setLoadingAssignedPatients(true);
    setMessage('');
    setRecipeWarnings([]);

    try {
      const patients = USE_MOCK_ENDPOINTS
        ? mockAssignedPatients()
        : (await getJson<AsignacionPacienteDTO[]>(API_ENDPOINTS.pacientesAsignados, {
            'X-Username': 'opto.carmen',
          })).map(mapAsignacionToQueuePatient);

      setState((current) => ({
        ...current,
        patients,
      }));

      setSelectedPatientId(patients[0]?.id ?? '');

      setMessage(
        patients.length > 0
          ? `Se encontraron ${patients.length} paciente(s) asignado(s).`
          : 'No hay pacientes asignados actualmente.',
      );
    } catch (error) {
      console.error(error);
      setMessage('Error al consultar pacientes asignados. Revisa consola y conexión con backend.');
    } finally {
      setLoadingAssignedPatients(false);
    }
  };

  const startConsultation = async (patient: QueuePatient) => {
    if (state.optometristStatus !== 'DISPONIBLE') {
      setMessage('El optometrista ya está en consulta. Finaliza la consulta actual antes de iniciar otra.');
      return;
    }

    setStartingConsultation(true);
    setMessage('');
    setRecipeWarnings([]);

    try {
      const url = `${API_ENDPOINTS.iniciarConsulta}/${patient.idAsignacion}`;

      console.log('POST Iniciar_Consulta:', { url, idAsignacion: patient.idAsignacion });

      if (!USE_MOCK_ENDPOINTS) {
        await postJson<any>(url);
      }

      const draftForPatient = createEmptyDraft();
      draftForPatient.clinicalExam.idAsignacion = patient.idAsignacion;
      draftForPatient.manufacturingSpecs.idAsignacion = patient.idAsignacion;
      draftForPatient.lastSavedAt = nowString();

      setState((current) => ({
        ...current,
        optometristStatus: 'NO_DISPONIBLE',
        patients: current.patients.map((item) =>
          item.id === patient.id
            ? {
                ...item,
                queueStatus: 'EN_CONSULTA',
                consultationStatus: 'EN_CONSULTA',
                status: 'EN_CONSULTA',
              }
            : item,
        ),
        tempStorage: {
          ...current.tempStorage,
          [patient.id]: current.tempStorage[patient.id] ?? draftForPatient,
        },
      }));

      setSelectedPatientId(patient.id);
      setMessage('Consulta iniciada. Estado del optometrista: NO DISPONIBLE. Ya puedes capturar el examen.');
    } catch (error) {
      console.error(error);
      setMessage('Error al iniciar consulta. Revisa consola y conexión con backend.');
    } finally {
      setStartingConsultation(false);
    }
  };

  const finalizeConsultation = async () => {
    if (!currentPatient || currentPatient.queueStatus !== 'EN_CONSULTA') {
      setMessage('No hay paciente en consulta para finalizar.');
      return;
    }

    if (!canFinalize) {
      return;
    }

    const validationErrors = [
      ...collectValidationErrors(draft.clinicalExam, [], 'Examen clínico'),
      ...(draft.requiresManufacture === 'SI'
        ? collectValidationErrors(draft.manufacturingSpecs, [], 'Fabricación de lentes')
        : []),
    ];

    if (validationErrors.length > 0) {
      setRecipeWarnings(validationErrors.slice(0, 12));
      setMessage(`Hay ${validationErrors.length} campo(s) obligatorio(s) o con formato inválido. Revisa las advertencias.`);
      return;
    }

    const rangeWarnings = validateRanges(draft);
    if (rangeWarnings.length > 0) {
      setRecipeWarnings(rangeWarnings);
      setMessage('Hay valores fuera de rango lógico. Revisa antes de finalizar.');
      return;
    }

    if (!window.confirm('¿Finalizar consulta? Esto guardará el examen y cerrará el caso de forma irreversible.')) {
      return;
    }

    setFinishingConsultation(true);

    try {
      const examPayload = buildExamPayload(draft);
      console.log('POST Registrar_Examen:', examPayload);

      let idExamen = draft.savedExamId ?? 0;

      if (USE_MOCK_ENDPOINTS) {
        idExamen = idExamen || Math.floor(Date.now() / 1000);
      } else {
        const examResponse = await postJson<any>(API_ENDPOINTS.registrarExamen, examPayload);
        idExamen = extractExamId(examResponse);
      }

      if (!idExamen) {
        throw new Error('No se recibió idExamen desde Registrar_Examen.');
      }

      if (draft.requiresManufacture === 'SI') {
        const manufacturingPayload = buildManufacturingPayload(draft, idExamen);
        console.log('POST Registrar_Especificaciones_Lentes:', manufacturingPayload);

        if (!USE_MOCK_ENDPOINTS) {
          await postJson<any>(API_ENDPOINTS.registrarEspecificacionesLentes, manufacturingPayload);
        }
      }

      const url = `${API_ENDPOINTS.finalizarConsulta}/${currentPatient.idAsignacion}`;
      const finalizationPayload = {
        idAsignacion: currentPatient.idAsignacion,
        idExamen,
      };

      console.log('POST Finalizar_Consulta:', { url, ...finalizationPayload });

      if (!USE_MOCK_ENDPOINTS) {
        await postJson<any>(url, finalizationPayload);
      }

      const diagnosis =
        draft.clinicalExam.resultados.diagnostico.refractivo.od ||
        draft.clinicalExam.resultados.diagnostico.refractivo.oi ||
        draft.clinicalExam.resultados.diagnostico.binocular ||
        'Sin diagnóstico registrado';

      const observations =
        draft.clinicalExam.resultados.interrogatorio.padecimiento_actual ||
        draft.clinicalExam.resultados.plan_tratamiento ||
        'Sin observaciones registradas';

      const recommendations = draft.clinicalExam.resultados.recomendaciones_proxima_cita || 'Sin recomendaciones';

      const record: ConsultationRecord = {
        id: createId('REC'),
        patientId: currentPatient.id,
        patientName: currentPatient.name,
        closedAt: nowString(),
        diagnosis,
        observations,
        prescription: draft.prescription || buildRecipeText(draft) || 'Sin receta registrada',
        recommendations,
      };

      setState((current) => ({
        ...current,
        optometristStatus: 'DISPONIBLE',
        patients: current.patients.map((patient) =>
          patient.id === currentPatient.id
            ? {
                ...patient,
                queueStatus: 'FINALIZADO',
                consultationStatus: 'FINALIZADO',
                status: 'FINALIZADO',
                diagnosis: record.diagnosis,
                clinicalFindings: record.observations,
                prescription: record.prescription,
                additionalRecommendations: record.recommendations,
                consultationClosedAt: new Date().toISOString(),
                postConsultationReady: false,
              }
            : patient,
        ),
        records: [record, ...current.records],
        salesTasks: [
          {
            id: createId('TASK'),
            patientId: currentPatient.id,
            patientName: currentPatient.name,
            createdAt: nowString(),
            message: `Paciente ${currentPatient.name} sale de consulta. Requiere fabricación: ${draft.requiresManufacture}.`,
          },
          ...current.salesTasks,
        ],
      }));

      localStorage.removeItem(`draft-snapshots-${currentPatient.id}`);

      setMessage(`Consulta finalizada correctamente (Examen ID: ${idExamen}). Estado del optometrista: DISPONIBLE.`);
      setRecipeWarnings([]);
    } catch (error) {
      console.error(error);
      setMessage('Error al finalizar consulta. Revisa consola y conexión con backend.');
    } finally {
      setFinishingConsultation(false);
    }
  };

  const queueBadgeVariant = (queueStatus: PatientQueueStatus) => {
    if (queueStatus === 'EN_CONSULTA') return 'warning';
    if (queueStatus === 'FINALIZADO') return 'success';
    return 'default';
  };

  const renderSection = (title: string, source: any, path: string[], onChange: (path: string[], value: any) => void) => {
    const isOpen = ['Interrogatorio', 'Agudeza visual', 'Receta final', 'Características de lente'].includes(title);
    return (
      <details
        key={title}
        className={`bg-white rounded-xl border border-[#dce5f0] p-4 ${!consultationStarted ? 'opacity-60' : ''}`}
        open={isOpen}
      >
        <summary className="cursor-pointer font-semibold text-[#1a2e50]">
          {title}
        </summary>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
          {renderFields(source, path, onChange, validateField, fieldErrors)}
        </div>
      </details>
    );
  };

  return (
    <div className="min-h-screen bg-[#e8edf5] p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-[#0a1f5c]">Panel de Optometrista</h1>
            <p className="text-[#7a8ba6] mt-1">Consulta de pacientes asignados, captura clínica y fabricación de lentes</p>
          </div>
          <div className="flex gap-2 items-center">
            <Button variant="outline" onClick={() => {
              if (window.confirm('¿Borrar todos los datos locales y restablecer el panel?')) {
                localStorage.removeItem(STORAGE_KEY);
                window.location.reload();
              }
            }}>
              Limpiar panel
            </Button>
            <Badge variant={state.optometristStatus === 'DISPONIBLE' ? 'success' : 'danger'}>
              {state.optometristStatus === 'DISPONIBLE' ? 'DISPONIBLE' : 'NO DISPONIBLE'}
            </Badge>
          </div>
        </div>

        {message && (
          <Card className="p-4 border border-[#c8d8f0]">
            <p className="text-sm font-medium text-[#1a3a8a]">{message}</p>
          </Card>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[#7a8ba6] text-sm">Pacientes atendidos hoy</p>
                <p className="text-2xl font-bold text-[#0a1f5c] mt-2">{attendedToday}</p>
              </div>
              <CheckCircle className="w-10 h-10 text-green-600" />
            </div>
          </Card>

          <Card className="p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[#7a8ba6] text-sm">Pacientes asignados</p>
                <p className="text-2xl font-bold text-[#0a1f5c] mt-2">{waitingCount}</p>
              </div>
              <Users className="w-10 h-10 text-orange-600" />
            </div>
          </Card>

          <Card className="p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[#7a8ba6] text-sm">Guardado temporal</p>
                <p className="text-2xl font-bold text-[#0a1f5c] mt-2">{Object.keys(state.tempStorage).length}</p>
              </div>
              <Clock className="w-10 h-10 text-blue-600" />
            </div>
          </Card>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          <Card className="p-6 xl:col-span-1">
            <div className="flex items-center justify-between gap-3 mb-5">
              <h2 className="text-xl font-semibold text-[#0a1f5c]">Pacientes asignados</h2>
              <Users className="w-6 h-6 text-[#2952b3]" />
            </div>

            <Button onClick={fetchAssignedPatients} disabled={loadingAssignedPatients || state.optometristStatus === 'NO_DISPONIBLE'}>
              {loadingAssignedPatients ? 'Consultando...' : 'Ver pacientes asignados'}
            </Button>

            <div className="space-y-3 max-h-[620px] overflow-auto pr-1 mt-4">
              {waitingPatients.length === 0 && (
                <p className="text-sm text-[#7a8ba6]">Consulta los pacientes asignados para iniciar el flujo.</p>
              )}

              {waitingPatients.map((patient, index) => (
                <div key={patient.id} className="p-4 bg-white rounded-xl border border-[#dce5f0]">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-semibold text-[#1a2e50]">
                        {index + 1}. {patient.name}
                      </p>
                      <p className="text-sm text-[#7a8ba6]">ID paciente: {patient.id}</p>
                      <p className="text-sm text-[#7a8ba6]">ID asignación: {patient.idAsignacion}</p>
                      <p className="text-sm text-[#4a5e7a] mt-1">
                        <span className="font-medium">CURP:</span> {patient.curp || 'Sin registro'}
                      </p>
                      <p className="text-sm text-[#4a5e7a]">
                        <span className="font-medium">Nacimiento:</span> {patient.fechaNacimiento || 'Sin registro'}
                      </p>
                      <p className="text-sm text-[#4a5e7a]">
                        <span className="font-medium">Género:</span> {patient.genero || 'Sin registro'}
                      </p>
                      <p className="text-xs text-[#7a8ba6] mt-1">
                        Asignado: {patient.fechaAsignacion ? new Date(patient.fechaAsignacion).toLocaleString('es-MX', { hour12: false }) : 'Sin fecha'}
                      </p>
                    </div>
                    <Badge variant={queueBadgeVariant(patient.queueStatus)}>
                      {patient.estadoAsignacion || patient.queueStatus}
                    </Badge>
                  </div>

                  <div className="mt-3">
                    <Button
                      onClick={() => startConsultation(patient)}
                      disabled={startingConsultation || state.optometristStatus !== 'DISPONIBLE'}
                    >
                      {startingConsultation ? 'Iniciando...' : 'Iniciar consulta'}
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <Card className="p-6 xl:col-span-2">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-xl font-semibold text-[#0a1f5c]">Consulta clínica</h2>
              <Stethoscope className="w-6 h-6 text-[#2952b3]" />
            </div>

            {!currentPatient && (
              <p className="text-sm text-[#7a8ba6]">
                Consulta tus pacientes asignados e inicia una consulta para habilitar el formulario clínico.
              </p>
            )}

            {currentPatient && !consultationStarted && (
              <>
                <div className="p-4 bg-white rounded-xl border border-[#dce5f0] mb-4">
                  <p className="font-medium text-[#1a2e50]">{currentPatient.name}</p>
                  <p className="text-sm text-[#7a8ba6]">ID asignación: {currentPatient.idAsignacion}</p>
                  <div className="mt-2">
                    <Badge variant={queueBadgeVariant(currentPatient.queueStatus)}>{currentPatient.queueStatus}</Badge>
                  </div>
                </div>

                <Card className="p-4 border border-[#dce5f0] bg-slate-50">
                  <p className="text-sm text-[#4a5e7a]">
                    El formulario está bloqueado. Inicia consulta desde la tarjeta del paciente asignado para capturar el examen.
                  </p>
                </Card>
              </>
            )}

            {currentPatient && consultationStarted && (
              <>
                <div className="p-4 bg-white rounded-xl border border-[#dce5f0] mb-4">
                  <p className="font-medium text-[#1a2e50]">{currentPatient.name}</p>
                  <p className="text-sm text-[#7a8ba6]">ID asignación: {currentPatient.idAsignacion}</p>
                  <div className="mt-2">
                    <Badge variant={queueBadgeVariant(currentPatient.queueStatus)}>{currentPatient.queueStatus}</Badge>
                  </div>
                </div>

                <Card className="p-4 border border-[#dce5f0]">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4 gap-2">
                    <h3 className="text-lg font-semibold text-[#0a1f5c]">Datos generales del examen clínico</h3>
                    {(() => {
                      const completed = clinicalSections.filter(section => {
                        const val = getByPath(draft.clinicalExam, section.path);
                        return val && Object.keys(val).length > 0;
                      }).length;
                      const pct = Math.round((completed / clinicalSections.length) * 100);
                      return <Badge variant="default">Progreso: {pct}%</Badge>;
                    })()}
                  </div>
                  <div className="space-y-3">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-white rounded-xl border border-[#dce5f0] p-4">
                      <Input label="ID asignación" value={String(draft.clinicalExam.idAsignacion)} onChange={(event) => updateClinicalPath(['idAsignacion'], Number(event.target.value))} />
                      <Input label="Tipo de examen" value={draft.clinicalExam.tipoExamen} onChange={(event) => updateClinicalPath(['tipoExamen'], event.target.value)} />
                    </div>

                    {clinicalSections.map((section) => renderSection(section.title, draft.clinicalExam, section.path, updateClinicalPath))}
                  </div>
                </Card>

                <div className="mt-4">
                  <Select
                    label="¿Requiere fabricación de lentes?"
                    options={[{ value: 'SI', label: 'Sí' }, { value: 'NO', label: 'No' }]}
                    value={draft.requiresManufacture}
                    onChange={(event) => updateDraft({ requiresManufacture: event.target.value as 'SI' | 'NO' })}
                  />
                </div>

                {draft.requiresManufacture === 'SI' && (
                  <Card className="p-4 mt-4 border border-[#dce5f0]">
                    <h3 className="text-lg font-semibold text-[#0a1f5c] mb-2">Requerimientos de fabricación de lentes</h3>
                    <p className="text-sm text-[#7a8ba6] mb-4">Graduación, ADD y DI se toman automáticamente desde la sección de receta final al guardar el examen.</p>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-white rounded-xl border border-[#dce5f0] p-4 mb-3">
                      <Input label="ID examen" value={String(draft.manufacturingSpecs.idExamen)} onChange={(event) => updateManufacturingPath(['idExamen'], Number(event.target.value))} />
                      <Input label="ID asignación" value={String(draft.manufacturingSpecs.idAsignacion)} onChange={(event) => updateManufacturingPath(['idAsignacion'], Number(event.target.value))} />
                    </div>

                    <div className="space-y-3">
                      {manufacturingSections.map((section) => renderSection(section.title, draft.manufacturingSpecs, section.path, updateManufacturingPath))}
                    </div>
                  </Card>
                )}

                {recipeWarnings.length > 0 && (
                  <div className="mt-4 p-4 bg-yellow-50 rounded-xl border border-yellow-200">
                    <div className="flex items-center gap-2 text-yellow-800 mb-2">
                      <AlertTriangle className="w-5 h-5" />
                      <p className="font-medium">Advertencias de validación</p>
                    </div>
                    <ul className="list-disc pl-6 text-sm text-yellow-800">
                      {recipeWarnings.map((warning) => <li key={warning}>{warning}</li>)}
                    </ul>
                  </div>
                )}

                <div className="mt-5 flex flex-wrap items-center gap-3">
                  <Button onClick={finalizeConsultation} disabled={!canFinalize || finishingConsultation}>
                    {finishingConsultation ? 'Finalizando...' : 'Finalizar consulta'}
                  </Button>
                  <Button onClick={saveSnapshot} disabled={!consultationStarted} variant="secondary">
                    Guardar borrador
                  </Button>
                  {savedDrafts.length > 0 && (
                    <div className="min-w-[220px]">
                      <Select
                        options={savedDrafts.map(d => ({ value: d.id, label: `${d.date.split(', ')[1]} - ${d.summary}` }))}
                        value=""
                        placeholder="Restaurar borrador..."
                        onChange={(e) => {
                          const selected = savedDrafts.find(d => d.id === e.target.value);
                          if (selected && window.confirm('¿Restaurar este borrador? Se sobrescribirán los datos actuales.')) {
                            updateDraft(selected.data);
                          }
                        }}
                      />
                    </div>
                  )}
                </div>
                
                <div className="mt-3 flex flex-wrap gap-3">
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
              {state.salesTasks.length === 0 && <p className="text-sm text-[#7a8ba6]">Sin tareas enviadas a ventas.</p>}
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
              {state.records.length === 0 && <p className="text-sm text-[#7a8ba6]">No hay consultas finalizadas todavía.</p>}
              {state.records.map((record) => (
                <div key={record.id} className="p-4 bg-white rounded-xl border border-[#dce5f0]">
                  <p className="font-medium text-[#1a2e50]">{record.patientName}</p>
                  <p className="text-sm text-[#7a8ba6]">{record.closedAt}</p>
                  <p className="text-sm text-[#4a5e7a] mt-2"><span className="font-medium">Diagnóstico:</span> {record.diagnosis}</p>
                  <p className="text-sm text-[#4a5e7a]"><span className="font-medium">Receta:</span> {record.prescription}</p>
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
            El flujo queda preparado para consumir: pacientes asignados, iniciar consulta, registrar examen,
            registrar especificaciones de lentes y finalizar consulta. Mientras USE_MOCK_ENDPOINTS sea true,
            se simulan las respuestas y se imprimen los payloads en consola.
          </p>
        </Card>
      </div>
    </div>
  );
}