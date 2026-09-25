import type { EstadoFiltro, Pagination } from "./comun";
import type { Lugar } from "./lugar";

export type { Pagination, EstadoFiltro };

export type TipoServicio = "EXCURSION" | "TRASLADO";
export type TipoServicioFiltro = "todos" | TipoServicio;
export type NivelDificultad = "FACIL" | "MODERADA" | "DIFICIL";

export interface ImagenServicio {
  id: string;
  servicioId: string;
  rutaArchivo: string;
  orden: number;
  esPortada: boolean;
  createdAt: string;
}

export interface Parada {
  id: string;
  servicioId: string;
  lugarId: string;
  orden: number;
  lugar: Lugar;
}

export interface PreguntaFrecuente {
  id: string;
  servicioId: string;
  pregunta: string;
  respuesta: string;
  orden: number;
}

// Forma que devuelve el listado: origen/destino completos, solo la
// portada (0 o 1) y los conteos totales de paradas/imágenes.
export interface ServicioResumenFila {
  id: string;
  nombre: string;
  descripcion: string;
  tipo: TipoServicio;
  duracionMinutos: number;
  nivelDificultad: NivelDificultad | null;
  origenId: string;
  destinoId: string;
  recomendaciones: string[];
  incluye: string[];
  noIncluye: string[];
  actividades: string[];
  precaucionesSeguridad: string[];
  idiomas: string[];
  puntoDeEncuentro: string | null;
  activo: boolean;
  createdAt: string;
  updatedAt: string;
  origen: Lugar;
  destino: Lugar;
  imagenes: ImagenServicio[];
  _count: { paradas: number; imagenes: number };
}

// Forma del detalle: todo lo anterior menos _count, más paradas y
// preguntas frecuentes completas y ordenadas.
export interface ServicioDetalle {
  id: string;
  nombre: string;
  descripcion: string;
  tipo: TipoServicio;
  duracionMinutos: number;
  nivelDificultad: NivelDificultad | null;
  origenId: string;
  destinoId: string;
  recomendaciones: string[];
  incluye: string[];
  noIncluye: string[];
  actividades: string[];
  precaucionesSeguridad: string[];
  idiomas: string[];
  puntoDeEncuentro: string | null;
  activo: boolean;
  createdAt: string;
  updatedAt: string;
  origen: Lugar;
  destino: Lugar;
  paradas: Parada[];
  preguntasFrecuentes: PreguntaFrecuente[];
  imagenes: ImagenServicio[];
}

export interface ParadaInput {
  lugarId: string;
  orden: number;
}

export interface PreguntaFrecuenteInput {
  pregunta: string;
  respuesta: string;
  orden: number;
}

export interface ServicioInput {
  nombre: string;
  descripcion: string;
  tipo: TipoServicio;
  duracionMinutos: number;
  nivelDificultad?: NivelDificultad;
  origenId: string;
  destinoId: string;
  recomendaciones: string[];
  incluye: string[];
  noIncluye: string[];
  actividades: string[];
  precaucionesSeguridad: string[];
  idiomas: string[];
  puntoDeEncuentro?: string;
  paradas: ParadaInput[];
  preguntasFrecuentes: PreguntaFrecuenteInput[];
}

export interface ListServiciosParams {
  page: number;
  limit: number;
  search?: string;
  tipo?: TipoServicio;
  activo?: boolean;
}

export interface ListServiciosResponse {
  servicios: ServicioResumenFila[];
  pagination: Pagination;
}

export interface ResumenServicios {
  total: number;
  activos: number;
  excursiones: number;
  traslados: number;
  sinImagenes: number;
}
