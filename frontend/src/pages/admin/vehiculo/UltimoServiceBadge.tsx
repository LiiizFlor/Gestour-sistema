import { formatFecha } from "../../../utils/dates";

// Mismo umbral que usa el backend para "serviceVencido" en /vehiculos/resumen.
const MESES_ALERTA_SERVICE = 6;

type EstadoService = "sin-registro" | "vencido" | "reciente";

function getEstadoService(fecha: string | null): EstadoService {
  if (!fecha) {
    return "sin-registro";
  }

  const limite = new Date();
  limite.setUTCMonth(limite.getUTCMonth() - MESES_ALERTA_SERVICE);

  return new Date(fecha) < limite ? "vencido" : "reciente";
}

export function UltimoServiceBadge({ fecha }: { fecha: string | null }) {
  const estado = getEstadoService(fecha);

  if (estado === "sin-registro") {
    return (
      <span className="inline-flex items-center rounded-full bg-red-50 px-2.5 py-0.5 text-xs font-medium text-red-700">
        Sin registrar
      </span>
    );
  }

  if (estado === "vencido") {
    return (
      <span className="inline-flex items-center rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-700">
        {formatFecha(fecha)}
      </span>
    );
  }

  return <span className="text-sm text-gray-600">{formatFecha(fecha)}</span>;
}
