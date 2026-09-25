import { formatFecha } from "../../../utils/dates";

// Mismo umbral que usa el backend para "licenciasPorVencer" en /conductores/resumen.
const DIAS_ALERTA_VENCIMIENTO = 30;

type EstadoVencimiento = "vencida" | "por-vencer" | "vigente" | null;

function getEstadoVencimiento(fecha: string | null): EstadoVencimiento {
  if (!fecha) {
    return null;
  }

  const hoy = new Date();
  const limite = new Date();
  limite.setUTCDate(limite.getUTCDate() + DIAS_ALERTA_VENCIMIENTO);

  const fechaVencimiento = new Date(fecha);

  if (fechaVencimiento < hoy) return "vencida";
  if (fechaVencimiento <= limite) return "por-vencer";
  return "vigente";
}

export function VencimientoBadge({ fecha }: { fecha: string | null }) {
  const estado = getEstadoVencimiento(fecha);
  const texto = formatFecha(fecha);

  if (estado === "vencida") {
    return (
      <span className="inline-flex items-center rounded-full bg-red-50 px-2.5 py-0.5 text-xs font-medium text-red-700">
        {texto}
      </span>
    );
  }

  if (estado === "por-vencer") {
    return (
      <span className="inline-flex items-center rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-700">
        {texto}
      </span>
    );
  }

  return <span className="text-sm text-gray-600">{texto}</span>;
}
