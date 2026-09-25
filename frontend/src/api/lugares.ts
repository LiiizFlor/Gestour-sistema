import { apiClient } from "./client";
import {
  ListLugaresParams,
  ListLugaresResponse,
  Lugar,
  LugarInput,
  ResumenLugares,
} from "../types/lugar";

function buildQuery(params: ListLugaresParams): string {
  const query = new URLSearchParams();
  query.set("page", String(params.page));
  query.set("limit", String(params.limit));
  if (params.search) {
    query.set("search", params.search);
  }
  if (params.activo !== undefined) {
    query.set("activo", String(params.activo));
  }
  if (params.puedeSerOrigenODestino !== undefined) {
    query.set("puedeSerOrigenODestino", String(params.puedeSerOrigenODestino));
  }
  if (params.puedeSerParada !== undefined) {
    query.set("puedeSerParada", String(params.puedeSerParada));
  }
  return `?${query.toString()}`;
}

export function listLugares(params: ListLugaresParams): Promise<ListLugaresResponse> {
  return apiClient.get<ListLugaresResponse>(`/lugares${buildQuery(params)}`);
}

export function createLugar(input: LugarInput): Promise<{ lugar: Lugar }> {
  return apiClient.post<{ lugar: Lugar }>("/lugares", input);
}

export function updateLugar(id: string, input: Partial<LugarInput>): Promise<{ lugar: Lugar }> {
  return apiClient.patch<{ lugar: Lugar }>(`/lugares/${id}`, input);
}

export function deactivateLugar(id: string): Promise<{ lugar: Lugar }> {
  return apiClient.delete<{ lugar: Lugar }>(`/lugares/${id}`);
}

export function activateLugar(id: string): Promise<{ lugar: Lugar }> {
  return apiClient.patch<{ lugar: Lugar }>(`/lugares/${id}/activar`);
}

export function getResumenLugares(): Promise<ResumenLugares> {
  return apiClient.get<ResumenLugares>("/lugares/resumen");
}
