import type { Vehiculo } from "./vehiculo";
import type { Conductor } from "./conductor";
import type { EstadoSolicitud, ModalidadSolicitud, ServicioResumenSolicitud } from "./solicitud";
import type { Pagination } from "./comun";

export type EstadoViaje = "PROGRAMADO" | "REALIZADO" | "CANCELADO";

export interface AsignacionVehiculo {
  id: string;
  viajeId: string;
  vehiculoId: string;
  conductorId: string;
  vehiculo: Vehiculo;
  conductor: Conductor;
}

export interface ViajeConAsignaciones {
  id: string;
  servicioId: string;
  fecha: string;
  modalidad: ModalidadSolicitud;
  estado: EstadoViaje;
  observaciones: string | null;
  createdAt: string;
  updatedAt: string;
  asignaciones: AsignacionVehiculo[];
}

export interface ViajeCompartidoDisponible {
  id: string;
  fecha: string;
  modalidad: "COMPARTIDA";
  estado: EstadoViaje;
  observaciones: string | null;
  capacidadTotal: number;
  pasajerosOcupados: number;
  asientosLibres: number;
  entra?: boolean;
}

export interface ViajeListItem {
  id: string;
  servicioId: string;
  fecha: string;
  modalidad: ModalidadSolicitud;
  estado: EstadoViaje;
  observaciones: string | null;
  createdAt: string;
  updatedAt: string;
  servicio: ServicioResumenSolicitud;
  cantidadVehiculos: number;
  cantidadSolicitudes: number;
  totalPasajeros: number;
}

export interface ListViajesParams {
  page: number;
  limit: number;
  estado?: EstadoViaje;
  servicioId?: string;
  fechaDesde?: string;
  fechaHasta?: string;
  ordenFecha?: "asc" | "desc";
}

export interface ListViajesResponse {
  viajes: ViajeListItem[];
  pagination: Pagination;
}

export interface PasajeroTitularViaje {
  nombre: string;
  apellido: string;
}

export interface SolicitudResumenViaje {
  id: string;
  codigo: string;
  estado: EstadoSolicitud;
  cantidadPasajeros: number;
  pasajeros: PasajeroTitularViaje[];
}

export interface ServicioDetalleViaje {
  id: string;
  nombre: string;
  descripcion: string;
  tipo: string;
  duracionMinutos: number;
  nivelDificultad: string | null;
  origenId: string;
  destinoId: string;
  activo: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ViajeDetalle {
  id: string;
  servicioId: string;
  fecha: string;
  modalidad: ModalidadSolicitud;
  estado: EstadoViaje;
  observaciones: string | null;
  createdAt: string;
  updatedAt: string;
  servicio: ServicioDetalleViaje;
  asignaciones: AsignacionVehiculo[];
  solicitudes: SolicitudResumenViaje[];
  capacidadTotal: number;
  pasajerosOcupados: number;
}

export interface ActualizarAsignacionInput {
  vehiculoId?: string;
  conductorId?: string;
  asignacionId?: string;
}

export interface ActualizarEstadoViajeInput {
  estado: "REALIZADO" | "CANCELADO";
}
