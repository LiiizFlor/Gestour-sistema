import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { EstacionalidadResponse } from "../../../types/reporte";
import { ReporteSectionHeader } from "./ReporteSectionHeader";

const DIAS_FIN_DE_SEMANA = new Set(["Sábado", "Domingo"]);
const COLOR_DIA_HABIL = "#f97316";
const COLOR_FIN_DE_SEMANA = "#c2410c";

export function EstacionalidadSection({ data }: { data: EstacionalidadResponse }) {
  return (
    <section id="estacionalidad" className="rounded-xl border border-gray-200 bg-white p-6">
      <ReporteSectionHeader
        title="Estacionalidad"
        description="Solicitudes y pasajeros por mes, y cómo se reparten según el día de la semana."
      />

      <div className="rounded-lg border border-gray-200 p-4">
        <p className="text-sm text-gray-500">Anticipación promedio</p>
        <p className="mt-1 text-xl font-semibold text-gray-900">
          {data.anticipacionPromedioDias} días entre la solicitud y la fecha del servicio
        </p>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-2">
        <div>
          <h3 className="text-sm font-semibold text-gray-900">Por mes</h3>
          <div className="mt-3 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.meses} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 12, fill: "#6b7280" }} axisLine={{ stroke: "#e5e7eb" }} />
                <YAxis
                  yAxisId="solicitudes"
                  orientation="left"
                  tick={{ fontSize: 12, fill: "#6b7280" }}
                  axisLine={{ stroke: "#e5e7eb" }}
                />
                <YAxis
                  yAxisId="pasajeros"
                  orientation="right"
                  tick={{ fontSize: 12, fill: "#6b7280" }}
                  axisLine={{ stroke: "#e5e7eb" }}
                />
                <Tooltip contentStyle={{ borderRadius: 8, borderColor: "#e5e7eb", fontSize: 13 }} />
                <Legend wrapperStyle={{ fontSize: 13 }} />
                <Bar
                  yAxisId="solicitudes"
                  dataKey="solicitudes"
                  name="Solicitudes"
                  fill="#f97316"
                  radius={[4, 4, 0, 0]}
                />
                <Bar
                  yAxisId="pasajeros"
                  dataKey="pasajeros"
                  name="Pasajeros"
                  fill="#fdba74"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-gray-900">Por día de la semana</h3>
          <div className="mt-3 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.distribucionPorDiaSemana} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} />
                <XAxis dataKey="dia" tick={{ fontSize: 12, fill: "#6b7280" }} axisLine={{ stroke: "#e5e7eb" }} />
                <YAxis tick={{ fontSize: 12, fill: "#6b7280" }} axisLine={{ stroke: "#e5e7eb" }} />
                <Tooltip contentStyle={{ borderRadius: 8, borderColor: "#e5e7eb", fontSize: 13 }} />
                <Bar dataKey="solicitudes" name="Solicitudes" radius={[4, 4, 0, 0]}>
                  {data.distribucionPorDiaSemana.map((entrada) => (
                    <Cell
                      key={entrada.dia}
                      fill={DIAS_FIN_DE_SEMANA.has(entrada.dia) ? COLOR_FIN_DE_SEMANA : COLOR_DIA_HABIL}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </section>
  );
}
