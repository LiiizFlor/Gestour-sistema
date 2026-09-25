import { Gauge } from "lucide-react";
import { OperacionResponse } from "../../../types/reporte";
import { ReporteSectionHeader } from "./ReporteSectionHeader";

export function OperacionSection({ data }: { data: OperacionResponse }) {
  const { ocupacionGeneral, rankingVehiculos, rankingConductores } = data;

  return (
    <section id="operacion" className="rounded-xl border border-gray-200 bg-white p-6">
      <ReporteSectionHeader
        title="Operación y flota"
        description="Ocupación general y ranking de vehículos y guías."
      />

      <div className="flex items-center gap-4 rounded-lg border border-gray-200 p-5">
        <span className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-orange-50 text-orange-600">
          <Gauge size={22} aria-hidden="true" />
        </span>
        <div>
          <p className="text-sm text-gray-500">Ocupación general</p>
          <p className="text-2xl font-semibold text-gray-900">
            {ocupacionGeneral.porcentajeOcupacion}%
          </p>
          <p className="text-sm text-gray-500">
            {ocupacionGeneral.pasajerosTransportados} pasajeros transportados sobre{" "}
            {ocupacionGeneral.capacidadAsignada} de capacidad asignada
          </p>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-2">
        <div>
          <h3 className="text-sm font-semibold text-gray-900">Ranking de viajes por vehículo</h3>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-gray-200 bg-gray-50 text-xs font-medium uppercase tracking-wide text-gray-500">
                <tr>
                  <th className="px-4 py-3 font-medium">Vehículo</th>
                  <th className="px-4 py-3 font-medium">Viajes</th>
                  <th className="px-4 py-3 font-medium">Pasajeros</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {rankingVehiculos.map((vehiculo) => (
                  <tr key={vehiculo.vehiculoId}>
                    <td className="px-4 py-3 text-gray-900">
                      {vehiculo.dominio} — {vehiculo.marcaModelo}
                    </td>
                    <td className="px-4 py-3 text-gray-600">{vehiculo.viajesRealizados}</td>
                    <td className="px-4 py-3 text-gray-600">{vehiculo.pasajerosTransportados}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-gray-900">Ranking de servicios por guía</h3>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-gray-200 bg-gray-50 text-xs font-medium uppercase tracking-wide text-gray-500">
                <tr>
                  <th className="px-4 py-3 font-medium">Guía</th>
                  <th className="px-4 py-3 font-medium">Servicios realizados</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {rankingConductores.map((conductor) => (
                  <tr key={conductor.conductorId}>
                    <td className="px-4 py-3 text-gray-900">{conductor.nombre}</td>
                    <td className="px-4 py-3 text-gray-600">{conductor.serviciosRealizados}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}
