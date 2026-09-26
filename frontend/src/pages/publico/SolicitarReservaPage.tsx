import { FormEvent, useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  ImageOff,
  Loader2,
  Users,
} from "lucide-react";
import { getServicioPublico } from "../../api/serviciosPublicos";
import { listPaisesPublicos, listProvinciasPublicas } from "../../api/paisesPublicos";
import { crearSolicitudPublica } from "../../api/solicitudesPublicas";
import { ApiError } from "../../api/client";
import { ServicioDetalle } from "../../types/servicio";
import { Pais, Provincia } from "../../types/pais";
import { PasajeroSolicitudInput, SolicitudPublicaCreada } from "../../types/solicitud";
import { formatDuracion } from "../../utils/duracion";
import { urlImagen } from "../../utils/imagenes";
import { buildWhatsappUrl } from "../../utils/whatsapp";
import { FormField, inputClassName } from "./FormField";
import {
  crearPasajeroVacio,
  ErroresPasajero,
  PasajeroCampos,
  PasajeroFormState,
} from "./PasajeroCampos";
import { AcompanantesEditor } from "./AcompanantesEditor";

function hoyISO(): string {
  return new Date().toISOString().slice(0, 10);
}

function aPasajeroInput(p: PasajeroFormState): PasajeroSolicitudInput {
  return {
    nombre: p.nombre,
    apellido: p.apellido,
    dni: p.dni,
    fechaNacimiento: p.fechaNacimiento,
    telefono: p.telefono.trim() || undefined,
    email: p.email.trim() || undefined,
    esTitular: p.esTitular,
    viaja: p.viaja,
    nacionalidadPaisId: p.nacionalidadPaisId,
    residenciaPaisId: p.residenciaPaisId,
    residenciaProvinciaId: p.residenciaProvinciaId || null,
  };
}

