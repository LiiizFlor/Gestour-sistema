import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { AlertCircle, Check, Clock, Compass, Gauge, MapPin, X } from "lucide-react";
import { getServicioPublico, listServiciosPublicos } from "../../api/serviciosPublicos";
import { ApiError } from "../../api/client";
import { ServicioDetalle, ServicioResumenFila } from "../../types/servicio";
import { formatDuracion } from "../../utils/duracion";
import { buildWhatsappUrl } from "../../utils/whatsapp";
import { ETIQUETAS_DIFICULTAD } from "./DificultadBadge";
import { ExcursionCard } from "./ExcursionCard";
import { GaleriaExcursion } from "./GaleriaExcursion";
import { GaleriaLightbox } from "./GaleriaLightbox";
import { ItinerarioTimeline } from "./ItinerarioTimeline";
import { DetalleRecorridoMap } from "./DetalleRecorridoMap";
import { PreguntasFrecuentesAcordeon } from "./PreguntasFrecuentesAcordeon";
import { SolapasSecciones, Tab } from "./SolapasSecciones";
import { useScrollSpy } from "./useScrollSpy";

export function ServicioDetallePage() {
  const { id } = useParams<{ id: string }>();

  const [servicio, setServicio] = useState<ServicioDetalle | null>(null);
  const [otrasExcursiones, setOtrasExcursiones] = useState<ServicioResumenFila[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [indiceGaleria, setIndiceGaleria] = useState<number | null>(null);

  useEffect(() => {
    if (!id) return;
    cargar(id);
  }, [id]);

  async function cargar(servicioId: string) {
    setIsLoading(true);
    setError(null);
    try {
      const [{ servicio: detalle }, { servicios: todas }] = await Promise.all([
        getServicioPublico(servicioId),
        listServiciosPublicos(),
      ]);
      setServicio(detalle);
      setOtrasExcursiones(
        todas.filter((s) => s.tipo === "EXCURSION" && s.id !== servicioId).slice(0, 3),
      );
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "No se pudo cargar la excursión");
    } finally {
      setIsLoading(false);
    }
  }

  const tabs: Tab[] = useMemo(() => {
    if (!servicio) return [];
    const lista: Tab[] = [{ id: "descripcion", label: "Descripción" }];
    if (servicio.recomendaciones.length > 0) {
      lista.push({ id: "recomendaciones", label: "Recomendaciones" });
    }
    if (servicio.actividades.length > 0) {
      lista.push({ id: "actividades", label: "Actividades" });
    }
    if (servicio.incluye.length > 0) {
      lista.push({ id: "incluye", label: "Incluye" });
    }
    if (servicio.noIncluye.length > 0) {
      lista.push({ id: "no-incluye", label: "No incluye" });
    }
    if (servicio.precaucionesSeguridad.length > 0) {
      lista.push({ id: "precauciones", label: "Precauciones de seguridad" });
    }
    if (servicio.idiomas.length > 0 || servicio.puntoDeEncuentro) {
      lista.push({ id: "detalles", label: "Detalles" });
    }
    if (servicio.preguntasFrecuentes.length > 0) {
      lista.push({ id: "preguntas-frecuentes", label: "Preguntas frecuentes" });
    }
    return lista;
  }, [servicio]);

  const tabIds = useMemo(() => tabs.map((tab) => tab.id), [tabs]);
  const activeId = useScrollSpy(tabIds);

  if (isLoading) {
    return (
      <div className="mx-auto max-w-6xl animate-pulse px-6 pt-24 sm:px-10">
        <div className="h-4 w-32 rounded bg-gray-200" />
        <div className="mt-4 h-9 w-2/3 rounded bg-gray-200" />
        <div className="mt-3 h-4 w-1/2 rounded bg-gray-100" />
        <div className="mt-8 h-72 rounded-xl bg-gray-200 sm:h-96" />
      </div>
    );
  }

  if (error || !servicio) {
    return (
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-3 px-6 pb-24 pt-32 text-center sm:px-10">
        <AlertCircle size={28} className="text-red-500" aria-hidden="true" />
        <p className="text-sm text-gray-600">{error ?? "No se encontró la excursión"}</p>
        <Link
          to="/"
          className="mt-2 h-10 rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 outline-none transition-colors hover:bg-gray-50 focus-visible:ring-2 focus-visible:ring-gray-900"
        >
          Volver al catálogo
        </Link>
      </div>
    );
  }

  const mensajeWhatsapp = `Hola! Quiero consultar por la excursión "${servicio.nombre}".`;

  return (
    <div>
      <div className="mx-auto max-w-6xl px-6 pt-24 sm:px-10">
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm">
          <Link
            to="/"
            className="font-medium text-orange-600 transition-colors hover:text-orange-700"
          >
            Inicio
          </Link>
          <span className="text-gray-400" aria-hidden="true">
            /
          </span>
          <Link
            to={servicio.tipo === "EXCURSION" ? "/#excursiones" : "/#traslados"}
            className="font-medium text-orange-600 transition-colors hover:text-orange-700"
          >
            {servicio.tipo === "EXCURSION" ? "Excursiones" : "Traslados"}
          </Link>
          <span className="text-gray-400" aria-hidden="true">
            /
          </span>
          <span className="truncate text-gray-600" aria-current="page">
            {servicio.nombre}
          </span>
        </nav>

        <h1 className="font-volkhov mt-4 text-3xl font-bold text-gray-900 sm:text-4xl">{servicio.nombre}</h1>

        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-gray-600">
          <span className="flex items-center gap-1.5">
            <MapPin size={16} className="text-orange-500" aria-hidden="true" />
            {servicio.origen.nombre}
          </span>
          <span className="flex items-center gap-1.5">
            <Clock size={16} className="text-orange-500" aria-hidden="true" />
            {formatDuracion(servicio.duracionMinutos)}
          </span>
          {servicio.nivelDificultad && (
            <span className="flex items-center gap-1.5">
              <Gauge size={16} className="text-orange-500" aria-hidden="true" />
              {ETIQUETAS_DIFICULTAD[servicio.nivelDificultad]}
            </span>
          )}
        </div>

        <div className="mt-6">
          <GaleriaExcursion
            imagenes={servicio.imagenes}
            nombreServicio={servicio.nombre}
            onAbrirGaleria={setIndiceGaleria}
          />
        </div>
      </div>

      <SolapasSecciones tabs={tabs} activeId={activeId} />

      <div className="mx-auto grid max-w-6xl gap-10 px-6 py-10 sm:px-10 lg:grid-cols-3">
        <div className="space-y-10 lg:col-span-2">
          <div
            className={`grid gap-3 sm:gap-4 ${servicio.nivelDificultad ? "grid-cols-3" : "grid-cols-2"}`}
          >
            <div className="flex flex-col items-center gap-2 rounded-lg border border-gray-200 p-4 text-center">
              <Clock size={20} className="text-orange-500" aria-hidden="true" />
              <p className="text-xs text-gray-500">Duración</p>
              <p className="text-sm font-medium text-gray-900">
                {formatDuracion(servicio.duracionMinutos)}
              </p>
            </div>
            {servicio.nivelDificultad && (
              <div className="flex flex-col items-center gap-2 rounded-lg border border-gray-200 p-4 text-center">
                <Gauge size={20} className="text-orange-500" aria-hidden="true" />
                <p className="text-xs text-gray-500">Dificultad</p>
                <p className="text-sm font-medium text-gray-900">
                  {ETIQUETAS_DIFICULTAD[servicio.nivelDificultad]}
                </p>
              </div>
            )}
            <div className="flex flex-col items-center gap-2 rounded-lg border border-gray-200 p-4 text-center">
              <Compass size={20} className="text-orange-500" aria-hidden="true" />
              <p className="text-xs text-gray-500">Tipo</p>
              <p className="text-sm font-medium text-gray-900">
                {servicio.tipo === "EXCURSION" ? "Excursión" : "Traslado"}
              </p>
            </div>
          </div>

          <section id="descripcion" className="scroll-mt-32">
            <h2 className="font-volkhov text-xl font-semibold text-gray-900">Descripción</h2>
            <p className="mt-3 whitespace-pre-line text-base leading-relaxed text-gray-700">
              {servicio.descripcion}
            </p>
          </section>

          {servicio.recomendaciones.length > 0 && (
            <section id="recomendaciones" className="scroll-mt-32">
              <h2 className="font-volkhov text-xl font-semibold text-gray-900">Recomendaciones</h2>
              <ul className="mt-3 space-y-2">
                {servicio.recomendaciones.map((item, index) => (
                  <li key={index} className="flex items-start gap-2 text-sm text-gray-700">
                    <Check size={16} className="mt-0.5 flex-shrink-0 text-orange-500" aria-hidden="true" />
                    {item}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {servicio.actividades.length > 0 && (
            <section id="actividades" className="scroll-mt-32">
              <h2 className="font-volkhov text-xl font-semibold text-gray-900">Actividades</h2>
              <ul className="mt-3 space-y-2">
                {servicio.actividades.map((item, index) => (
                  <li key={index} className="flex items-start gap-2 text-sm text-gray-700">
                    <Check size={16} className="mt-0.5 flex-shrink-0 text-orange-500" aria-hidden="true" />
                    {item}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {servicio.incluye.length > 0 && (
            <section id="incluye" className="scroll-mt-32">
              <h2 className="font-volkhov text-xl font-semibold text-gray-900">Incluye</h2>
              <ul className="mt-3 space-y-2">
                {servicio.incluye.map((item, index) => (
                  <li key={index} className="flex items-start gap-2 text-sm text-gray-700">
                    <Check size={16} className="mt-0.5 flex-shrink-0 text-orange-500" aria-hidden="true" />
                    {item}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {servicio.noIncluye.length > 0 && (
            <section id="no-incluye" className="scroll-mt-32">
              <h2 className="font-volkhov text-xl font-semibold text-gray-900">No incluye</h2>
              <ul className="mt-3 space-y-2">
                {servicio.noIncluye.map((item, index) => (
                  <li key={index} className="flex items-start gap-2 text-sm text-gray-700">
                    <X size={16} className="mt-0.5 flex-shrink-0 text-red-500" aria-hidden="true" />
                    {item}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {servicio.precaucionesSeguridad.length > 0 && (
            <section id="precauciones" className="scroll-mt-32">
              <h2 className="font-volkhov text-xl font-semibold text-gray-900">Precauciones de seguridad</h2>
              <ul className="mt-3 space-y-2">
                {servicio.precaucionesSeguridad.map((item, index) => (
                  <li key={index} className="flex items-start gap-2 text-sm text-gray-700">
                    <Check size={16} className="mt-0.5 flex-shrink-0 text-orange-500" aria-hidden="true" />
                    {item}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {(servicio.idiomas.length > 0 || servicio.puntoDeEncuentro) && (
            <section id="detalles" className="scroll-mt-32">
              <h2 className="font-volkhov text-xl font-semibold text-gray-900">Detalles</h2>
              <dl className="mt-3 space-y-3 text-sm">
                {servicio.idiomas.length > 0 && (
                  <div>
                    <dt className="font-medium text-gray-900">Idiomas</dt>
                    <dd className="mt-1 text-gray-700">{servicio.idiomas.join(", ")}</dd>
                  </div>
                )}
                {servicio.puntoDeEncuentro && (
                  <div>
                    <dt className="font-medium text-gray-900">Punto de encuentro</dt>
                    <dd className="mt-1 text-gray-700">{servicio.puntoDeEncuentro}</dd>
                  </div>
                )}
              </dl>
            </section>
          )}

          <section>
            <h2 className="font-volkhov text-xl font-semibold text-gray-900">Itinerario</h2>
            <div className="mt-4">
              <ItinerarioTimeline
                origen={servicio.origen}
                paradas={servicio.paradas}
                destino={servicio.destino}
              />
            </div>
          </section>

          <section>
            <h2 className="font-volkhov text-xl font-semibold text-gray-900">Recorrido en el mapa</h2>
            <div className="mt-4">
              <DetalleRecorridoMap
                origen={servicio.origen}
                destino={servicio.destino}
                paradas={servicio.paradas}
              />
            </div>
          </section>

          {servicio.preguntasFrecuentes.length > 0 && (
            <section id="preguntas-frecuentes" className="scroll-mt-32">
              <h2 className="font-volkhov text-xl font-semibold text-gray-900">Preguntas frecuentes</h2>
              <div className="mt-4">
                <PreguntasFrecuentesAcordeon preguntas={servicio.preguntasFrecuentes} />
              </div>
            </section>
          )}
        </div>

        <aside className="lg:col-span-1">
          <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm lg:sticky lg:top-24">
            <p className="text-sm text-gray-600">
              El precio se cotiza según la cantidad de personas y la fecha elegida. Escribinos
              para recibir una cotización a medida.
            </p>

            <Link
              to={`/excursiones/${servicio.id}/reservar`}
              className="mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-orange-500 text-base font-medium text-white outline-none transition-colors hover:bg-orange-600 focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-2"
            >
              Solicitar reserva
            </Link>

            <a
              href={buildWhatsappUrl(mensajeWhatsapp)}
              target="_blank"
              rel="noreferrer"
              className="mt-3 flex h-11 w-full items-center justify-center gap-2 rounded-lg border border-gray-300 text-sm font-medium text-gray-700 outline-none transition-colors hover:bg-gray-50 focus-visible:ring-2 focus-visible:ring-gray-900"
            >
              Consultar por WhatsApp
            </a>
          </div>
        </aside>
      </div>

      {otrasExcursiones.length > 0 && (
        <section className="bg-gray-50 py-16">
          <div className="mx-auto max-w-6xl px-6 sm:px-10">
            <h2 className="text-2xl font-bold text-gray-900 sm:text-3xl">Otras excursiones</h2>
            <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {otrasExcursiones.map((otra) => (
                <ExcursionCard key={otra.id} servicio={otra} />
              ))}
            </div>
          </div>
        </section>
      )}

      {indiceGaleria !== null && (
        <GaleriaLightbox
          imagenes={servicio.imagenes}
          indiceInicial={indiceGaleria}
          nombreServicio={servicio.nombre}
          onClose={() => setIndiceGaleria(null)}
        />
      )}
    </div>
  );
}
