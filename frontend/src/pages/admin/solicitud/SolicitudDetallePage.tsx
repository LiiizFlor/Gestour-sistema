import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { AlertCircle, ArrowUpRight, Loader2, UserRound, UserX } from "lucide-react";
import { calcularSaldoPendiente } from "@gestour/shared";
import * as solicitudesApi from "../../../api/solicitudes";
import { ApiError } from "../../../api/client";
import { PasajeroDetalle, SolicitudDetalle } from "../../../types/solicitud";
import { formatFecha } from "../../../utils/dates";
import { formatMonto } from "../../../utils/montos";
import { formatDuracion } from "../../../utils/duracion";
import { useToast } from "../../../hooks/useToast";
import { Breadcrumb } from "../../../components/Breadcrumb";
import { ConfirmDialog } from "../../../components/ConfirmDialog";
import { EstadoSolicitudBadge } from "./EstadoSolicitudBadge";
import { OrigenBadge } from "./OrigenBadge";
import { ESTADO_LABELS, MODALIDAD_LABELS, MOTIVO_CANCELACION_LABELS } from "./solicitud.labels";
import { ESTADO_VIAJE_LABELS } from "../viaje/viaje.labels";
import { CotizarModal } from "./CotizarModal";
import { CancelarModal } from "./CancelarModal";
import { ConfirmarPagoModal } from "./ConfirmarPagoModal";

const TIPO_PAGO_LABELS = { SENIA: "Seña", SALDO: "Saldo", PAGO_TOTAL: "Pago total" } as const;

