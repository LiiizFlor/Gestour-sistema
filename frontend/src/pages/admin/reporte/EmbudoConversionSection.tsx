import { useState } from "react";
import { TrendingDown, TrendingUp, Clock } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { MetricCard } from "../../../components/MetricCard";
import { EmbudoConversionResponse } from "../../../types/reporte";
import { EstadoSolicitud } from "../../../types/solicitud";
import { ESTADO_LABELS } from "../solicitud/solicitud.labels";
import { ReporteSectionHeader } from "./ReporteSectionHeader";

// Misma paleta que EstadoSolicitudBadge, para que el gráfico combine con
// las píldoras de estado que se ven en el resto del panel.
const ESTADO_COLORS: Record<EstadoSolicitud, string> = {
  PENDIENTE: "#f59e0b",
  COTIZADA: "#3b82f6",
  SENIADA: "#f97316",
  CONFIRMADA: "#10b981",
  CANCELADA: "#ef4444",
};

// Clases del chip cuando ese estado está resaltado (default, o seleccionado
// dentro de un filtro activo): mismos tonos que EstadoSolicitudBadge.
const ESTADO_CHIP_RESALTADO: Record<EstadoSolicitud, string> = {
  PENDIENTE: "border-amber-500 bg-amber-50 text-amber-700",
  COTIZADA: "border-blue-500 bg-blue-50 text-blue-700",
  SENIADA: "border-orange-500 bg-orange-50 text-orange-700",
  CONFIRMADA: "border-emerald-500 bg-emerald-50 text-emerald-700",
  CANCELADA: "border-red-500 bg-red-50 text-red-700",
};

// Clases del chip cuando ese estado NO está resaltado (solo aplica una vez
// que hay al menos un chip seleccionado; en el estado por defecto todos usan
// ESTADO_CHIP_RESALTADO, sin este borde).
const ESTADO_CHIP_ATENUADO = "border-transparent bg-gray-100 text-gray-400";

const CAMPOS_ESTADO: { key: keyof EmbudoConversionResponse["meses"][number]; estado: EstadoSolicitud }[] = [
  { key: "pendientes", estado: "PENDIENTE" },
  { key: "cotizadas", estado: "COTIZADA" },
  { key: "seniadas", estado: "SENIADA" },
  { key: "confirmadas", estado: "CONFIRMADA" },
  { key: "canceladas", estado: "CANCELADA" },
];

const OPACIDAD_ATENUADA = 0.15;

export function EmbudoConversionSection({ data }: { data: EmbudoConversionResponse }) {
  const [seleccionados, setSeleccionados] = useState<Set<EstadoSolicitud>>(new Set());
  const hayFiltro = seleccionados.size > 0;

  function toggleEstado(estado: EstadoSolicitud) {
    setSeleccionados((prev) => {
      const next = new Set(prev);
      if (next.has(estado)) {
        next.delete(estado);
      } else {
        next.add(estado);
      }
      return next;
    });
  }

  function opacidadDe(estado: EstadoSolicitud): number {
    if (!hayFiltro) return 1;
    return seleccionados.has(estado) ? 1 : OPACIDAD_ATENUADA;
  }

  return (
    <section id="embudo" className="rounded-xl border border-gray-200 bg-white p-6">
      <ReporteSectionHeader
        title="Embudo de conversión"
        description="Solicitudes por mes y su distribución entre los cinco estados."
      />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <MetricCard label="Tasa de conversión" value={`${data.tasaConversion}%`} icon={TrendingUp} tone="emerald" />
        <MetricCard
          label="Caída post-cotización"
          value={`${data.tasaCaidaPostCotizacion}%`}
          icon={TrendingDown}
          tone="amber"
        />
        <MetricCard
          label="Respuesta promedio (web)"
          value={`${data.tiempoPromedioRespuestaHoras} hs`}
          icon={Clock}
        />
      </div>

      <div className="mt-6 flex flex-wrap gap-2">
        {CAMPOS_ESTADO.map(({ estado }) => {
          const resaltado = !hayFiltro || seleccionados.has(estado);
          return (
            <button
              key={estado}
              type="button"
              onClick={() => toggleEstado(estado)}
              aria-pressed={seleccionados.has(estado)}
              className={`inline-flex items-center gap-1.5 rounded-full border-2 px-3 py-1 text-xs font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-orange-500 ${
                resaltado ? ESTADO_CHIP_RESALTADO[estado] : ESTADO_CHIP_ATENUADO
              }`}
            >
              {ESTADO_LABELS[estado]}
            </button>
          );
        })}
      </div>

      <div className="mt-4 h-80">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data.meses} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} />
            <XAxis dataKey="label" tick={{ fontSize: 12, fill: "#6b7280" }} axisLine={{ stroke: "#e5e7eb" }} />
            <YAxis tick={{ fontSize: 12, fill: "#6b7280" }} axisLine={{ stroke: "#e5e7eb" }} />
            <Tooltip
              contentStyle={{ borderRadius: 8, borderColor: "#e5e7eb", fontSize: 13 }}
              formatter={(value: number, key: string) => [value, ESTADO_LABELS[key as EstadoSolicitud] ?? key]}
            />
            <Legend
              formatter={(value: string) => ESTADO_LABELS[value as EstadoSolicitud] ?? value}
              wrapperStyle={{ fontSize: 13 }}
            />
            {CAMPOS_ESTADO.map(({ key, estado }) => (
              <Bar
                key={key}
                dataKey={key}
                stackId="estado"
                fill={ESTADO_COLORS[estado]}
                fillOpacity={opacidadDe(estado)}
                radius={0}
                isAnimationActive={false}
              />
            ))}
          </BarChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
