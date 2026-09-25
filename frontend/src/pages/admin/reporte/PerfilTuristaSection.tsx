import { Users } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { PerfilTuristaResponse } from "../../../types/reporte";
import { ORIGEN_LABELS } from "../solicitud/solicitud.labels";
import { ReporteSectionHeader } from "./ReporteSectionHeader";

const ALTO_GRAFICO = 240;
const TOP_N = 5;

function RankingHorizontal({ items }: { items: { label: string; valor: number }[] }) {
  return (
    <div style={{ height: ALTO_GRAFICO }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={items} layout="vertical" margin={{ top: 4, right: 16, left: 8, bottom: 4 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" horizontal={false} />
          <XAxis type="number" tick={{ fontSize: 12, fill: "#6b7280" }} axisLine={{ stroke: "#e5e7eb" }} />
          <YAxis
            type="category"
            dataKey="label"
            width={110}
            tick={{ fontSize: 12, fill: "#374151" }}
            axisLine={{ stroke: "#e5e7eb" }}
          />
          <Tooltip contentStyle={{ borderRadius: 8, borderColor: "#e5e7eb", fontSize: 13 }} />
          <Bar dataKey="valor" name="Pasajeros" fill="#f97316" radius={[0, 4, 4, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function PerfilTuristaSection({ data }: { data: PerfilTuristaResponse }) {
  const topNacionalidad = data.distribucionNacionalidad
    .slice(0, TOP_N)
    .map((item) => ({ label: item.pais, valor: item.pasajeros }));

  const topProvincia = data.distribucionProvincia
    .slice(0, TOP_N)
    .map((item) => ({ label: item.provincia, valor: item.pasajeros }));

  return (
    <section id="perfil-turista" className="rounded-xl border border-gray-200 bg-white p-6">
      <ReporteSectionHeader
        title="Perfil del turista"
        description="De dónde vienen, cómo se componen los grupos y por qué canal llegan las solicitudes."
      />

      <div className="flex items-center gap-4 rounded-lg border border-gray-200 p-5">
        <span className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-orange-50 text-orange-600">
          <Users size={22} aria-hidden="true" />
        </span>
        <div>
          <p className="text-sm text-gray-500">Tamaño promedio de grupo</p>
          <p className="text-2xl font-semibold text-gray-900">
            {data.tamanoPromedioGrupo} pasajeros
          </p>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="rounded-lg border border-gray-200 p-4">
          <h3 className="text-sm font-semibold text-gray-900">Nacionalidad</h3>
          <p className="mt-1 text-xs text-gray-500">Top 5 países por cantidad de pasajeros</p>
          <div className="mt-3">
            <RankingHorizontal items={topNacionalidad} />
          </div>
        </div>

        <div className="rounded-lg border border-gray-200 p-4">
          <h3 className="text-sm font-semibold text-gray-900">Provincia de residencia</h3>
          <p className="mt-1 text-xs text-gray-500">Solo turistas residentes en Argentina</p>
          <div className="mt-3">
            <RankingHorizontal items={topProvincia} />
          </div>
        </div>

        <div className="rounded-lg border border-gray-200 p-4">
          <h3 className="text-sm font-semibold text-gray-900">Composición etaria</h3>
          <p className="mt-1 text-xs text-gray-500">Pasajeros por franja de edad</p>
          <div className="mt-3" style={{ height: ALTO_GRAFICO }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.composicionEtaria} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} />
                <XAxis dataKey="franja" tick={{ fontSize: 12, fill: "#6b7280" }} axisLine={{ stroke: "#e5e7eb" }} />
                <YAxis tick={{ fontSize: 12, fill: "#6b7280" }} axisLine={{ stroke: "#e5e7eb" }} />
                <Tooltip contentStyle={{ borderRadius: 8, borderColor: "#e5e7eb", fontSize: 13 }} />
                <Bar dataKey="pasajeros" name="Pasajeros" fill="#f97316" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="mt-6">
        <h3 className="text-sm font-semibold text-gray-900">Canal de origen de la solicitud</h3>
        <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {data.distribucionPorOrigen.map((item) => (
            <div key={item.origen} className="rounded-lg border border-gray-200 p-4 text-center">
              <p className="text-xs text-gray-500">{ORIGEN_LABELS[item.origen]}</p>
              <p className="mt-1 text-lg font-semibold text-gray-900">{item.porcentaje}%</p>
              <p className="text-xs text-gray-500">{item.solicitudes} solicitudes</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
