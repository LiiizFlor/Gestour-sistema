import { apiClient } from "./client";
import { ServicioDetalle, ServicioResumenFila } from "../types/servicio";

export function listServiciosPublicos(): Promise<{ servicios: ServicioResumenFila[] }> {
  return apiClient.get<{ servicios: ServicioResumenFila[] }>("/publico/servicios");
}

export function getServicioPublico(id: string): Promise<{ servicio: ServicioDetalle }> {
  return apiClient.get<{ servicio: ServicioDetalle }>(`/publico/servicios/${id}`);
}
