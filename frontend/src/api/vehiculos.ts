import { apiClient } from "./client";
import {
  ListVehiculosParams,
  ListVehiculosResponse,
  ResumenVehiculos,
  Vehiculo,
  VehiculoInput,
} from "../types/vehiculo";

function buildQuery(params: ListVehiculosParams): string {
  const query = new URLSearchParams();
  query.set("page", String(params.page));
  query.set("limit", String(params.limit));
  if (params.search) {
    query.set("search", params.search);
  }
  if (params.activo !== undefined) {
    query.set("activo", String(params.activo));
  }
  if (params.tipo) {
    query.set("tipo", params.tipo);
  }
  return `?${query.toString()}`;
}

export function listVehiculos(params: ListVehiculosParams): Promise<ListVehiculosResponse> {
  return apiClient.get<ListVehiculosResponse>(`/vehiculos${buildQuery(params)}`);
}

export function createVehiculo(input: VehiculoInput): Promise<{ vehiculo: Vehiculo }> {
  return apiClient.post<{ vehiculo: Vehiculo }>("/vehiculos", input);
}

export function updateVehiculo(
  id: string,
  input: Partial<VehiculoInput>,
): Promise<{ vehiculo: Vehiculo }> {
  return apiClient.patch<{ vehiculo: Vehiculo }>(`/vehiculos/${id}`, input);
}

export function deactivateVehiculo(id: string): Promise<{ vehiculo: Vehiculo }> {
  return apiClient.delete<{ vehiculo: Vehiculo }>(`/vehiculos/${id}`);
}

export function activateVehiculo(id: string): Promise<{ vehiculo: Vehiculo }> {
  return apiClient.patch<{ vehiculo: Vehiculo }>(`/vehiculos/${id}/activar`);
}

export function getResumenVehiculos(): Promise<ResumenVehiculos> {
  return apiClient.get<ResumenVehiculos>("/vehiculos/resumen");
}
