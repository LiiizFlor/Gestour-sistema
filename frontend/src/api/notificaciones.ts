import { apiClient } from "./client";

export interface Notificacion {
  id: string;
  tipo: string;
  titulo: string;
  mensaje: string;
  leida: boolean;
  solicitudId: string | null;
  createdAt: string;
  solicitud: {
    codigo: string;
    servicio: { nombre: string };
  } | null;
}

export async function listNotificaciones(): Promise<{ notificaciones: Notificacion[] }> {
  return apiClient.get("/notificaciones");
}

export async function countNoLeidas(): Promise<{ count: number }> {
  return apiClient.get("/notificaciones/count");
}

export async function marcarLeida(id: string): Promise<void> {
  return apiClient.patch(`/notificaciones/${id}/leer`);
}

export async function marcarTodasLeidas(): Promise<void> {
  return apiClient.patch("/notificaciones/leer-todas");
}