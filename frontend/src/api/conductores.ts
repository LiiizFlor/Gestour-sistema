import { apiClient } from "./client";
import {
  Conductor,
  ConductorInput,
  ListConductoresParams,
  ListConductoresResponse,
  ResumenConductores,
} from "../types/conductor";

function buildQuery(params: ListConductoresParams): string {
  const query = new URLSearchParams();
  query.set("page", String(params.page));
  query.set("limit", String(params.limit));
  if (params.search) {
    query.set("search", params.search);
  }
  if (params.activo !== undefined) {
    query.set("activo", String(params.activo));
  }
  if (params.vigenciaLicencia) {
    query.set("vigenciaLicencia", params.vigenciaLicencia);
  }
  if (params.ordenVencimiento) {
    query.set("ordenVencimiento", params.ordenVencimiento);
  }
  return `?${query.toString()}`;
}

export function listConductores(
  params: ListConductoresParams,
): Promise<ListConductoresResponse> {
  return apiClient.get<ListConductoresResponse>(`/conductores${buildQuery(params)}`);
}

export function createConductor(input: ConductorInput): Promise<{ conductor: Conductor }> {
  return apiClient.post<{ conductor: Conductor }>("/conductores", input);
}

export function updateConductor(
  id: string,
  input: Partial<ConductorInput>,
): Promise<{ conductor: Conductor }> {
  return apiClient.patch<{ conductor: Conductor }>(`/conductores/${id}`, input);
}

export function deactivateConductor(id: string): Promise<{ conductor: Conductor }> {
  return apiClient.delete<{ conductor: Conductor }>(`/conductores/${id}`);
}

export function activateConductor(id: string): Promise<{ conductor: Conductor }> {
  return apiClient.patch<{ conductor: Conductor }>(`/conductores/${id}/activar`);
}

export function getResumenConductores(): Promise<ResumenConductores> {
  return apiClient.get<ResumenConductores>("/conductores/resumen");
}
