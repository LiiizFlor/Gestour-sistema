import { EstadoSolicitud } from "../../../types/solicitud";
import { ESTADO_LABELS } from "./solicitud.labels";

export const ESTADO_CLASSNAMES: Record<EstadoSolicitud, string> = {
  PENDIENTE: "bg-amber-50 text-amber-700",
  COTIZADA: "bg-blue-50 text-blue-700",
  SENIADA: "bg-orange-50 text-orange-700",
  CONFIRMADA: "bg-emerald-50 text-emerald-700",
  CANCELADA: "bg-red-50 text-red-700",
};

interface EstadoSolicitudBadgeProps {
  estado: EstadoSolicitud;
  large?: boolean;
}

export function EstadoSolicitudBadge({ estado, large = false }: EstadoSolicitudBadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded-full font-medium ${
        large ? "px-3 py-1 text-sm" : "px-2.5 py-0.5 text-xs"
      } ${ESTADO_CLASSNAMES[estado]}`}
    >
      {ESTADO_LABELS[estado]}
    </span>
  );
}
