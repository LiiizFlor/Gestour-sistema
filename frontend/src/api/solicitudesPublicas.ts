import { apiClient } from "./client";
import { CrearSolicitudPublicaInput, SolicitudPublicaCreada } from "../types/solicitud";

export function crearSolicitudPublica(
  input: CrearSolicitudPublicaInput,
): Promise<{ solicitud: SolicitudPublicaCreada }> {
  return apiClient.post<{ solicitud: SolicitudPublicaCreada }>("/publico/solicitudes", input);
}
