import { useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  Ban,
  CheckCircle2,
  Flag,
  Loader2,
  MapPin,
  Milestone,
  Pencil,
  Plus,
  RotateCcw,
  Search,
} from "lucide-react";
import * as lugaresApi from "../../../api/lugares";
import { ApiError } from "../../../api/client";
import {
  EstadoFiltro,
  Lugar,
  Pagination as PaginationInfo,
  ResumenLugares,
} from "../../../types/lugar";
import { useDebouncedValue } from "../../../hooks/useDebouncedValue";
import { Breadcrumb } from "../../../components/Breadcrumb";
import { Pagination } from "../../../components/Pagination";
import { ConfirmDialog } from "../../../components/ConfirmDialog";
import { EstadoBadge } from "../../../components/EstadoBadge";
import { MetricCard } from "../../../components/MetricCard";
import { LugarFormModal } from "./LugarFormModal";

const LIMIT = 10;

type ModalState = { mode: "create" } | { mode: "edit"; lugar: Lugar } | null;
type ConfirmState = { lugar: Lugar; action: "baja" | "activar" } | null;

function formatCoordenadas(latitud: string, longitud: string): string {
  const lat = Number(latitud).toFixed(4);
  const lng = Number(longitud).toFixed(4);
  return `${lat}, ${lng}`;
}

function UsoPills({ lugar }: { lugar: Lugar }) {
  if (!lugar.puedeSerOrigenODestino && !lugar.puedeSerParada) {
    return <span className="text-sm text-gray-400">Sin uso asignado</span>;
  }

  return (
    <div className="flex flex-wrap gap-1">
      {lugar.puedeSerOrigenODestino && (
        <span className="inline-flex items-center rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-700">
          Origen/destino
        </span>
      )}
      {lugar.puedeSerParada && (
        <span className="inline-flex items-center rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-700">
          Parada
        </span>
      )}
    </div>
  );
}

