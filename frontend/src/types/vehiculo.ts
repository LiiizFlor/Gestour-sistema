import type { Pagination, EstadoFiltro } from "./comun";

export type { Pagination, EstadoFiltro };

export type TipoVehiculo = "AUTO" | "CAMIONETA" | "MINIBUS" | "TRAFIC";
export type TipoVehiculoFiltro = "todos" | TipoVehiculo;

export interface Vehiculo {
  id: string;
  dominio: string;
  marca: string;
  modelo: string;
  tipo: TipoVehiculo;
  capacidadPasajeros: number;
  fechaUltimoService: string | null;
  activo: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface VehiculoInput {
  dominio: string;
  marca: string;
  modelo: string;
  tipo: TipoVehiculo;
  capacidadPasajeros: number;
  fechaUltimoService?: string;
}

export interface ListVehiculosParams {
  page: number;
  limit: number;
  search?: string;
  activo?: boolean;
  tipo?: TipoVehiculo;
}

export interface ListVehiculosResponse {
  vehiculos: Vehiculo[];
  pagination: Pagination;
}

export interface ResumenVehiculos {
  total: number;
  activos: number;
  inactivos: number;
  capacidadTotalFlotaActiva: number;
  serviceVencido: number;
}
