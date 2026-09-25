import { useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  AlertTriangle,
  Ban,
  CheckCircle2,
  Compass,
  ImageOff,
  Loader2,
  Map,
  Pencil,
  Plus,
  Route,
  RotateCcw,
  Search,
  X,
} from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import * as serviciosApi from "../../../api/servicios";
import { ApiError } from "../../../api/client";
import {
  EstadoFiltro,
  Pagination as PaginationInfo,
  ResumenServicios,
  ServicioResumenFila,
  TipoServicio,
  TipoServicioFiltro,
} from "../../../types/servicio";
import { useDebouncedValue } from "../../../hooks/useDebouncedValue";
import { formatDuracion } from "../../../utils/duracion";
import { urlImagen } from "../../../utils/imagenes";
import { Breadcrumb } from "../../../components/Breadcrumb";
import { Pagination } from "../../../components/Pagination";
import { ConfirmDialog } from "../../../components/ConfirmDialog";
import { EstadoBadge } from "../../../components/EstadoBadge";
import { MetricCard } from "../../../components/MetricCard";

const LIMIT = 10;

const TIPO_LABELS: Record<TipoServicio, string> = {
  EXCURSION: "Excursión",
  TRASLADO: "Traslado",
};

type ConfirmState = { servicio: ServicioResumenFila; action: "baja" | "activar" } | null;

function Portada({ servicio }: { servicio: ServicioResumenFila }) {
  const portada = servicio.imagenes[0];

  if (!portada) {
    return (
      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gray-100 text-gray-300">
        <ImageOff size={16} aria-hidden="true" />
      </div>
    );
  }

  return (
    <img
      src={urlImagen(portada.rutaArchivo)}
      alt=""
      className="h-10 w-10 rounded-lg object-cover"
    />
  );
}

function ImagenesCelda({ servicio }: { servicio: ServicioResumenFila }) {
  const cantidad = servicio._count.imagenes;

  if (cantidad === 0 && servicio.activo) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-700">
        <AlertTriangle size={12} aria-hidden="true" />
        Sin fotos
      </span>
    );
  }

  return <span>{cantidad}</span>;
}

interface EstadoNavegacionGuardado {
  servicioGuardado?: boolean;
  nombre?: string;
}

