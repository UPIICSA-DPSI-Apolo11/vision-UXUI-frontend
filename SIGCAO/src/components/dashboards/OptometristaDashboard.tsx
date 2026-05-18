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

type PatientQueueStatus = 'EN_ESPERA' | 'EN_CONSULTA' | 'FINALIZADO' | 'AUSENTE_INTENTO_1' | 'AUSENTE_INTENTO_2';

type QueuePatient = Patient & {
  waitSince: string;
  queueStatus: PatientQueueStatus;
  absentAttempts: number;
};

type ExamDraft = {
  acuityFar: string;
  acuityNear: string;
  sphere: string;
  cylinder: string;
  axis: string;
  keratometry: string;
  iop: string;
  diagnosis: string;
  observations: string;
  recommendProducts: string;
  requiresManufacture: 'SI' | 'NO';
  prescription: string;
  generatedRecipe: boolean;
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
  optometristStatus: 'LIBRE' | 'OCUPADO';
  patients: QueuePatient[];
  tempStorage: Record<string, ExamDraft>;
  records: ConsultationRecord[];
  salesTasks: SalesTransferTask[];
};

const STORAGE_KEY = 'sigcao-optometrista-state-v1';

const emptyExamDraft: ExamDraft = {
  acuityFar: '',
  acuityNear: '',
  sphere: '',
  cylinder: '',
  axis: '',
  keratometry: '',
  iop: '',
  diagnosis: '',
  observations: '',
  recommendProducts: '',
  requiresManufacture: 'SI',
  prescription: '',
  generatedRecipe: false,
};

const initialState: DashboardState = {
  optometristStatus: 'LIBRE',
  patients: [
    {
      id: 'P-2001',
      name: 'Carlos Ramírez',
      phone: '5551110001',
      symptoms: 'Visión borrosa de lejos',
      assignedOptometrist: 'Dr. Sergio Campos',
      consultationStatus: 'EN_ESPERA_CONSULTA',
      status: 'EN_ESPERA',
      waitSince: new Date().toISOString(),
      queueStatus: 'EN_ESPERA',
      absentAttempts: 0,
    },
    {
      id: 'P-2002',
      name: 'Andrea López',
      phone: '5551110002',
      symptoms: 'Dolor de cabeza y cansancio visual',
      assignedOptometrist: 'Dr. Sergio Campos',
      consultationStatus: 'EN_ESPERA_CONSULTA',
      status: 'EN_ESPERA',
      waitSince: new Date().toISOString(),
      queueStatus: 'EN_ESPERA',
      absentAttempts: 0,
    },
    {
      id: 'P-2003',
      name: 'Sofía Hernández',
      phone: '5551110003',
      symptoms: 'Dificultad para leer de cerca',
      assignedOptometrist: 'Dr. Sergio Campos',
      consultationStatus: 'EN_ESPERA_CONSULTA',
      status: 'EN_ESPERA',
      waitSince: new Date().toISOString(),
      queueStatus: 'EN_ESPERA',
      absentAttempts: 0,
    },
  ],
  tempStorage: {},
  records: [],
  salesTasks: [],
};

