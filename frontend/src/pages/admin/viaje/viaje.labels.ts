import { EstadoViaje } from "../../../types/viaje";
import { ModalidadSolicitud } from "../../../types/solicitud";

export const ESTADO_VIAJE_LABELS: Record<EstadoViaje, string> = {
  PROGRAMADO: "Programado",
  REALIZADO: "Realizado",
  CANCELADO: "Cancelado",
};

export const MODALIDAD_LABELS: Record<ModalidadSolicitud, string> = {
  PRIVADA: "Privada",
  COMPARTIDA: "Compartida",
};
