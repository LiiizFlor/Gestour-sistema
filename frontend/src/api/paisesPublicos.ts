import { apiClient } from "./client";
import { Pais, Provincia } from "../types/pais";

export function listPaisesPublicos(): Promise<{ paises: Pais[] }> {
  return apiClient.get<{ paises: Pais[] }>("/publico/paises");
}

export function listProvinciasPublicas(paisId: string): Promise<{ provincias: Provincia[] }> {
  return apiClient.get<{ provincias: Provincia[] }>(`/publico/paises/${paisId}/provincias`);
}