export function SolicitarReservaPage() {
  const { id } = useParams<{ id: string }>();

  const [servicio, setServicio] = useState<ServicioDetalle | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorCarga, setErrorCarga] = useState<string | null>(null);

  const [paises, setPaises] = useState<Pais[]>([]);
  const [provinciasPorPais, setProvinciasPorPais] = useState<Record<string, Provincia[]>>({});
  const provinciasSolicitadas = useMemo(() => new Set<string>(), []);

  const [fechaTentativa, setFechaTentativa] = useState("");
  const [cantidadPasajeros, setCantidadPasajeros] = useState("1");
  const [titular, setTitular] = useState<PasajeroFormState>(() => crearPasajeroVacio(true));
  const [acompanantes, setAcompanantes] = useState<PasajeroFormState[]>([]);

  const [erroresCampos, setErroresCampos] = useState<Record<string, string>>({});
  const [erroresTitular, setErroresTitular] = useState<ErroresPasajero>({});
  const [erroresAcompanantes, setErroresAcompanantes] = useState<ErroresPasajero[]>([]);
  const [errorGeneral, setErrorGeneral] = useState<string | null>(null);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [solicitudCreada, setSolicitudCreada] = useState<SolicitudPublicaCreada | null>(null);

  // Efecto 1: Subir al tope cuando entramos a la página
  useEffect(() => {
    if (!id) return;
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    cargar(id);
  }, [id]);

  // Efecto 2: Subir al tope automáticamente cuando se confirma la reserva
  useEffect(() => {
    if (solicitudCreada) {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    }
  }, [solicitudCreada]);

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
        err instanceof ApiError ? err.message : "No se pudo cargar la información del servicio",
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

  const cantidadDeclarada = Number(cantidadPasajeros) || 0;
  const cantidadQueViajan = (titular.viaja ? 1 : 0) + acompanantes.length;
  const coincideCantidad = cantidadDeclarada > 0 && cantidadQueViajan === cantidadDeclarada;

  function limpiarErrores() {
    setErroresCampos({});
    setErroresTitular({});
    setErroresAcompanantes([]);
    setErrorGeneral(null);
  }

  function aplicarErrorBackend(field: string | undefined, message: string) {
    if (!field) {
      setErrorGeneral(message);
      return;
    }

    const partes = field.split(".");

    if (partes[0] === "pasajeros" && partes.length >= 2 && !Number.isNaN(Number(partes[1]))) {
      const indice = Number(partes[1]);
      const subcampo = (partes[2] ?? "_general") as keyof ErroresPasajero;

      if (indice === 0) {
        setErroresTitular((prev) => ({ ...prev, [subcampo]: message }));
      } else {
        setErroresAcompanantes((prev) => {
          const copia = [...prev];
          copia[indice - 1] = { ...(copia[indice - 1] ?? {}), [subcampo]: message };
          return copia;
        });
      }
      return;
    }

    if (partes[0] === "pasajeros") {
      setErrorGeneral(message);
      return;
    }

    setErroresCampos((prev) => ({ ...prev, [field]: message }));
    setErrorGeneral("Revisá los datos marcados en el formulario.");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!servicio || !coincideCantidad || isSubmitting) return;

    limpiarErrores();
    setIsSubmitting(true);
    try {
      const { solicitud } = await crearSolicitudPublica({
        servicioId: servicio.id,
        fechaTentativa,
        cantidadPasajeros: cantidadDeclarada,
        pasajeros: [titular, ...acompanantes].map(aPasajeroInput),
      });
      setSolicitudCreada(solicitud);
    } catch (err) {
      if (err instanceof ApiError) {
        aplicarErrorBackend(err.field, err.message);
      } else {
        setErrorGeneral("No se pudo enviar la solicitud. Probá de nuevo en unos minutos.");
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  if (isLoading) {
    return (
      <div className="mx-auto max-w-3xl animate-pulse px-6 pt-32 sm:px-10">
        <div className="h-4 w-32 rounded bg-gray-200" />
        <div className="mt-6 h-20 rounded-2xl bg-gray-200" />
        <div className="mt-8 h-64 rounded-3xl bg-gray-100" />
      </div>
    );
  }

  if (errorCarga || !servicio || !id) {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-3xl flex-col items-center justify-center gap-4 px-6 text-center sm:px-10">
        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-red-50 shadow-lg shadow-red-500/10">
          <AlertCircle size={40} className="text-red-500" aria-hidden="true" />
        </div>
        <p className="text-lg font-medium text-gray-700">{errorCarga ?? "No se encontró el servicio"}</p>
        <Link
          to="/"
          className="mt-2 rounded-full bg-gray-900 px-8 py-3 text-sm font-bold text-white transition-all hover:scale-105 hover:bg-gray-800"
        >
          Volver al catálogo
        </Link>
      </div>
    );
  }

  const esExcursion = servicio.tipo === "EXCURSION";
  const tipoTexto = esExcursion ? "excursión" : "traslado";
  const rutaDetalle = esExcursion ? `/excursiones/${id}` : `/traslados/${id}`;

  if (solicitudCreada) {
    const mensajeWhatsapp = `Hola! Envié la solicitud ${solicitudCreada.codigo} para el ${tipoTexto} "${servicio.nombre}". Quería confirmar los detalles.`;

    return (
      <div className="relative min-h-screen bg-slate-50 font-mulish flex items-center justify-center selection:bg-emerald-200 selection:text-emerald-900">
        <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
          <div className="absolute inset-x-0 top-0 h-[500px] bg-gradient-to-b from-emerald-50/60 via-slate-50/60 to-transparent" />
          <div className="absolute left-[10%] top-[10%] h-[500px] w-[500px] rounded-full bg-emerald-400/10 blur-[120px]" />
          <div className="absolute right-[5%] bottom-[10%] h-[400px] w-[400px] rounded-full bg-blue-400/5 blur-[120px]" />
        </div>

        <div className="relative z-10 mx-auto flex w-full max-w-lg flex-col items-center rounded-3xl bg-white/70 p-10 text-center shadow-2xl shadow-emerald-900/10 backdrop-blur-xl ring-1 ring-black/5 mx-6 sm:mx-10 animate-in fade-in zoom-in-95 duration-500">
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-emerald-50 text-emerald-500 shadow-lg shadow-emerald-500/20">
            <CheckCircle2 size={40} aria-hidden="true" />
          </div>
          <h1 className="font-volkhov mt-6 text-3xl font-bold text-gray-900 sm:text-4xl">¡Solicitud enviada!</h1>
          <p className="mt-4 text-base leading-relaxed text-gray-600">
            Tu código de reserva es{" "}
            <span className="font-bold text-emerald-700">{solicitudCreada.codigo}</span>. Guardalo
            para hacer referencia a él si nos escribís.
          </p>
          <p className="mt-2 text-sm text-gray-500">
            La agencia va a contactarte por WhatsApp para confirmar disponibilidad y precio.
          </p>

          <a
            href={buildWhatsappUrl(mensajeWhatsapp)}
            target="_blank"
            rel="noreferrer"
            className="mt-8 group flex h-14 w-full items-center justify-center gap-2 rounded-2xl bg-emerald-600 text-base font-bold text-white shadow-xl shadow-emerald-600/20 transition-all hover:-translate-y-1 hover:bg-emerald-700 hover:shadow-2xl hover:shadow-emerald-600/30 focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2"
          >
            Escribir por WhatsApp
          </a>

          <Link
            to={rutaDetalle}
            className="mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-2xl border-2 border-emerald-50 text-sm font-bold text-emerald-700 transition-colors hover:bg-emerald-50 hover:text-emerald-800"
          >
            Volver al detalle
          </Link>
        </div>
      </div>
    );
  }

  const portada = servicio.imagenes[0];

  return (
    <div className="relative min-h-screen bg-slate-50 font-mulish selection:bg-orange-200 selection:text-orange-900">
      
      {/* Efectos desvanecidos de fondo */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
        <div className="absolute inset-x-0 top-0 h-[500px] bg-gradient-to-b from-orange-100/60 via-slate-50/60 to-transparent" />
        <div className="absolute right-[5%] top-20 h-[600px] w-[600px] rounded-full bg-orange-400/5 blur-[120px]" />
        <div className="absolute left-[5%] top-96 h-[500px] w-[500px] rounded-full bg-rose-400/5 blur-[120px]" />
      </div>

      <div className="relative z-10 mx-auto max-w-3xl px-6 pb-24 pt-28 sm:px-10 animate-in fade-in slide-in-from-bottom-8 duration-700">
        
        <Link
          to={rutaDetalle}
          className="inline-flex items-center gap-2 text-sm font-bold text-gray-500 transition-colors hover:text-orange-600"
        >
          <ArrowLeft size={16} aria-hidden="true" />
          Volver al detalle
        </Link>

        <h1 className="font-volkhov mt-6 text-4xl font-bold text-gray-900 tracking-tight sm:text-5xl">Solicitar reserva</h1>

        {/* Tarjeta de Resumen Fachera (Glassmorphism) */}
        <div className="mt-8 flex items-center gap-5 rounded-3xl border border-white/60 bg-white/70 p-5 shadow-xl shadow-orange-900/5 backdrop-blur-xl ring-1 ring-black/5 transition-all hover:shadow-2xl hover:shadow-orange-900/10">
          <div className="h-20 w-20 flex-shrink-0 overflow-hidden rounded-2xl bg-gray-100 shadow-sm">
            {portada ? (
              <img
                src={urlImagen(portada.rutaArchivo)}
                alt=""
                className="h-full w-full object-cover transition-transform duration-500 hover:scale-110"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-gray-300">
                <ImageOff size={24} aria-hidden="true" />
              </div>
            )}
          </div>
          <div className="min-w-0">
            <p className="truncate text-lg font-bold text-gray-900">{servicio.nombre}</p>
            <p className="mt-1 truncate text-sm font-medium text-gray-500">
              {servicio.origen.nombre} <span className="text-orange-400 mx-1">→</span> {servicio.destino.nombre}
            </p>
            <p className="mt-1 text-xs font-bold uppercase tracking-wider text-gray-400">{formatDuracion(servicio.duracionMinutos)}</p>
          </div>
        </div>

        {errorGeneral && (
          <div className="mt-8 flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-5 text-sm font-medium text-red-700 shadow-sm">
            <AlertCircle size={20} className="mt-0.5 flex-shrink-0" aria-hidden="true" />
            {errorGeneral}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-10 space-y-8" noValidate>
          
          <section className="rounded-[2rem] bg-white p-8 shadow-sm ring-1 ring-black/5">
            <h2 className="font-volkhov text-2xl font-bold text-gray-900">Datos del viaje</h2>
            <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2">
              <FormField
                id="fechaTentativa"
                label="Fecha tentativa"
                error={erroresCampos.fechaTentativa}
              >
                <input
                  id="fechaTentativa"
                  type="date"
                  required
                  min={hoyISO()}
                  value={fechaTentativa}
                  onChange={(event) => setFechaTentativa(event.target.value)}
                  className={`${inputClassName(!!erroresCampos.fechaTentativa)} rounded-xl bg-gray-50 focus:bg-white`}
                />
              </FormField>

              <FormField
                id="cantidadPasajeros"
                label="Cantidad de pasajeros"
                error={erroresCampos.cantidadPasajeros}
              >
                <input
                  id="cantidadPasajeros"
                  type="number"
                  required
                  min={1}
                  max={60}
                  value={cantidadPasajeros}
                  onChange={(event) => setCantidadPasajeros(event.target.value)}
                  className={`${inputClassName(!!erroresCampos.cantidadPasajeros)} rounded-xl bg-gray-50 focus:bg-white`}
                />
              </FormField>
            </div>
            <p className="mt-5 text-sm font-medium text-gray-500 leading-relaxed">
              La fecha es tentativa: la agencia te va a contactar por WhatsApp para confirmar
              disponibilidad y el precio final.
            </p>
          </section>

          <section className="rounded-[2rem] bg-white p-8 shadow-sm ring-1 ring-black/5">
            <h2 className="font-volkhov text-2xl font-bold text-gray-900">Datos del titular</h2>
            <div className="mt-6">
              <PasajeroCampos
                idPrefix="titular"
                valores={titular}
                errores={erroresTitular}
                onChange={setTitular}
                paises={paises}
                provinciasDelPais={provinciasPorPais[titular.residenciaPaisId]}
                onNecesitaProvincias={asegurarProvincias}
                mostrarContacto
                fechaMaximaNacimiento={hoyISO()}
              />
            </div>

            <label className="mt-6 flex items-center gap-3 text-sm font-semibold text-gray-700 cursor-pointer w-max p-2 -ml-2 rounded-lg transition-colors hover:bg-gray-50">
              <input
                type="checkbox"
                checked={titular.viaja}
                onChange={(event) => setTitular({ ...titular, viaja: event.target.checked })}
                className="h-5 w-5 rounded-md border-gray-300 text-orange-500 focus-visible:ring-2 focus-visible:ring-orange-500"
              />
              El titular también viaja
            </label>
          </section>

          <section className="rounded-[2rem] bg-white p-8 shadow-sm ring-1 ring-black/5">
            <h2 className="font-volkhov text-2xl font-bold text-gray-900">Acompañantes</h2>
            <div className="mt-6">
              <AcompanantesEditor
                acompanantes={acompanantes}
                onChange={setAcompanantes}
                errores={erroresAcompanantes}
                paises={paises}
                provinciasPorPais={provinciasPorPais}
                onNecesitaProvincias={asegurarProvincias}
                fechaMaximaNacimiento={hoyISO()}
              />
            </div>
          </section>

          <div
            className={`flex items-center gap-3 rounded-2xl border p-5 text-sm font-semibold ${
              coincideCantidad
                ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                : "border-amber-200 bg-amber-50 text-amber-700"
            }`}
          >
            <Users size={20} className="flex-shrink-0" aria-hidden="true" />
            {coincideCantidad
              ? `Cargaste correctamente a los ${cantidadQueViajan} pasajeros.`
              : `Cargaste ${cantidadQueViajan} pasajero${cantidadQueViajan === 1 ? "" : "s"}, pero declaraste ${cantidadDeclarada || 0}. Ajustá la cantidad o los pasajeros para que coincidan.`}
          </div>

          <button
            type="submit"
            disabled={!coincideCantidad || isSubmitting}
            className="group flex h-14 w-full items-center justify-center gap-2 rounded-2xl bg-gray-900 text-base font-bold text-white shadow-xl shadow-gray-900/20 transition-all hover:-translate-y-1 hover:bg-gray-800 hover:shadow-2xl hover:shadow-gray-900/30 focus-visible:ring-2 focus-visible:ring-gray-900 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0 disabled:hover:shadow-none"
          >
            {isSubmitting && <Loader2 size={18} className="animate-spin" aria-hidden="true" />}
            {isSubmitting ? "Enviando..." : "Enviar solicitud"}
          </button>
        </form>
      </div>
    </div>
  );
}