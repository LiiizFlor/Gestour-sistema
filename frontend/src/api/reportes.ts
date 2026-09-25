import { apiClient } from "./client";
import {
  EmbudoConversionResponse,
  EstacionalidadResponse,
  IngresosResponse,
  OperacionResponse,
  PerfilTuristaResponse,
  ProductoResponse,
  RangoFechasParams,
} from "../types/reporte";

function buildQuery(params: RangoFechasParams): string {
  const query = new URLSearchParams();
  if (params.fechaDesde) {
    query.set("fechaDesde", params.fechaDesde);
  }
  if (params.fechaHasta) {
    query.set("fechaHasta", params.fechaHasta);
  }
  const texto = query.toString();
  return texto ? `?${texto}` : "";
}

export function getEmbudoConversion(
  params: RangoFechasParams,
): Promise<EmbudoConversionResponse> {
  return apiClient.get<EmbudoConversionResponse>(`/reportes/embudo-conversion${buildQuery(params)}`);
}

export function getIngresos(params: RangoFechasParams): Promise<IngresosResponse> {
  return apiClient.get<IngresosResponse>(`/reportes/ingresos${buildQuery(params)}`);
}

export function getEstacionalidad(params: RangoFechasParams): Promise<EstacionalidadResponse> {
  return apiClient.get<EstacionalidadResponse>(`/reportes/estacionalidad${buildQuery(params)}`);
}

export function getProducto(params: RangoFechasParams): Promise<ProductoResponse> {
  return apiClient.get<ProductoResponse>(`/reportes/producto${buildQuery(params)}`);
}

export function getOperacion(params: RangoFechasParams): Promise<OperacionResponse> {
  return apiClient.get<OperacionResponse>(`/reportes/operacion${buildQuery(params)}`);
}

export function getPerfilTurista(params: RangoFechasParams): Promise<PerfilTuristaResponse> {
  return apiClient.get<PerfilTuristaResponse>(`/reportes/perfil-turista${buildQuery(params)}`);
}
