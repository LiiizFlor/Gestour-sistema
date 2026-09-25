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
        err instanceof ApiError ? err.message : "No se pudo cargar la información de la excursión",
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
      <div className="mx-auto max-w-3xl animate-pulse px-6 pt-24 sm:px-10">
        <div className="h-4 w-32 rounded bg-gray-200" />
        <div className="mt-6 h-20 rounded-xl bg-gray-200" />
        <div className="mt-8 h-64 rounded-xl bg-gray-100" />
      </div>
    );
  }

  if (errorCarga || !servicio || !id) {
    return (
      <div className="mx-auto flex max-w-3xl flex-col items-center gap-3 px-6 pb-24 pt-32 text-center sm:px-10">
        <AlertCircle size={28} className="text-red-500" aria-hidden="true" />
        <p className="text-sm text-gray-600">{errorCarga ?? "No se encontró la excursión"}</p>
        <Link
          to="/"
          className="mt-2 h-10 rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 outline-none transition-colors hover:bg-gray-50 focus-visible:ring-2 focus-visible:ring-gray-900"
        >
          Volver al catálogo
        </Link>
      </div>
    );
  }

  if (solicitudCreada) {
    const mensajeWhatsapp = `Hola! Envié la solicitud ${solicitudCreada.codigo} para la excursión "${servicio.nombre}". Quería confirmar los detalles.`;

    return (
      <div className="mx-auto flex max-w-xl flex-col items-center px-6 pb-24 pt-28 text-center sm:px-10">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50">
          <CheckCircle2 size={32} className="text-emerald-600" aria-hidden="true" />
        </div>
        <h1 className="mt-6 text-2xl font-bold text-gray-900 sm:text-3xl">¡Solicitud enviada!</h1>
        <p className="mt-3 text-base text-gray-600">
          Tu código de solicitud es{" "}
          <span className="font-semibold text-gray-900">{solicitudCreada.codigo}</span>. Guardalo
          para hacer referencia a él si nos escribís.
        </p>
        <p className="mt-2 text-sm text-gray-500">
          La agencia va a contactarte por WhatsApp para confirmar disponibilidad y precio.
        </p>

        <a
          href={buildWhatsappUrl(mensajeWhatsapp)}
          target="_blank"
          rel="noreferrer"
          className="mt-8 flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-emerald-600 text-base font-medium text-white outline-none transition-colors hover:bg-emerald-700 focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2"
        >
          Escribir por WhatsApp
        </a>

        <Link
          to={`/excursiones/${id}`}
          className="mt-3 flex h-11 w-full items-center justify-center gap-2 rounded-lg border border-gray-300 text-sm font-medium text-gray-700 outline-none transition-colors hover:bg-gray-50 focus-visible:ring-2 focus-visible:ring-gray-900"
        >
          Volver a la excursión
        </Link>
      </div>
    );
  }

  const portada = servicio.imagenes[0];

  return (
    <div className="mx-auto max-w-3xl px-6 pb-24 pt-24 sm:px-10">
      <Link
        to={`/excursiones/${id}`}
        className="inline-flex items-center gap-1 text-sm font-medium text-gray-500 transition-colors hover:text-gray-900"
      >
        <ArrowLeft size={16} aria-hidden="true" />
        Volver a la excursión
      </Link>

      <h1 className="mt-4 text-2xl font-bold text-gray-900 sm:text-3xl">Solicitar reserva</h1>

      <div className="mt-6 flex items-center gap-4 rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
        <div className="h-16 w-16 flex-shrink-0 overflow-hidden rounded-lg bg-gray-100">
          {portada ? (
            <img
              src={urlImagen(portada.rutaArchivo)}
              alt=""
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-gray-300">
              <ImageOff size={20} aria-hidden="true" />
            </div>
          )}
        </div>
        <div className="min-w-0">
          <p className="truncate text-base font-semibold text-gray-900">{servicio.nombre}</p>
          <p className="truncate text-sm text-gray-500">
            {servicio.origen.nombre} → {servicio.destino.nombre}
          </p>
          <p className="text-sm text-gray-600">{formatDuracion(servicio.duracionMinutos)}</p>
        </div>
      </div>

      {errorGeneral && (
        <div className="mt-6 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={16} className="mt-0.5 flex-shrink-0" aria-hidden="true" />
          {errorGeneral}
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-8 space-y-10" noValidate>
        <section>
          <h2 className="text-lg font-semibold text-gray-900">Datos del viaje</h2>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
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
                className={inputClassName(!!erroresCampos.fechaTentativa)}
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
                className={inputClassName(!!erroresCampos.cantidadPasajeros)}
              />
            </FormField>
          </div>
          <p className="mt-3 text-sm text-gray-500">
            La fecha es tentativa: la agencia te va a contactar por WhatsApp para confirmar
            disponibilidad y precio.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-gray-900">Datos del titular</h2>
          <div className="mt-4">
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

          <label className="mt-4 flex items-center gap-2 text-sm text-gray-700">
            <input
              type="checkbox"
              checked={titular.viaja}
              onChange={(event) => setTitular({ ...titular, viaja: event.target.checked })}
              className="h-4 w-4 rounded border-gray-300 text-orange-500 focus-visible:ring-2 focus-visible:ring-gray-900"
            />
            El titular viaja
          </label>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-gray-900">Acompañantes</h2>
          <div className="mt-4">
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
          className={`flex items-center gap-2 rounded-lg border p-4 text-sm ${
            coincideCantidad
              ? "border-emerald-200 bg-emerald-50 text-emerald-700"
              : "border-amber-200 bg-amber-50 text-amber-700"
          }`}
        >
          <Users size={16} className="flex-shrink-0" aria-hidden="true" />
          {coincideCantidad
            ? `Cargaste ${cantidadQueViajan} de ${cantidadDeclarada} pasajeros.`
            : `Cargaste ${cantidadQueViajan} pasajero${cantidadQueViajan === 1 ? "" : "s"}, pero declaraste ${cantidadDeclarada || 0}. Ajustá la cantidad o los pasajeros para que coincidan.`}
        </div>

        <button
          type="submit"
          disabled={!coincideCantidad || isSubmitting}
          className="flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-orange-500 text-base font-medium text-white outline-none transition-colors hover:bg-orange-600 focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isSubmitting && <Loader2 size={18} className="animate-spin" aria-hidden="true" />}
          {isSubmitting ? "Enviando..." : "Enviar solicitud"}
        </button>
      </form>
    </div>
  );
}