export function LugaresPage() {
  const [lugares, setLugares] = useState<Lugar[]>([]);
  const [pagination, setPagination] = useState<PaginationInfo | null>(null);
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [estadoFiltro, setEstadoFiltro] = useState<EstadoFiltro>("todos");
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [resumen, setResumen] = useState<ResumenLugares | null>(null);

  const [modal, setModal] = useState<ModalState>(null);
  const [confirmState, setConfirmState] = useState<ConfirmState>(null);
  const [isMutating, setIsMutating] = useState(false);
  const [confirmError, setConfirmError] = useState<string | null>(null);

  const debouncedSearch = useDebouncedValue(searchInput, 400);
  const activoParam =
    estadoFiltro === "activos" ? true : estadoFiltro === "inactivos" ? false : undefined;

  const fetchLugares = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);

    try {
      const response = await lugaresApi.listLugares({
        page,
        limit: LIMIT,
        search: debouncedSearch || undefined,
        activo: activoParam,
      });
      setLugares(response.lugares);
      setPagination(response.pagination);
    } catch (err) {
      setLoadError(
        err instanceof ApiError ? err.message : "No se pudo cargar el listado de lugares",
      );
    } finally {
      setIsLoading(false);
    }
  }, [page, debouncedSearch, activoParam]);

  const fetchResumen = useCallback(async () => {
    try {
      const data = await lugaresApi.getResumenLugares();
      setResumen(data);
    } catch {
      setResumen(null);
    }
  }, []);

  useEffect(() => {
    fetchLugares();
  }, [fetchLugares]);

  useEffect(() => {
    fetchResumen();
  }, [fetchResumen]);

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, estadoFiltro]);

  function handleSaved() {
    setModal(null);
    fetchLugares();
    fetchResumen();
  }

  async function handleConfirm() {
    if (!confirmState) return;

    setIsMutating(true);
    setConfirmError(null);

    try {
      if (confirmState.action === "baja") {
        await lugaresApi.deactivateLugar(confirmState.lugar.id);
      } else {
        await lugaresApi.activateLugar(confirmState.lugar.id);
      }
      setConfirmState(null);
      fetchLugares();
      fetchResumen();
    } catch (err) {
      setConfirmError(
        err instanceof ApiError ? err.message : "No se pudo completar la acción",
      );
    } finally {
      setIsMutating(false);
    }
  }

  const hasFiltrosActivos = Boolean(debouncedSearch) || estadoFiltro !== "todos";

  return (
    <>
      <Breadcrumb items={[{ label: "Panel", to: "/panel" }, { label: "Lugares" }]} />

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold text-gray-900 sm:text-2xl">Lugares</h1>
          <p className="mt-1 text-sm text-gray-500">
            Geografía operativa de Jujuy: orígenes, destinos y paradas de las excursiones.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setModal({ mode: "create" })}
          className="flex h-11 items-center justify-center gap-2 rounded-lg bg-orange-500 px-4 text-sm font-medium text-white outline-none transition-colors hover:bg-orange-600 focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-2"
        >
          <Plus size={18} aria-hidden="true" />
          Nuevo lugar
        </button>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard label="Total de lugares" value={resumen?.total ?? "-"} icon={MapPin} />
        <MetricCard
          label="Activos"
          value={resumen?.activos ?? "-"}
          icon={CheckCircle2}
          tone="emerald"
        />
        <MetricCard
          label="Origen o destino"
          value={resumen?.origenODestino ?? "-"}
          icon={Flag}
        />
        <MetricCard
          label="Solo parada"
          value={resumen?.soloParada ?? "-"}
          icon={Milestone}
          tone="gray"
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
            aria-label="Buscar lugares"
            className="h-11 w-full rounded-lg border border-gray-300 pl-10 pr-3 text-sm text-gray-900 outline-none transition-colors focus-visible:border-gray-900 focus-visible:ring-2 focus-visible:ring-gray-900"
          />
        </div>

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
          <h2 className="text-sm font-semibold text-gray-900">Todos los lugares</h2>
        </div>

        {isLoading ? (
          <div className="flex flex-col items-center gap-2 py-16 text-gray-500">
            <Loader2 size={24} className="animate-spin" aria-hidden="true" />
            <p className="text-sm">Cargando lugares...</p>
          </div>
        ) : loadError ? (
          <div className="flex flex-col items-center gap-3 py-16 text-center">
            <AlertCircle size={28} className="text-red-500" aria-hidden="true" />
            <p className="text-sm text-gray-600">{loadError}</p>
            <button
              type="button"
              onClick={fetchLugares}
              className="h-10 rounded-lg border border-gray-300 px-4 text-sm font-medium text-gray-700 outline-none transition-colors hover:bg-gray-50 focus-visible:ring-2 focus-visible:ring-gray-900"
            >
              Reintentar
            </button>
          </div>
        ) : lugares.length === 0 ? (
          <div className="flex flex-col items-center gap-2 py-16 text-center text-gray-500">
            <MapPin size={28} aria-hidden="true" />
            <p className="text-sm">
              {hasFiltrosActivos
                ? "No se encontraron lugares con ese criterio."
                : "Todavía no cargaste ningún lugar."}
            </p>
          </div>
        ) : (
          <>
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-gray-200 bg-gray-50 text-xs font-medium uppercase tracking-wide text-gray-500">
                  <tr>
                    <th className="px-5 py-3 font-medium">Nombre</th>
                    <th className="px-5 py-3 font-medium">Provincia</th>
                    <th className="px-5 py-3 font-medium">Coordenadas</th>
                    <th className="px-5 py-3 font-medium">Para qué sirve</th>
                    <th className="px-5 py-3 font-medium">Estado</th>
                    <th className="px-5 py-3 font-medium">
                      <span className="sr-only">Acciones</span>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {lugares.map((lugar) => (
                    <tr
                      key={lugar.id}
                      className={`transition-colors hover:bg-gray-100 ${
                        !lugar.activo ? "text-gray-400" : "text-gray-900"
                      }`}
                    >
                      <td className="px-5 py-3 font-medium">{lugar.nombre}</td>
                      <td className="px-5 py-3">{lugar.provincia ?? "-"}</td>
                      <td className="px-5 py-3 font-mono text-xs">
                        {formatCoordenadas(lugar.latitud, lugar.longitud)}
                      </td>
                      <td className="px-5 py-3">
                        <UsoPills lugar={lugar} />
                      </td>
                      <td className="px-5 py-3">
                        <EstadoBadge activo={lugar.activo} />
                      </td>
                      <td className="px-5 py-3">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => setModal({ mode: "edit", lugar })}
                            aria-label={`Editar ${lugar.nombre}`}
                            className="rounded p-2 text-gray-500 outline-none transition-colors hover:bg-gray-100 hover:text-gray-900 focus-visible:ring-2 focus-visible:ring-gray-900"
                          >
                            <Pencil size={16} aria-hidden="true" />
                          </button>
                          {lugar.activo ? (
                            <button
                              type="button"
                              onClick={() => setConfirmState({ lugar, action: "baja" })}
                              aria-label={`Dar de baja ${lugar.nombre}`}
                              className="rounded p-2 text-gray-500 outline-none transition-colors hover:bg-red-50 hover:text-red-600 focus-visible:ring-2 focus-visible:ring-gray-900"
                            >
                              <Ban size={16} aria-hidden="true" />
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmState({ lugar, action: "activar" })}
                              aria-label={`Reactivar ${lugar.nombre}`}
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
              {lugares.map((lugar) => (
                <li
                  key={lugar.id}
                  className={`rounded-lg border border-gray-200 p-4 ${
                    !lugar.activo ? "bg-gray-50" : "bg-white"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className={!lugar.activo ? "text-gray-400" : "text-gray-900"}>
                      <p className="font-medium">{lugar.nombre}</p>
                      <p className="text-sm">{lugar.provincia ?? "Jujuy"}</p>
                    </div>
                    <EstadoBadge activo={lugar.activo} />
                  </div>

                  <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1.5 text-sm text-gray-600">
                    <dt className="text-gray-400">Coordenadas</dt>
                    <dd className="font-mono text-xs">
                      {formatCoordenadas(lugar.latitud, lugar.longitud)}
                    </dd>
                    <dt className="text-gray-400">Para qué sirve</dt>
                    <dd>
                      <UsoPills lugar={lugar} />
                    </dd>
                  </dl>

                  <div className="mt-3 flex justify-end gap-2 border-t border-gray-100 pt-3">
                    <button
                      type="button"
                      onClick={() => setModal({ mode: "edit", lugar })}
                      className="flex h-11 items-center gap-1.5 rounded-lg border border-gray-300 px-3 text-sm font-medium text-gray-700 outline-none transition-colors hover:bg-gray-50 focus-visible:ring-2 focus-visible:ring-gray-900"
                    >
                      <Pencil size={16} aria-hidden="true" />
                      Editar
                    </button>
                    {lugar.activo ? (
                      <button
                        type="button"
                        onClick={() => setConfirmState({ lugar, action: "baja" })}
                        className="flex h-11 items-center gap-1.5 rounded-lg border border-gray-300 px-3 text-sm font-medium text-red-600 outline-none transition-colors hover:bg-red-50 focus-visible:ring-2 focus-visible:ring-gray-900"
                      >
                        <Ban size={16} aria-hidden="true" />
                        Dar de baja
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmState({ lugar, action: "activar" })}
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

      {modal && (
        <LugarFormModal
          lugar={modal.mode === "edit" ? modal.lugar : null}
          onClose={() => setModal(null)}
          onSaved={handleSaved}
        />
      )}

      {confirmState && (
        <ConfirmDialog
          title={confirmState.action === "baja" ? "Dar de baja lugar" : "Reactivar lugar"}
          description={
            confirmState.action === "baja"
              ? `¿Confirmás dar de baja ${confirmState.lugar.nombre}? Vas a poder reactivarlo más adelante.`
              : `¿Confirmás reactivar ${confirmState.lugar.nombre}?`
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
