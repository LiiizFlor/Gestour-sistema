import { ModalidadSolicitud } from "../../../types/solicitud";
import { MODALIDAD_LABELS } from "./viaje.labels";

export function ModalidadBadge({ modalidad }: { modalidad: ModalidadSolicitud }) {
  return (
    <span className="inline-flex items-center rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-600">
      {MODALIDAD_LABELS[modalidad]}
    </span>
  );
}
