import { FormEvent, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { AlertCircle, Info, Loader2 } from "lucide-react";
import * as solicitudesApi from "../../../api/solicitudes";
import * as viajesApi from "../../../api/viajes";
import { ApiError } from "../../../api/client";
import { SolicitudDetalle } from "../../../types/solicitud";
import { ViajeCompartidoDisponible } from "../../../types/viaje";
import { Vehiculo } from "../../../types/vehiculo";
import { Conductor } from "../../../types/conductor";
import { useToast } from "../../../hooks/useToast";
import { Breadcrumb } from "../../../components/Breadcrumb";
import { formatFecha } from "../../../utils/dates";
import { formatMonto } from "../../../utils/montos";
import {
  fechaLocal,
  hoyLocal,
  MENSAJE_FECHA_ANTERIOR_COTIZACION,
  validarFechaTransferencia,
} from "@gestour/shared";
import { FormField, inputClassName } from "../servicio/FormField";
import { nombreTitular } from "./solicitud.labels";

type SeleccionViaje = string | "nuevo" | null;

/**
 * "senia": la solicitud cotizada pasa a Señada con un pago parcial.
 * "pago-total": pasa directo a Confirmada porque el turista paga todo.
 * El viaje y la asignación se eligen igual en los dos casos.
 */
export type ModoPagoInicial = "senia" | "pago-total";

interface SolicitudSenarPageProps {
  modo?: ModoPagoInicial;
}

// Día calendario local en que la solicitud pasó a Cotizada.
function fechaCotizacion(solicitud: SolicitudDetalle): string | null {
  const entradas = solicitud.historial.filter((entrada) => entrada.estado === "COTIZADA");
  const ultima = entradas[entradas.length - 1];
  return ultima ? fechaLocal(new Date(ultima.createdAt)) : null;
}

export function SolicitudSenarPage({ modo = "senia" }: SolicitudSenarPageProps) {
  const esPagoTotal = modo === "pago-total";
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [solicitud, setSolicitud] = useState<SolicitudDetalle | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [montoSenia, setMontoSenia] = useState("");
  const [fechaPago, setFechaPago] = useState("");
  // En pago total la fecha se valida en tiempo real: el error aparece al
  // salir del campo y desaparece apenas el dato es válido.
  const [fechaPagoTocada, setFechaPagoTocada] = useState(false);

  const [compartidos, setCompartidos] = useState<ViajeCompartidoDisponible[]>([]);
  const [isLoadingCompartidos, setIsLoadingCompartidos] = useState(false);
  const [errorCompartidos, setErrorCompartidos] = useState<string | null>(null);
  const [seleccionViaje, setSeleccionViaje] = useState<SeleccionViaje>(null);

  const [vehiculos, setVehiculos] = useState<Vehiculo[]>([]);
  const [conductores, setConductores] = useState<Conductor[]>([]);
  const [isLoadingAsignacion, setIsLoadingAsignacion] = useState(false);
  const [errorAsignacion, setErrorAsignacion] = useState<string | null>(null);
  const [vehiculoId, setVehiculoId] = useState("");
  const [conductorId, setConductorId] = useState("");

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [generalError, setGeneralError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!id) return;
    setIsLoading(true);
    setLoadError(null);
    solicitudesApi
      .getSolicitud(id)
      .then(({ solicitud: cargada }) => {
        setSolicitud(cargada);
        if (esPagoTotal && cargada.montoCotizado !== null) {
          setMontoSenia(Number(cargada.montoCotizado).toFixed(2));
        }
      })
      .catch((err) => {
        setLoadError(err instanceof ApiError ? err.message : "No se pudo cargar la solicitud");
      })
      .finally(() => setIsLoading(false));
  }, [id, esPagoTotal]);

  function errorFechaPagoTotal(fecha: string): string | null {
    if (!solicitud) return null;
    return validarFechaTransferencia(fecha, {
      hoy: hoyLocal(),
      minima: fechaCotizacion(solicitud),
      mensajeMinima: MENSAJE_FECHA_ANTERIOR_COTIZACION,
    });
  }

  useEffect(() => {
    if (!solicitud || solicitud.modalidad !== "COMPARTIDA") return;

    setIsLoadingCompartidos(true);
    setErrorCompartidos(null);
    viajesApi
      .getCompartidosDisponibles({
        servicioId: solicitud.servicioId,
        fecha: solicitud.fechaTentativa,
        pasajeros: solicitud.cantidadPasajeros,
      })
      .then(({ viajes }) => setCompartidos(viajes))
      .catch((err) => {
        setErrorCompartidos(
          err instanceof ApiError ? err.message : "No se pudieron cargar los viajes disponibles",
        );
      })
      .finally(() => setIsLoadingCompartidos(false));
  }, [solicitud]);

  const necesitaAsignacion =
    !!solicitud && (solicitud.modalidad === "PRIVADA" || seleccionViaje === "nuevo");

  useEffect(() => {
    if (!solicitud || !necesitaAsignacion) return;

    setIsLoadingAsignacion(true);
    setErrorAsignacion(null);
    Promise.all([
      viajesApi.getVehiculosDisponibles(solicitud.fechaTentativa),
      viajesApi.getConductoresDisponibles(solicitud.fechaTentativa),
    ])
      .then(([{ vehiculos: v }, { conductores: c }]) => {
        setVehiculos(v);
        setConductores(c);
      })
      .catch((err) => {
        setErrorAsignacion(
          err instanceof ApiError ? err.message : "No se pudo cargar la disponibilidad",
        );
      })
      .finally(() => setIsLoadingAsignacion(false));
    // Solo cuando pasamos a necesitar la asignación (nueva selección o modalidad privada).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [solicitud, necesitaAsignacion]);

  function aplicarErrorBackend(field: string | undefined, message: string) {
    if (!field) {
      setGeneralError(message);
      return;
    }
    setFieldErrors((prev) => ({ ...prev, [field]: message }));
    setGeneralError(message);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!solicitud || isSubmitting) return;

    setFieldErrors({});
    setGeneralError(null);

    const monto = Number(montoSenia);
    const montoCotizado = Number(solicitud.montoCotizado);
    const errors: Record<string, string> = {};

    if (esPagoTotal) {
      setFechaPagoTocada(true);
      const errorFecha = errorFechaPagoTotal(fechaPago);
      if (errorFecha) {
        errors.fechaPago = errorFecha;
      }
    } else {
      if (!montoSenia.trim() || Number.isNaN(monto) || monto <= 0) {
        errors.montoSenia = "Ingresá un monto válido";
      } else if (monto > montoCotizado) {
        errors.montoSenia = "No puede superar el monto cotizado";
      }
      if (!fechaPago) {
        errors.fechaPago = "Ingresá la fecha de la transferencia";
      }
    }

    let viajeIdElegido: string | undefined;
    if (solicitud.modalidad === "COMPARTIDA") {
      if (!seleccionViaje) {
        errors.seleccionViaje = "Elegí un viaje existente o creá uno nuevo";
      } else if (seleccionViaje !== "nuevo") {
        viajeIdElegido = seleccionViaje;
      }
    }

    if ((vehiculoId && !conductorId) || (!vehiculoId && conductorId)) {
      errors.vehiculoId = "El vehículo y el guía se asignan juntos";
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    const camposViaje = viajeIdElegido
      ? { viajeId: viajeIdElegido }
      : vehiculoId && conductorId
        ? { vehiculoId, conductorId }
        : {};

    setIsSubmitting(true);
    try {
      if (esPagoTotal) {
        const { solicitud: actualizada } = await solicitudesApi.registrarPagoTotal(solicitud.id, {
          monto,
          fechaPago,
          ...camposViaje,
        });
        showToast({
          title: `Solicitud ${actualizada.codigo} confirmada`,
          description: `${nombreTitular(actualizada.pasajeros)} · Pago total: ${formatMonto(monto)}`,
        });
        navigate(`/panel/solicitudes/${actualizada.id}`);
      } else {
        const { solicitud: actualizada } = await solicitudesApi.senarSolicitud(solicitud.id, {
          montoSenia: monto,
          fechaPago,
          ...camposViaje,
        });
        showToast({
          title: `Solicitud ${actualizada.codigo} señada`,
          description: `${nombreTitular(actualizada.pasajeros)} · Monto señado: ${formatMonto(monto)}`,
        });
        navigate(`/panel/solicitudes/${actualizada.id}`);
      }
    } catch (err) {
      if (err instanceof ApiError) {
        aplicarErrorBackend(err.field, err.message);
      } else {
        setGeneralError(
          esPagoTotal
            ? "No se pudo registrar el pago total. Intentá nuevamente."
            : "No se pudo registrar la seña. Intentá nuevamente.",
        );
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  if (isLoading) {
    return (
      <div className="flex flex-col items-center gap-2 py-24 text-gray-500">
        <Loader2 size={24} className="animate-spin" aria-hidden="true" />
        <p className="text-sm">Cargando...</p>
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

  if (solicitud.estado !== "COTIZADA") {
    return (
      <div className="flex flex-col items-center gap-3 py-24 text-center">
        <AlertCircle size={28} className="text-amber-500" aria-hidden="true" />
        <p className="text-sm text-gray-600">
          {esPagoTotal
            ? "Solo se puede registrar el pago total de una solicitud cotizada."
            : "Solo se puede registrar la seña de una solicitud cotizada."}
        </p>
        <Link
          to={`/panel/solicitudes/${solicitud.id}`}
          className="mt-2 h-10 rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 outline-none transition-colors hover:bg-gray-50 focus-visible:ring-2 focus-visible:ring-gray-900"
        >
          Volver al detalle
        </Link>
      </div>
    );
  }

  const montoCotizado = Number(solicitud.montoCotizado);
  const montoIngresado = Number(montoSenia);
  const saldo = esPagoTotal
    ? 0
    : montoCotizado - (Number.isNaN(montoIngresado) ? 0 : montoIngresado);
  // En pago total, el error en vivo (después de salir del campo) manda sobre
  // el del último envío, para que desaparezca apenas el dato es válido.
  const errorFechaPago = esPagoTotal
    ? fechaPagoTocada
      ? (errorFechaPagoTotal(fechaPago) ?? fieldErrors.fechaPago)
      : undefined
    : fieldErrors.fechaPago;

  return (
    <>
      <Breadcrumb
        items={[
          { label: "Panel", to: "/panel" },
          { label: "Solicitudes", to: "/panel/solicitudes" },
          { label: solicitud.codigo, to: `/panel/solicitudes/${solicitud.id}` },
          { label: esPagoTotal ? "Pago total" : "Señar" },
        ]}
      />

      <h1 className="text-xl font-semibold text-gray-900 sm:text-2xl">
        {esPagoTotal ? "Registrar pago total" : "Registrar seña"} — {solicitud.codigo}
      </h1>

      {generalError && (
        <div className="mt-6 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={16} className="mt-0.5 flex-shrink-0" aria-hidden="true" />
          {generalError}
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-6 space-y-6" noValidate>
        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <h2 className="text-sm font-semibold text-gray-900">Pago</h2>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField
              id="montoSenia"
              label={esPagoTotal ? "Monto del pago" : "Monto de la seña"}
              error={esPagoTotal ? fieldErrors.monto : fieldErrors.montoSenia}
            >
              <input
                id="montoSenia"
                type="number"
                min={0}
                step="0.01"
                value={montoSenia}
                readOnly={esPagoTotal}
                aria-readonly={esPagoTotal}
                onChange={(event) => {
                  if (esPagoTotal) return;
                  setMontoSenia(event.target.value);
                  setFieldErrors((prev) => ({ ...prev, montoSenia: "" }));
                }}
                className={`${inputClassName(
                  !!(esPagoTotal ? fieldErrors.monto : fieldErrors.montoSenia),
                )}${esPagoTotal ? " cursor-not-allowed bg-gray-50 text-gray-600" : ""}`}
              />
            </FormField>

            <FormField id="fechaPago" label="Fecha de transferencia" error={errorFechaPago}>
              <input
                id="fechaPago"
                type="date"
                max={hoyLocal()}
                value={fechaPago}
                onChange={(event) => {
                  setFechaPago(event.target.value);
                  setFieldErrors((prev) => ({ ...prev, fechaPago: "" }));
                }}
                onBlur={() => {
                  if (esPagoTotal) setFechaPagoTocada(true);
                }}
                className={inputClassName(!!errorFechaPago)}
              />
            </FormField>
          </div>

          <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-1.5 rounded-lg bg-gray-50 p-4 text-sm">
            <dt className="text-gray-500">Monto cotizado</dt>
            <dd className="text-gray-900">{formatMonto(solicitud.montoCotizado)}</dd>
            <dt className="text-gray-500">Saldo pendiente resultante</dt>
            <dd className="font-medium text-gray-900">{formatMonto(saldo.toFixed(2))}</dd>
          </dl>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <h2 className="text-sm font-semibold text-gray-900">Viaje</h2>

          {solicitud.modalidad === "PRIVADA" ? (
            <div className="mt-4 flex items-start gap-2 rounded-lg border border-orange-200 bg-orange-50 p-4 text-sm text-orange-700">
              <Info size={16} className="mt-0.5 flex-shrink-0" aria-hidden="true" />
              Se va a crear un viaje exclusivo para esta solicitud, con fecha{" "}
              {formatFecha(solicitud.fechaTentativa)}.
            </div>
          ) : (
            <div className="mt-4 space-y-3">
              {fieldErrors.seleccionViaje && (
                <p role="alert" className="text-xs text-red-600">
                  {fieldErrors.seleccionViaje}
                </p>
              )}

              {isLoadingCompartidos ? (
                <div className="flex items-center gap-2 py-6 text-gray-500">
                  <Loader2 size={18} className="animate-spin" aria-hidden="true" />
                  <p className="text-sm">Buscando viajes compartidos disponibles...</p>
                </div>
              ) : errorCompartidos ? (
                <p className="text-sm text-red-600">{errorCompartidos}</p>
              ) : (
                <>
                  {compartidos.map((viaje) => {
                    const deshabilitado = viaje.entra === false;
                    const seleccionado = seleccionViaje === viaje.id;
                    return (
                      <label
                        key={viaje.id}
                        className={`flex cursor-pointer items-center justify-between gap-3 rounded-lg border p-4 text-sm transition-colors ${
                          deshabilitado
                            ? "cursor-not-allowed border-gray-200 bg-gray-50 text-gray-400"
                            : seleccionado
                              ? "border-orange-500 bg-orange-50"
                              : "border-gray-200 hover:bg-gray-50"
                        }`}
                      >
                        <span className="flex items-center gap-3">
                          <input
                            type="radio"
                            name="seleccionViaje"
                            checked={seleccionado}
                            disabled={deshabilitado}
                            onChange={() => {
                              setSeleccionViaje(viaje.id);
                              setFieldErrors((prev) => ({ ...prev, seleccionViaje: "" }));
                            }}
                            className="h-4 w-4 border-gray-300 text-orange-500 focus-visible:ring-2 focus-visible:ring-gray-900"
                          />
                          <span className={deshabilitado ? "" : "text-gray-900"}>
                            Viaje compartido existente
                          </span>
                        </span>
                        <span>
                          {deshabilitado
                            ? "Sin lugar disponible"
                            : `${viaje.asientosLibres} asiento${viaje.asientosLibres === 1 ? "" : "s"} libre${viaje.asientosLibres === 1 ? "" : "s"} de ${viaje.capacidadTotal}`}
                        </span>
                      </label>
                    );
                  })}

                  <label
                    className={`flex cursor-pointer items-center gap-3 rounded-lg border p-4 text-sm transition-colors ${
                      seleccionViaje === "nuevo"
                        ? "border-orange-500 bg-orange-50"
                        : "border-gray-200 hover:bg-gray-50"
                    }`}
                  >
                    <input
                      type="radio"
                      name="seleccionViaje"
                      checked={seleccionViaje === "nuevo"}
                      onChange={() => {
                        setSeleccionViaje("nuevo");
                        setFieldErrors((prev) => ({ ...prev, seleccionViaje: "" }));
                      }}
                      className="h-4 w-4 border-gray-300 text-orange-500 focus-visible:ring-2 focus-visible:ring-gray-900"
                    />
                    <span className="text-gray-900">
                      Crear un viaje nuevo para esta fecha ({formatFecha(solicitud.fechaTentativa)})
                    </span>
                  </label>
                </>
              )}
            </div>
          )}
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <h2 className="text-sm font-semibold text-gray-900">Asignación</h2>

          {solicitud.modalidad === "COMPARTIDA" &&
          seleccionViaje &&
          seleccionViaje !== "nuevo" ? (
            <p className="mt-4 text-sm text-gray-600">
              Este viaje ya tiene vehículo y guía asignados.
            </p>
          ) : necesitaAsignacion ? (
            isLoadingAsignacion ? (
              <div className="mt-4 flex items-center gap-2 text-gray-500">
                <Loader2 size={18} className="animate-spin" aria-hidden="true" />
                <p className="text-sm">Buscando disponibilidad...</p>
              </div>
            ) : errorAsignacion ? (
              <p className="mt-4 text-sm text-red-600">{errorAsignacion}</p>
            ) : (
              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <FormField id="vehiculoId" label="Vehículo" error={fieldErrors.vehiculoId}>
                  <select
                    id="vehiculoId"
                    value={vehiculoId}
                    onChange={(event) => {
                      setVehiculoId(event.target.value);
                      setFieldErrors((prev) => ({ ...prev, vehiculoId: "" }));
                    }}
                    className={inputClassName(!!fieldErrors.vehiculoId)}
                  >
                    <option value="">Asignar después</option>
                    {vehiculos.map((vehiculo) => (
                      <option key={vehiculo.id} value={vehiculo.id}>
                        {vehiculo.dominio} — {vehiculo.marca} {vehiculo.modelo}
                      </option>
                    ))}
                  </select>
                </FormField>

                <FormField id="conductorId" label="Guía">
                  <select
                    id="conductorId"
                    value={conductorId}
                    onChange={(event) => {
                      setConductorId(event.target.value);
                      setFieldErrors((prev) => ({ ...prev, vehiculoId: "" }));
                    }}
                    className={inputClassName(false)}
                  >
                    <option value="">Asignar después</option>
                    {conductores.map((conductor) => (
                      <option key={conductor.id} value={conductor.id}>
                        {conductor.apellido}, {conductor.nombre}
                      </option>
                    ))}
                  </select>
                </FormField>
              </div>
            )
          ) : (
            <p className="mt-4 text-sm text-gray-500">
              Seleccioná una opción de viaje para continuar.
            </p>
          )}
        </div>

        <div className="flex justify-end gap-3">
          <button
            type="button"
            onClick={() => navigate(`/panel/solicitudes/${solicitud.id}`)}
            disabled={isSubmitting}
            className="h-11 rounded-lg border border-gray-300 px-4 text-sm font-medium text-gray-700 outline-none transition-colors hover:bg-gray-50 focus-visible:ring-2 focus-visible:ring-gray-900 disabled:opacity-50"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="flex h-11 items-center gap-2 rounded-lg bg-orange-500 px-4 text-sm font-medium text-white outline-none transition-colors hover:bg-orange-600 focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSubmitting && <Loader2 size={16} className="animate-spin" aria-hidden="true" />}
            {esPagoTotal ? "Confirmar pago" : "Confirmar seña"}
          </button>
        </div>
      </form>
    </>
  );
}
