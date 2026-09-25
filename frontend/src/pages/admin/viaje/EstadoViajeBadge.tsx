import { EstadoViaje } from "../../../types/viaje";
import { ESTADO_VIAJE_LABELS } from "./viaje.labels";

const ESTADO_CLASSNAMES: Record<EstadoViaje, string> = {
  PROGRAMADO: "bg-orange-50 text-orange-700",
  REALIZADO: "bg-emerald-50 text-emerald-700",
  CANCELADO: "bg-red-50 text-red-700",
};

interface EstadoViajeBadgeProps {
  estado: EstadoViaje;
  large?: boolean;
}

export function EstadoViajeBadge({ estado, large = false }: EstadoViajeBadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded-full font-medium ${
        large ? "px-3 py-1 text-sm" : "px-2.5 py-0.5 text-xs"
      } ${ESTADO_CLASSNAMES[estado]}`}
    >
      {ESTADO_VIAJE_LABELS[estado]}
    </span>
  );
}
