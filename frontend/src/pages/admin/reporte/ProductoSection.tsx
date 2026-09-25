import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { formatMonto } from "../../../utils/montos";
import { ProductoResponse, RankingServicio } from "../../../types/reporte";
import { ReporteSectionHeader } from "./ReporteSectionHeader";

function RankingChart({
  titulo,
  items,
  formatter,
}: {
  titulo: string;
  items: RankingServicio[];
  formatter?: (valor: number) => string;
}) {
  return (
    <div>
      <h3 className="text-sm font-semibold text-gray-900">{titulo}</h3>
      <div className="mt-3" style={{ height: Math.max(items.length * 36, 180) }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={items}
            layout="vertical"
            margin={{ top: 4, right: 24, left: 8, bottom: 4 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" horizontal={false} />
            <XAxis
              type="number"
              tick={{ fontSize: 12, fill: "#6b7280" }}
              axisLine={{ stroke: "#e5e7eb" }}
              tickFormatter={formatter}
            />
            <YAxis
              type="category"
              dataKey="nombre"
              width={200}
              tick={{ fontSize: 12, fill: "#374151" }}
              axisLine={{ stroke: "#e5e7eb" }}
            />
            <Tooltip
              contentStyle={{ borderRadius: 8, borderColor: "#e5e7eb", fontSize: 13 }}
              formatter={(value: number) => (formatter ? formatter(value) : value)}
            />
            <Bar dataKey="valor" fill="#f97316" radius={[0, 4, 4, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export function ProductoSection({ data }: { data: ProductoResponse }) {
  return (
    <section id="producto" className="rounded-xl border border-gray-200 bg-white p-6">
      <ReporteSectionHeader
        title="Producto"
        description="Ranking de excursiones por solicitudes, pasajeros transportados e ingresos generados."
      />

      <div className="space-y-8">
        <RankingChart titulo="Por cantidad de solicitudes" items={data.porSolicitudes} />
        <RankingChart titulo="Por pasajeros transportados" items={data.porPasajeros} />
        <RankingChart titulo="Por ingresos generados" items={data.porIngresos} formatter={formatMonto} />
      </div>
    </section>
  );
}
