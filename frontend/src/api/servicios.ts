import { apiClient } from "./client";
import {
  ListServiciosParams,
  ListServiciosResponse,
  ResumenServicios,
  ServicioDetalle,
  ServicioInput,
} from "../types/servicio";

function buildQuery(params: ListServiciosParams): string {
  const query = new URLSearchParams();
  query.set("page", String(params.page));
  query.set("limit", String(params.limit));
  if (params.search) {
    query.set("search", params.search);
  }
  if (params.tipo) {
    query.set("tipo", params.tipo);
  }
  if (params.activo !== undefined) {
    query.set("activo", String(params.activo));
  }
  return `?${query.toString()}`;
}

export function listServicios(params: ListServiciosParams): Promise<ListServiciosResponse> {
  return apiClient.get<ListServiciosResponse>(`/servicios${buildQuery(params)}`);
}

export function getServicio(id: string): Promise<{ servicio: ServicioDetalle }> {
  return apiClient.get<{ servicio: ServicioDetalle }>(`/servicios/${id}`);
}

export function createServicio(
  input: ServicioInput,
): Promise<{ servicio: ServicioDetalle }> {
  return apiClient.post<{ servicio: ServicioDetalle }>("/servicios", input);
}

export function updateServicio(
  id: string,
  input: ServicioInput,
): Promise<{ servicio: ServicioDetalle }> {
  return apiClient.patch<{ servicio: ServicioDetalle }>(`/servicios/${id}`, input);
}

export function deactivateServicio(id: string): Promise<{ servicio: ServicioDetalle }> {
  return apiClient.delete<{ servicio: ServicioDetalle }>(`/servicios/${id}`);
}

export function activateServicio(id: string): Promise<{ servicio: ServicioDetalle }> {
  return apiClient.patch<{ servicio: ServicioDetalle }>(`/servicios/${id}/activar`);
}

export function getResumenServicios(): Promise<ResumenServicios> {
  return apiClient.get<ResumenServicios>("/servicios/resumen");
}
