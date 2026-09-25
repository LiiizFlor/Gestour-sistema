import { useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  Armchair,
  Ban,
  Car,
  CheckCircle2,
  Loader2,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Wrench,
} from "lucide-react";
import * as vehiculosApi from "../../../api/vehiculos";
import { ApiError } from "../../../api/client";
import {
  EstadoFiltro,
  Pagination as PaginationInfo,
  ResumenVehiculos,
  TipoVehiculo,
  TipoVehiculoFiltro,
  Vehiculo,
} from "../../../types/vehiculo";
import { useDebouncedValue } from "../../../hooks/useDebouncedValue";
import { Breadcrumb } from "../../../components/Breadcrumb";
import { Pagination } from "../../../components/Pagination";
import { ConfirmDialog } from "../../../components/ConfirmDialog";
import { EstadoBadge } from "../../../components/EstadoBadge";
import { MetricCard } from "../../../components/MetricCard";
import { VehiculoFormModal } from "./VehiculoFormModal";
import { UltimoServiceBadge } from "./UltimoServiceBadge";

const LIMIT = 10;

const TIPO_LABELS: Record<TipoVehiculo, string> = {
  AUTO: "Auto",
  CAMIONETA: "Camioneta",
  MINIBUS: "Minibús",
  TRAFIC: "Trafic",
};

type ModalState = { mode: "create" } | { mode: "edit"; vehiculo: Vehiculo } | null;
type ConfirmState = { vehiculo: Vehiculo; action: "baja" | "activar" } | null;