export function ServiciosPage() {
  const navigate = useNavigate();
  const location = useLocation();

  const [avisoGuardado] = useState<EstadoNavegacionGuardado | null>(
    () => (location.state as EstadoNavegacionGuardado | null) ?? null,
  );
  const [mostrarAvisoGuardado, setMostrarAvisoGuardado] = useState(
    Boolean(avisoGuardado?.servicioGuardado),
  );

  useEffect(() => {
    if (avisoGuardado) {
      window.history.replaceState({}, "");
    }
  }, [avisoGuardado]);

  const [servicios, setServicios] = useState<ServicioResumenFila[]>([]);
  const [pagination, setPagination] = useState<PaginationInfo | null>(null);
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [tipoFiltro, setTipoFiltro] = useState<TipoServicioFiltro>("todos");
  const [estadoFiltro, setEstadoFiltro] = useState<EstadoFiltro>("todos");
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [resumen, setResumen] = useState<ResumenServicios | null>(null);

  const [confirmState, setConfirmState] = useState<ConfirmState>(null);
  const [isMutating, setIsMutating] = useState(false);
  const [confirmError, setConfirmError] = useState<string | null>(null);

  const debouncedSearch = useDebouncedValue(searchInput, 400);
  const activoParam =
    estadoFiltro === "activos" ? true : estadoFiltro === "inactivos" ? false : undefined;

  const fetchServicios = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);

    try {
      const response = await serviciosApi.listServicios({
        page,
        limit: LIMIT,
        search: debouncedSearch || undefined,
        activo: activoParam,
        tipo: tipoFiltro === "todos" ? undefined : tipoFiltro,
      });
      setServicios(response.servicios);
      setPagination(response.pagination);
    } catch (err) {
      setLoadError(
        err instanceof ApiError ? err.message : "No se pudo cargar el listado de servicios",
      );
    } finally {
      setIsLoading(false);
    }
  }, [page, debouncedSearch, activoParam, tipoFiltro]);

  const fetchResumen = useCallback(async () => {
    try {
      const data = await serviciosApi.getResumenServicios();
      setResumen(data);
    } catch {
      setResumen(null);
    }
  }, []);

  useEffect(() => {
    fetchServicios();
  }, [fetchServicios]);

  useEffect(() => {
    fetchResumen();
  }, [fetchResumen]);

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, estadoFiltro, tipoFiltro]);

  async function handleConfirm() {
    if (!confirmState) return;

    setIsMutating(true);
    setConfirmError(null);

    try {
      if (confirmState.action === "baja") {
        await serviciosApi.deactivateServicio(confirmState.servicio.id);
      } else {
        await serviciosApi.activateServicio(confirmState.servicio.id);
      }
      setConfirmState(null);
      fetchServicios();
      fetchResumen();
    } catch (err) {
      setConfirmError(
        err instanceof ApiError ? err.message : "No se pudo completar la acción",
      );
    } finally {
      setIsMutating(false);
    }
  }

  const hasFiltrosActivos =
    Boolean(debouncedSearch) || tipoFiltro !== "todos" || estadoFiltro !== "todos";

  return (
    <>
      <Breadcrumb items={[{ label: "Panel", to: "/panel" }, { label: "Servicios" }]} />

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold text-gray-900 sm:text-2xl">Servicios</h1>
          <p className="mt-1 text-sm text-gray-500">
            Catálogo de excursiones y traslados que ofrece la agencia.
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate("/panel/servicios/nuevo")}
          className="flex h-11 items-center justify-center gap-2 rounded-lg bg-orange-500 px-4 text-sm font-medium text-white outline-none transition-colors hover:bg-orange-600 focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-2"
        >
          <Plus size={18} aria-hidden="true" />
          Nuevo servicio
        </button>
      </div>

      {mostrarAvisoGuardado && (
        <div className="mt-4 flex items-start gap-3 rounded-lg border border-emerald-200 bg-emerald-50 p-4">
          <CheckCircle2
            size={18}
            className="mt-0.5 flex-shrink-0 text-emerald-600"
            aria-hidden="true"
          />
          <p className="flex-1 text-sm text-emerald-800">
            Se guardaron los cambios{avisoGuardado?.nombre ? ` en "${avisoGuardado.nombre}"` : ""}.
          </p>
          <button
            type="button"
            onClick={() => setMostrarAvisoGuardado(false)}
            aria-label="Cerrar aviso"
            className="text-emerald-400 outline-none transition-colors hover:text-emerald-600 focus-visible:ring-2 focus-visible:ring-emerald-500"
          >
            <X size={16} aria-hidden="true" />
          </button>
        </div>
      )}

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <MetricCard label="Total" value={resumen?.total ?? "-"} icon={Compass} />
        <MetricCard
          label="Activos"
          value={resumen?.activos ?? "-"}
          icon={RotateCcw}
          tone="emerald"
        />
        <MetricCard label="Excursiones" value={resumen?.excursiones ?? "-"} icon={Map} />
        <MetricCard label="Traslados" value={resumen?.traslados ?? "-"} icon={Route} />
        <MetricCard
          label="Sin imágenes"
          value={resumen?.sinImagenes ?? "-"}
          icon={ImageOff}
          tone="amber"
        />
      </div>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search
            size={18}
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />
          <input
            type="search"
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            placeholder="Buscar por nombre"
            aria-label="Buscar servicios"
            className="h-11 w-full rounded-lg border border-gray-300 pl-10 pr-3 text-sm text-gray-900 outline-none transition-colors focus-visible:border-gray-900 focus-visible:ring-2 focus-visible:ring-gray-900"
          />
        </div>

        <select
          value={tipoFiltro}
          onChange={(event) => setTipoFiltro(event.target.value as TipoServicioFiltro)}
          aria-label="Filtrar por tipo"
          className="h-11 rounded-lg border border-gray-300 px-3 text-sm text-gray-900 outline-none transition-colors focus-visible:border-gray-900 focus-visible:ring-2 focus-visible:ring-gray-900"
        >
          <option value="todos">Todos los tipos</option>
          <option value="EXCURSION">Excursión</option>
          <option value="TRASLADO">Traslado</option>
        </select>

        <select
          value={estadoFiltro}
          onChange={(event) => setEstadoFiltro(event.target.value as EstadoFiltro)}
          aria-label="Filtrar por estado"
          className="h-11 rounded-lg border border-gray-300 px-3 text-sm text-gray-900 outline-none transition-colors focus-visible:border-gray-900 focus-visible:ring-2 focus-visible:ring-gray-900"
        >
          <option value="todos">Todos los estados</option>
          <option value="activos">Activos</option>
          <option value="inactivos">Inactivos</option>
        </select>
      </div>

      <div className="mt-6 rounded-xl border border-gray-200 bg-white">
        <div className="border-b border-gray-100 px-5 py-4">
          <h2 className="text-sm font-semibold text-gray-900">Todos los servicios</h2>
        </div>

        {isLoading ? (
          <div className="flex flex-col items-center gap-2 py-16 text-gray-500">
            <Loader2 size={24} className="animate-spin" aria-hidden="true" />
            <p className="text-sm">Cargando servicios...</p>
          </div>
        ) : loadError ? (
          <div className="flex flex-col items-center gap-3 py-16 text-center">
            <AlertCircle size={28} className="text-red-500" aria-hidden="true" />
            <p className="text-sm text-gray-600">{loadError}</p>
            <button
              type="button"
              onClick={fetchServicios}
              className="h-10 rounded-lg border border-gray-300 px-4 text-sm font-medium text-gray-700 outline-none transition-colors hover:bg-gray-50 focus-visible:ring-2 focus-visible:ring-gray-900"
            >
              Reintentar
            </button>
          </div>
        ) : servicios.length === 0 ? (
          <div className="flex flex-col items-center gap-2 py-16 text-center text-gray-500">
            <Compass size={28} aria-hidden="true" />
            <p className="text-sm">
              {hasFiltrosActivos
                ? "No se encontraron servicios con ese criterio."
                : "Todavía no cargaste ningún servicio."}
            </p>
          </div>
        ) : (
          <>
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-gray-200 bg-gray-50 text-xs font-medium uppercase tracking-wide text-gray-500">
                  <tr>
                    <th className="px-5 py-3 font-medium">
                      <span className="sr-only">Portada</span>
                    </th>
                    <th className="px-5 py-3 font-medium">Nombre</th>
                    <th className="px-5 py-3 font-medium">Tipo</th>
                    <th className="px-5 py-3 font-medium">Recorrido</th>
                    <th className="px-5 py-3 font-medium">Duración</th>
                    <th className="px-5 py-3 font-medium">Paradas</th>
                    <th className="px-5 py-3 font-medium">Imágenes</th>
                    <th className="px-5 py-3 font-medium">Estado</th>
                    <th className="px-5 py-3 font-medium">
                      <span className="sr-only">Acciones</span>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {servicios.map((servicio) => (
                    <tr
                      key={servicio.id}
                      className={`transition-colors hover:bg-gray-100 ${
                        !servicio.activo ? "text-gray-400" : "text-gray-900"
                      }`}
                    >
                      <td className="px-5 py-3">
                        <Portada servicio={servicio} />
                      </td>
                      <td className="px-5 py-3 font-medium">{servicio.nombre}</td>
                      <td className="px-5 py-3">
                        <span className="inline-flex items-center rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-700">
                          {TIPO_LABELS[servicio.tipo]}
                        </span>
                      </td>
                      <td className="px-5 py-3">
                        {servicio.origen.nombre} → {servicio.destino.nombre}
                      </td>
                      <td className="px-5 py-3">{formatDuracion(servicio.duracionMinutos)}</td>
                      <td className="px-5 py-3">{servicio._count.paradas}</td>
                      <td className="px-5 py-3">
                        <ImagenesCelda servicio={servicio} />
                      </td>
                      <td className="px-5 py-3">
                        <EstadoBadge activo={servicio.activo} />
                      </td>
                      <td className="px-5 py-3">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => navigate(`/panel/servicios/${servicio.id}/editar`)}
                            aria-label={`Editar ${servicio.nombre}`}
                            className="rounded p-2 text-gray-500 outline-none transition-colors hover:bg-gray-100 hover:text-gray-900 focus-visible:ring-2 focus-visible:ring-gray-900"
                          >
                            <Pencil size={16} aria-hidden="true" />
                          </button>
                          {servicio.activo ? (
                            <button
                              type="button"
                              onClick={() => setConfirmState({ servicio, action: "baja" })}
                              aria-label={`Dar de baja ${servicio.nombre}`}
                              className="rounded p-2 text-gray-500 outline-none transition-colors hover:bg-red-50 hover:text-red-600 focus-visible:ring-2 focus-visible:ring-gray-900"
                            >
                              <Ban size={16} aria-hidden="true" />
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmState({ servicio, action: "activar" })}
                              aria-label={`Reactivar ${servicio.nombre}`}
                              className="rounded p-2 text-gray-500 outline-none transition-colors hover:bg-gray-100 hover:text-gray-900 focus-visible:ring-2 focus-visible:ring-gray-900"
                            >
                              <RotateCcw size={16} aria-hidden="true" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <ul className="flex flex-col gap-3 p-4 md:hidden">
              {servicios.map((servicio) => (
                <li
                  key={servicio.id}
                  className={`rounded-lg border border-gray-200 p-4 ${
                    !servicio.activo ? "bg-gray-50" : "bg-white"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-start gap-3">
                      <Portada servicio={servicio} />
                      <div className={!servicio.activo ? "text-gray-400" : "text-gray-900"}>
                        <p className="font-medium">{servicio.nombre}</p>
                        <p className="text-sm">
                          {servicio.origen.nombre} → {servicio.destino.nombre}
                        </p>
                      </div>
                    </div>
                    <EstadoBadge activo={servicio.activo} />
                  </div>

                  <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1.5 text-sm text-gray-600">
                    <dt className="text-gray-400">Tipo</dt>
                    <dd>{TIPO_LABELS[servicio.tipo]}</dd>
                    <dt className="text-gray-400">Duración</dt>
                    <dd>{formatDuracion(servicio.duracionMinutos)}</dd>
                    <dt className="text-gray-400">Paradas</dt>
                    <dd>{servicio._count.paradas}</dd>
                    <dt className="text-gray-400">Imágenes</dt>
                    <dd>
                      <ImagenesCelda servicio={servicio} />
                    </dd>
                  </dl>

                  <div className="mt-3 flex justify-end gap-2 border-t border-gray-100 pt-3">
                    <button
                      type="button"
                      onClick={() => navigate(`/panel/servicios/${servicio.id}/editar`)}
                      className="flex h-11 items-center gap-1.5 rounded-lg border border-gray-300 px-3 text-sm font-medium text-gray-700 outline-none transition-colors hover:bg-gray-50 focus-visible:ring-2 focus-visible:ring-gray-900"
                    >
                      <Pencil size={16} aria-hidden="true" />
                      Editar
                    </button>
                    {servicio.activo ? (
                      <button
                        type="button"
                        onClick={() => setConfirmState({ servicio, action: "baja" })}
                        className="flex h-11 items-center gap-1.5 rounded-lg border border-gray-300 px-3 text-sm font-medium text-red-600 outline-none transition-colors hover:bg-red-50 focus-visible:ring-2 focus-visible:ring-gray-900"
                      >
                        <Ban size={16} aria-hidden="true" />
                        Dar de baja
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmState({ servicio, action: "activar" })}
                        className="flex h-11 items-center gap-1.5 rounded-lg border border-gray-300 px-3 text-sm font-medium text-gray-700 outline-none transition-colors hover:bg-gray-50 focus-visible:ring-2 focus-visible:ring-gray-900"
                      >
                        <RotateCcw size={16} aria-hidden="true" />
                        Reactivar
                      </button>
                    )}
                  </div>
                </li>
              ))}
            </ul>

            {pagination && (
              <div className="border-t border-gray-100 px-5 py-4">
                <Pagination
                  page={page}
                  totalPages={pagination.totalPages}
                  onPageChange={setPage}
                />
              </div>
            )}
          </>
        )}
      </div>

      {confirmState && (
        <ConfirmDialog
          title={confirmState.action === "baja" ? "Dar de baja servicio" : "Reactivar servicio"}
          description={
            confirmState.action === "baja"
              ? `¿Confirmás dar de baja ${confirmState.servicio.nombre}? Vas a poder reactivarlo más adelante.`
              : `¿Confirmás reactivar ${confirmState.servicio.nombre}?`
          }
          confirmLabel={confirmState.action === "baja" ? "Dar de baja" : "Reactivar"}
          destructive={confirmState.action === "baja"}
          isLoading={isMutating}
          error={confirmError}
          onConfirm={handleConfirm}
          onCancel={() => {
            setConfirmState(null);
            setConfirmError(null);
          }}
        />
      )}
    </>
  );
}
