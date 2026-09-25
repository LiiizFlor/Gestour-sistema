import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatMonto } from "../../../utils/montos";
import { IngresosResponse } from "../../../types/reporte";
import { ReporteSectionHeader } from "./ReporteSectionHeader";

// Cotizado va punteado a propósito: es una proyección, todavía no es plata
// real. Señado y Cobrado son ingresos efectivos y van en línea sólida, sin
// competir visualmente con la proyección.
const SERIES = [
  { key: "montoCotizado", label: "Cotizado", color: "#6b7280", dasharray: "6 4" },
  { key: "montoSeniado", label: "Señado", color: "#f97316", dasharray: undefined },
  { key: "montoCobrado", label: "Cobrado", color: "#059669", dasharray: undefined },
] as const;

export function IngresosSection({ data }: { data: IngresosResponse }) {
  return (
    <section id="ingresos" className="rounded-xl border border-gray-200 bg-white p-6">
      <ReporteSectionHeader
        title="Ingresos"
        description="Evolución mensual de lo cotizado, señado y efectivamente cobrado."
      />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-lg border border-gray-200 p-4">
          <p className="text-sm text-gray-500">Saldo pendiente total</p>
          <p className="mt-1 text-xl font-semibold text-gray-900">
            {formatMonto(data.saldoPendienteTotal)}
          </p>
        </div>
        <div className="rounded-lg border border-gray-200 p-4">
          <p className="text-sm text-gray-500">Ticket promedio por pasajero</p>
          <p className="mt-1 text-xl font-semibold text-gray-900">
            {formatMonto(data.ticketPromedioPorPasajero)}
          </p>
        </div>
        <div className="rounded-lg border border-gray-200 p-4">
          <p className="text-sm text-gray-500">Ticket promedio por excursión</p>
          <p className="mt-1 text-xl font-semibold text-gray-900">
            {formatMonto(data.ticketPromedioPorExcursion)}
          </p>
        </div>
      </div>

      <div className="mt-6 h-80">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data.meses} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} />
            <XAxis dataKey="label" tick={{ fontSize: 12, fill: "#6b7280" }} axisLine={{ stroke: "#e5e7eb" }} />
            <YAxis
              tick={{ fontSize: 12, fill: "#6b7280" }}
              axisLine={{ stroke: "#e5e7eb" }}
              tickFormatter={(value: number) => `${Math.round(value / 1000)}k`}
            />
            <Tooltip
              contentStyle={{ borderRadius: 8, borderColor: "#e5e7eb", fontSize: 13 }}
              formatter={(value: number) => formatMonto(value)}
            />
            <Legend wrapperStyle={{ fontSize: 13 }} />
            {SERIES.map((serie) => (
              <Line
                key={serie.key}
                type="monotone"
                dataKey={serie.key}
                name={serie.label}
                stroke={serie.color}
                strokeWidth={2}
                strokeDasharray={serie.dasharray}
                dot={{ r: 3 }}
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
