import { NivelDificultad, TipoServicio } from "../../../types/servicio";
import { ParadaItem } from "./ParadasEditor";
import { PreguntaItem } from "./PreguntasFrecuentesEditor";

export interface FormState {
  tipo: TipoServicio | "";
  nombre: string;
  descripcion: string;
  duracionMinutos: string;
  nivelDificultad: NivelDificultad | "";
  origenId: string;
  destinoId: string;
  paradas: ParadaItem[];
  recomendaciones: string[];
  incluye: string[];
  noIncluye: string[];
  actividades: string[];
  precaucionesSeguridad: string[];
  idiomas: string[];
  puntoDeEncuentro: string;
  preguntasFrecuentes: PreguntaItem[];
}

export type FieldErrors = Partial<
  Record<
    | "tipo"
    | "nombre"
    | "descripcion"
    | "duracionMinutos"
    | "nivelDificultad"
    | "origenId"
    | "destinoId"
    | "paradas",
    string
  >
>;

export type UpdateField = <K extends keyof FormState>(field: K, value: FormState[K]) => void;

export const FORM_INICIAL: FormState = {
  tipo: "",
  nombre: "",
  descripcion: "",
  duracionMinutos: "",
  nivelDificultad: "",
  origenId: "",
  destinoId: "",
  paradas: [],
  recomendaciones: [],
  incluye: [],
  noIncluye: [],
  actividades: [],
  precaucionesSeguridad: [],
  idiomas: [],
  puntoDeEncuentro: "",
  preguntasFrecuentes: [],
};