function loadState(): DashboardState {
  if (typeof window === 'undefined') {
    return initialState;
  }

  const saved = window.localStorage.getItem(STORAGE_KEY);
  if (!saved) {
    return initialState;
  }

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

function toNumber(value: string) {
  if (!value.trim()) return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function validateRanges(draft: ExamDraft) {
  const warnings: string[] = [];

  const sphere = toNumber(draft.sphere);
  const cylinder = toNumber(draft.cylinder);
  const axis = toNumber(draft.axis);
  const iop = toNumber(draft.iop);

  if (sphere !== null && (sphere < -20 || sphere > 20)) {
    warnings.push('Esfera fuera de rango lógico (-20 a 20).');
  }

  if (cylinder !== null && (cylinder < -10 || cylinder > 10)) {
    warnings.push('Cilindro fuera de rango lógico (-10 a 10).');
  }

  if (axis !== null && (axis < 0 || axis > 180)) {
    warnings.push('Eje fuera de rango lógico (0 a 180).');
  }

  if (iop !== null && (iop < 5 || iop > 40)) {
    warnings.push('Presión intraocular fuera de rango lógico (5 a 40).');
  }

  return warnings;
}

export function OptometristaDashboard() {
  const [state, setState] = useState<DashboardState>(loadState);
  const [selectedPatientId, setSelectedPatientId] = useState('');
  const [message, setMessage] = useState('');
  const [recipeWarnings, setRecipeWarnings] = useState<string[]>([]);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  const waitingPatients = useMemo(
    () => state.patients.filter((patient) => patient.queueStatus === 'EN_ESPERA' || patient.queueStatus === 'AUSENTE_INTENTO_1'),
    [state.patients],
  );

  const currentPatient = useMemo(
    () => state.patients.find((patient) => patient.id === selectedPatientId),
    [selectedPatientId, state.patients],
  );

  const draft = currentPatient ? state.tempStorage[currentPatient.id] ?? emptyExamDraft : emptyExamDraft;

  const waitingCount = waitingPatients.length;
  const attendedToday = state.records.length;

  useEffect(() => {
    if (!selectedPatientId && waitingPatients[0]) {
      setSelectedPatientId(waitingPatients[0].id);
    }
  }, [selectedPatientId, waitingPatients]);

  useEffect(() => {
    if (!currentPatient) return;

    if (currentPatient.queueStatus !== 'EN_CONSULTA') return;

    const interval = setInterval(() => {
      setState((current) => ({
        ...current,
        tempStorage: {
          ...current.tempStorage,
          [currentPatient.id]: {
            ...(current.tempStorage[currentPatient.id] ?? emptyExamDraft),
            lastSavedAt: nowString(),
          },
        },
      }));
    }, 30000);

    return () => clearInterval(interval);
  }, [currentPatient]);

  const updateDraft = (patch: Partial<ExamDraft>) => {
    if (!currentPatient) return;

    setState((current) => ({
      ...current,
      tempStorage: {
        ...current.tempStorage,
        [currentPatient.id]: {
          ...(current.tempStorage[currentPatient.id] ?? emptyExamDraft),
          ...patch,
          lastSavedAt: nowString(),
        },
      },
    }));
  };

  const handleMarkAbsent = (patientId: string, action: 'SIGUIENTE' | 'REINTENTAR') => {
    setState((current) => {
      const patient = current.patients.find((item) => item.id === patientId);
      if (!patient) return current;

      const nextAttempts = patient.absentAttempts + 1;

      if (nextAttempts >= 2) {
        const removedMessage = `Paciente ${patient.name} retirado de lista por inasistencia (AUSENTE_INTENTO_2).`;

        return {
          ...current,
          patients: current.patients.filter((item) => item.id !== patientId),
          salesTasks: [
            {
              id: createId('TASK'),
              patientId,
              patientName: patient.name,
              createdAt: nowString(),
              message: `Notificar recepción: ${removedMessage}`,
            },
            ...current.salesTasks,
          ],
        };
      }

      return {
        ...current,
        patients: current.patients.map((item) => {
          if (item.id !== patientId) return item;

          if (action === 'REINTENTAR') {
            return {
              ...item,
              absentAttempts: nextAttempts,
              queueStatus: 'AUSENTE_INTENTO_1',
            };
          }

          return {
            ...item,
            absentAttempts: nextAttempts,
            queueStatus: 'AUSENTE_INTENTO_1',
            waitSince: new Date().toISOString(),
          };
        }),
      };
    });

    if (action === 'SIGUIENTE') {
      setMessage('Paciente marcado como AUSENTE_INTENTO_1. Se pasa al siguiente paciente.');
    } else {
      setMessage('Paciente marcado para reintento posterior (AUSENTE_INTENTO_1).');
    }
  };

  const startConsultation = (patientId: string) => {
    setState((current) => ({
      ...current,
      optometristStatus: 'OCUPADO',
      patients: current.patients.map((patient) =>
        patient.id === patientId
          ? {
              ...patient,
              queueStatus: 'EN_CONSULTA',
              consultationStatus: 'EN_CONSULTA',
              status: 'EN_CONSULTA',
            }
          : patient,
      ),
      tempStorage: {
        ...current.tempStorage,
        [patientId]: current.tempStorage[patientId] ?? { ...emptyExamDraft, lastSavedAt: nowString() },
      },
    }));

    setSelectedPatientId(patientId);
    setMessage('Consulta iniciada. Estado del optometrista: OCUPADO.');
  };

  const generateRecipe = () => {
    if (!currentPatient || currentPatient.queueStatus !== 'EN_CONSULTA') {
      setMessage('Selecciona un paciente en consulta para generar receta.');
      return;
    }

    const draftData = state.tempStorage[currentPatient.id] ?? emptyExamDraft;
    const warnings = validateRanges(draftData);
    setRecipeWarnings(warnings);

    const recipeText = `AV lejos: ${draftData.acuityFar || '-'} | AV cerca: ${draftData.acuityNear || '-'} | Esfera: ${draftData.sphere || '-'} | Cilindro: ${draftData.cylinder || '-'} | Eje: ${draftData.axis || '-'} | QK: ${draftData.keratometry || '-'} | PIO: ${draftData.iop || '-'}`;

    updateDraft({
      generatedRecipe: true,
      prescription: recipeText,
    });

    if (warnings.length > 0) {
      setMessage('Receta generada con advertencias de rango. Revisa antes de finalizar.');
      return;
    }

    setMessage('Receta generada correctamente y guardada en almacenamiento temporal.');
  };

  const finalizeConsultation = () => {
    if (!currentPatient || currentPatient.queueStatus !== 'EN_CONSULTA') {
      setMessage('No hay paciente en consulta para finalizar.');
      return;
    }

    const draftData = state.tempStorage[currentPatient.id] ?? emptyExamDraft;

    const hasClinicalData =
      Boolean(draftData.diagnosis.trim()) ||
      Boolean(draftData.observations.trim()) ||
      Boolean(draftData.generatedRecipe);

    if (!hasClinicalData) {
      const proceed = window.confirm('¿Finalizar sin ningún registro clínico?');
      if (!proceed) {
        return;
      }
    }

    const record: ConsultationRecord = {
      id: createId('REC'),
      patientId: currentPatient.id,
      patientName: currentPatient.name,
      closedAt: nowString(),
      diagnosis: draftData.diagnosis || 'Sin diagnóstico registrado',
      observations: draftData.observations || 'Sin observaciones registradas',
      prescription: draftData.prescription || 'Sin receta registrada',
      recommendations: draftData.recommendProducts || 'Sin recomendaciones',
    };

    const transferMessage = `Paciente ${currentPatient.name} sale de consulta. Diagnóstico: ${record.diagnosis}. Recomendaciones: ${record.recommendations}.`;

    setState((current) => ({
      ...current,
      optometristStatus: 'LIBRE',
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
          message: transferMessage,
        },
        ...current.salesTasks,
      ],
    }));

    setMessage('Consulta finalizada y traspaso a ventas generado. Estado del optometrista: LIBRE.');
    setRecipeWarnings([]);
  };

  const queueBadgeVariant = (queueStatus: PatientQueueStatus) => {
    if (queueStatus === 'EN_CONSULTA') return 'warning';
    if (queueStatus === 'FINALIZADO') return 'success';
    if (queueStatus === 'AUSENTE_INTENTO_1' || queueStatus === 'AUSENTE_INTENTO_2') return 'danger';
    return 'default';
  };

  return (
    <div className="min-h-screen bg-[#e8edf5] p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-[#0a1f5c]">Panel de Optometrista</h1>
            <p className="text-[#7a8ba6] mt-1">Flujo completo con almacenamiento temporal y traspaso a ventas</p>
          </div>
          <Badge variant={state.optometristStatus === 'LIBRE' ? 'success' : 'warning'}>{state.optometristStatus}</Badge>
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
                <p className="text-[#7a8ba6] text-sm">En lista de espera</p>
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
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-xl font-semibold text-[#0a1f5c]">Pacientes en espera</h2>
              <Users className="w-6 h-6 text-[#2952b3]" />
            </div>

            <div className="space-y-3 max-h-[620px] overflow-auto pr-1">
              {waitingPatients.length === 0 && (
                <p className="text-sm text-[#7a8ba6]">No hay pacientes en espera.</p>
              )}

              {waitingPatients.map((patient, index) => (
                <div key={patient.id} className="p-4 bg-white rounded-xl border border-[#dce5f0]">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-semibold text-[#1a2e50]">{index + 1}. {patient.name}</p>
                      <p className="text-sm text-[#7a8ba6]">{patient.phone} · {patient.id}</p>
                      <p className="text-sm text-[#4a5e7a] mt-1"><span className="font-medium">Síntomas:</span> {patient.symptoms}</p>
                      <p className="text-xs text-[#7a8ba6] mt-1">Espera: {minutesWaiting(patient.waitSince)} min</p>
                    </div>
                    <Badge variant={queueBadgeVariant(patient.queueStatus)}>{patient.queueStatus}</Badge>
                  </div>

                  <div className="mt-3 flex flex-wrap gap-2">
                    <Button variant="outline" onClick={() => setSelectedPatientId(patient.id)}>Seleccionar</Button>
                    <Button onClick={() => startConsultation(patient.id)} disabled={index !== 0 || state.optometristStatus !== 'LIBRE'}>
                      Iniciar consulta
                    </Button>
                  </div>

                  <div className="mt-2 flex flex-wrap gap-2">
                    <Button variant="outline" onClick={() => handleMarkAbsent(patient.id, 'SIGUIENTE')}>
                      No presente · pasar siguiente
                    </Button>
                    <Button variant="outline" onClick={() => handleMarkAbsent(patient.id, 'REINTENTAR')}>
                      No presente · reintentar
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

            {currentPatient ? (
              <>
                <div className="p-4 bg-white rounded-xl border border-[#dce5f0] mb-4">
                  <p className="font-medium text-[#1a2e50]">{currentPatient.name}</p>
                  <p className="text-sm text-[#7a8ba6]">{currentPatient.phone} · {currentPatient.id}</p>
                  <div className="mt-2">
                    <Badge variant={queueBadgeVariant(currentPatient.queueStatus)}>{currentPatient.queueStatus}</Badge>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Input
                    label="Agudeza visual lejos"
                    placeholder="20/20"
                    value={draft.acuityFar}
                    onChange={(event) => updateDraft({ acuityFar: event.target.value })}
                  />
                  <Input
                    label="Agudeza visual cerca"
                    placeholder="20/25"
                    value={draft.acuityNear}
                    onChange={(event) => updateDraft({ acuityNear: event.target.value })}
                  />
                  <Input
                    label="Esfera"
                    placeholder="-1.25"
                    value={draft.sphere}
                    onChange={(event) => updateDraft({ sphere: event.target.value })}
                  />
                  <Input
                    label="Cilindro"
                    placeholder="-0.75"
                    value={draft.cylinder}
                    onChange={(event) => updateDraft({ cylinder: event.target.value })}
                  />
                  <Input
                    label="Eje"
                    placeholder="180"
                    value={draft.axis}
                    onChange={(event) => updateDraft({ axis: event.target.value })}
                  />
                  <Input
                    label="Queratometría"
                    placeholder="43.25 / 44.00"
                    value={draft.keratometry}
                    onChange={(event) => updateDraft({ keratometry: event.target.value })}
                  />
                  <Input
                    label="Presión intraocular"
                    placeholder="16"
                    value={draft.iop}
                    onChange={(event) => updateDraft({ iop: event.target.value })}
                  />

                  <Select
                    label="¿Requiere fabricación de lentes?"
                    options={[
                      { value: 'SI', label: 'Sí' },
                      { value: 'NO', label: 'No' },
                    ]}
                    value={draft.requiresManufacture}
                    onChange={(event) => updateDraft({ requiresManufacture: event.target.value as 'SI' | 'NO' })}
                  />
                </div>

                <div className="mt-4 space-y-4">
                  <Input
                    label="Diagnóstico"
                    placeholder="Ej. Miopía leve"
                    value={draft.diagnosis}
                    onChange={(event) => updateDraft({ diagnosis: event.target.value })}
                  />
                  <Input
                    label="Observaciones"
                    placeholder="Observaciones clínicas"
                    value={draft.observations}
                    onChange={(event) => updateDraft({ observations: event.target.value })}
                  />
                  <Input
                    label="Recomendaciones para asesor de ventas"
                    placeholder="Productos o necesidades identificadas"
                    value={draft.recommendProducts}
                    onChange={(event) => updateDraft({ recommendProducts: event.target.value })}
                  />
                  <Input
                    label="Receta generada"
                    placeholder="Se completa al generar receta"
                    value={draft.prescription}
                    onChange={(event) => updateDraft({ prescription: event.target.value })}
                  />
                </div>

                {recipeWarnings.length > 0 && (
                  <div className="mt-4 p-4 bg-yellow-50 rounded-xl border border-yellow-200">
                    <div className="flex items-center gap-2 text-yellow-800 mb-2">
                      <AlertTriangle className="w-5 h-5" />
                      <p className="font-medium">Advertencias de validación</p>
                    </div>
                    <ul className="list-disc pl-6 text-sm text-yellow-800">
                      {recipeWarnings.map((warning) => (
                        <li key={warning}>{warning}</li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="mt-5 flex flex-wrap gap-3">
                  <Button onClick={generateRecipe} disabled={currentPatient.queueStatus !== 'EN_CONSULTA'}>
                    Generar receta
                  </Button>
                  <Button onClick={finalizeConsultation} disabled={currentPatient.queueStatus !== 'EN_CONSULTA'}>
                    Finalizar consulta y enviar a ventas
                  </Button>
                  <Badge>
                    Temp guardado: {draft.lastSavedAt ?? 'Sin guardado'}
                  </Badge>
                </div>
              </>
            ) : (
              <p className="text-sm text-[#7a8ba6]">Selecciona un paciente para iniciar flujo de consulta.</p>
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
            Este módulo simula almacenamiento temporal (en memoria + localStorage) mientras la consulta está en curso,
            y al finalizar mueve la información a historial permanente local y genera tarea de traspaso a ventas.
          </p>
        </Card>
      </div>
    </div>
  );
}
