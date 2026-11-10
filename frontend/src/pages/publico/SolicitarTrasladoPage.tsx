import { FormEvent, useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { AlertCircle, Loader2, Users } from "lucide-react";
import { getServicioPublico } from "../../api/serviciosPublicos";
import { listPaisesPublicos, listProvinciasPublicas } from "../../api/paisesPublicos";
import { crearSolicitudPublica } from "../../api/solicitudesPublicas";
import { ApiError } from "../../api/client";
import { hoyLocal } from "@gestour/shared";
import { ServicioDetalle } from "../../types/servicio";
import { Pais, Provincia } from "../../types/pais";
import { SolicitudPublicaCreada } from "../../types/solicitud";
import { formatDuracion } from "../../utils/duracion";
import { urlImagen } from "../../utils/imagenes";
import { buildWhatsappUrl } from "../../utils/whatsapp";
import { FormularioReserva, useValidacionReserva } from "../../hooks/useValidacionReserva";
import { crearPasajeroVacio, PasajeroCampos, PasajeroFormState } from "./PasajeroCampos";
import { AcompanantesEditor } from "./AcompanantesEditor";
import { DatosViajeCampos, DatosViajeValores } from "./DatosViajeCampos";
import { ImageOff } from "lucide-react";

const DATOS_VIAJE_INICIALES: DatosViajeValores = {
  fechaTentativa: "",
  fechaTentativaIncompleta: false,
  cantidadPasajeros: "1",
  modalidad: "",
};

export function SolicitarTrasladoPage() {
  const { id } = useParams<{ id: string }>();

  const [servicio, setServicio] = useState<ServicioDetalle | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorCarga, setErrorCarga] = useState<string | null>(null);

  const [paises, setPaises] = useState<Pais[]>([]);
  const [provinciasPorPais, setProvinciasPorPais] = useState<Record<string, Provincia[]>>({});
  const provinciasSolicitadas = useMemo(() => new Set<string>(), []);

  const [datosViaje, setDatosViaje] = useState<DatosViajeValores>(DATOS_VIAJE_INICIALES);
  const [titular, setTitular] = useState<PasajeroFormState>(() => crearPasajeroVacio(true));
  const [acompanantes, setAcompanantes] = useState<PasajeroFormState[]>([]);

  const [errorGeneral, setErrorGeneral] = useState<string | null>(null);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [solicitudCreada, setSolicitudCreada] = useState<SolicitudPublicaCreada | null>(null);

  useEffect(() => {
    if (!id) return;
    cargar(id);
  }, [id]);

  async function cargar(servicioId: string) {
    setIsLoading(true);
    setErrorCarga(null);
    try {
      const [{ servicio: detalle }, { paises: listaPaises }] = await Promise.all([
        getServicioPublico(servicioId),
        listPaisesPublicos(),
      ]);
      setServicio(detalle);
      setPaises(listaPaises);
    } catch (err) {
      setErrorCarga(
        err instanceof ApiError ? err.message : "No se pudo cargar la información del traslado",
      );
    } finally {
      setIsLoading(false);
    }
  }

  function asegurarProvincias(paisId: string) {
    if (!paisId || provinciasSolicitadas.has(paisId)) return;
    provinciasSolicitadas.add(paisId);
    listProvinciasPublicas(paisId)
      .then(({ provincias }) => {
        setProvinciasPorPais((prev) => ({ ...prev, [paisId]: provincias }));
      })
      .catch(() => {
        provinciasSolicitadas.delete(paisId);
      });
  }

  const argentinaId = paises.find((pais) => pais.nombre === "Argentina")?.id ?? null;
  const form = useMemo<FormularioReserva>(
    () => ({ servicioId: id ?? "", ...datosViaje, titular, acompanantes }),
    [id, datosViaje, titular, acompanantes],
  );
  const validacion = useValidacionReserva(form, argentinaId);

  const cantidadDeclarada = Number(datosViaje.cantidadPasajeros) || 0;
  const cantidadQueViajan = (titular.viaja ? 1 : 0) + acompanantes.length;
  const coincideCantidad = cantidadDeclarada > 0 && cantidadQueViajan === cantidadDeclarada;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!servicio || !validacion.esValido || isSubmitting) return;
    setErrorGeneral(null);
    setIsSubmitting(true);
    try {
      const { solicitud } = await crearSolicitudPublica(validacion.payload);
      setSolicitudCreada(solicitud);
    } catch (err) {
      if (err instanceof ApiError) {
        const fields = err.fields ?? (err.field ? { [err.field]: err.message } : null);
        const sinCampo = fields ? validacion.aplicarErroresServidor(fields) : [err.message];
        setErrorGeneral(sinCampo[0] ?? "Revisá los datos marcados en el formulario.");
      } else {
        setErrorGeneral("No se pudo enviar la solicitud. Probá de nuevo en unos minutos.");
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  // ── Loading ──
  if (isLoading) {
    return (
      <div className="mx-auto max-w-3xl animate-pulse px-6 pt-28 sm:px-10">
        <div className="h-4 w-32 rounded bg-surface-container" />
        <div className="mt-6 h-24 rounded-xl bg-surface-container" />
        <div className="mt-8 h-64 rounded-xl bg-surface-container-low" />
      </div>
    );
  }

  // ── Error carga ──
  if (errorCarga || !servicio || !id) {
    return (
      <div className="mx-auto flex max-w-3xl flex-col items-center gap-3 px-6 pb-24 pt-32 text-center sm:px-10">
        <AlertCircle size={28} className="text-error" aria-hidden="true" />
        <p className="font-body-sm text-body-sm text-on-surface-variant">
          {errorCarga ?? "No se encontró el traslado"}
        </p>
        <Link
          to="/"
          className="mt-2 h-10 rounded-lg border border-outline-variant/60 px-4 py-2 font-body-sm text-body-sm text-on-surface hover:bg-surface-container transition-colors"
        >
          Volver al catálogo
        </Link>
      </div>
    );
  }

  // ── Éxito ──
  if (solicitudCreada) {
    const mensajeWhatsapp = `Hola! Envié la solicitud ${solicitudCreada.codigo} para el traslado "${servicio.nombre}". Quería confirmar los detalles.`;
    return (
      <div className="mx-auto flex max-w-xl flex-col items-center px-6 pb-24 pt-28 text-center sm:px-10">
        <div className="w-20 h-20 rounded-full bg-primary-fixed flex items-center justify-center mb-6">
          <span className="material-symbols-outlined text-primary text-[40px]" style={{ fontVariationSettings: "'FILL' 1" }}>check_circle</span>
        </div>
        <h1 className="font-headline-md text-headline-md text-primary">¡Solicitud enviada!</h1>
        <p className="mt-3 font-body-md text-body-md text-on-surface-variant">
          Tu código de solicitud es{" "}
          <span className="font-semibold text-primary">{solicitudCreada.codigo}</span>. Guardalo
          para hacer referencia si nos escribís.
        </p>
        <p className="mt-2 font-body-sm text-body-sm text-on-surface-variant">
          La agencia te va a contactar por WhatsApp para confirmar disponibilidad y precio.
        </p>

        {/* Resumen del traslado */}
        <div className="mt-6 w-full bg-surface-container-low rounded-xl border border-outline-variant/40 p-5 text-left">
          <div className="flex items-center gap-2 mb-3">
            <span className="material-symbols-outlined text-secondary text-[20px]">directions_car</span>
            <span className="font-title-md text-title-md text-primary">{servicio.nombre}</span>
          </div>
          <div className="flex items-center gap-2 font-body-sm text-body-sm text-on-surface-variant">
            <span className="material-symbols-outlined text-[16px]">place</span>
            {servicio.origen.nombre} → {servicio.destino.nombre}
          </div>
        </div>

        <a
          href={buildWhatsappUrl(mensajeWhatsapp)}
          target="_blank"
          rel="noreferrer"
          className="mt-8 flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#25D366] hover:bg-[#1DA851] text-white font-title-md text-title-md transition-colors shadow-sm"
        >
          <span className="material-symbols-outlined text-[20px]">chat</span>
          Escribir por WhatsApp
        </a>

        <Link
          to={`/traslados/${id}`}
          className="mt-3 flex h-11 w-full items-center justify-center gap-2 rounded-lg border border-outline-variant/60 font-body-sm text-body-sm text-on-surface hover:bg-surface-container transition-colors"
        >
          Volver al traslado
        </Link>
      </div>
    );
  }

  const portada = servicio.imagenes[0];

  return (
    <div className="bg-background text-on-background mx-auto max-w-3xl px-6 pb-24 pt-28 sm:px-10">

      {/* Volver */}
      <Link
        to={`/traslados/${id}`}
        className="inline-flex items-center gap-1.5 font-body-sm text-body-sm text-on-surface-variant hover:text-primary transition-colors mb-6"
      >
        <span className="material-symbols-outlined text-[18px]">arrow_back</span>
        Volver al traslado
      </Link>

      <h1 className="font-headline-md text-headline-md text-primary">Solicitar reserva</h1>
      <p className="font-body-md text-body-md text-on-surface-variant mt-1">
        Completá los datos y te contactamos para confirmar disponibilidad y precio.
      </p>

      {/* Card del traslado */}
      <div className="mt-6 flex items-center gap-4 rounded-xl border border-outline-variant/50 bg-surface-container-lowest p-4 shadow-sm">
        <div className="h-16 w-16 flex-shrink-0 overflow-hidden rounded-lg bg-surface-container">
          {portada ? (
            <img src={urlImagen(portada.rutaArchivo)} alt="" className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-outline-variant">
              <ImageOff size={20} aria-hidden="true" />
            </div>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <p className="font-title-md text-title-md text-primary truncate">{servicio.nombre}</p>
          <p className="font-body-sm text-body-sm text-on-surface-variant truncate mt-0.5 flex items-center gap-1">
            <span className="material-symbols-outlined text-[14px]">place</span>
            {servicio.origen.nombre} → {servicio.destino.nombre}
          </p>
          <p className="font-body-sm text-body-sm text-secondary mt-1 inline-flex items-center gap-1">
            <span className="material-symbols-outlined text-[14px]">schedule</span>
            {formatDuracion(servicio.duracionMinutos)}
          </p>
        </div>
        <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-[#FEF3EB] text-secondary flex items-center justify-center">
          <span className="material-symbols-outlined text-[22px]">directions_car</span>
        </div>
      </div>

      {/* Error general */}
      {errorGeneral && (
        <div className="mt-6 flex items-start gap-2 rounded-lg border border-error-container bg-error-container/30 p-4 font-body-sm text-body-sm text-error">
          <AlertCircle size={16} className="mt-0.5 flex-shrink-0" aria-hidden="true" />
          {errorGeneral}
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-8 space-y-10" noValidate>

        {/* Datos del viaje */}
        <section className="rounded-xl border border-outline-variant/40 bg-surface-container-lowest p-6 shadow-sm">
          <div className="flex items-center gap-2 mb-5">
            <span className="material-symbols-outlined text-secondary text-[22px]">calendar_month</span>
            <h2 className="font-title-lg text-title-lg text-primary">Datos del viaje</h2>
          </div>
          <DatosViajeCampos
            valores={datosViaje}
            onChange={setDatosViaje}
            errorDe={validacion.errorDe}
            onBlurCampo={validacion.tocar}
          />
          <p className="mt-3 font-body-sm text-body-sm text-on-surface-variant">
            La fecha es tentativa: la agencia te va a contactar por WhatsApp para confirmar disponibilidad y precio.
          </p>
        </section>

        {/* Datos del titular */}
        <section className="rounded-xl border border-outline-variant/40 bg-surface-container-lowest p-6 shadow-sm">
          <div className="flex items-center gap-2 mb-5">
            <span className="material-symbols-outlined text-secondary text-[22px]">person</span>
            <h2 className="font-title-lg text-title-lg text-primary">Datos del titular</h2>
          </div>
          <PasajeroCampos
            idPrefix="titular"
            valores={titular}
            errores={validacion.erroresPasajero("titular")}
            onChange={setTitular}
            onBlurCampo={(campo) => validacion.tocar(`titular.${campo}`)}
            paises={paises}
            provinciasDelPais={provinciasPorPais[titular.residenciaPaisId]}
            onNecesitaProvincias={asegurarProvincias}
            mostrarContacto
            fechaMaximaNacimiento={hoyLocal()}
          />
          <label className="mt-4 flex items-center gap-2 font-body-sm text-body-sm text-on-surface cursor-pointer">
            <input
              type="checkbox"
              checked={titular.viaja}
              onChange={(e) => setTitular({ ...titular, viaja: e.target.checked })}
              aria-describedby={validacion.errorDe("titular.viaja") ? "titular-viaja-error" : undefined}
              className="h-4 w-4 rounded border-outline-variant text-primary focus-visible:ring-2 focus-visible:ring-primary"
            />
            El titular viaja
          </label>
          {validacion.errorDe("titular.viaja") && (
            <p id="titular-viaja-error" role="alert" className="mt-1.5 text-xs text-red-600">
              {validacion.errorDe("titular.viaja")}
            </p>
          )}
        </section>

        {/* Acompañantes */}
        <section className="rounded-xl border border-outline-variant/40 bg-surface-container-lowest p-6 shadow-sm">
          <div className="flex items-center gap-2 mb-5">
            <span className="material-symbols-outlined text-secondary text-[22px]">group</span>
            <h2 className="font-title-lg text-title-lg text-primary">Acompañantes</h2>
          </div>
          <AcompanantesEditor
            acompanantes={acompanantes}
            onChange={setAcompanantes}
            errores={acompanantes.map((_, i) => validacion.erroresPasajero(`acompanantes.${i}`))}
            onBlurCampo={(index, campo) => validacion.tocar(`acompanantes.${index}.${campo}`)}
            maximo={validacion.maximoAcompanantes}
            paises={paises}
            provinciasPorPais={provinciasPorPais}
            onNecesitaProvincias={asegurarProvincias}
            fechaMaximaNacimiento={hoyLocal()}
          />
          {validacion.errorDe("acompanantes") && (
            <p role="alert" className="mt-2 text-xs text-red-600">
              {validacion.errorDe("acompanantes")}
            </p>
          )}
        </section>

        {/* Indicador de cantidad */}
        <div className={`flex items-center gap-3 rounded-xl border p-4 font-body-sm text-body-sm ${
          coincideCantidad
            ? "border-primary-fixed bg-primary-fixed/40 text-primary"
            : "border-[#FEF3EB] bg-[#FEF3EB] text-secondary"
        }`}>
          <Users size={16} className="flex-shrink-0" aria-hidden="true" />
          {coincideCantidad
            ? `Cargaste ${cantidadQueViajan} de ${cantidadDeclarada} pasajeros.`
            : `Cargaste ${cantidadQueViajan} pasajero${cantidadQueViajan === 1 ? "" : "s"}, pero declaraste ${cantidadDeclarada || 0}. Ajustá la cantidad o los pasajeros para que coincidan.`}
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={!validacion.esValido || isSubmitting}
          className="flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-secondary text-white font-title-md text-title-md hover:bg-[#8e3706] transition-colors shadow-sm disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isSubmitting && <Loader2 size={18} className="animate-spin" aria-hidden="true" />}
          {isSubmitting ? "Enviando..." : "Enviar solicitud"}
        </button>
      </form>
    </div>
  );
}