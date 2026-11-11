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
import { TrasladoCard } from "./TrasladoCard";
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
  const [serviciosRelacionados, setServiciosRelacionados] = useState<ServicioResumenFila[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [indiceGaleria, setIndiceGaleria] = useState<number | null>(null);

  useEffect(() => {
    if (!id) return;
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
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
      setServiciosRelacionados(
        todas.filter((s) => s.tipo === detalle.tipo && s.id !== servicioId).slice(0, 3),
      );
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "No se pudo cargar el servicio");
    } finally {
      setIsLoading(false);
    }
  }

  const tabs: Tab[] = useMemo(() => {
    if (!servicio) return [];
    const lista: Tab[] = [{ id: "descripcion", label: "Descripción" }];
    if (servicio.recomendaciones.length > 0) lista.push({ id: "recomendaciones", label: "Recomendaciones" });
    if (servicio.actividades.length > 0) lista.push({ id: "actividades", label: "Actividades" });
    if (servicio.incluye.length > 0) lista.push({ id: "incluye", label: "Incluye" });
    if (servicio.noIncluye.length > 0) lista.push({ id: "no-incluye", label: "No incluye" });
    if (servicio.precaucionesSeguridad.length > 0) lista.push({ id: "precauciones", label: "Precauciones" });
    if (servicio.idiomas.length > 0 || servicio.puntoDeEncuentro) lista.push({ id: "detalles", label: "Detalles" });
    if (servicio.preguntasFrecuentes.length > 0) lista.push({ id: "preguntas-frecuentes", label: "Preguntas Frecuentes" });
    return lista;
  }, [servicio]);

  const tabIds = useMemo(() => tabs.map((tab) => tab.id), [tabs]);
  const activeId = useScrollSpy(tabIds);

  if (isLoading) {
    return (
      <div className="mx-auto max-w-7xl animate-pulse px-6 pt-32 sm:px-10">
        <div className="h-4 w-40 rounded-full bg-gray-200" />
        <div className="mt-6 h-12 w-3/4 rounded-lg bg-gray-200" />
        <div className="mt-4 flex gap-2">
          <div className="h-8 w-24 rounded-full bg-gray-100" />
          <div className="h-8 w-24 rounded-full bg-gray-100" />
        </div>
        <div className="mt-8 h-[450px] rounded-3xl bg-gray-200" />
      </div>
    );
  }

  if (error || !servicio) {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-7xl flex-col items-center justify-center gap-4 px-6 text-center sm:px-10">
        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-red-50 shadow-lg shadow-red-500/10">
          <AlertCircle size={40} className="text-red-500" aria-hidden="true" />
        </div>
        <p className="text-lg font-medium text-gray-700">{error ?? "No se encontró el servicio"}</p>
        <Link
          to="/"
          className="mt-2 rounded-full bg-gray-900 px-8 py-3 text-sm font-bold text-white transition-all hover:scale-105 hover:bg-gray-800"
        >
          Volver al inicio
        </Link>
      </div>
    );
  }

  const tipoTexto = servicio.tipo === "EXCURSION" ? "excursión" : "traslado";
  const mensajeWhatsapp = `Hola! Quiero consultar por el ${tipoTexto} "${servicio.nombre}".`;
  const rutaReserva = servicio.tipo === "EXCURSION" ? `/excursiones/${servicio.id}/reservar` : `/traslados/${servicio.id}/reservar`;

  return (
    <div className="relative min-h-screen bg-slate-50 font-mulish selection:bg-orange-200 selection:text-orange-900">
      
      {/* EFECTOS FACHEROS DE FONDO (Encapsulados para no romper el scroll ni el sticky) */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
        <div className="absolute inset-x-0 top-0 h-[600px] bg-gradient-to-b from-orange-100/50 via-slate-50/50 to-transparent" />
        <div className="absolute right-[-5%] top-[15%] h-[500px] w-[500px] rounded-full bg-orange-400/5 blur-[120px]" />
        <div className="absolute left-[-10%] top-[60%] h-[400px] w-[400px] rounded-full bg-blue-400/5 blur-[120px]" />
      </div>

      <div className="relative z-10 mx-auto max-w-7xl px-6 pt-28 sm:px-10 animate-in fade-in duration-700">
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm font-semibold">
          <Link to="/" className="text-gray-400 transition-colors hover:text-orange-600">Inicio</Link>
          <span className="text-gray-300" aria-hidden="true">/</span>
          <Link
            to={servicio.tipo === "EXCURSION" ? "/excursiones" : "/traslados"}
            className="text-gray-400 transition-colors hover:text-orange-600"
          >
            {servicio.tipo === "EXCURSION" ? "Excursiones" : "Traslados"}
          </Link>
          <span className="text-gray-300" aria-hidden="true">/</span>
          <span className="truncate text-gray-800" aria-current="page">{servicio.nombre}</span>
        </nav>

        <h1 className="font-volkhov mt-6 text-4xl font-bold text-gray-900 tracking-tight sm:text-5xl lg:text-6xl drop-shadow-sm">
          {servicio.nombre}
        </h1>

        <div className="mt-6 flex flex-wrap items-center gap-3 text-sm">
          <span className="flex items-center gap-1.5 rounded-full bg-white px-4 py-2 font-bold text-orange-600 shadow-sm ring-1 ring-black/5">
            <MapPin size={16} aria-hidden="true" />
            {servicio.origen.nombre}
          </span>
          <span className="flex items-center gap-1.5 rounded-full bg-white px-4 py-2 font-semibold text-gray-700 shadow-sm ring-1 ring-black/5">
            <Clock size={16} className="text-gray-400" aria-hidden="true" />
            {formatDuracion(servicio.duracionMinutos)}
          </span>
          {servicio.nivelDificultad && (
            <span className="flex items-center gap-1.5 rounded-full bg-white px-4 py-2 font-semibold text-gray-700 shadow-sm ring-1 ring-black/5">
              <Gauge size={16} className="text-gray-400" aria-hidden="true" />
              {ETIQUETAS_DIFICULTAD[servicio.nivelDificultad]}
            </span>
          )}
        </div>

        <div className="mt-10 rounded-3xl bg-white shadow-xl shadow-black/5 ring-1 ring-black/5">
          <GaleriaExcursion imagenes={servicio.imagenes} nombreServicio={servicio.nombre} onAbrirGaleria={setIndiceGaleria} />
        </div>
      </div>

      <div className="relative z-30">
        <SolapasSecciones tabs={tabs} activeId={activeId} />
      </div>

      <div className="relative z-10 mx-auto grid max-w-7xl gap-12 px-6 py-16 sm:px-10 lg:grid-cols-3 animate-in fade-in slide-in-from-bottom-8 duration-700 delay-150 fill-mode-both">
        
        <div className="space-y-16 lg:col-span-2">
          
          <div className={`grid gap-4 sm:gap-6 ${servicio.nivelDificultad ? "grid-cols-3" : "grid-cols-2"}`}>
            <div className="group flex flex-col items-center gap-3 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-black/5 transition-all hover:-translate-y-1 hover:shadow-md">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-orange-50 text-orange-500 transition-colors group-hover:bg-orange-500 group-hover:text-white">
                <Clock size={28} aria-hidden="true" />
              </div>
              <div className="text-center">
                <p className="text-[11px] font-bold uppercase tracking-widest text-gray-400">Duración</p>
                <p className="mt-1 text-base font-bold text-gray-900">{formatDuracion(servicio.duracionMinutos)}</p>
              </div>
            </div>

            {servicio.nivelDificultad && (
              <div className="group flex flex-col items-center gap-3 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-black/5 transition-all hover:-translate-y-1 hover:shadow-md">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-orange-50 text-orange-500 transition-colors group-hover:bg-orange-500 group-hover:text-white">
                  <Gauge size={28} aria-hidden="true" />
                </div>
                <div className="text-center">
                  <p className="text-[11px] font-bold uppercase tracking-widest text-gray-400">Dificultad</p>
                  <p className="mt-1 text-base font-bold text-gray-900">{ETIQUETAS_DIFICULTAD[servicio.nivelDificultad]}</p>
                </div>
              </div>
            )}

            <div className="group flex flex-col items-center gap-3 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-black/5 transition-all hover:-translate-y-1 hover:shadow-md">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-orange-50 text-orange-500 transition-colors group-hover:bg-orange-500 group-hover:text-white">
                <Compass size={28} aria-hidden="true" />
              </div>
              <div className="text-center">
                <p className="text-[11px] font-bold uppercase tracking-widest text-gray-400">Modalidad</p>
                <p className="mt-1 text-base font-bold text-gray-900">
                  {servicio.tipo === "EXCURSION" ? "Excursión" : "Traslado"}
                </p>
              </div>
            </div>
          </div>

          <section id="descripcion" className="scroll-mt-32">
            <h2 className="font-volkhov text-3xl font-bold text-gray-900">Descripción de la experiencia</h2>
            <div className="mt-4 h-1 w-16 rounded-full bg-gradient-to-r from-orange-500 to-orange-300"></div>
            <p className="mt-6 whitespace-pre-line text-lg leading-relaxed text-gray-600">
              {servicio.descripcion}
            </p>
          </section>

          {servicio.recomendaciones.length > 0 && (
            <section id="recomendaciones" className="scroll-mt-32 relative overflow-hidden rounded-[2rem] bg-orange-50/80 p-8 sm:p-10 border border-orange-100">
              <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-orange-200/50 blur-3xl" aria-hidden="true" />
              <h2 className="relative z-10 font-volkhov text-2xl font-bold text-gray-900">Recomendaciones</h2>
              <ul className="relative z-10 mt-6 space-y-4">
                {servicio.recomendaciones.map((item, index) => (
                  <li key={index} className="flex items-start gap-4 text-base font-medium text-gray-700">
                    <div className="mt-0.5 flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-orange-200 text-orange-600">
                      <Check size={14} aria-hidden="true" />
                    </div>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {servicio.actividades.length > 0 && (
            <section id="actividades" className="scroll-mt-32">
              <h2 className="font-volkhov text-2xl font-bold text-gray-900">Actividades incluidas</h2>
              <ul className="mt-6 space-y-4">
                {servicio.actividades.map((item, index) => (
                  <li key={index} className="flex items-start gap-4 text-base font-medium text-gray-600">
                    <Check size={24} className="mt-0.5 flex-shrink-0 text-orange-500" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <div className="grid gap-12 sm:grid-cols-2">
            {servicio.incluye.length > 0 && (
              <section id="incluye" className="scroll-mt-32 rounded-3xl bg-white p-8 shadow-sm ring-1 ring-black/5">
                <h2 className="font-volkhov text-xl font-bold text-gray-900">¿Qué incluye?</h2>
                <ul className="mt-6 space-y-4">
                  {servicio.incluye.map((item, index) => (
                    <li key={index} className="flex items-start gap-3 text-base text-gray-600">
                      <div className="mt-1 flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-emerald-100">
                        <Check size={14} className="text-emerald-600" aria-hidden="true" />
                      </div>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {servicio.noIncluye.length > 0 && (
              <section id="no-incluye" className="scroll-mt-32 rounded-3xl bg-white p-8 shadow-sm ring-1 ring-black/5">
                <h2 className="font-volkhov text-xl font-bold text-gray-900">No incluye</h2>
                <ul className="mt-6 space-y-4">
                  {servicio.noIncluye.map((item, index) => (
                    <li key={index} className="flex items-start gap-3 text-base text-gray-500">
                      <div className="mt-1 flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-red-50">
                        <X size={14} className="text-red-400" aria-hidden="true" />
                      </div>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>

          {servicio.precaucionesSeguridad.length > 0 && (
            <section id="precauciones" className="scroll-mt-32">
              <h2 className="font-volkhov text-2xl font-bold text-gray-900">Precauciones de seguridad</h2>
              <ul className="mt-6 space-y-4">
                {servicio.precaucionesSeguridad.map((item, index) => (
                  <li key={index} className="flex items-start gap-4 text-base font-medium text-gray-600">
                    <AlertCircle size={24} className="mt-0.5 flex-shrink-0 text-orange-500" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {(servicio.idiomas.length > 0 || servicio.puntoDeEncuentro) && (
            <section id="detalles" className="scroll-mt-32 overflow-hidden rounded-[2rem] bg-slate-800 p-8 sm:p-10 text-white shadow-xl">
              <h2 className="font-volkhov text-2xl font-bold text-white">Detalles logísticos</h2>
              <dl className="mt-8 space-y-6 text-base">
                {servicio.idiomas.length > 0 && (
                  <div>
                    <dt className="text-sm font-bold tracking-wider text-slate-400 uppercase">Idiomas disponibles:</dt>
                    <dd className="mt-2 text-lg font-medium text-white">{servicio.idiomas.join(", ")}</dd>
                  </div>
                )}
                {servicio.puntoDeEncuentro && (
                  <div>
                    <dt className="text-sm font-bold tracking-wider text-slate-400 uppercase">Punto de encuentro:</dt>
                    <dd className="mt-2 text-lg font-medium text-white">{servicio.puntoDeEncuentro}</dd>
                  </div>
                )}
              </dl>
            </section>
          )}

          <section>
            <h2 className="font-volkhov text-3xl font-bold text-gray-900">Itinerario</h2>
            <div className="mt-8">
              <ItinerarioTimeline origen={servicio.origen} paradas={servicio.paradas} destino={servicio.destino} />
            </div>
          </section>

          <section>
            <h2 className="font-volkhov text-3xl font-bold text-gray-900">Recorrido en el mapa</h2>
            <div className="mt-8 shadow-lg ring-1 ring-black/5 rounded-2xl overflow-hidden">
              <DetalleRecorridoMap origen={servicio.origen} destino={servicio.destino} paradas={servicio.paradas} />
            </div>
          </section>

          {servicio.preguntasFrecuentes.length > 0 && (
            <section id="preguntas-frecuentes" className="scroll-mt-32">
              <h2 className="font-volkhov text-3xl font-bold text-gray-900">Preguntas Frecuentes</h2>
              <div className="mt-8">
                <PreguntasFrecuentesAcordeon preguntas={servicio.preguntasFrecuentes} />
              </div>
            </section>
          )}
        </div>

        {/* ASIDE STICKY - Caja de Reserva Fachera y más pequeña */}
        <aside className="lg:col-span-1">
          {/* Se redujo el padding a p-6 y el borde redondeado a rounded-3xl para compactar */}
          <div className="rounded-3xl border border-white/60 bg-white/70 p-6 shadow-2xl shadow-orange-900/10 backdrop-blur-xl ring-1 ring-black/5 lg:sticky lg:top-32">
            
            {/* Ícono reducido a h-12 w-12 y menor margen inferior */}
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-500 text-white shadow-lg shadow-orange-500/30">
              <Compass size={24} />
            </div>

            {/* Título un poco más pequeño (text-2xl) */}
            <h3 className="font-volkhov text-2xl font-bold text-gray-900 leading-tight">Reservá tu <br/><span className="text-orange-500">experiencia</span></h3>
            
            {/* Párrafo más chico (text-sm) */}
            <p className="mt-3 text-sm font-medium text-gray-600">
              Diseñamos propuestas a medida. El precio se ajusta según la fecha y la cantidad de viajeros.
            </p>

            {/* Botón principal más bajo (h-12) y texto actualizado */}
            <Link
              to={rutaReserva}
              className="mt-6 group flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-gray-900 text-sm font-bold text-white shadow-xl shadow-gray-900/20 transition-all hover:-translate-y-1 hover:bg-gray-800 hover:shadow-2xl hover:shadow-gray-900/30 focus-visible:ring-2 focus-visible:ring-gray-900 focus-visible:ring-offset-2"
            >
              Solicitar reserva
            </Link>

            <div className="relative mt-6">
              <div className="absolute inset-0 flex items-center" aria-hidden="true">
                <div className="w-full border-t border-gray-300/50" />
              </div>
              <div className="relative flex justify-center">
                <span className="bg-white/50 px-3 text-[10px] font-bold uppercase tracking-widest text-gray-500 backdrop-blur-md">O escribinos</span>
              </div>
            </div>

            {/* Botón secundario más bajo (h-12) y texto actualizado */}
            <a
              href={buildWhatsappUrl(mensajeWhatsapp)}
              target="_blank"
              rel="noreferrer"
              className="mt-6 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-emerald-50 text-sm font-bold text-emerald-600 shadow-sm ring-1 ring-emerald-200 transition-all hover:-translate-y-1 hover:bg-emerald-500 hover:text-white hover:shadow-lg hover:shadow-emerald-500/20"
            >
              Consultar por WhatsApp
            </a>
          </div>
        </aside>
      </div>

      {serviciosRelacionados.length > 0 && (
        <section className="relative z-10 bg-white py-24 border-t border-gray-100">
          <div className="mx-auto max-w-7xl px-6 sm:px-10">
            <h2 className="font-volkhov text-3xl font-bold text-gray-900">
              {servicio.tipo === "EXCURSION" ? "Otras excursiones que te pueden interesar" : "Otros traslados disponibles"}
            </h2>
            <div className="mt-12 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {serviciosRelacionados.map((item) =>
                servicio.tipo === "EXCURSION" ? (
                  <ExcursionCard key={item.id} servicio={item} />
                ) : (
                  <TrasladoCard key={item.id} servicio={item} />
                )
              )}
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