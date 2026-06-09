import { API_LIMBO } from '../config/env';
import { apiFetch, readExito, readMensaje } from './apiClient';

export interface AsignarOptometristaRequest {
  idPaciente: number;
  motivo?: string;
  creadoPor: string;
  nombrePaciente?: string;
  apellidoPaciente?: string;
}

export interface AsignarOptometristaResponse {
  exito: boolean;
  mensaje: string;
  idOptometrista?: number;
  idAsignacion?: number;
  nombreOptometrista?: string;
  apellidoOptometrista?: string;
}

export interface ProcesarVentaRequest {
  idVenta: number;
  idPaciente: number;
  idExamen?: number;
  idAsesor: number;
  totalVenta: number;
  creadoPor: string;
}

export interface ProcesarVentaResponse {
  exito: boolean;
  mensaje: string;
  idOrden?: number;
}

export const limboService = {
  async asignarOptometrista(req: AsignarOptometristaRequest): Promise<AsignarOptometristaResponse> {
    const { ok, status, body } = await apiFetch<AsignarOptometristaResponse>(
      `${API_LIMBO}/limbo/asignar-optometrista`,
      { method: 'POST', body: JSON.stringify(req) }
    );
    const esPendiente = status === 204;
    const exito = esPendiente ? true : readExito(body, ok);
    const mensajeBase = esPendiente 
      ? 'Paciente registrado en cola de espera. No hay optometrista disponible en este momento.' 
      : 'Paciente asignado a optometría.';

    return {
      exito,
      mensaje: readMensaje(body, exito ? mensajeBase : 'No se pudo asignar optometrista.'),
      idOptometrista: body.idOptometrista,
      idAsignacion: body.idAsignacion,
      nombreOptometrista: body.nombreOptometrista,
      apellidoOptometrista: body.apellidoOptometrista,
    };
  },

  async procesarVentaFinalizada(req: ProcesarVentaRequest): Promise<ProcesarVentaResponse> {
    const { ok, body } = await apiFetch<ProcesarVentaResponse>(
      `${API_LIMBO}/limbo/procesar-venta-finalizada`,
      { method: 'POST', body: JSON.stringify(req) }
    );
    return {
      exito: readExito(body, ok),
      mensaje: readMensaje(body, 'Venta procesada.'),
      idOrden: body.idOrden,
    };
  },
};