export function VehiculosPage() {
  const [vehiculos, setVehiculos] = useState<Vehiculo[]>([]);
  const [pagination, setPagination] = useState<PaginationInfo | null>(null);
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [estadoFiltro, setEstadoFiltro] = useState<EstadoFiltro>("todos");
  const [tipoFiltro, setTipoFiltro] = useState<TipoVehiculoFiltro>("todos");
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [resumen, setResumen] = useState<ResumenVehiculos | null>(null);

  const [modal, setModal] = useState<ModalState>(null);
  const [confirmState, setConfirmState] = useState<ConfirmState>(null);
  const [isMutating, setIsMutating] = useState(false);
  const [confirmError, setConfirmError] = useState<string | null>(null);

  const debouncedSearch = useDebouncedValue(searchInput, 400);
  const activoParam =
    estadoFiltro === "activos" ? true : estadoFiltro === "inactivos" ? false : undefined;

  const fetchVehiculos = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);

    try {
      const response = await vehiculosApi.listVehiculos({
        page,
        limit: LIMIT,
        search: debouncedSearch || undefined,
        activo: activoParam,
        tipo: tipoFiltro === "todos" ? undefined : tipoFiltro,
      });
      setVehiculos(response.vehiculos);
      setPagination(response.pagination);
    } catch (err) {
      setLoadError(
        err instanceof ApiError ? err.message : "No se pudo cargar el listado de vehículos",
      );
    } finally {
      setIsLoading(false);
    }
  }, [page, debouncedSearch, activoParam, tipoFiltro]);

  const fetchResumen = useCallback(async () => {
    try {
      const data = await vehiculosApi.getResumenVehiculos();
      setResumen(data);
    } catch {
      setResumen(null);
    }
  }, []);

  useEffect(() => {
    fetchVehiculos();
  }, [fetchVehiculos]);

  useEffect(() => {
    fetchResumen();
  }, [fetchResumen]);

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, estadoFiltro, tipoFiltro]);

  function handleSaved() {
    setModal(null);
    fetchVehiculos();
    fetchResumen();
  }

  async function handleConfirm() {
    if (!confirmState) return;

    setIsMutating(true);
    setConfirmError(null);

    try {
      if (confirmState.action === "baja") {
        await vehiculosApi.deactivateVehiculo(confirmState.vehiculo.id);
      } else {
        await vehiculosApi.activateVehiculo(confirmState.vehiculo.id);
      }
      setConfirmState(null);
      fetchVehiculos();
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
    Boolean(debouncedSearch) || estadoFiltro !== "todos" || tipoFiltro !== "todos";

  return (
    <>
      <Breadcrumb items={[{ label: "Panel", to: "/panel" }, { label: "Vehículos" }]} />

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold text-gray-900 sm:text-2xl">Vehículos</h1>
          <p className="mt-1 text-sm text-gray-500">
            Gestioná la flota de unidades disponibles para las excursiones y traslados.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setModal({ mode: "create" })}
          className="flex h-11 items-center justify-center gap-2 rounded-lg bg-orange-500 px-4 text-sm font-medium text-white outline-none transition-colors hover:bg-orange-600 focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-2"
        >
          <Plus size={18} aria-hidden="true" />
          Nuevo vehículo
        </button>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard label="Total de unidades" value={resumen?.total ?? "-"} icon={Car} />
        <MetricCard
          label="Activas"
          value={resumen?.activos ?? "-"}
          icon={CheckCircle2}
          tone="emerald"
        />
        <MetricCard
          label="Capacidad total de la flota"
          value={resumen?.capacidadTotalFlotaActiva ?? "-"}
          icon={Armchair}
        />
        <MetricCard
          label="Unidades con service vencido"
          value={resumen?.serviceVencido ?? "-"}
          icon={Wrench}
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
            placeholder="Buscar por dominio, marca o modelo"
            aria-label="Buscar vehículos"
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
          value={tipoFiltro}
          onChange={(event) => setTipoFiltro(event.target.value as TipoVehiculoFiltro)}
          aria-label="Filtrar por tipo de vehículo"
          className="h-11 rounded-lg border border-gray-300 px-3 text-sm text-gray-900 outline-none transition-colors focus-visible:border-gray-900 focus-visible:ring-2 focus-visible:ring-gray-900"
        >
          <option value="todos">Todos los tipos</option>
          {Object.entries(TIPO_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </div>

      <div className="mt-6 rounded-xl border border-gray-200 bg-white">
        <div className="border-b border-gray-100 px-5 py-4">
          <h2 className="text-sm font-semibold text-gray-900">Todos los vehículos</h2>
        </div>

        {isLoading ? (
          <div className="flex flex-col items-center gap-2 py-16 text-gray-500">
            <Loader2 size={24} className="animate-spin" aria-hidden="true" />
            <p className="text-sm">Cargando vehículos...</p>
          </div>
        ) : loadError ? (
          <div className="flex flex-col items-center gap-3 py-16 text-center">
            <AlertCircle size={28} className="text-red-500" aria-hidden="true" />
            <p className="text-sm text-gray-600">{loadError}</p>
            <button
              type="button"
              onClick={fetchVehiculos}
              className="h-10 rounded-lg border border-gray-300 px-4 text-sm font-medium text-gray-700 outline-none transition-colors hover:bg-gray-50 focus-visible:ring-2 focus-visible:ring-gray-900"
            >
              Reintentar
            </button>
          </div>
        ) : vehiculos.length === 0 ? (
          <div className="flex flex-col items-center gap-2 py-16 text-center text-gray-500">
            <Car size={28} aria-hidden="true" />
            <p className="text-sm">
              {hasFiltrosActivos
                ? "No se encontraron vehículos con ese criterio."
                : "Todavía no cargaste ningún vehículo."}
            </p>
          </div>
        ) : (
          <>
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-gray-200 bg-gray-50 text-xs font-medium uppercase tracking-wide text-gray-500">
                  <tr>
                    <th className="px-5 py-3 font-medium">Dominio</th>
                    <th className="px-5 py-3 font-medium">Marca y modelo</th>
                    <th className="px-5 py-3 font-medium">Tipo</th>
                    <th className="px-5 py-3 font-medium">Capacidad</th>
                    <th className="px-5 py-3 font-medium">Último service</th>
                    <th className="px-5 py-3 font-medium">Estado</th>
                    <th className="px-5 py-3 font-medium">
                      <span className="sr-only">Acciones</span>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {vehiculos.map((vehiculo) => (
                    <tr
                      key={vehiculo.id}
                      className={`transition-colors hover:bg-gray-100 ${
                        !vehiculo.activo ? "text-gray-400" : "text-gray-900"
                      }`}
                    >
                      <td className="px-5 py-3 font-mono text-sm font-semibold tracking-wide">
                        {vehiculo.dominio}
                      </td>
                      <td className="px-5 py-3">
                        {vehiculo.marca} {vehiculo.modelo}
                      </td>
                      <td className="px-5 py-3">
                        <span className="inline-flex items-center rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-700">
                          {TIPO_LABELS[vehiculo.tipo]}
                        </span>
                      </td>
                      <td className="px-5 py-3">{vehiculo.capacidadPasajeros} pas.</td>
                      <td className="px-5 py-3">
                        <UltimoServiceBadge fecha={vehiculo.fechaUltimoService} />
                      </td>
                      <td className="px-5 py-3">
                        <EstadoBadge activo={vehiculo.activo} />
                      </td>
                      <td className="px-5 py-3">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => setModal({ mode: "edit", vehiculo })}
                            aria-label={`Editar ${vehiculo.dominio}`}
                            className="rounded p-2 text-gray-500 outline-none transition-colors hover:bg-gray-100 hover:text-gray-900 focus-visible:ring-2 focus-visible:ring-gray-900"
                          >
                            <Pencil size={16} aria-hidden="true" />
                          </button>
                          {vehiculo.activo ? (
                            <button
                              type="button"
                              onClick={() => setConfirmState({ vehiculo, action: "baja" })}
                              aria-label={`Dar de baja ${vehiculo.dominio}`}
                              className="rounded p-2 text-gray-500 outline-none transition-colors hover:bg-red-50 hover:text-red-600 focus-visible:ring-2 focus-visible:ring-gray-900"
                            >
                              <Ban size={16} aria-hidden="true" />
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmState({ vehiculo, action: "activar" })}
                              aria-label={`Reactivar ${vehiculo.dominio}`}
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
              {vehiculos.map((vehiculo) => (
                <li
                  key={vehiculo.id}
                  className={`rounded-lg border border-gray-200 p-4 ${
                    !vehiculo.activo ? "bg-gray-50" : "bg-white"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className={!vehiculo.activo ? "text-gray-400" : "text-gray-900"}>
                      <p className="font-mono font-semibold tracking-wide">{vehiculo.dominio}</p>
                      <p className="text-sm">
                        {vehiculo.marca} {vehiculo.modelo}
                      </p>
                    </div>
                    <EstadoBadge activo={vehiculo.activo} />
                  </div>

                  <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1.5 text-sm text-gray-600">
                    <dt className="text-gray-400">Tipo</dt>
                    <dd>{TIPO_LABELS[vehiculo.tipo]}</dd>
                    <dt className="text-gray-400">Capacidad</dt>
                    <dd>{vehiculo.capacidadPasajeros} pas.</dd>
                    <dt className="text-gray-400">Último service</dt>
                    <dd>
                      <UltimoServiceBadge fecha={vehiculo.fechaUltimoService} />
                    </dd>
                  </dl>

                  <div className="mt-3 flex justify-end gap-2 border-t border-gray-100 pt-3">
                    <button
                      type="button"
                      onClick={() => setModal({ mode: "edit", vehiculo })}
                      className="flex h-11 items-center gap-1.5 rounded-lg border border-gray-300 px-3 text-sm font-medium text-gray-700 outline-none transition-colors hover:bg-gray-50 focus-visible:ring-2 focus-visible:ring-gray-900"
                    >
                      <Pencil size={16} aria-hidden="true" />
                      Editar
                    </button>
                    {vehiculo.activo ? (
                      <button
                        type="button"
                        onClick={() => setConfirmState({ vehiculo, action: "baja" })}
                        className="flex h-11 items-center gap-1.5 rounded-lg border border-gray-300 px-3 text-sm font-medium text-red-600 outline-none transition-colors hover:bg-red-50 focus-visible:ring-2 focus-visible:ring-gray-900"
                      >
                        <Ban size={16} aria-hidden="true" />
                        Dar de baja
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmState({ vehiculo, action: "activar" })}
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
        <VehiculoFormModal
          vehiculo={modal.mode === "edit" ? modal.vehiculo : null}
          onClose={() => setModal(null)}
          onSaved={handleSaved}
        />
      )}

      {confirmState && (
        <ConfirmDialog
          title={confirmState.action === "baja" ? "Dar de baja vehículo" : "Reactivar vehículo"}
          description={
            confirmState.action === "baja"
              ? `¿Confirmás dar de baja el vehículo ${confirmState.vehiculo.dominio}? Vas a poder reactivarlo más adelante.`
              : `¿Confirmás reactivar el vehículo ${confirmState.vehiculo.dominio}?`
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
