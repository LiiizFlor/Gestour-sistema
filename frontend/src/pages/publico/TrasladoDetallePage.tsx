import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { AlertCircle, Check, X } from "lucide-react";
import { getServicioPublico, listServiciosPublicos } from "../../api/serviciosPublicos";
import { ApiError } from "../../api/client";
import { ServicioDetalle, ServicioResumenFila } from "../../types/servicio";
import { formatDuracion } from "../../utils/duracion";
import { buildWhatsappUrl } from "../../utils/whatsapp";
import { TrasladoCard } from "./TrasladoCard";
import { GaleriaExcursion } from "./GaleriaExcursion";
import { GaleriaLightbox } from "./GaleriaLightbox";
import { ItinerarioTimeline } from "./ItinerarioTimeline";
import { DetalleRecorridoMap } from "./DetalleRecorridoMap";
import { PreguntasFrecuentesAcordeon } from "./PreguntasFrecuentesAcordeon";
import { SolapasSecciones, Tab } from "./SolapasSecciones";
import { useScrollSpy } from "./useScrollSpy";

export function TrasladoDetallePage() {
  const { id } = useParams<{ id: string }>();

  const [servicio, setServicio] = useState<ServicioDetalle | null>(null);
  const [otrosTraslados, setOtrosTraslados] = useState<ServicioResumenFila[]>([]);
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
      setOtrosTraslados(
        todas.filter((s) => s.tipo === "TRASLADO" && s.id !== servicioId).slice(0, 4),
      );
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "No se pudo cargar el traslado");
    } finally {
      setIsLoading(false);
    }
  }

  const tabs: Tab[] = useMemo(() => {
    if (!servicio) return [];
    const lista: Tab[] = [{ id: "descripcion", label: "Descripción" }];
    if (servicio.incluye.length > 0) lista.push({ id: "incluye", label: "Incluye" });
    if (servicio.noIncluye.length > 0) lista.push({ id: "no-incluye", label: "No incluye" });
    if (servicio.recomendaciones.length > 0) lista.push({ id: "recomendaciones", label: "Recomendaciones" });
    if (servicio.precaucionesSeguridad.length > 0) lista.push({ id: "precauciones", label: "Precauciones" });
    if (servicio.idiomas.length > 0 || servicio.puntoDeEncuentro) lista.push({ id: "detalles", label: "Detalles" });
    if (servicio.preguntasFrecuentes.length > 0) lista.push({ id: "preguntas-frecuentes", label: "Preguntas frecuentes" });
    return lista;
  }, [servicio]);

  const tabIds = useMemo(() => tabs.map((t) => t.id), [tabs]);
  const activeId = useScrollSpy(tabIds);

  if (isLoading) {
    return (
      <div className="mx-auto max-w-6xl animate-pulse px-6 pt-24 sm:px-10">
        <div className="h-4 w-32 rounded bg-surface-container" />
        <div className="mt-4 h-9 w-2/3 rounded bg-surface-container" />
        <div className="mt-3 h-4 w-1/2 rounded bg-surface-container-low" />
        <div className="mt-8 h-72 rounded-xl bg-surface-container sm:h-96" />
      </div>
    );
  }

  if (error || !servicio) {
    return (
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-3 px-6 pb-24 pt-32 text-center sm:px-10">
        <AlertCircle size={28} className="text-error" aria-hidden="true" />
        <p className="font-body-sm text-body-sm text-on-surface-variant">
          {error ?? "No se encontró el traslado"}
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

  const mensajeWhatsapp = `Hola! Quiero consultar por el traslado "${servicio.nombre}".`;

  return (
    <div className="bg-background text-on-background">

      {/* ── CABECERA ── */}
      <div className="mx-auto max-w-6xl px-6 pt-28 sm:px-10">

        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 font-body-sm text-body-sm mb-6">
          <Link to="/" className="text-secondary hover:text-primary transition-colors">Inicio</Link>
          <span className="text-outline-variant" aria-hidden="true">/</span>
          <Link to="/#traslados" className="text-secondary hover:text-primary transition-colors">Traslados</Link>
          <span className="text-outline-variant" aria-hidden="true">/</span>
          <span className="text-on-surface-variant truncate" aria-current="page">{servicio.nombre}</span>
        </nav>

        {/* Etiqueta + título */}
        <div className="inline-flex items-center gap-2 bg-surface-container px-3 py-1 rounded-full border border-outline-variant/40 mb-4">
          <span className="material-symbols-outlined text-secondary text-[16px]">directions_car</span>
          <span className="font-label-sm text-label-sm text-secondary uppercase tracking-wider">Traslado</span>
        </div>

        <h1 className="font-headline-lg text-headline-lg text-primary mt-2">{servicio.nombre}</h1>

        {/* Metadatos */}
        <div className="mt-4 flex flex-wrap items-center gap-4">
          <span className="inline-flex items-center gap-1.5 font-body-sm text-body-sm text-on-surface-variant">
            <span className="material-symbols-outlined text-secondary text-[18px]">place</span>
            {servicio.origen.nombre}
          </span>
          <span className="text-outline-variant">→</span>
          <span className="inline-flex items-center gap-1.5 font-body-sm text-body-sm text-on-surface-variant">
            <span className="material-symbols-outlined text-secondary text-[18px]">flag</span>
            {servicio.destino.nombre}
          </span>
          <span className="inline-flex items-center gap-1.5 font-body-sm text-body-sm text-on-surface-variant">
            <span className="material-symbols-outlined text-primary text-[18px]">schedule</span>
            {formatDuracion(servicio.duracionMinutos)}
          </span>
        </div>

        {/* Galería */}
        <div className="mt-8">
          <GaleriaExcursion
            imagenes={servicio.imagenes}
            nombreServicio={servicio.nombre}
            onAbrirGaleria={setIndiceGaleria}
          />
        </div>
      </div>

      {/* ── SOLAPAS ── */}
      <SolapasSecciones tabs={tabs} activeId={activeId} />

      {/* ── CUERPO ── */}
      <div className="mx-auto grid max-w-6xl gap-10 px-6 py-10 sm:px-10 lg:grid-cols-3">

        {/* Contenido principal */}
        <div className="space-y-10 lg:col-span-2">

          {/* Tarjetas resumen */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            <div className="flex flex-col items-center gap-2 rounded-xl border border-outline-variant/50 bg-surface-container-lowest p-5 text-center shadow-sm">
              <span className="material-symbols-outlined text-secondary text-[28px]">schedule</span>
              <p className="font-label-sm text-label-sm text-on-surface-variant uppercase">Duración</p>
              <p className="font-title-md text-title-md text-primary">{formatDuracion(servicio.duracionMinutos)}</p>
            </div>
            <div className="flex flex-col items-center gap-2 rounded-xl border border-outline-variant/50 bg-surface-container-lowest p-5 text-center shadow-sm">
              <span className="material-symbols-outlined text-secondary text-[28px]">directions_car</span>
              <p className="font-label-sm text-label-sm text-on-surface-variant uppercase">Tipo</p>
              <p className="font-title-md text-title-md text-primary">Traslado</p>
            </div>
            {servicio.puntoDeEncuentro && (
              <div className="flex flex-col items-center gap-2 rounded-xl border border-outline-variant/50 bg-surface-container-lowest p-5 text-center shadow-sm">
                <span className="material-symbols-outlined text-secondary text-[28px]">location_on</span>
                <p className="font-label-sm text-label-sm text-on-surface-variant uppercase">Punto de encuentro</p>
                <p className="font-title-md text-title-md text-primary text-sm">{servicio.puntoDeEncuentro}</p>
              </div>
            )}
          </div>

          {/* Descripción */}
          <section id="descripcion" className="scroll-mt-32">
            <h2 className="font-headline-sm text-headline-sm text-primary mb-3">Descripción</h2>
            <p className="font-body-md text-body-md text-on-surface-variant whitespace-pre-line leading-relaxed">
              {servicio.descripcion}
            </p>
          </section>

          {/* Incluye */}
          {servicio.incluye.length > 0 && (
            <section id="incluye" className="scroll-mt-32">
              <h2 className="font-headline-sm text-headline-sm text-primary mb-4">Incluye</h2>
              <ul className="space-y-2.5">
                {servicio.incluye.map((item, i) => (
                  <li key={i} className="flex items-start gap-3 font-body-md text-body-md text-on-surface">
                    <span className="material-symbols-outlined text-primary text-[20px] mt-0.5 flex-shrink-0" style={{ fontVariationSettings: "'FILL' 1" }}>check_circle</span>
                    {item}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* No incluye */}
          {servicio.noIncluye.length > 0 && (
            <section id="no-incluye" className="scroll-mt-32">
              <h2 className="font-headline-sm text-headline-sm text-primary mb-4">No incluye</h2>
              <ul className="space-y-2.5">
                {servicio.noIncluye.map((item, i) => (
                  <li key={i} className="flex items-start gap-3 font-body-md text-body-md text-on-surface">
                    <span className="material-symbols-outlined text-error text-[20px] mt-0.5 flex-shrink-0" style={{ fontVariationSettings: "'FILL' 1" }}>cancel</span>
                    {item}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Recomendaciones */}
          {servicio.recomendaciones.length > 0 && (
            <section id="recomendaciones" className="scroll-mt-32">
              <h2 className="font-headline-sm text-headline-sm text-primary mb-4">Recomendaciones</h2>
              <ul className="space-y-2.5">
                {servicio.recomendaciones.map((item, i) => (
                  <li key={i} className="flex items-start gap-3 font-body-md text-body-md text-on-surface">
                    <span className="material-symbols-outlined text-secondary text-[20px] mt-0.5 flex-shrink-0">lightbulb</span>
                    {item}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Precauciones */}
          {servicio.precaucionesSeguridad.length > 0 && (
            <section id="precauciones" className="scroll-mt-32">
              <h2 className="font-headline-sm text-headline-sm text-primary mb-4">Precauciones de seguridad</h2>
              <ul className="space-y-2.5">
                {servicio.precaucionesSeguridad.map((item, i) => (
                  <li key={i} className="flex items-start gap-3 font-body-md text-body-md text-on-surface">
                    <span className="material-symbols-outlined text-[#C05621] text-[20px] mt-0.5 flex-shrink-0">warning</span>
                    {item}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Detalles */}
          {(servicio.idiomas.length > 0 || servicio.puntoDeEncuentro) && (
            <section id="detalles" className="scroll-mt-32">
              <h2 className="font-headline-sm text-headline-sm text-primary mb-4">Detalles</h2>
              <dl className="space-y-4">
                {servicio.idiomas.length > 0 && (
                  <div className="flex items-start gap-3">
                    <span className="material-symbols-outlined text-primary text-[20px] mt-0.5">translate</span>
                    <div>
                      <dt className="font-title-md text-title-md text-on-surface">Idiomas</dt>
                      <dd className="font-body-sm text-body-sm text-on-surface-variant mt-0.5">{servicio.idiomas.join(", ")}</dd>
                    </div>
                  </div>
                )}
                {servicio.puntoDeEncuentro && (
                  <div className="flex items-start gap-3">
                    <span className="material-symbols-outlined text-primary text-[20px] mt-0.5">location_on</span>
                    <div>
                      <dt className="font-title-md text-title-md text-on-surface">Punto de encuentro</dt>
                      <dd className="font-body-sm text-body-sm text-on-surface-variant mt-0.5">{servicio.puntoDeEncuentro}</dd>
                    </div>
                  </div>
                )}
              </dl>
            </section>
          )}

          {/* Itinerario */}
          <section>
            <h2 className="font-headline-sm text-headline-sm text-primary mb-4">Recorrido</h2>
            <ItinerarioTimeline
              origen={servicio.origen}
              paradas={servicio.paradas}
              destino={servicio.destino}
            />
          </section>

          {/* Mapa */}
          <section>
            <h2 className="font-headline-sm text-headline-sm text-primary mb-4">Recorrido en el mapa</h2>
            <DetalleRecorridoMap
              origen={servicio.origen}
              destino={servicio.destino}
              paradas={servicio.paradas}
            />
          </section>

          {/* FAQ */}
          {servicio.preguntasFrecuentes.length > 0 && (
            <section id="preguntas-frecuentes" className="scroll-mt-32">
              <h2 className="font-headline-sm text-headline-sm text-primary mb-4">Preguntas frecuentes</h2>
              <PreguntasFrecuentesAcordeon preguntas={servicio.preguntasFrecuentes} />
            </section>
          )}
        </div>

        {/* Sidebar */}
        <aside className="lg:col-span-1">
          <div className="rounded-xl border border-outline-variant/50 bg-surface-container-lowest p-6 shadow-sm lg:sticky lg:top-24">

            {/* Origen → Destino */}
            <div className="flex items-center gap-2 mb-5 pb-5 border-b border-outline-variant/30">
              <div className="text-center flex-1">
                <p className="font-label-sm text-label-sm text-on-surface-variant uppercase mb-1">Desde</p>
                <p className="font-title-md text-title-md text-primary">{servicio.origen.nombre}</p>
              </div>
              <span className="material-symbols-outlined text-secondary text-[24px]">arrow_forward</span>
              <div className="text-center flex-1">
                <p className="font-label-sm text-label-sm text-on-surface-variant uppercase mb-1">Hasta</p>
                <p className="font-title-md text-title-md text-primary">{servicio.destino.nombre}</p>
              </div>
            </div>

            <p className="font-body-sm text-body-sm text-on-surface-variant mb-6">
              El precio se cotiza según la cantidad de personas, tipo de vehículo y la fecha elegida. Escribinos para recibir una cotización a medida.
            </p>

            <Link
              to={`/traslados/${servicio.id}/reservar`}
              className="flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-secondary text-white font-title-md text-title-md hover:bg-[#8e3706] transition-colors shadow-sm"
            >
              <span className="material-symbols-outlined text-[20px]">calendar_month</span>
              Solicitar reserva
            </Link>

            <a
              href={buildWhatsappUrl(mensajeWhatsapp)}
              target="_blank"
              rel="noreferrer"
              className="mt-3 flex h-11 w-full items-center justify-center gap-2 rounded-lg border border-outline-variant/60 font-body-sm text-body-sm text-on-surface hover:bg-surface-container transition-colors"
            >
              <span className="material-symbols-outlined text-[18px] text-[#25D366]">chat</span>
              Consultar por WhatsApp
            </a>

            {/* Info rápida */}
            <div className="mt-6 pt-5 border-t border-outline-variant/30 space-y-3">
              <div className="flex items-center gap-2 font-body-sm text-body-sm text-on-surface-variant">
                <span className="material-symbols-outlined text-primary text-[18px]">schedule</span>
                Duración: {formatDuracion(servicio.duracionMinutos)}
              </div>
              {servicio.idiomas.length > 0 && (
                <div className="flex items-center gap-2 font-body-sm text-body-sm text-on-surface-variant">
                  <span className="material-symbols-outlined text-primary text-[18px]">translate</span>
                  {servicio.idiomas.join(", ")}
                </div>
              )}
              {servicio.puntoDeEncuentro && (
                <div className="flex items-start gap-2 font-body-sm text-body-sm text-on-surface-variant">
                  <span className="material-symbols-outlined text-primary text-[18px] mt-0.5">location_on</span>
                  {servicio.puntoDeEncuentro}
                </div>
              )}
            </div>
          </div>
        </aside>
      </div>

      {/* ── OTROS TRASLADOS ── */}
      {otrosTraslados.length > 0 && (
        <section className="bg-surface-container-low border-t border-outline-variant/40 py-16">
          <div className="mx-auto max-w-6xl px-6 sm:px-10">
            <span className="text-label-sm font-label-sm text-secondary uppercase tracking-widest block mb-2">
              Más opciones
            </span>
            <h2 className="font-headline-md text-headline-md text-primary mb-8">Otros traslados disponibles</h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {otrosTraslados.map((t) => (
                <TrasladoCard key={t.id} servicio={t} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Lightbox */}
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