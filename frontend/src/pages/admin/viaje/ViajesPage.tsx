import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AlertCircle, Bus, Loader2 } from "lucide-react";
import * as viajesApi from "../../../api/viajes";
import * as serviciosApi from "../../../api/servicios";
import { ApiError } from "../../../api/client";
import { EstadoViaje, ViajeListItem } from "../../../types/viaje";
import { Pagination as PaginationInfo } from "../../../types/comun";
import { ServicioResumenFila } from "../../../types/servicio";
import { Breadcrumb } from "../../../components/Breadcrumb";
import { Pagination } from "../../../components/Pagination";
import { formatFecha } from "../../../utils/dates";
import { EstadoViajeBadge } from "./EstadoViajeBadge";
import { ModalidadBadge } from "./ModalidadBadge";

const LIMIT = 10;

interface TabDef {
  estado: EstadoViaje;
  label: string;
  ordenFecha: "asc" | "desc";
}

const TABS: TabDef[] = [
  { estado: "PROGRAMADO", label: "Programados", ordenFecha: "asc" },
  { estado: "REALIZADO", label: "Realizados", ordenFecha: "desc" },
  { estado: "CANCELADO", label: "Cancelados", ordenFecha: "desc" },
];

function estadoInicial(): Record<EstadoViaje, number> {
  return Object.fromEntries(TABS.map((tab) => [tab.estado, 1])) as Record<EstadoViaje, number>;
}

