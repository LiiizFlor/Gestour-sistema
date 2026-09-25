import { apiClient } from "./client";
import { ImagenServicio } from "../types/servicio";

interface ImagenesResponse {
  imagenes: ImagenServicio[];
}

export function subirImagenes(
  servicioId: string,
  files: File[],
): Promise<ImagenesResponse> {
  const formData = new FormData();
  files.forEach((file) => formData.append("imagenes", file));
  return apiClient.postForm<ImagenesResponse>(`/servicios/${servicioId}/imagenes`, formData);
}

export function reordenarImagenes(
  servicioId: string,
  ids: string[],
): Promise<ImagenesResponse> {
  return apiClient.patch<ImagenesResponse>(`/servicios/${servicioId}/imagenes/orden`, { ids });
}

export function marcarPortada(
  servicioId: string,
  imagenId: string,
): Promise<ImagenesResponse> {
  return apiClient.patch<ImagenesResponse>(
    `/servicios/${servicioId}/imagenes/${imagenId}/portada`,
  );
}

export function eliminarImagen(
  servicioId: string,
  imagenId: string,
): Promise<ImagenesResponse> {
  return apiClient.delete<ImagenesResponse>(`/servicios/${servicioId}/imagenes/${imagenId}`);
}
