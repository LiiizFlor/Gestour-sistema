import { OrigenSolicitud } from "../../../types/solicitud";
import { ORIGEN_LABELS } from "./solicitud.labels";

export function OrigenBadge({ origen }: { origen: OrigenSolicitud }) {
  return (
    <span className="inline-flex items-center rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-600">
      {ORIGEN_LABELS[origen]}
    </span>
  );
}
