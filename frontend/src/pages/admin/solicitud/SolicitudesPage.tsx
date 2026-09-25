import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  ClipboardList,
  Loader2,
  Plus,
  Search,
} from "lucide-react";
import * as solicitudesApi from "../../../api/solicitudes";
import * as serviciosApi from "../../../api/servicios";
import { ApiError } from "../../../api/client";
import {
  EstadoSolicitud,
  OrdenFecha,
  OrigenSolicitud,
  Pagination as PaginationInfo,
  ResumenSolicitudes,
  SolicitudListItem,
} from "../../../types/solicitud";
import { ServicioResumenFila } from "../../../types/servicio";
import { useDebouncedValue } from "../../../hooks/useDebouncedValue";
import { Breadcrumb } from "../../../components/Breadcrumb";
import { Pagination } from "../../../components/Pagination";
import { formatFecha } from "../../../utils/dates";
import { formatMonto } from "../../../utils/montos";
import { EstadoSolicitudBadge } from "./EstadoSolicitudBadge";
import { OrigenBadge } from "./OrigenBadge";
import { ORIGEN_LABELS } from "./solicitud.labels";

const LIMIT = 10;

interface TabDef {
  estado: EstadoSolicitud;
  label: string;
  resumenKey: keyof ResumenSolicitudes;
  fechaHeader: string;
}

const TABS: TabDef[] = [
  { estado: "PENDIENTE", label: "Pendientes", resumenKey: "pendientes", fechaHeader: "Ingresó el" },
  { estado: "COTIZADA", label: "Cotizadas", resumenKey: "cotizadas", fechaHeader: "Cotizada el" },
  { estado: "SENIADA", label: "Señadas", resumenKey: "seniadas", fechaHeader: "Señada el" },
  {
    estado: "CONFIRMADA",
    label: "Confirmadas",
    resumenKey: "confirmadas",
    fechaHeader: "Confirmada el",
  },
  {
    estado: "CANCELADA",
    label: "Canceladas",
    resumenKey: "canceladas",
    fechaHeader: "Cancelada el",
  },
];

interface TabState {
  page: number;
  ordenFecha: OrdenFecha;
}

function estadoInicial(): Record<EstadoSolicitud, TabState> {
  return Object.fromEntries(
    TABS.map((tab) => [tab.estado, { page: 1, ordenFecha: "desc" as OrdenFecha }]),
  ) as Record<EstadoSolicitud, TabState>;
}

function nombreTitular(solicitud: SolicitudListItem): string {
  const titular = solicitud.pasajeros[0];
  return titular ? `${titular.apellido}, ${titular.nombre}` : "-";
}

