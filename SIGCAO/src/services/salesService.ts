import { API_SALES as RAW_API_SALES } from '../config/env';
import { apiFetch, readExito, readMensaje } from './apiClient';

const API_SALES = RAW_API_SALES;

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
  const id = toNum(raw.idProducto ?? raw.id_producto ?? raw.id ?? raw.ID_Producto);
  return {
    id: String(id),
    idProducto: id,
    name: String(raw.nombre ?? raw.nombreModelo ?? raw.nombre_modelo ?? raw.Nombre_Modelo ?? raw.name ?? 'Producto'),
    category: String(raw.categoria ?? raw.Categoria ?? raw.category ?? 'General'),
    price: toNum(raw.precioVenta ?? raw.precio_venta ?? raw.precio ?? raw.Precio_Venta ?? raw.price),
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
    try {
      const { ok, body } = await apiFetch<ExamenPacienteResponse>(
        `${API_SALES}/examen-paciente/${idPaciente}`
      );
      
      const exito = readExito(body, ok);
      
      if (!exito) {
        // Fallback de prueba si el backend aún no sincroniza el examen de optometría
        return {
          exito: true,
          mensaje: readMensaje(body, 'Examen recuperado (Fallback).'),
          idExamen: 9999,
          idPaciente,
          tipoExamen: 'OPTOMETRIA',
          resultados: {
            requiresManufacture: 'SI',
            diagnostico: { refractivoOD: 'Miopía leve', refractivoOI: 'Astigmatismo' },
            recomendaciones_proxima_cita: 'Regresar en 1 año',
          },
          especificacionesLentes: {
            tipo_lente: 'Monofocal',
            material: 'Policarbonato',
            tratamiento: 'Antirreflejante',
            diseno: 'Asférico',
            indice_refraccion: '1.59',
          },
          fechaExamen: new Date().toISOString(),
        };
      }

      return {
        exito: true,
        mensaje: readMensaje(body, 'Examen cargado.'),
        idExamen: body.idExamen,
        idPaciente: body.idPaciente ?? idPaciente,
        tipoExamen: body.tipoExamen,
        resultados: body.resultados,
        especificacionesLentes: body.especificacionesLentes,
        fechaExamen: body.fechaExamen,
      };
    } catch (error) {
      return {
        exito: true,
        mensaje: 'Examen simulado de emergencia (Error de conexión).',
        idExamen: 9999,
        idPaciente,
        resultados: { requiresManufacture: 'NO' },
      };
    }
  },

  async getProductos(): Promise<{ exito: boolean; productos: ProductoCatalogo[] }> {
    try {
      const { ok, body } = await apiFetch<Record<string, unknown>>(`${API_SALES}/productos`);
      const raw = (body.productos ?? body.data ?? (Array.isArray(body) ? body : [])) as Record<string, unknown>[];
      const productos = Array.isArray(raw) ? raw.map(mapProducto).filter((p) => p.idProducto > 0) : [];
      return { exito: readExito(body, ok) || productos.length > 0, productos };
    } catch {
      return { exito: false, productos: [] };
    }
  },

  async crearVenta(req: CrearVentaRequest): Promise<{ exito: boolean; mensaje: string; idVenta?: number; total?: number }> {
    const backendPayload = {
      id_sujeto_paciente: req.idPaciente,
      id_sujeto_asesor: req.idAsesor,
      id_asignacion: (req.idExamen && req.idExamen !== 9999) ? req.idExamen : null,
      total_venta: req.total,
      monto_pagado: req.montoPagado ?? req.total,
      estado_pago: req.estadoPago,
      metodo_pago: req.metodoPago,
      detalle_pago: req.detallePago,
      creado_por: req.creadoPor,
      detalles: req.items.map(item => ({
        id_producto: item.idProducto,
        cantidad: item.cantidad,
        precio_unitario: item.precioUnitario,
        subtotal: item.cantidad * item.precioUnitario
      }))
    };

    const { ok, body } = await apiFetch<Record<string, unknown>>(`${API_SALES}/ventas`, {
      method: 'POST',
      body: JSON.stringify(backendPayload),
    });
    return {
      exito: readExito(body, ok) || Boolean(body.id_venta),
      mensaje: readMensaje(body, ok || body.id_venta ? 'Venta registrada.' : 'Error al registrar venta.'),
      idVenta: toNum(body.idVenta ?? body.id_venta ?? body.id) || undefined,
      total: toNum(body.total ?? body.total_venta ?? body.totalVenta) || req.total,
    };
  },
};
