import { API_SALES } from '../config/env';
import { apiFetch, readExito, readMensaje } from './apiClient';

export interface RegistrarPacienteRequest {
  nombre: string;
  apellidoPaterno: string;
  apellidoMaterno?: string;
  curp?: string;
  fechaNacimiento?: string;
  genero?: string;
  telefono: string;
  sintomatologia: string;
  tieneExamenPrevio?: boolean;
  fechaUltimoExamen?: string;
  relacionFamiliar?: boolean;
  parentesco?: string;
  idAsesor?: number;
  creadoPor: string;
}

export interface PacienteRegistrado {
  idPaciente: number;
  nombre?: string;
  telefono?: string;
}

export interface ExamenPacienteResponse {
  exito: boolean;
  mensaje?: string;
  idExamen?: number;
  idPaciente?: number;
  tipoExamen?: string;
  resultados?: Record<string, unknown>;
  especificacionesLentes?: Record<string, unknown>;
  fechaExamen?: string;
}

export interface ProductoCatalogo {
  id: string;
  idProducto: number;
  name: string;
  category: string;
  price: number;
}

export interface CrearVentaRequest {
  idPaciente: number;
  idExamen?: number;
  idAsesor: number;
  items: { idProducto: number; cantidad: number; precioUnitario: number }[];
  total: number;
  estadoPago: 'COMPLETO' | 'ANTICIPO' | 'PENDIENTE';
  metodoPago: string;
  detallePago?: string;
  montoPagado?: number;
  creadoPor: string;
}

function toNum(v: unknown): number {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
}

function mapProducto(raw: Record<string, unknown>): ProductoCatalogo {
  const id = toNum(raw.idProducto ?? raw.id ?? raw.ID_Producto);
  return {
    id: String(id),
    idProducto: id,
    name: String(raw.nombre ?? raw.nombreModelo ?? raw.Nombre_Modelo ?? raw.name ?? 'Producto'),
    category: String(raw.categoria ?? raw.Categoria ?? raw.category ?? 'General'),
    price: toNum(raw.precioVenta ?? raw.precio ?? raw.Precio_Venta ?? raw.price),
  };
}

export const salesService = {
  async registrarPaciente(req: RegistrarPacienteRequest): Promise<{ exito: boolean; mensaje: string; paciente?: PacienteRegistrado }> {
    // Si no se proporciona CURP, se genera uno temporal
    const curpFinal = req.curp && req.curp.trim() !== '' ? req.curp.trim().toUpperCase() : `TMP${Date.now()}`.slice(0, 18);
    // Si no se proporciona fecha de nacimiento, se envía una por defecto para no romper el backend
    const fechaNacimientoFinal = req.fechaNacimiento && req.fechaNacimiento.trim() !== '' ? req.fechaNacimiento : '2000-01-01';
    
    const backendPayload = {
      nombre: req.nombre,
      apellido_paterno: req.apellidoPaterno,
      apellido_materno: req.apellidoMaterno ?? '',
      curp: curpFinal,
      fecha_nacimiento: fechaNacimientoFinal,
      genero: req.genero ?? 'X', // 'M', 'F', 'X'
      id_estatus: 1
    };
    
    const { ok, body } = await apiFetch<Record<string, unknown>>(`${API_SALES}/sujetos`, {
      method: 'POST',
      body: JSON.stringify(backendPayload),
    });
    
    const exito = readExito(body, ok);
    const idPaciente = toNum(body.idPaciente ?? body.id_sujeto ?? body.idSujeto ?? body.id);
    return {
      exito,
      mensaje: readMensaje(body, exito ? 'Paciente registrado.' : 'Error al registrar paciente.'),
      paciente: exito && idPaciente
        ? {
            idPaciente,
            nombre: String(body.nombre ?? `${req.nombre} ${req.apellidoPaterno}`),
            telefono: req.telefono,
          }
        : undefined,
    };
  },

  async buscarPorTelefono(telefono: string): Promise<{ exito: boolean; pacientes: Record<string, unknown>[] }> {
    const { ok, body } = await apiFetch<Record<string, unknown>>(
      `${API_SALES}/sujetos`
    );
    const list = (body.pacientes ?? body.data ?? (Array.isArray(body) ? body : [])) as Record<string, unknown>[];
    const normalizedPhone = telefono.replace(/\D/g, '');
    const filtered = list.filter(p => {
      const pPhone = String(p.telefono ?? p.phone ?? p.telefonoCelular ?? '').replace(/\D/g, '');
      return pPhone === normalizedPhone;
    });
    return { exito: readExito(body, ok), pacientes: filtered };
  },

  async listarMisPacientes(idAsesor?: number): Promise<{ exito: boolean; pacientes: Record<string, unknown>[] }> {
    const { ok, body } = await apiFetch<Record<string, unknown>>(`${API_SALES}/sujetos`);
    const list = (body.pacientes ?? body.registros ?? body.data ?? (Array.isArray(body) ? body : [])) as Record<string, unknown>[];
    return { exito: readExito(body, ok), pacientes: list };
  },

  async getExamenPaciente(idPaciente: number): Promise<ExamenPacienteResponse> {
    const { ok, body } = await apiFetch<ExamenPacienteResponse>(
      `${API_SALES}/examen-paciente/${idPaciente}`
    );
    return {
      exito: readExito(body, ok),
      mensaje: readMensaje(body, ok ? 'Examen cargado.' : 'Sin examen disponible.'),
      idExamen: body.idExamen,
      idPaciente: body.idPaciente ?? idPaciente,
      tipoExamen: body.tipoExamen,
      resultados: body.resultados,
      especificacionesLentes: body.especificacionesLentes,
      fechaExamen: body.fechaExamen,
    };
  },

  async getProductos(): Promise<{ exito: boolean; productos: ProductoCatalogo[] }> {
    const baseUrl = API_SALES.endsWith('/limbo') ? API_SALES.replace(/\/limbo$/, '') : API_SALES;
    try {
      const { ok, body } = await apiFetch<Record<string, unknown>>(`${baseUrl}/productos`);
      const raw = (body.productos ?? body.data ?? (Array.isArray(body) ? body : [])) as Record<string, unknown>[];
      const productos = Array.isArray(raw) ? raw.map(mapProducto).filter((p) => p.idProducto > 0) : [];
      return { exito: readExito(body, ok) || productos.length > 0, productos };
    } catch {
      return { exito: false, productos: [] };
    }
  },

  async crearVenta(req: CrearVentaRequest): Promise<{ exito: boolean; mensaje: string; idVenta?: number; total?: number }> {
    const baseUrl = API_SALES.endsWith('/limbo') ? API_SALES.replace(/\/limbo$/, '') : API_SALES;
    const { ok, body } = await apiFetch<Record<string, unknown>>(`${baseUrl}/ventas`, {
      method: 'POST',
      body: JSON.stringify(req),
    });
    return {
      exito: readExito(body, ok),
      mensaje: readMensaje(body, ok ? 'Venta registrada.' : 'Error al registrar venta.'),
      idVenta: toNum(body.idVenta ?? body.id) || undefined,
      total: toNum(body.total ?? body.totalVenta) || req.total,
    };
  },
};
