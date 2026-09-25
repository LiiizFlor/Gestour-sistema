import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { AlertCircle, AlertTriangle, Loader2, Plus, UserRound } from "lucide-react";
import * as viajesApi from "../../../api/viajes";
import { ApiError } from "../../../api/client";
import { useToast } from "../../../hooks/useToast";
import { AsignacionVehiculo, ViajeDetalle as ViajeDetalleType } from "../../../types/viaje";
import { formatFecha } from "../../../utils/dates";
import { formatDuracion } from "../../../utils/duracion";
import { Breadcrumb } from "../../../components/Breadcrumb";
import { ConfirmDialog } from "../../../components/ConfirmDialog";
import { EstadoSolicitudBadge } from "../solicitud/EstadoSolicitudBadge";
import { EstadoViajeBadge } from "./EstadoViajeBadge";
import { ModalidadBadge } from "./ModalidadBadge";
import { OcupacionViaje } from "./OcupacionViaje";
import { ESTADO_VIAJE_LABELS } from "./viaje.labels";
import { ReasignarModal } from "./ReasignarModal";

type ConfirmEstado = "REALIZADO" | "CANCELADO" | null;
type ModalAsignacion = { asignacion: AsignacionVehiculo | null } | null;

export function ViajeDetallePage() {
  const { id } = useParams<{ id: string }>();
  const { showToast } = useToast();

  const [viaje, setViaje] = useState<ViajeDetalleType | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [confirmEstado, setConfirmEstado] = useState<ConfirmEstado>(null);
  const [isMutating, setIsMutating] = useState(false);
  const [confirmError, setConfirmError] = useState<string | null>(null);

  const [modalAsignacion, setModalAsignacion] = useState<ModalAsignacion>(null);

  const fetchViaje = useCallback(async () => {
    if (!id) return;
    setIsLoading(true);
    setLoadError(null);
    try {
      const { viaje: cargado } = await viajesApi.getViaje(id);
      setViaje(cargado);
    } catch (err) {
      setLoadError(err instanceof ApiError ? err.message : "No se pudo cargar el viaje");
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchViaje();
  }, [fetchViaje]);

  async function handleConfirmEstado() {
    if (!viaje || !confirmEstado) return;

    setIsMutating(true);
    setConfirmError(null);
    try {
      const { viaje: actualizado } = await viajesApi.actualizarEstadoViaje(viaje.id, {
        estado: confirmEstado,
      });
      showToast({
        title: `Viaje marcado como ${ESTADO_VIAJE_LABELS[confirmEstado].toLowerCase()}`,
        description: `${actualizado.servicio.nombre} · ${formatFecha(actualizado.fecha)}`,
      });
      setViaje(actualizado);
      setConfirmEstado(null);
    } catch (err) {
      setConfirmError(
        err instanceof ApiError ? err.message : "No se pudo actualizar el estado del viaje",
      );
    } finally {
      setIsMutating(false);
    }
  }

  function handleAsignacionSaved(actualizado: ViajeDetalleType) {
    setViaje(actualizado);
    setModalAsignacion(null);
  }

  if (isLoading) {
    return (
      <div className="flex flex-col items-center gap-2 py-24 text-gray-500">
        <Loader2 size={24} className="animate-spin" aria-hidden="true" />
        <p className="text-sm">Cargando viaje...</p>
      </div>
    );
  }

  if (loadError || !viaje) {
    return (
      <div className="flex flex-col items-center gap-3 py-24 text-center">
        <AlertCircle size={28} className="text-red-500" aria-hidden="true" />
        <p className="text-sm text-gray-600">{loadError ?? "Viaje no encontrado"}</p>
        <Link
          to="/panel/viajes"
          className="mt-2 h-10 rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 outline-none transition-colors hover:bg-gray-50 focus-visible:ring-2 focus-visible:ring-gray-900"
        >
          Volver a viajes
        </Link>
      </div>
    );
  }

  const puedeCambiarEstado = viaje.estado === "PROGRAMADO";

  return (
    <>
      <Breadcrumb
        items={[
          { label: "Panel", to: "/panel" },
          { label: "Viajes", to: "/panel/viajes" },
          { label: formatFecha(viaje.fecha) },
        ]}
      />

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <h1 className="text-xl font-semibold text-gray-900 sm:text-2xl">
            {formatFecha(viaje.fecha)}
          </h1>
          <EstadoViajeBadge estado={viaje.estado} large />
        </div>

        {puedeCambiarEstado && (
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => setConfirmEstado("REALIZADO")}
              className="flex h-11 items-center justify-center gap-2 rounded-lg bg-orange-500 px-4 text-sm font-medium text-white outline-none transition-colors hover:bg-orange-600 focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-2"
            >
              Marcar realizado
            </button>
            <button
              type="button"
              onClick={() => setConfirmEstado("CANCELADO")}
              className="h-11 rounded-lg border border-gray-300 px-4 text-sm font-medium text-gray-700 outline-none transition-colors hover:bg-gray-50 focus-visible:ring-2 focus-visible:ring-gray-900"
            >
              Cancelar viaje
            </button>
          </div>
        )}
      </div>

      {viaje.estado === "CANCELADO" && (
        <div className="mt-6 flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-700">
          <AlertTriangle size={18} className="mt-0.5 flex-shrink-0" aria-hidden="true" />
          <div>
            <p className="font-medium">Este viaje está cancelado.</p>
            <p className="mt-0.5">
              Sus solicitudes no cambiaron de estado automáticamente: siguen vinculadas a este
              viaje y hay que revisarlas una por una para decidir qué corresponde en cada caso.
            </p>
          </div>
        </div>
      )}

      <div className="mt-6 rounded-xl border border-gray-200 bg-white">
        <div className="border-b border-gray-100 px-5 py-4">
          <h2 className="text-sm font-semibold text-gray-900">Servicio y fecha</h2>
        </div>
        <dl className="grid grid-cols-2 gap-x-4 gap-y-3 px-5 py-4 text-sm">
          <dt className="text-gray-400">Servicio</dt>
          <dd className="text-gray-900">{viaje.servicio.nombre}</dd>
          <dt className="text-gray-400">Duración</dt>
          <dd className="text-gray-900">{formatDuracion(viaje.servicio.duracionMinutos)}</dd>
          <dt className="text-gray-400">Fecha</dt>
          <dd className="text-gray-900">{formatFecha(viaje.fecha)}</dd>
          <dt className="text-gray-400">Modalidad</dt>
          <dd>
            <ModalidadBadge modalidad={viaje.modalidad} />
          </dd>
        </dl>
      </div>

      <div className="mt-6 rounded-xl border border-gray-200 bg-white">
        <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
          <h2 className="text-sm font-semibold text-gray-900">Asignaciones</h2>
          {viaje.asignaciones.length === 0 && (
            <button
              type="button"
              onClick={() => setModalAsignacion({ asignacion: null })}
              className="flex items-center gap-1.5 rounded-lg px-2 py-1 text-sm font-medium text-orange-700 outline-none transition-colors hover:bg-orange-50 focus-visible:ring-2 focus-visible:ring-orange-500"
            >
              <Plus size={16} aria-hidden="true" />
              Asignar vehículo
            </button>
          )}
        </div>

        {viaje.asignaciones.length === 0 ? (
          <p className="px-5 py-4 text-sm text-gray-500">
            Todavía no tiene vehículo ni guía asignado.
          </p>
        ) : (
          <>
            <OcupacionViaje
              capacidadTotal={viaje.capacidadTotal}
              pasajerosOcupados={viaje.pasajerosOcupados}
            />

            <ul className="space-y-3 p-5">
              {viaje.asignaciones.map((asignacion) => (
                <li
                  key={asignacion.id}
                  className="flex flex-col gap-4 rounded-lg border border-gray-200 p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <div className="flex items-baseline gap-2">
                      <span className="text-base font-semibold text-gray-900">
                        {asignacion.vehiculo.dominio}
                      </span>
                      <span className="text-sm text-gray-500">
                        {asignacion.vehiculo.marca} {asignacion.vehiculo.modelo}
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-gray-500">
                      Capacidad: {asignacion.vehiculo.capacidadPasajeros} pasajero
                      {asignacion.vehiculo.capacidadPasajeros === 1 ? "" : "s"}
                    </p>
                    <p className="mt-2 text-sm text-gray-600">
                      Guía: {asignacion.conductor.apellido}, {asignacion.conductor.nombre}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setModalAsignacion({ asignacion })}
                    className="self-start rounded-lg border border-gray-300 px-3 py-1.5 text-sm font-medium text-gray-700 outline-none transition-colors hover:bg-gray-50 focus-visible:ring-2 focus-visible:ring-gray-900 sm:self-center"
                  >
                    Reasignar
                  </button>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>

      <div className="mt-6 rounded-xl border border-gray-200 bg-white">
        <div className="border-b border-gray-100 px-5 py-4">
          <h2 className="text-sm font-semibold text-gray-900">Solicitudes</h2>
        </div>

        {viaje.solicitudes.length === 0 ? (
          <p className="px-5 py-4 text-sm text-gray-500">Todavía no tiene solicitudes sumadas.</p>
        ) : (
          <ul className="divide-y divide-gray-200">
            {viaje.solicitudes.map((solicitud) => {
              const titular = solicitud.pasajeros[0];
              return (
                <li
                  key={solicitud.id}
                  className="flex flex-col gap-2 px-5 py-3 text-sm sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-center gap-3">
                    <UserRound size={16} className="flex-shrink-0 text-gray-400" aria-hidden="true" />
                    <div>
                      <Link
                        to={`/panel/solicitudes/${solicitud.id}`}
                        className="font-medium text-gray-900 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-gray-900"
                      >
                        {solicitud.codigo}
                      </Link>
                      <p className="text-gray-500">
                        {titular ? `${titular.apellido}, ${titular.nombre}` : "-"} ·{" "}
                        {solicitud.cantidadPasajeros} pasajero
                        {solicitud.cantidadPasajeros === 1 ? "" : "s"}
                      </p>
                    </div>
                  </div>
                  <EstadoSolicitudBadge estado={solicitud.estado} />
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {confirmEstado && (
        <ConfirmDialog
          title={confirmEstado === "REALIZADO" ? "Marcar viaje como realizado" : "Cancelar viaje"}
          description={
            confirmEstado === "REALIZADO"
              ? "¿Confirmás que este viaje se realizó?"
              : "¿Confirmás cancelar este viaje? Sus solicitudes no van a cambiar de estado automáticamente."
          }
          confirmLabel={confirmEstado === "REALIZADO" ? "Marcar realizado" : "Cancelar viaje"}
          destructive={confirmEstado === "CANCELADO"}
          isLoading={isMutating}
          error={confirmError}
          onConfirm={handleConfirmEstado}
          onCancel={() => {
            setConfirmEstado(null);
            setConfirmError(null);
          }}
        />
      )}

      {modalAsignacion && (
        <ReasignarModal
          viaje={viaje}
          asignacion={modalAsignacion.asignacion}
          onClose={() => setModalAsignacion(null)}
          onSaved={handleAsignacionSaved}
        />
      )}
    </>
  );
}
