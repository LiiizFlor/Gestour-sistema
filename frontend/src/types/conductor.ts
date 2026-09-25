import type { Pagination, EstadoFiltro } from "./comun";

export type { Pagination, EstadoFiltro };

export interface Conductor {
  id: string;
  nombre: string;
  apellido: string;
  dni: string;
  telefono: string;
  email: string | null;
  tipoLicencia: string;
  vencimientoLicencia: string | null;
  activo: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ConductorInput {
  nombre: string;
  apellido: string;
  dni: string;
  telefono: string;
  tipoLicencia: string;
  email?: string;
  vencimientoLicencia?: string;
}

export type VigenciaLicencia = "vencida" | "por_vencer" | "vigente";
export type VigenciaLicenciaFiltro = "todas" | VigenciaLicencia;
export type OrdenVencimiento = "asc" | "desc";

export interface ListConductoresParams {
  page: number;
  limit: number;
  search?: string;
  activo?: boolean;
  vigenciaLicencia?: VigenciaLicencia;
  ordenVencimiento?: OrdenVencimiento;
}

export interface ListConductoresResponse {
  conductores: Conductor[];
  pagination: Pagination;
}

export interface ResumenConductores {
  total: number;
  activos: number;
  inactivos: number;
  licenciasPorVencer: number;
}
