import { useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Loader2,
  Pencil,
  Plus,
  Search,
  UserCheck,
  Users,
  UserX,
} from "lucide-react";
import * as conductoresApi from "../../../api/conductores";
import { ApiError } from "../../../api/client";
import {
  Conductor,
  EstadoFiltro,
  OrdenVencimiento,
  Pagination as PaginationInfo,
  VigenciaLicenciaFiltro,
} from "../../../types/conductor";
import { useDebouncedValue } from "../../../hooks/useDebouncedValue";
import { Breadcrumb } from "../../../components/Breadcrumb";
import { Pagination } from "../../../components/Pagination";
import { ConfirmDialog } from "../../../components/ConfirmDialog";
import { EstadoBadge } from "../../../components/EstadoBadge";
import { ConductorFormModal } from "./ConductorFormModal";
import { VencimientoBadge } from "./VencimientoBadge";

const LIMIT = 10;

type ModalState = { mode: "create" } | { mode: "edit"; conductor: Conductor } | null;
type ConfirmState = { conductor: Conductor; action: "baja" | "activar" } | null;

export function ConductoresPage() {
  const [conductores, setConductores] = useState<Conductor[]>([]);
  const [pagination, setPagination] = useState<PaginationInfo | null>(null);
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [estadoFiltro, setEstadoFiltro] = useState<EstadoFiltro>("todos");
  const [vigenciaFiltro, setVigenciaFiltro] = useState<VigenciaLicenciaFiltro>("todas");
  const [ordenVencimiento, setOrdenVencimiento] = useState<OrdenVencimiento | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [modal, setModal] = useState<ModalState>(null);
  const [confirmState, setConfirmState] = useState<ConfirmState>(null);
  const [isMutating, setIsMutating] = useState(false);
  const [confirmError, setConfirmError] = useState<string | null>(null);

  const debouncedSearch = useDebouncedValue(searchInput, 400);
  const activoParam =
    estadoFiltro === "activos" ? true : estadoFiltro === "inactivos" ? false : undefined;

  const fetchConductores = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);

    try {
      const response = await conductoresApi.listConductores({
        page,
        limit: LIMIT,
        search: debouncedSearch || undefined,
        activo: activoParam,
        vigenciaLicencia: vigenciaFiltro === "todas" ? undefined : vigenciaFiltro,
        ordenVencimiento: ordenVencimiento ?? undefined,
      });
      setConductores(response.conductores);
      setPagination(response.pagination);
    } catch (err) {
      setLoadError(
        err instanceof ApiError ? err.message : "No se pudo cargar el listado de guías",
      );
    } finally {
      setIsLoading(false);
    }
  }, [page, debouncedSearch, activoParam, vigenciaFiltro, ordenVencimiento]);

  useEffect(() => {
    fetchConductores();
  }, [fetchConductores]);

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, estadoFiltro, vigenciaFiltro]);

  function toggleOrdenVencimiento() {
    setOrdenVencimiento((prev) => (prev === "asc" ? "desc" : prev === "desc" ? null : "asc"));
  }

  function handleSaved() {
    setModal(null);
    fetchConductores();
  }

  async function handleConfirm() {
    if (!confirmState) return;

    setIsMutating(true);
    setConfirmError(null);

    try {
      if (confirmState.action === "baja") {
        await conductoresApi.deactivateConductor(confirmState.conductor.id);
      } else {
        await conductoresApi.activateConductor(confirmState.conductor.id);
      }
      setConfirmState(null);
      fetchConductores();
    } catch (err) {
      setConfirmError(
        err instanceof ApiError ? err.message : "No se pudo completar la acción",
      );
    } finally {
      setIsMutating(false);
    }
  }

  const hasFiltrosActivos =
    Boolean(debouncedSearch) || estadoFiltro !== "todos" || vigenciaFiltro !== "todas";

  return (
    <>
      <Breadcrumb items={[{ label: "Panel", to: "/panel" }, { label: "Guías" }]} />

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold text-gray-900 sm:text-2xl">Guías</h1>
          <p className="mt-1 text-sm text-gray-500">
            Gestioná el personal habilitado para guiar las excursiones y los traslados.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setModal({ mode: "create" })}
          className="flex h-11 items-center justify-center gap-2 rounded-lg bg-orange-500 px-4 text-sm font-medium text-white outline-none transition-colors hover:bg-orange-600 focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-2"
        >
          <Plus size={18} aria-hidden="true" />
          Nuevo guía
        </button>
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
            placeholder="Buscar por nombre, apellido o DNI"
            aria-label="Buscar guías"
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

        <select
          value={vigenciaFiltro}
          onChange={(event) => setVigenciaFiltro(event.target.value as VigenciaLicenciaFiltro)}
          aria-label="Filtrar por vigencia de licencia"
          className="h-11 rounded-lg border border-gray-300 px-3 text-sm text-gray-900 outline-none transition-colors focus-visible:border-gray-900 focus-visible:ring-2 focus-visible:ring-gray-900"
        >
          <option value="todas">Toda licencia</option>
          <option value="vencida">Vencidas</option>
          <option value="por_vencer">Por vencer</option>
          <option value="vigente">Vigentes</option>
        </select>
      </div>

      <div className="mt-6 rounded-xl border border-gray-200 bg-white">
        <div className="border-b border-gray-100 px-5 py-4">
          <h2 className="text-sm font-semibold text-gray-900">Todos los guías</h2>
        </div>

        {isLoading ? (
          <div className="flex flex-col items-center gap-2 py-16 text-gray-500">
            <Loader2 size={24} className="animate-spin" aria-hidden="true" />
            <p className="text-sm">Cargando guías...</p>
          </div>
        ) : loadError ? (
          <div className="flex flex-col items-center gap-3 py-16 text-center">
            <AlertCircle size={28} className="text-red-500" aria-hidden="true" />
            <p className="text-sm text-gray-600">{loadError}</p>
            <button
              type="button"
              onClick={fetchConductores}
              className="h-10 rounded-lg border border-gray-300 px-4 text-sm font-medium text-gray-700 outline-none transition-colors hover:bg-gray-50 focus-visible:ring-2 focus-visible:ring-gray-900"
            >
              Reintentar
            </button>
          </div>
        ) : conductores.length === 0 ? (
          <div className="flex flex-col items-center gap-2 py-16 text-center text-gray-500">
            <Users size={28} aria-hidden="true" />
            <p className="text-sm">
              {hasFiltrosActivos
                ? "No se encontraron guías con ese criterio."
                : "Todavía no cargaste ningún guía."}
            </p>
          </div>
        ) : (
          <>
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-gray-200 bg-gray-50 text-xs font-medium uppercase tracking-wide text-gray-500">
                  <tr>
                    <th className="px-5 py-3 font-medium">Guía</th>
                    <th className="px-5 py-3 font-medium">DNI</th>
                    <th className="px-5 py-3 font-medium">Teléfono</th>
                    <th className="px-5 py-3 font-medium">Licencia</th>
                    <th className="px-5 py-3 font-medium" aria-sort={
                      ordenVencimiento === "asc"
                        ? "ascending"
                        : ordenVencimiento === "desc"
                          ? "descending"
                          : "none"
                    }>
                      <button
                        type="button"
                        onClick={toggleOrdenVencimiento}
                        className="flex items-center gap-1 rounded font-medium uppercase tracking-wide text-gray-500 outline-none transition-colors hover:text-gray-700 focus-visible:ring-2 focus-visible:ring-orange-500"
                      >
                        Vencimiento
                        {ordenVencimiento === "asc" && (
                          <ArrowUp size={14} aria-hidden="true" />
                        )}
                        {ordenVencimiento === "desc" && (
                          <ArrowDown size={14} aria-hidden="true" />
                        )}
                        {!ordenVencimiento && (
                          <ArrowUpDown size={14} className="text-gray-300" aria-hidden="true" />
                        )}
                      </button>
                    </th>
                    <th className="px-5 py-3 font-medium">Estado</th>
                    <th className="px-5 py-3 font-medium">
                      <span className="sr-only">Acciones</span>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {conductores.map((conductor) => (
                    <tr
                      key={conductor.id}
                      className={`transition-colors hover:bg-gray-100 ${
                        !conductor.activo ? "text-gray-400" : "text-gray-900"
                      }`}
                    >
                      <td className="px-5 py-3">
                        {conductor.apellido}, {conductor.nombre}
                      </td>
                      <td className="px-5 py-3">{conductor.dni}</td>
                      <td className="px-5 py-3">{conductor.telefono}</td>
                      <td className="px-5 py-3">{conductor.tipoLicencia}</td>
                      <td className="px-5 py-3">
                        <VencimientoBadge fecha={conductor.vencimientoLicencia} />
                      </td>
                      <td className="px-5 py-3">
                        <EstadoBadge activo={conductor.activo} />
                      </td>
                      <td className="px-5 py-3">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => setModal({ mode: "edit", conductor })}
                            aria-label={`Editar ${conductor.nombre} ${conductor.apellido}`}
                            className="rounded p-2 text-gray-500 outline-none transition-colors hover:bg-gray-100 hover:text-gray-900 focus-visible:ring-2 focus-visible:ring-gray-900"
                          >
                            <Pencil size={16} aria-hidden="true" />
                          </button>
                          {conductor.activo ? (
                            <button
                              type="button"
                              onClick={() => setConfirmState({ conductor, action: "baja" })}
                              aria-label={`Dar de baja a ${conductor.nombre} ${conductor.apellido}`}
                              className="rounded p-2 text-gray-500 outline-none transition-colors hover:bg-red-50 hover:text-red-600 focus-visible:ring-2 focus-visible:ring-gray-900"
                            >
                              <UserX size={16} aria-hidden="true" />
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmState({ conductor, action: "activar" })}
                              aria-label={`Reactivar a ${conductor.nombre} ${conductor.apellido}`}
                              className="rounded p-2 text-gray-500 outline-none transition-colors hover:bg-gray-100 hover:text-gray-900 focus-visible:ring-2 focus-visible:ring-gray-900"
                            >
                              <UserCheck size={16} aria-hidden="true" />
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
              {conductores.map((conductor) => (
                <li
                  key={conductor.id}
                  className={`rounded-lg border border-gray-200 p-4 ${
                    !conductor.activo ? "bg-gray-50" : "bg-white"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className={!conductor.activo ? "text-gray-400" : "text-gray-900"}>
                      <p className="font-medium">
                        {conductor.apellido}, {conductor.nombre}
                      </p>
                      <p className="text-sm">DNI {conductor.dni}</p>
                    </div>
                    <EstadoBadge activo={conductor.activo} />
                  </div>

                  <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1.5 text-sm text-gray-600">
                    <dt className="text-gray-400">Teléfono</dt>
                    <dd>{conductor.telefono}</dd>
                    <dt className="text-gray-400">Licencia</dt>
                    <dd>{conductor.tipoLicencia}</dd>
                    <dt className="text-gray-400">Vencimiento</dt>
                    <dd>
                      <VencimientoBadge fecha={conductor.vencimientoLicencia} />
                    </dd>
                  </dl>

                  <div className="mt-3 flex justify-end gap-2 border-t border-gray-100 pt-3">
                    <button
                      type="button"
                      onClick={() => setModal({ mode: "edit", conductor })}
                      className="flex h-11 items-center gap-1.5 rounded-lg border border-gray-300 px-3 text-sm font-medium text-gray-700 outline-none transition-colors hover:bg-gray-50 focus-visible:ring-2 focus-visible:ring-gray-900"
                    >
                      <Pencil size={16} aria-hidden="true" />
                      Editar
                    </button>
                    {conductor.activo ? (
                      <button
                        type="button"
                        onClick={() => setConfirmState({ conductor, action: "baja" })}
                        className="flex h-11 items-center gap-1.5 rounded-lg border border-gray-300 px-3 text-sm font-medium text-red-600 outline-none transition-colors hover:bg-red-50 focus-visible:ring-2 focus-visible:ring-gray-900"
                      >
                        <UserX size={16} aria-hidden="true" />
                        Dar de baja
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmState({ conductor, action: "activar" })}
                        className="flex h-11 items-center gap-1.5 rounded-lg border border-gray-300 px-3 text-sm font-medium text-gray-700 outline-none transition-colors hover:bg-gray-50 focus-visible:ring-2 focus-visible:ring-gray-900"
                      >
                        <UserCheck size={16} aria-hidden="true" />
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
        <ConductorFormModal
          conductor={modal.mode === "edit" ? modal.conductor : null}
          onClose={() => setModal(null)}
          onSaved={handleSaved}
        />
      )}

      {confirmState && (
        <ConfirmDialog
          title={confirmState.action === "baja" ? "Dar de baja guía" : "Reactivar guía"}
          description={
            confirmState.action === "baja"
              ? `¿Confirmás dar de baja a ${confirmState.conductor.nombre} ${confirmState.conductor.apellido}? Vas a poder reactivarlo más adelante.`
              : `¿Confirmás reactivar a ${confirmState.conductor.nombre} ${confirmState.conductor.apellido}?`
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
