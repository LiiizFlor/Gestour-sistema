import {
  EstadoSolicitud,
  ModalidadSolicitud,
  MotivoCancelacion,
  OrigenSolicitud,
  PasajeroDetalle,
} from "../../../types/solicitud";

export const ESTADO_LABELS: Record<EstadoSolicitud, string> = {
  PENDIENTE: "Pendiente",
  COTIZADA: "Cotizada",
  SENIADA: "Señada",
  CONFIRMADA: "Confirmada",
  CANCELADA: "Cancelada",
};

export const ORIGEN_LABELS: Record<OrigenSolicitud, string> = {
  WEB: "Web",
  WHATSAPP: "WhatsApp",
  TELEFONO: "Teléfono",
  PRESENCIAL: "Presencial",
};

export const MODALIDAD_LABELS: Record<ModalidadSolicitud, string> = {
  PRIVADA: "Privada",
  COMPARTIDA: "Compartida",
};

export const MOTIVO_CANCELACION_LABELS: Record<MotivoCancelacion, string> = {
  DESISTIO: "Desistió",
  PRECIO: "No aceptó el precio",
  SIN_RESPUESTA: "Sin respuesta",
  FECHA_VENCIDA: "Fecha vencida",
  NO_SE_PRESENTO: "No se presentó",
  OTRO: "Otro",
};

export function nombreTitular(pasajeros: PasajeroDetalle[]): string {
  const titular = pasajeros.find((pasajero) => pasajero.esTitular);
  return titular ? `${titular.nombre} ${titular.apellido}` : "-";
}
