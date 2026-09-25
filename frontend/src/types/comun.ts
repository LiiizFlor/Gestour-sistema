export interface Pagination {
  total: number;
  page: number;
  totalPages: number;
}

export type EstadoFiltro = "todos" | "activos" | "inactivos";
