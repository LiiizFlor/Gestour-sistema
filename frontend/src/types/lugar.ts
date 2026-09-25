import type { Pagination, EstadoFiltro } from "./comun";

export type { Pagination, EstadoFiltro };

export interface Lugar {
  id: string;
  nombre: string;
  provincia: string | null;
  latitud: string;
  longitud: string;
  puedeSerOrigenODestino: boolean;
  puedeSerParada: boolean;
  activo: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface LugarInput {
  nombre: string;
  provincia?: string;
  latitud: number;
  longitud: number;
  puedeSerOrigenODestino?: boolean;
  puedeSerParada?: boolean;
}

export interface ListLugaresParams {
  page: number;
  limit: number;
  search?: string;
  activo?: boolean;
  puedeSerOrigenODestino?: boolean;
  puedeSerParada?: boolean;
}

export interface ListLugaresResponse {
  lugares: Lugar[];
  pagination: Pagination;
}

export interface ResumenLugares {
  total: number;
  activos: number;
  origenODestino: number;
  soloParada: number;
}
