import { apiClient } from "./client";
import {
  ActualizarAsignacionInput,
  ActualizarEstadoViajeInput,
  ListViajesParams,
  ListViajesResponse,
  ViajeCompartidoDisponible,
  ViajeDetalle,
} from "../types/viaje";
import { Vehiculo } from "../types/vehiculo";
import { Conductor } from "../types/conductor";

export function getCompartidosDisponibles(params: {
  servicioId: string;
  fecha: string;
  pasajeros?: number;
}): Promise<{ viajes: ViajeCompartidoDisponible[] }> {
  const query = new URLSearchParams();
  query.set("servicioId", params.servicioId);
  query.set("fecha", params.fecha);
  if (params.pasajeros !== undefined) {
    query.set("pasajeros", String(params.pasajeros));
  }
  return apiClient.get<{ viajes: ViajeCompartidoDisponible[] }>(
    `/viajes/compartidos-disponibles?${query.toString()}`,
  );
}

export function getVehiculosDisponibles(fecha: string): Promise<{ vehiculos: Vehiculo[] }> {
  return apiClient.get<{ vehiculos: Vehiculo[] }>(
    `/viajes/vehiculos-disponibles?fecha=${encodeURIComponent(fecha)}`,
  );
}

export function getConductoresDisponibles(fecha: string): Promise<{ conductores: Conductor[] }> {
  return apiClient.get<{ conductores: Conductor[] }>(
    `/viajes/conductores-disponibles?fecha=${encodeURIComponent(fecha)}`,
  );
}

function buildListQuery(params: ListViajesParams): string {
  const query = new URLSearchParams();
  query.set("page", String(params.page));
  query.set("limit", String(params.limit));
  if (params.estado) {
    query.set("estado", params.estado);
  }
  if (params.servicioId) {
    query.set("servicioId", params.servicioId);
  }
  if (params.fechaDesde) {
    query.set("fechaDesde", params.fechaDesde);
  }
  if (params.fechaHasta) {
    query.set("fechaHasta", params.fechaHasta);
  }
  if (params.ordenFecha) {
    query.set("ordenFecha", params.ordenFecha);
  }
  return `?${query.toString()}`;
}

export function listViajes(params: ListViajesParams): Promise<ListViajesResponse> {
  return apiClient.get<ListViajesResponse>(`/viajes${buildListQuery(params)}`);
}

export function getViaje(id: string): Promise<{ viaje: ViajeDetalle }> {
  return apiClient.get<{ viaje: ViajeDetalle }>(`/viajes/${id}`);
}

export function actualizarAsignacion(
  viajeId: string,
  input: ActualizarAsignacionInput,
): Promise<{ viaje: ViajeDetalle }> {
  return apiClient.patch<{ viaje: ViajeDetalle }>(`/viajes/${viajeId}/asignacion`, input);
}

export function actualizarEstadoViaje(
  viajeId: string,
  input: ActualizarEstadoViajeInput,
): Promise<{ viaje: ViajeDetalle }> {
  return apiClient.patch<{ viaje: ViajeDetalle }>(`/viajes/${viajeId}/estado`, input);
}