function formatFechaHora(value: string): string {
  return new Date(value).toLocaleString("es-AR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

type ModalState = "cotizar" | "cancelar" | "confirmar" | null;

export function SolicitudDetallePage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [solicitud, setSolicitud] = useState<SolicitudDetalle | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [modal, setModal] = useState<ModalState>(null);

  const [pasajeroABajar, setPasajeroABajar] = useState<PasajeroDetalle | null>(null);
  const [isBajandoPasajero, setIsBajandoPasajero] = useState(false);
  const [errorBajaPasajero, setErrorBajaPasajero] = useState<string | null>(null);

  const fetchSolicitud = useCallback(async () => {
    if (!id) return;
    setIsLoading(true);
    setLoadError(null);
    try {
      const { solicitud: cargada } = await solicitudesApi.getSolicitud(id);
      setSolicitud(cargada);
    } catch (err) {
      setLoadError(
        err instanceof ApiError ? err.message : "No se pudo cargar la solicitud",
      );
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchSolicitud();
  }, [fetchSolicitud]);

  function handleSaved(actualizada: SolicitudDetalle) {
    setSolicitud(actualizada);
    setModal(null);
  }

  async function handleConfirmarBajaPasajero() {
    if (!pasajeroABajar || !solicitud) return;

    setIsBajandoPasajero(true);
    setErrorBajaPasajero(null);
    try {
      const { solicitud: actualizada } = await solicitudesApi.darDeBajaPasajero(
        solicitud.id,
        pasajeroABajar.id,
      );
      setSolicitud(actualizada);
      showToast({
        title: "Pasajero dado de baja",
        description: `${pasajeroABajar.nombre} ${pasajeroABajar.apellido} ya no viaja en esta solicitud.`,
      });
      setPasajeroABajar(null);
    } catch (err) {
      setErrorBajaPasajero(
        err instanceof ApiError ? err.message : "No se pudo dar de baja al pasajero",
      );
    } finally {
      setIsBajandoPasajero(false);
    }
  }

  if (isLoading) {
    return (
      <div className="flex flex-col items-center gap-2 py-24 text-gray-500">
        <Loader2 size={24} className="animate-spin" aria-hidden="true" />
        <p className="text-sm">Cargando solicitud...</p>
      </div>
    );
  }

  if (loadError || !solicitud) {
    return (
      <div className="flex flex-col items-center gap-3 py-24 text-center">
        <AlertCircle size={28} className="text-red-500" aria-hidden="true" />
        <p className="text-sm text-gray-600">{loadError ?? "Solicitud no encontrada"}</p>
        <Link
          to="/panel/solicitudes"
          className="mt-2 h-10 rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 outline-none transition-colors hover:bg-gray-50 focus-visible:ring-2 focus-visible:ring-gray-900"
        >
          Volver a solicitudes
        </Link>
      </div>
    );
  }

  const puedeCotizar = solicitud.estado === "PENDIENTE";
  const puedeSenar = solicitud.estado === "COTIZADA";
  const puedeConfirmar = solicitud.estado === "SENIADA";
  const puedeCancelar = solicitud.estado !== "CANCELADA" && solicitud.estado !== "CONFIRMADA";
  const puedeEditar = solicitud.estado === "PENDIENTE" || solicitud.estado === "COTIZADA";
  const puedeDarBajaPasajeros = solicitud.estado === "SENIADA" || solicitud.estado === "CONFIRMADA";
  const pasajerosActivos = solicitud.pasajeros.filter((p) => p.viaja).length;

  const montoSenia = solicitud.pagos.find((pago) => pago.tipo === "SENIA")?.monto ?? null;
  // Saldo pendiente = monto cotizado − todos los pagos registrados (seña,
  // saldo o pago total). Solo tiene sentido una vez que hubo algún pago.
  const saldoPendiente =
    solicitud.pagos.length > 0 && solicitud.montoCotizado !== null
      ? calcularSaldoPendiente(
          Number(solicitud.montoCotizado),
          solicitud.pagos.map((pago) => Number(pago.monto)),
        ).toFixed(2)
      : null;

  return (
    <>
      <Breadcrumb
        items={[
          { label: "Panel", to: "/panel" },
          { label: "Solicitudes", to: "/panel/solicitudes" },
          { label: solicitud.codigo },
        ]}
      />

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <h1 className="text-xl font-semibold text-gray-900 sm:text-2xl">{solicitud.codigo}</h1>
          <EstadoSolicitudBadge estado={solicitud.estado} large />
        </div>

        {(puedeCotizar || puedeSenar || puedeConfirmar || puedeCancelar || puedeEditar) && (
          <div className="flex gap-3">
            {puedeEditar && (
              <button
                type="button"
                onClick={() => navigate(`/panel/solicitudes/${solicitud.id}/editar`)}
                className="h-11 rounded-lg border border-gray-300 px-4 text-sm font-medium text-gray-700 outline-none transition-colors hover:bg-gray-50 focus-visible:ring-2 focus-visible:ring-gray-900"
              >
                Editar
              </button>
            )}
            {puedeCotizar && (
              <button
                type="button"
                onClick={() => setModal("cotizar")}
                className="flex h-11 items-center justify-center gap-2 rounded-lg bg-orange-500 px-4 text-sm font-medium text-white outline-none transition-colors hover:bg-orange-600 focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-2"
              >
                Cotizar
              </button>
            )}
            {puedeSenar && (
              <button
                type="button"
                onClick={() => navigate(`/panel/solicitudes/${solicitud.id}/senar`)}
                className="flex h-11 items-center justify-center gap-2 rounded-lg bg-orange-500 px-4 text-sm font-medium text-white outline-none transition-colors hover:bg-orange-600 focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-2"
              >
                Registrar seña
              </button>
            )}
            {puedeSenar && (
              <button
                type="button"
                onClick={() => navigate(`/panel/solicitudes/${solicitud.id}/pago-total`)}
                className="h-11 rounded-lg border border-gray-300 px-4 text-sm font-medium text-gray-700 outline-none transition-colors hover:bg-gray-50 focus-visible:ring-2 focus-visible:ring-gray-900"
              >
                Registrar pago total
              </button>
            )}
            {puedeConfirmar && (
              <button
                type="button"
                onClick={() => setModal("confirmar")}
                className="flex h-11 items-center justify-center gap-2 rounded-lg bg-orange-500 px-4 text-sm font-medium text-white outline-none transition-colors hover:bg-orange-600 focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-2"
              >
                Registrar pago del saldo
              </button>
            )}
            {puedeCancelar && (
              <button
                type="button"
                onClick={() => setModal("cancelar")}
                className="h-11 rounded-lg border border-gray-300 px-4 text-sm font-medium text-gray-700 outline-none transition-colors hover:bg-gray-50 focus-visible:ring-2 focus-visible:ring-gray-900"
              >
                Cancelar
              </button>
            )}
          </div>
        )}
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-gray-200 bg-white">
          <div className="border-b border-gray-100 px-5 py-4">
            <h2 className="text-sm font-semibold text-gray-900">Servicio y fecha</h2>
          </div>
          <dl className="grid grid-cols-2 gap-x-4 gap-y-3 px-5 py-4 text-sm">
            <dt className="text-gray-400">Servicio</dt>
            <dd className="text-gray-900">{solicitud.servicio.nombre}</dd>
            <dt className="text-gray-400">Duración</dt>
            <dd className="text-gray-900">{formatDuracion(solicitud.servicio.duracionMinutos)}</dd>
            <dt className="text-gray-400">Fecha tentativa</dt>
            <dd className="text-gray-900">{formatFecha(solicitud.fechaTentativa)}</dd>
            <dt className="text-gray-400">Cantidad de pasajeros</dt>
            <dd className="text-gray-900">{solicitud.cantidadPasajeros}</dd>
            <dt className="text-gray-400">Modalidad solicitada</dt>
            <dd className="text-gray-900">
              {solicitud.modalidad ? MODALIDAD_LABELS[solicitud.modalidad] : "—"}
            </dd>
            <dt className="text-gray-400">Origen</dt>
            <dd>
              <OrigenBadge origen={solicitud.origen} />
            </dd>
            {solicitud.montoCotizado && (
              <>
                <dt className="text-gray-400">Monto cotizado</dt>
                <dd className="text-gray-900">{formatMonto(solicitud.montoCotizado)}</dd>
              </>
            )}
            {montoSenia !== null && (
              <>
                <dt className="text-gray-400">Monto de la seña</dt>
                <dd className="text-gray-900">{formatMonto(montoSenia)}</dd>
              </>
            )}
            {saldoPendiente !== null && (
              <>
                <dt className="text-gray-400">Saldo pendiente</dt>
                <dd className="text-gray-900">{formatMonto(saldoPendiente)}</dd>
              </>
            )}
            {solicitud.motivoCancelacion && (
              <>
                <dt className="text-gray-400">Motivo de cancelación</dt>
                <dd className="text-gray-900">
                  {MOTIVO_CANCELACION_LABELS[solicitud.motivoCancelacion]}
                </dd>
              </>
            )}
          </dl>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white">
          <div className="border-b border-gray-100 px-5 py-4">
            <h2 className="text-sm font-semibold text-gray-900">Historial de estados</h2>
          </div>
          <ol className="space-y-4 px-5 py-4">
            {solicitud.historial.map((entrada) => (
              <li key={entrada.id} className="flex gap-3 text-sm">
                <div className="mt-1 h-2 w-2 flex-shrink-0 rounded-full bg-orange-500" />
                <div>
                  <p className="font-medium text-gray-900">{ESTADO_LABELS[entrada.estado]}</p>
                  <p className="text-gray-500">
                    {formatFechaHora(entrada.createdAt)} ·{" "}
                    {entrada.usuario
                      ? `${entrada.usuario.nombre} ${entrada.usuario.apellido}`
                      : "El turista"}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>

      {solicitud.pagos.length > 0 && (
        <div className="mt-6 rounded-xl border border-gray-200 bg-white">
          <div className="border-b border-gray-100 px-5 py-4">
            <h2 className="text-sm font-semibold text-gray-900">Pagos</h2>
          </div>
          <ul className="divide-y divide-gray-200">
            {solicitud.pagos.map((pago) => (
              <li
                key={pago.id}
                className="flex items-center justify-between px-5 py-3 text-sm"
              >
                <span className="text-gray-900">{TIPO_PAGO_LABELS[pago.tipo]}</span>
                <span className="text-gray-500">{formatFecha(pago.fecha)}</span>
                <span className="font-medium text-gray-900">{formatMonto(pago.monto)}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {solicitud.viaje && (
        <div className="mt-6 rounded-xl border border-gray-200 bg-white">
          <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
            <h2 className="text-sm font-semibold text-gray-900">Viaje asignado</h2>
            <Link
              to={`/panel/viajes/${solicitud.viaje.id}`}
              className="flex items-center gap-1 text-sm font-medium text-orange-700 outline-none transition-colors hover:text-orange-800 focus-visible:ring-2 focus-visible:ring-orange-500"
            >
              Ver viaje
              <ArrowUpRight size={14} aria-hidden="true" />
            </Link>
          </div>
          <dl className="grid grid-cols-2 gap-x-4 gap-y-3 px-5 py-4 text-sm">
            <dt className="text-gray-400">Fecha</dt>
            <dd className="text-gray-900">{formatFecha(solicitud.viaje.fecha)}</dd>
            <dt className="text-gray-400">Estado del viaje</dt>
            <dd className="text-gray-900">{ESTADO_VIAJE_LABELS[solicitud.viaje.estado]}</dd>
            <dt className="text-gray-400">Modalidad</dt>
            <dd className="text-gray-900">
              {solicitud.viaje.modalidad === "PRIVADA" ? "Privada" : "Compartida"}
            </dd>
          </dl>

          {solicitud.viaje.asignaciones.length > 0 ? (
            <ul className="divide-y divide-gray-200 border-t border-gray-100">
              {solicitud.viaje.asignaciones.map((asignacion) => (
                <li key={asignacion.id} className="px-5 py-3 text-sm text-gray-900">
                  {asignacion.vehiculo.dominio} — {asignacion.vehiculo.marca}{" "}
                  {asignacion.vehiculo.modelo} · Guía: {asignacion.conductor.apellido},{" "}
                  {asignacion.conductor.nombre}
                </li>
              ))}
            </ul>
          ) : (
            <p className="border-t border-gray-100 px-5 py-3 text-sm text-gray-500">
              Todavía no tiene vehículo ni guía asignado.
            </p>
          )}
        </div>
      )}

      <div className="mt-6 rounded-xl border border-gray-200 bg-white">
        <div className="border-b border-gray-100 px-5 py-4">
          <h2 className="text-sm font-semibold text-gray-900">Pasajeros</h2>
        </div>

        <ul className="divide-y divide-gray-200">
          {solicitud.pasajeros.map((pasajero) => {
            const puedeBajarEstePasajero =
              puedeDarBajaPasajeros && pasajero.viaja && pasajerosActivos > 1;

            return (
              <li
                key={pasajero.id}
                className={`flex flex-col gap-2 px-5 py-4 sm:flex-row sm:items-start sm:justify-between ${
                  pasajero.viaja ? "" : "opacity-60"
                }`}
              >
                <div className="flex items-start gap-3">
                  <UserRound size={18} className="mt-0.5 flex-shrink-0 text-gray-400" aria-hidden="true" />
                  <div>
                    <p className="text-sm font-medium text-gray-900">
                      {pasajero.apellido}, {pasajero.nombre}
                      {pasajero.esTitular && (
                        <span className="ml-2 inline-flex items-center rounded-full bg-orange-50 px-2.5 py-0.5 text-xs font-medium text-orange-700">
                          Titular
                        </span>
                      )}
                      {!pasajero.viaja && (
                        <span className="ml-2 inline-flex items-center rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-500">
                          No viaja
                        </span>
                      )}
                    </p>
                    <p className="text-sm text-gray-500">
                      DNI {pasajero.dni} · Nacido/a el {formatFecha(pasajero.fechaNacimiento)}
                    </p>
                    <p className="text-sm text-gray-500">
                      Nacionalidad {pasajero.nacionalidadPais.nombre} · Reside en{" "}
                      {pasajero.residenciaProvincia
                        ? `${pasajero.residenciaProvincia.nombre}, ${pasajero.residenciaPais.nombre}`
                        : pasajero.residenciaPais.nombre}
                    </p>
                    {pasajero.esTitular && (
                      <p className="text-sm text-gray-500">
                        {pasajero.telefono} · {pasajero.email}
                      </p>
                    )}
                  </div>
                </div>

                {puedeBajarEstePasajero && (
                  <button
                    type="button"
                    onClick={() => setPasajeroABajar(pasajero)}
                    className="flex h-9 flex-shrink-0 items-center gap-1.5 self-start rounded-lg border border-gray-300 px-3 text-sm font-medium text-red-600 outline-none transition-colors hover:bg-red-50 focus-visible:ring-2 focus-visible:ring-gray-900"
                  >
                    <UserX size={15} aria-hidden="true" />
                    Dar de baja
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      </div>

      {modal === "cotizar" && (
        <CotizarModal solicitud={solicitud} onClose={() => setModal(null)} onSaved={handleSaved} />
      )}
      {modal === "cancelar" && (
        <CancelarModal solicitud={solicitud} onClose={() => setModal(null)} onSaved={handleSaved} />
      )}
      {modal === "confirmar" && (
        <ConfirmarPagoModal
          solicitud={solicitud}
          onClose={() => setModal(null)}
          onSaved={handleSaved}
        />
      )}

      {pasajeroABajar && (
        <ConfirmDialog
          title="Dar de baja pasajero"
          description={`¿Confirmás dar de baja a ${pasajeroABajar.nombre} ${pasajeroABajar.apellido}? Va a dejar de contar como pasajero que viaja en esta solicitud.`}
          confirmLabel="Dar de baja"
          destructive
          isLoading={isBajandoPasajero}
          error={errorBajaPasajero}
          onConfirm={handleConfirmarBajaPasajero}
          onCancel={() => {
            setPasajeroABajar(null);
            setErrorBajaPasajero(null);
          }}
        />
      )}
    </>
  );
}