export function SolicitudesPage() {
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState<EstadoSolicitud>("PENDIENTE");
  const [tabState, setTabState] = useState<Record<EstadoSolicitud, TabState>>(estadoInicial);

  const [resumen, setResumen] = useState<ResumenSolicitudes | null>(null);

  const [solicitudes, setSolicitudes] = useState<SolicitudListItem[]>([]);
  const [pagination, setPagination] = useState<PaginationInfo | null>(null);
  const [searchInput, setSearchInput] = useState("");
  const [servicioFiltro, setServicioFiltro] = useState("");
  const [origenFiltro, setOrigenFiltro] = useState<OrigenSolicitud | "">("");
  const [fechaDesde, setFechaDesde] = useState("");
  const [fechaHasta, setFechaHasta] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [servicios, setServicios] = useState<ServicioResumenFila[]>([]);

  const debouncedSearch = useDebouncedValue(searchInput, 400);
  const tabActual = TABS.find((tab) => tab.estado === activeTab)!;
  const { page, ordenFecha } = tabState[activeTab];

  useEffect(() => {
    serviciosApi
      .listServicios({ page: 1, limit: 100, activo: true })
      .then((response) => setServicios(response.servicios))
      .catch(() => setServicios([]));

    solicitudesApi
      .getResumenSolicitudes()
      .then(setResumen)
      .catch(() => setResumen(null));
  }, []);

  const fetchSolicitudes = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);

    try {
      const response = await solicitudesApi.listSolicitudes({
        page,
        limit: LIMIT,
        search: debouncedSearch || undefined,
        estado: activeTab,
        servicioId: servicioFiltro || undefined,
        origen: origenFiltro || undefined,
        fechaDesde: fechaDesde || undefined,
        fechaHasta: fechaHasta || undefined,
        ordenFecha,
      });
      setSolicitudes(response.solicitudes);
      setPagination(response.pagination);
    } catch (err) {
      setLoadError(
        err instanceof ApiError ? err.message : "No se pudo cargar el listado de solicitudes",
      );
    } finally {
      setIsLoading(false);
    }
  }, [page, ordenFecha, activeTab, debouncedSearch, servicioFiltro, origenFiltro, fechaDesde, fechaHasta]);

  useEffect(() => {
    fetchSolicitudes();
  }, [fetchSolicitudes]);

  useEffect(() => {
    setTabState((prev) => {
      const next = { ...prev };
      for (const tab of TABS) {
        next[tab.estado] = { ...next[tab.estado], page: 1 };
      }
      return next;
    });
  }, [debouncedSearch, servicioFiltro, origenFiltro, fechaDesde, fechaHasta]);

  function setPageActual(nuevaPagina: number) {
    setTabState((prev) => ({ ...prev, [activeTab]: { ...prev[activeTab], page: nuevaPagina } }));
  }

  function toggleOrdenFecha() {
    setTabState((prev) => ({
      ...prev,
      [activeTab]: {
        page: 1,
        ordenFecha: prev[activeTab].ordenFecha === "asc" ? "desc" : "asc",
      },
    }));
  }

  const hasFiltrosActivos =
    Boolean(debouncedSearch) ||
    Boolean(servicioFiltro) ||
    Boolean(origenFiltro) ||
    Boolean(fechaDesde) ||
    Boolean(fechaHasta);

  return (
    <>
      <Breadcrumb items={[{ label: "Panel", to: "/panel" }, { label: "Solicitudes" }]} />

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold text-gray-900 sm:text-2xl">Solicitudes</h1>
          <p className="mt-1 text-sm text-gray-500">
            Gestioná las solicitudes de reserva recibidas por el catálogo o cargadas manualmente.
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate("/panel/solicitudes/nueva")}
          className="flex h-11 items-center justify-center gap-2 rounded-lg bg-orange-500 px-4 text-sm font-medium text-white outline-none transition-colors hover:bg-orange-600 focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-2"
        >
          <Plus size={18} aria-hidden="true" />
          Nueva solicitud
        </button>
      </div>

      <div className="mt-6 border-b border-gray-200">
        <nav className="-mb-px flex gap-6 overflow-x-auto" aria-label="Estados de solicitud">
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
              {tab.label} ({resumen ? resumen[tab.resumenKey] : "-"})
            </button>
          ))}
        </nav>
      </div>

      <div className="mt-6 flex flex-col flex-wrap gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1 sm:min-w-[220px]">
          <Search
            size={18}
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />
          <input
            type="search"
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            placeholder="Buscar por código o apellido"
            aria-label="Buscar solicitudes"
            className="h-11 w-full rounded-lg border border-gray-300 pl-10 pr-3 text-sm text-gray-900 outline-none transition-colors focus-visible:border-gray-900 focus-visible:ring-2 focus-visible:ring-gray-900"
          />
        </div>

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

        <select
          value={origenFiltro}
          onChange={(event) => setOrigenFiltro(event.target.value as OrigenSolicitud | "")}
          aria-label="Filtrar por origen"
          className="h-11 rounded-lg border border-gray-300 px-3 text-sm text-gray-900 outline-none transition-colors focus-visible:border-gray-900 focus-visible:ring-2 focus-visible:ring-gray-900"
        >
          <option value="">Todos los orígenes</option>
          {(Object.keys(ORIGEN_LABELS) as OrigenSolicitud[]).map((origen) => (
            <option key={origen} value={origen}>
              {ORIGEN_LABELS[origen]}
            </option>
          ))}
        </select>

        <div className="flex items-center gap-2">
          <input
            type="date"
            value={fechaDesde}
            onChange={(event) => setFechaDesde(event.target.value)}
            aria-label="Fecha tentativa desde"
            className="h-11 rounded-lg border border-gray-300 px-3 text-sm text-gray-900 outline-none transition-colors focus-visible:border-gray-900 focus-visible:ring-2 focus-visible:ring-gray-900"
          />
          <span className="text-sm text-gray-400">a</span>
          <input
            type="date"
            value={fechaHasta}
            onChange={(event) => setFechaHasta(event.target.value)}
            aria-label="Fecha tentativa hasta"
            className="h-11 rounded-lg border border-gray-300 px-3 text-sm text-gray-900 outline-none transition-colors focus-visible:border-gray-900 focus-visible:ring-2 focus-visible:ring-gray-900"
          />
        </div>
      </div>

      <div className="mt-6 rounded-xl border border-gray-200 bg-white">
        <div className="border-b border-gray-100 px-5 py-4">
          <h2 className="text-sm font-semibold text-gray-900">Solicitudes {tabActual.label.toLowerCase()}</h2>
        </div>

        {isLoading ? (
          <div className="flex flex-col items-center gap-2 py-16 text-gray-500">
            <Loader2 size={24} className="animate-spin" aria-hidden="true" />
            <p className="text-sm">Cargando solicitudes...</p>
          </div>
        ) : loadError ? (
          <div className="flex flex-col items-center gap-3 py-16 text-center">
            <AlertCircle size={28} className="text-red-500" aria-hidden="true" />
            <p className="text-sm text-gray-600">{loadError}</p>
            <button
              type="button"
              onClick={fetchSolicitudes}
              className="h-10 rounded-lg border border-gray-300 px-4 text-sm font-medium text-gray-700 outline-none transition-colors hover:bg-gray-50 focus-visible:ring-2 focus-visible:ring-gray-900"
            >
              Reintentar
            </button>
          </div>
        ) : solicitudes.length === 0 ? (
          <div className="flex flex-col items-center gap-2 py-16 text-center text-gray-500">
            <ClipboardList size={28} aria-hidden="true" />
            <p className="text-sm">
              {hasFiltrosActivos
                ? "No se encontraron solicitudes con ese criterio."
                : `No hay solicitudes ${tabActual.label.toLowerCase()}.`}
            </p>
          </div>
        ) : (
          <>
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-gray-200 bg-gray-50 text-xs font-medium uppercase tracking-wide text-gray-500">
                  <tr>
                    <th className="px-5 py-3 font-medium">Código</th>
                    <th className="px-5 py-3 font-medium">Titular</th>
                    <th className="px-5 py-3 font-medium">Servicio</th>
                    <th className="px-5 py-3 font-medium">Fecha tentativa</th>
                    <th className="px-5 py-3 font-medium">Pasajeros</th>
                    <th className="px-5 py-3 font-medium">Origen</th>
                    <th className="px-5 py-3 font-medium">Monto cotizado</th>
                    <th
                      className="px-5 py-3 font-medium"
                      aria-sort={ordenFecha === "asc" ? "ascending" : "descending"}
                    >
                      <button
                        type="button"
                        onClick={toggleOrdenFecha}
                        className="flex items-center gap-1 rounded font-medium uppercase tracking-wide text-gray-500 outline-none transition-colors hover:text-gray-700 focus-visible:ring-2 focus-visible:ring-orange-500"
                      >
                        {tabActual.fechaHeader}
                        {ordenFecha === "asc" ? (
                          <ArrowUp size={14} aria-hidden="true" />
                        ) : (
                          <ArrowDown size={14} aria-hidden="true" />
                        )}
                      </button>
                    </th>
                    <th className="px-5 py-3 font-medium">Estado</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {solicitudes.map((solicitud) => (
                    <tr
                      key={solicitud.id}
                      onClick={() => navigate(`/panel/solicitudes/${solicitud.id}`)}
                      className="cursor-pointer text-gray-900 transition-colors hover:bg-gray-100"
                    >
                      <td className="px-5 py-3 font-medium">{solicitud.codigo}</td>
                      <td className="px-5 py-3">{nombreTitular(solicitud)}</td>
                      <td className="px-5 py-3">{solicitud.servicio.nombre}</td>
                      <td className="px-5 py-3">{formatFecha(solicitud.fechaTentativa)}</td>
                      <td className="px-5 py-3">{solicitud.cantidadPasajeros}</td>
                      <td className="px-5 py-3">
                        <OrigenBadge origen={solicitud.origen} />
                      </td>
                      <td className="px-5 py-3">
                        {solicitud.montoCotizado ? formatMonto(solicitud.montoCotizado) : "-"}
                      </td>
                      <td className="px-5 py-3">{formatFecha(solicitud.fechaEstado)}</td>
                      <td className="px-5 py-3">
                        <EstadoSolicitudBadge estado={solicitud.estado} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <ul className="flex flex-col gap-3 p-4 md:hidden">
              {solicitudes.map((solicitud) => (
                <li
                  key={solicitud.id}
                  onClick={() => navigate(`/panel/solicitudes/${solicitud.id}`)}
                  className="cursor-pointer rounded-lg border border-gray-200 bg-white p-4"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-medium text-gray-900">{solicitud.codigo}</p>
                      <p className="text-sm text-gray-600">{nombreTitular(solicitud)}</p>
                    </div>
                    <EstadoSolicitudBadge estado={solicitud.estado} />
                  </div>

                  <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1.5 text-sm text-gray-600">
                    <dt className="text-gray-400">Servicio</dt>
                    <dd>{solicitud.servicio.nombre}</dd>
                    <dt className="text-gray-400">Fecha tentativa</dt>
                    <dd>{formatFecha(solicitud.fechaTentativa)}</dd>
                    <dt className="text-gray-400">Pasajeros</dt>
                    <dd>{solicitud.cantidadPasajeros}</dd>
                    <dt className="text-gray-400">Origen</dt>
                    <dd>
                      <OrigenBadge origen={solicitud.origen} />
                    </dd>
                    <dt className="text-gray-400">Monto cotizado</dt>
                    <dd>{solicitud.montoCotizado ? formatMonto(solicitud.montoCotizado) : "-"}</dd>
                    <dt className="text-gray-400">{tabActual.fechaHeader}</dt>
                    <dd>{formatFecha(solicitud.fechaEstado)}</dd>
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