export function ViajesPage() {
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState<EstadoViaje>("PROGRAMADO");
  const [paginas, setPaginas] = useState<Record<EstadoViaje, number>>(estadoInicial);

  const [viajes, setViajes] = useState<ViajeListItem[]>([]);
  const [pagination, setPagination] = useState<PaginationInfo | null>(null);
  const [servicioFiltro, setServicioFiltro] = useState("");
  const [fechaDesde, setFechaDesde] = useState("");
  const [fechaHasta, setFechaHasta] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [servicios, setServicios] = useState<ServicioResumenFila[]>([]);

  const tabActual = TABS.find((tab) => tab.estado === activeTab)!;
  const page = paginas[activeTab];

  useEffect(() => {
    serviciosApi
      .listServicios({ page: 1, limit: 100, activo: true })
      .then((response) => setServicios(response.servicios))
      .catch(() => setServicios([]));
  }, []);

  const fetchViajes = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);

    try {
      const response = await viajesApi.listViajes({
        page,
        limit: LIMIT,
        estado: activeTab,
        servicioId: servicioFiltro || undefined,
        fechaDesde: fechaDesde || undefined,
        fechaHasta: fechaHasta || undefined,
        ordenFecha: tabActual.ordenFecha,
      });
      setViajes(response.viajes);
      setPagination(response.pagination);
    } catch (err) {
      setLoadError(err instanceof ApiError ? err.message : "No se pudo cargar el listado de viajes");
    } finally {
      setIsLoading(false);
    }
  }, [page, activeTab, servicioFiltro, fechaDesde, fechaHasta, tabActual.ordenFecha]);

  useEffect(() => {
    fetchViajes();
  }, [fetchViajes]);

  useEffect(() => {
    setPaginas((prev) => {
      const next = { ...prev };
      for (const tab of TABS) {
        next[tab.estado] = 1;
      }
      return next;
    });
  }, [servicioFiltro, fechaDesde, fechaHasta]);

  function setPageActual(nuevaPagina: number) {
    setPaginas((prev) => ({ ...prev, [activeTab]: nuevaPagina }));
  }

  const hasFiltrosActivos = Boolean(servicioFiltro) || Boolean(fechaDesde) || Boolean(fechaHasta);

  return (
    <>
      <Breadcrumb items={[{ label: "Panel", to: "/panel" }, { label: "Viajes" }]} />

      <div>
        <h1 className="text-xl font-semibold text-gray-900 sm:text-2xl">Viajes</h1>
        <p className="mt-1 text-sm text-gray-500">
          Consultá los viajes programados, realizados y cancelados, y gestioná sus asignaciones.
        </p>
      </div>

      <div className="mt-6 border-b border-gray-200">
        <nav className="-mb-px flex gap-6 overflow-x-auto" aria-label="Estados de viaje">
          {TABS.map((tab) => (
            <button
              key={tab.estado}
              type="button"
              onClick={() => setActiveTab(tab.estado)}
              aria-current={activeTab === tab.estado ? "page" : undefined}
              className={`whitespace-nowrap border-b-2 px-1 pb-3 text-sm font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-orange-500 ${
                activeTab === tab.estado
                  ? "border-orange-500 text-orange-700"
                  : "border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      <div className="mt-6 flex flex-col flex-wrap gap-3 sm:flex-row sm:items-center">
        <select
          value={servicioFiltro}
          onChange={(event) => setServicioFiltro(event.target.value)}
          aria-label="Filtrar por servicio"
          className="h-11 rounded-lg border border-gray-300 px-3 text-sm text-gray-900 outline-none transition-colors focus-visible:border-gray-900 focus-visible:ring-2 focus-visible:ring-gray-900"
        >
          <option value="">Todos los servicios</option>
          {servicios.map((servicio) => (
            <option key={servicio.id} value={servicio.id}>
              {servicio.nombre}
            </option>
          ))}
        </select>

        <div className="flex items-center gap-2">
          <input
            type="date"
            value={fechaDesde}
            onChange={(event) => setFechaDesde(event.target.value)}
            aria-label="Fecha desde"
            className="h-11 rounded-lg border border-gray-300 px-3 text-sm text-gray-900 outline-none transition-colors focus-visible:border-gray-900 focus-visible:ring-2 focus-visible:ring-gray-900"
          />
          <span className="text-sm text-gray-400">a</span>
          <input
            type="date"
            value={fechaHasta}
            onChange={(event) => setFechaHasta(event.target.value)}
            aria-label="Fecha hasta"
            className="h-11 rounded-lg border border-gray-300 px-3 text-sm text-gray-900 outline-none transition-colors focus-visible:border-gray-900 focus-visible:ring-2 focus-visible:ring-gray-900"
          />
        </div>
      </div>

      <div className="mt-6 rounded-xl border border-gray-200 bg-white">
        <div className="border-b border-gray-100 px-5 py-4">
          <h2 className="text-sm font-semibold text-gray-900">Viajes {tabActual.label.toLowerCase()}</h2>
        </div>

        {isLoading ? (
          <div className="flex flex-col items-center gap-2 py-16 text-gray-500">
            <Loader2 size={24} className="animate-spin" aria-hidden="true" />
            <p className="text-sm">Cargando viajes...</p>
          </div>
        ) : loadError ? (
          <div className="flex flex-col items-center gap-3 py-16 text-center">
            <AlertCircle size={28} className="text-red-500" aria-hidden="true" />
            <p className="text-sm text-gray-600">{loadError}</p>
            <button
              type="button"
              onClick={fetchViajes}
              className="h-10 rounded-lg border border-gray-300 px-4 text-sm font-medium text-gray-700 outline-none transition-colors hover:bg-gray-50 focus-visible:ring-2 focus-visible:ring-gray-900"
            >
              Reintentar
            </button>
          </div>
        ) : viajes.length === 0 ? (
          <div className="flex flex-col items-center gap-2 py-16 text-center text-gray-500">
            <Bus size={28} aria-hidden="true" />
            <p className="text-sm">
              {hasFiltrosActivos
                ? "No se encontraron viajes con ese criterio."
                : `No hay viajes ${tabActual.label.toLowerCase()}.`}
            </p>
          </div>
        ) : (
          <>
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-gray-200 bg-gray-50 text-xs font-medium uppercase tracking-wide text-gray-500">
                  <tr>
                    <th className="px-5 py-3 font-medium">Fecha</th>
                    <th className="px-5 py-3 font-medium">Servicio</th>
                    <th className="px-5 py-3 font-medium">Modalidad</th>
                    <th className="px-5 py-3 font-medium">Vehículos</th>
                    <th className="px-5 py-3 font-medium">Solicitudes</th>
                    <th className="px-5 py-3 font-medium">Pasajeros</th>
                    <th className="px-5 py-3 font-medium">Estado</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {viajes.map((viaje) => (
                    <tr
                      key={viaje.id}
                      onClick={() => navigate(`/panel/viajes/${viaje.id}`)}
                      className="cursor-pointer text-gray-900 transition-colors hover:bg-gray-100"
                    >
                      <td className="px-5 py-3 font-medium">{formatFecha(viaje.fecha)}</td>
                      <td className="px-5 py-3">{viaje.servicio.nombre}</td>
                      <td className="px-5 py-3">
                        <ModalidadBadge modalidad={viaje.modalidad} />
                      </td>
                      <td className="px-5 py-3">{viaje.cantidadVehiculos}</td>
                      <td className="px-5 py-3">{viaje.cantidadSolicitudes}</td>
                      <td className="px-5 py-3">{viaje.totalPasajeros}</td>
                      <td className="px-5 py-3">
                        <EstadoViajeBadge estado={viaje.estado} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <ul className="flex flex-col gap-3 p-4 md:hidden">
              {viajes.map((viaje) => (
                <li
                  key={viaje.id}
                  onClick={() => navigate(`/panel/viajes/${viaje.id}`)}
                  className="cursor-pointer rounded-lg border border-gray-200 bg-white p-4"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-medium text-gray-900">{formatFecha(viaje.fecha)}</p>
                      <p className="text-sm text-gray-600">{viaje.servicio.nombre}</p>
                    </div>
                    <EstadoViajeBadge estado={viaje.estado} />
                  </div>

                  <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1.5 text-sm text-gray-600">
                    <dt className="text-gray-400">Modalidad</dt>
                    <dd>
                      <ModalidadBadge modalidad={viaje.modalidad} />
                    </dd>
                    <dt className="text-gray-400">Vehículos</dt>
                    <dd>{viaje.cantidadVehiculos}</dd>
                    <dt className="text-gray-400">Solicitudes</dt>
                    <dd>{viaje.cantidadSolicitudes}</dd>
                    <dt className="text-gray-400">Pasajeros</dt>
                    <dd>{viaje.totalPasajeros}</dd>
                  </dl>
                </li>
              ))}
            </ul>

            {pagination && (
              <div className="border-t border-gray-100 px-5 py-4">
                <Pagination page={page} totalPages={pagination.totalPages} onPageChange={setPageActual} />
              </div>
            )}
          </>
        )}
      </div>
    </>
  );
}
