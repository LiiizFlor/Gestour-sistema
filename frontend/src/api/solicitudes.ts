import { apiClient } from "./client";
import {
  ActualizarSolicitudInput,
  CancelarSolicitudInput,
  ConfirmarSolicitudInput,
  CotizarSolicitudInput,
  CrearSolicitudManualInput,
  ListSolicitudesParams,
  ListSolicitudesResponse,
  PagoTotalSolicitudInput,
  ResumenSolicitudes,
  SenarSolicitudInput,
  SolicitudDetalle,
} from "../types/solicitud";

function buildQuery(params: ListSolicitudesParams): string {
  const query = new URLSearchParams();
  query.set("page", String(params.page));
  query.set("limit", String(params.limit));
  if (params.search) {
    query.set("search", params.search);
  }
  if (params.estado) {
    query.set("estado", params.estado);
  }
  if (params.servicioId) {
    query.set("servicioId", params.servicioId);
  }
  if (params.origen) {
    query.set("origen", params.origen);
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

export function listSolicitudes(
  params: ListSolicitudesParams,
): Promise<ListSolicitudesResponse> {
  return apiClient.get<ListSolicitudesResponse>(`/solicitudes${buildQuery(params)}`);
}

export function getResumenSolicitudes(): Promise<ResumenSolicitudes> {
  return apiClient.get<ResumenSolicitudes>("/solicitudes/resumen");
}

export function getSolicitud(id: string): Promise<{ solicitud: SolicitudDetalle }> {
  return apiClient.get<{ solicitud: SolicitudDetalle }>(`/solicitudes/${id}`);
}

export function createSolicitud(
  input: CrearSolicitudManualInput,
): Promise<{ solicitud: SolicitudDetalle }> {
  return apiClient.post<{ solicitud: SolicitudDetalle }>("/solicitudes", input);
}

export function actualizarSolicitud(
  id: string,
  input: ActualizarSolicitudInput,
): Promise<{ solicitud: SolicitudDetalle }> {
  return apiClient.patch<{ solicitud: SolicitudDetalle }>(`/solicitudes/${id}`, input);
}

export function darDeBajaPasajero(
  solicitudId: string,
  pasajeroId: string,
): Promise<{ solicitud: SolicitudDetalle }> {
  return apiClient.patch<{ solicitud: SolicitudDetalle }>(
    `/solicitudes/${solicitudId}/pasajeros/${pasajeroId}/baja`,
  );
}

export function cotizarSolicitud(
  id: string,
  input: CotizarSolicitudInput,
): Promise<{ solicitud: SolicitudDetalle }> {
  return apiClient.patch<{ solicitud: SolicitudDetalle }>(`/solicitudes/${id}/cotizar`, input);
}

export function cancelarSolicitud(
  id: string,
  input: CancelarSolicitudInput,
): Promise<{ solicitud: SolicitudDetalle }> {
  return apiClient.patch<{ solicitud: SolicitudDetalle }>(`/solicitudes/${id}/cancelar`, input);
}

export function senarSolicitud(
  id: string,
  input: SenarSolicitudInput,
): Promise<{ solicitud: SolicitudDetalle }> {
  return apiClient.patch<{ solicitud: SolicitudDetalle }>(`/solicitudes/${id}/senar`, input);
}

export function registrarPagoTotal(
  id: string,
  input: PagoTotalSolicitudInput,
): Promise<{ solicitud: SolicitudDetalle }> {
  return apiClient.patch<{ solicitud: SolicitudDetalle }>(`/solicitudes/${id}/pago-total`, input);
}

export function confirmarSolicitud(
  id: string,
  input: ConfirmarSolicitudInput,
): Promise<{ solicitud: SolicitudDetalle }> {
  return apiClient.patch<{ solicitud: SolicitudDetalle }>(`/solicitudes/${id}/confirmar`, input);
}
