import type { Pagination } from "./comun";
import type { NivelDificultad, TipoServicio } from "./servicio";
import type { Pais, Provincia } from "./pais";
import type { ViajeConAsignaciones } from "./viaje";

export type { Pagination };

export type EstadoSolicitud = "PENDIENTE" | "COTIZADA" | "SENIADA" | "CONFIRMADA" | "CANCELADA";
export type OrigenSolicitud = "WEB" | "WHATSAPP" | "TELEFONO" | "PRESENCIAL";
export type OrigenSolicitudManual = "WHATSAPP" | "TELEFONO" | "PRESENCIAL";
export type ModalidadSolicitud = "PRIVADA" | "COMPARTIDA";
export type OrdenFecha = "asc" | "desc";
export type MotivoCancelacion =
  | "DESISTIO"
  | "PRECIO"
  | "SIN_RESPUESTA"
  | "FECHA_VENCIDA"
  | "NO_SE_PRESENTO"
  | "OTRO";

export interface PasajeroSolicitudInput {
  nombre: string;
  apellido: string;
  dni: string;
  fechaNacimiento: string;
  telefono?: string;
  email?: string;
  esTitular: boolean;
  viaja: boolean;
  nacionalidadPaisId: string;
  residenciaPaisId: string;
  residenciaProvinciaId?: string | null;
}

export interface ActualizarSolicitudInput {
  servicioId: string;
  fechaTentativa: string;
  cantidadPasajeros: number;
  pasajeros: PasajeroSolicitudInput[];
}

export interface CrearSolicitudPublicaInput extends ActualizarSolicitudInput {
  modalidad: ModalidadSolicitud | "";
}

export interface CrearSolicitudManualInput extends CrearSolicitudPublicaInput {
  origen: OrigenSolicitudManual;
}

export interface SolicitudPublicaCreada {
  id: string;
  codigo: string;
}

export interface CotizarSolicitudInput {
  montoCotizado: number;
  modalidad: ModalidadSolicitud;
}

export interface CancelarSolicitudInput {
  motivoCancelacion: MotivoCancelacion;
}

export interface SenarSolicitudInput {
  montoSenia: number;
  fechaPago: string;
  viajeId?: string;
  vehiculoId?: string;
  conductorId?: string;
  fechaViaje?: string;
}

export interface PagoTotalSolicitudInput {
  monto: number;
  fechaPago: string;
  viajeId?: string;
  vehiculoId?: string;
  conductorId?: string;
  fechaViaje?: string;
}

export interface ConfirmarSolicitudInput {
  montoSaldo: number;
  fechaPago: string;
}

export interface ServicioResumenSolicitud {
  id: string;
  nombre: string;
  tipo: TipoServicio;
}

export interface PasajeroTitularResumen {
  id: string;
  nombre: string;
  apellido: string;
  esTitular: boolean;
}

export interface SolicitudListItem {
  id: string;
  codigo: string;
  servicioId: string;
  origen: OrigenSolicitud;
  estado: EstadoSolicitud;
  fechaTentativa: string;
  cantidadPasajeros: number;
  modalidad: ModalidadSolicitud | null;
  montoCotizado: string | null;
  motivoCancelacion: MotivoCancelacion | null;
  creadaPorId: string | null;
  createdAt: string;
  updatedAt: string;
  servicio: ServicioResumenSolicitud;
  pasajeros: PasajeroTitularResumen[];
  fechaEstado: string;
}

export interface ListSolicitudesParams {
  page: number;
  limit: number;
  search?: string;
  estado?: EstadoSolicitud;
  servicioId?: string;
  origen?: OrigenSolicitud;
  fechaDesde?: string;
  fechaHasta?: string;
  ordenFecha?: OrdenFecha;
}

export interface ResumenSolicitudes {
  pendientes: number;
  cotizadas: number;
  seniadas: number;
  confirmadas: number;
  canceladas: number;
  ultimosTreintaDias: number;
}

export interface ListSolicitudesResponse {
  solicitudes: SolicitudListItem[];
  pagination: Pagination;
}

export interface ServicioSolicitud {
  id: string;
  nombre: string;
  descripcion: string;
  tipo: TipoServicio;
  duracionMinutos: number;
  nivelDificultad: NivelDificultad | null;
  origenId: string;
  destinoId: string;
  activo: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface PasajeroDetalle {
  id: string;
  solicitudId: string;
  nombre: string;
  apellido: string;
  dni: string;
  fechaNacimiento: string;
  telefono: string | null;
  email: string | null;
  esTitular: boolean;
  viaja: boolean;
  nacionalidadPaisId: string;
  residenciaPaisId: string;
  residenciaProvinciaId: string | null;
  createdAt: string;
  nacionalidadPais: Pais;
  residenciaPais: Pais;
  residenciaProvincia: Provincia | null;
}

export interface HistorialEstadoSolicitud {
  id: string;
  solicitudId: string;
  estado: EstadoSolicitud;
  usuarioId: string | null;
  createdAt: string;
  usuario: { id: string; nombre: string; apellido: string } | null;
}

export interface PagoSolicitud {
  id: string;
  solicitudId: string;
  tipo: "SENIA" | "SALDO" | "PAGO_TOTAL";
  monto: string;
  fecha: string;
  registradoPorId: string;
  createdAt: string;
}

export interface SolicitudDetalle {
  id: string;
  codigo: string;
  servicioId: string;
  origen: OrigenSolicitud;
  estado: EstadoSolicitud;
  fechaTentativa: string;
  cantidadPasajeros: number;
  modalidad: ModalidadSolicitud | null;
  montoCotizado: string | null;
  motivoCancelacion: MotivoCancelacion | null;
  creadaPorId: string | null;
  createdAt: string;
  updatedAt: string;
  servicio: ServicioSolicitud;
  pasajeros: PasajeroDetalle[];
  historial: HistorialEstadoSolicitud[];
  pagos: PagoSolicitud[];
  viaje: ViajeConAsignaciones | null;
}
