import { useEffect, useMemo, useState } from "react";
import { AlertCircle, Compass } from "lucide-react";
import { listServiciosPublicos } from "../../api/serviciosPublicos";
import { ApiError } from "../../api/client";
import { NivelDificultad, ServicioResumenFila } from "../../types/servicio";
import { ExcursionCard } from "./ExcursionCard";
import { TrasladoCard } from "./TrasladoCard";
import { ExcursionCardSkeleton, TrasladoCardSkeleton } from "./CatalogoSkeleton";
import quebradaImg from "../../assets/quebrada.jpg";

type FiltroDificultad = "todas" | NivelDificultad;
type FiltroDuracion = "todas" | "medio_dia" | "dia_completo";

const DURACION_MEDIO_DIA_MAX_MINUTOS = 240;

function coincideDuracion(minutos: number, filtro: FiltroDuracion): boolean {
  if (filtro === "todas") return true;
  if (filtro === "medio_dia") return minutos <= DURACION_MEDIO_DIA_MAX_MINUTOS;
  return minutos > DURACION_MEDIO_DIA_MAX_MINUTOS;
}

export function CatalogoPage() {
  const [servicios, setServicios] = useState<ServicioResumenFila[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filtroDificultad, setFiltroDificultad] = useState<FiltroDificultad>("todas");
  const [filtroDuracion, setFiltroDuracion] = useState<FiltroDuracion>("todas");

  useEffect(() => {
    cargarServicios();
  }, []);

  async function cargarServicios() {
    setIsLoading(true);
    setError(null);
    try {
      const { servicios: lista } = await listServiciosPublicos();
      setServicios(lista);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "No se pudo cargar el catálogo");
    } finally {
      setIsLoading(false);
    }
  }

  const excursiones = useMemo(() => servicios.filter((s) => s.tipo === "EXCURSION"), [servicios]);
  const traslados = useMemo(() => servicios.filter((s) => s.tipo === "TRASLADO"), [servicios]);

  const excursionesFiltradas = useMemo(
    () =>
      excursiones.filter((s) => {
        const coincideDificultad =
          filtroDificultad === "todas" || s.nivelDificultad === filtroDificultad;
        return coincideDificultad && coincideDuracion(s.duracionMinutos, filtroDuracion);
      }),
    [excursiones, filtroDificultad, filtroDuracion],
  );

  const hayFiltrosActivos = filtroDificultad !== "todas" || filtroDuracion !== "todas";

  return (
    <div className="bg-background text-on-background">

      {/* ── HERO ── */}
      <section className="relative min-h-[850px] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img
            className="w-full h-full object-cover object-center"
            src={quebradaImg}
            alt="Vista panorámica de la Quebrada de Humahuaca, Jujuy"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-on-background/50 to-on-background/35" />
          <div className="absolute inset-0 bg-gradient-to-r from-on-background/65 via-transparent to-transparent" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-6 md:px-12 pt-32 pb-24 flex flex-col items-start w-full">
          {/* Trust Badge */}
          <div className="inline-flex items-center gap-2 bg-surface-container-lowest/90 backdrop-blur-md px-4 py-1.5 rounded-full border border-outline-variant/40 shadow-sm mb-6">
            <span className="material-symbols-outlined text-secondary text-[18px]" style={{ fontVariationSettings: "'FILL' 1" }}>workspace_premium</span>
            <span className="text-label-sm font-label-sm uppercase text-on-surface tracking-wider">
              Agencia Premiada EVyT N° 14.892 · Turismo Sustentable Jujuy
            </span>
          </div>

          <h1 className="font-display-lg text-display-lg-mobile md:text-display-lg text-surface-bright max-w-3xl leading-tight mb-6 drop-shadow-sm">
            TourAndino – Excursiones y traslados por la provincia de Jujuy
          </h1>
          <p className="font-body-lg text-body-lg text-surface-container-low max-w-2xl mb-12 drop-shadow">
            Viajes a medida, excursiones inolvidables y servicios de traslados por la Quebrada de
            Humahuaca, Salinas Grandes, Yungas y la Puna con guías locales expertos.
          </p>

          {/* Buscador flotante */}
          <div className="w-full max-w-5xl bg-surface-container-lowest/95 backdrop-blur-md rounded-xl p-5 md:p-7 border border-outline-variant/50 shadow-2xl" id="buscador">
            <div className="flex items-center space-x-2 border-b border-outline-variant/30 pb-4 mb-5 overflow-x-auto">
              <button className="px-4 py-2 rounded-lg bg-primary-container text-surface-bright font-label-md text-label-md flex items-center gap-2 transition-all">
                <span className="material-symbols-outlined text-[18px]">explore</span>
                Excursiones guiadas
              </button>
              <a href="#traslados" className="px-4 py-2 rounded-lg text-on-surface-variant hover:text-primary hover:bg-surface-container font-label-md text-label-md flex items-center gap-2 transition-all">
                <span className="material-symbols-outlined text-[18px]">directions_car</span>
                Traslados
              </a>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
              <div className="flex flex-col text-left">
                <label className="font-label-sm text-label-sm text-secondary uppercase tracking-wider mb-1 flex items-center gap-1">
                  <span className="material-symbols-outlined text-[14px]">pin_drop</span>
                  Destino
                </label>
                <select className="h-11 rounded-lg border border-outline-variant/60 bg-surface-container-low px-3 text-body-sm text-on-surface focus:outline-none focus:border-primary">
                  <option>El Hornocal</option>
                  <option>Iruya, el pueblo escondido</option>
                  <option>Laguna de los Pozuelos</option>
                  <option>Maimará y la Paleta del Pintor</option>
                  <option>Pueblos de la Quebrada</option>
                  <option>Quebrada de Humahuaca</option>
                  <option>Salinas Grandes</option>
                  <option>Termas de Reyes y Yala</option>
                  <option>Tilcara y el Pucará</option>
                </select>
              </div>
              <div className="flex flex-col text-left">
                <label className="font-label-sm text-label-sm text-secondary uppercase tracking-wider mb-1 flex items-center gap-1">
                  <span className="material-symbols-outlined text-[14px]">calendar_month</span>
                  Fecha
                </label>
                <input type="date" className="h-11 rounded-lg border border-outline-variant/60 bg-surface-container-low px-3 text-body-sm text-on-surface focus:outline-none focus:border-primary" />
              </div>
              <div className="flex flex-col text-left">
                <label className="font-label-sm text-label-sm text-secondary uppercase tracking-wider mb-1 flex items-center gap-1">
                  <span className="material-symbols-outlined text-[14px]">group</span>
                  Pasajeros
                </label>
                <select className="h-11 rounded-lg border border-outline-variant/60 bg-surface-container-low px-3 text-body-sm text-on-surface focus:outline-none focus:border-primary">
                  <option>1 pasajero</option>
                  <option>2 pasajeros</option>
                  <option>3-4 pasajeros</option>
                  <option>Grupo +5</option>
                </select>
              </div>
              <a href="#excursiones" className="h-11 bg-secondary hover:bg-[#8e3706] text-white font-title-md text-title-md rounded-lg shadow transition-colors flex items-center justify-center gap-2">
                <span className="material-symbols-outlined text-[18px]">search</span>
                Buscar
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ── EXCURSIONES ── */}
      <section id="excursiones" className="mx-auto max-w-7xl scroll-mt-20 px-6 py-24 md:px-12">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between mb-10 gap-6">
          <div>
            <span className="text-label-sm font-label-sm text-secondary uppercase tracking-widest block mb-2">
              Destinos &amp; Aventuras
            </span>
            <h2 className="font-headline-lg text-headline-lg text-primary">Excursiones en Jujuy</h2>
            <p className="mt-2 font-body-md text-body-md text-on-surface-variant">
              Itinerarios cuidadosamente seleccionados para explorar los paisajes, la historia y la
              biodiversidad jujeña: desde la Quebrada y la Puna hasta las Yungas.
            </p>
          </div>

          {/* Ambos filtros agrupados a la derecha */}
          <div className="flex flex-col items-end gap-3 flex-shrink-0 ml-8">
            
            {/* Dificultad */}
            <div className="flex items-center gap-1">
              <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider mr-1">
                Dificultad:
              </span>
              {(["todas", "FACIL", "MODERADA", "DIFICIL"] as FiltroDificultad[]).map((nivel) => {
                const config = {
                  todas:    { label: "Todas",    active: "bg-surface-container text-on-surface border-outline-variant", inactive: "border-outline-variant/40 text-on-surface-variant" },
                  FACIL:    { label: "Fácil",    active: "bg-[#EAF2ED] text-[#2D5A43] border-[#2D5A43]",               inactive: "border-outline-variant/40 text-on-surface-variant" },
                  MODERADA: { label: "Moderada", active: "bg-[#FEF3EB] text-[#C05621] border-[#C05621]",               inactive: "border-outline-variant/40 text-on-surface-variant" },
                  DIFICIL:  { label: "Difícil",  active: "bg-[#FDE8E8] text-[#BA1A1A] border-[#BA1A1A]",               inactive: "border-outline-variant/40 text-on-surface-variant" },
                }[nivel];
                return (
                  <button key={nivel} onClick={() => setFiltroDificultad(nivel)}
                    className={`px-3 py-1 rounded-full font-label-sm text-label-sm border transition-all ${filtroDificultad === nivel ? config.active : config.inactive}`}>
                    {config.label}
                  </button>
                );
              })}
            </div>

            {/* Duración */}
            <div className="flex items-center gap-1 mr-4">
              <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider mr-1">
                Duración:
              </span>
              {(["todas", "medio_dia", "dia_completo"] as FiltroDuracion[]).map((nivel) => {
                const config = {
                  todas:        { label: "Todas",        active: "bg-surface-container text-on-surface border-outline-variant", inactive: "border-outline-variant/40 text-on-surface-variant" },
                  medio_dia:    { label: "Medio día",    active: "bg-[#EAF2ED] text-[#2D5A43] border-[#2D5A43]",               inactive: "border-outline-variant/40 text-on-surface-variant" },
                  dia_completo: { label: "Día completo", active: "bg-[#FEF3EB] text-[#C05621] border-[#C05621]",               inactive: "border-outline-variant/40 text-on-surface-variant" },
                }[nivel];
                return (
                  <button key={nivel} onClick={() => setFiltroDuracion(nivel)}
                    className={`px-3 py-1 rounded-full font-label-sm text-label-sm border transition-all ${filtroDuracion === nivel ? config.active : config.inactive}`}>
                    {config.label}
                  </button>
                );
              })}
            </div>

          </div>
        </div>

        <div className="mt-8">
          {isLoading && (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => <ExcursionCardSkeleton key={i} />)}
            </div>
          )}
          {!isLoading && error && (
            <div className="flex flex-col items-center gap-3 py-16 text-center">
              <AlertCircle size={28} className="text-error" aria-hidden="true" />
              <p className="text-body-sm text-on-surface-variant">{error}</p>
              <button type="button" onClick={cargarServicios} className="h-10 rounded-lg border border-outline-variant/60 px-4 text-body-sm font-medium text-on-surface hover:bg-surface-container transition-colors">
                Reintentar
              </button>
            </div>
          )}
          {!isLoading && !error && excursionesFiltradas.length === 0 && (
            <div className="flex flex-col items-center gap-2 py-16 text-center text-on-surface-variant">
              <Compass size={28} className="text-outline-variant" aria-hidden="true" />
              <p className="text-body-sm">
                {hayFiltrosActivos ? "Ninguna excursión coincide con los filtros elegidos." : "Todavía no hay excursiones publicadas."}
              </p>
            </div>
          )}
          {!isLoading && !error && excursionesFiltradas.length > 0 && (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {excursionesFiltradas.map((servicio) => <ExcursionCard key={servicio.id} servicio={servicio} />)}
            </div>
          )}
        </div>
      </section>

      {/* ── TRASLADOS ── */}
      <section id="traslados" className="scroll-mt-20 bg-surface-container-low border-y border-outline-variant/40 py-24">
        <div className="mx-auto max-w-7xl px-6 md:px-12">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="text-label-sm font-label-sm text-secondary uppercase tracking-widest block mb-2">Movilidad &amp; Confort en Jujuy</span>
            <h2 className="font-headline-lg text-headline-lg text-primary">Traslados en la Provincia de Jujuy</h2>
            <p className="font-body-md text-body-md text-on-surface-variant mt-3">Servicio puerta a puerta con choferes profesionales locales, vehículos modernos y acondicionados para rutas andinas y caminos de montaña.</p>
          </div>

          {/* Vehículos */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
            {/* Auto */}
            <div className="bg-surface-container-lowest p-8 rounded-xl border border-outline-variant/50 shadow-sm hover:border-primary hover:shadow-lg transition-all duration-300 flex flex-col justify-between">
              <div>
                <div className="w-14 h-14 rounded-lg bg-[#FEF3EB] text-secondary flex items-center justify-center mb-6">
                  <span className="material-symbols-outlined text-[32px]">directions_car</span>
                </div>
                <div className="flex items-center justify-between mb-1">
                  <h3 className="font-title-lg text-title-lg text-primary">Auto</h3>
                  <span className="text-label-sm font-label-sm bg-surface-container text-on-surface-variant px-2.5 py-0.5 rounded font-semibold">1-3 Pax</span>
                </div>
                <span className="font-label-sm text-label-sm text-secondary block mb-4">Toyota Corolla</span>
                <ul className="space-y-3 font-body-sm text-body-sm text-on-surface-variant mb-6">
                  <li className="flex items-center gap-2.5"><span className="material-symbols-outlined text-[18px] text-primary">airline_seat_recline_normal</span><span><strong>Capacidad:</strong> Hasta 4 pasajeros</span></li>
                  <li className="flex items-center gap-2.5"><span className="material-symbols-outlined text-[18px] text-primary">mode_fan</span><span>Aire acondicionado y calefacción integral</span></li>
                  <li className="flex items-center gap-2.5"><span className="material-symbols-outlined text-[18px] text-primary">luggage</span><span>Espacio para 2 valijas grandes y equipaje de mano</span></li>
                  <li className="flex items-center gap-2.5"><span className="material-symbols-outlined text-[18px] text-primary">sentiment_satisfied</span><span>Atención personalizada y chofer bilingüe opcional</span></li>
                </ul>
              </div>
              <a href="#contacto" className="w-full py-2.5 text-center border-2 border-primary text-primary hover:bg-primary hover:text-white font-title-md text-title-md rounded-lg transition-colors block shadow-sm">Consultar disponibilidad</a>
            </div>

            {/* 4x4 */}
            <div className="bg-surface-container-lowest p-8 rounded-xl border-2 border-primary/40 shadow-md hover:border-primary hover:shadow-xl transition-all duration-300 flex flex-col justify-between relative">
              <div className="absolute -top-3 right-6 bg-primary text-surface-bright text-[11px] font-label-sm font-bold uppercase tracking-wider px-3 py-1 rounded-full shadow-sm">Ideal Montaña</div>
              <div>
                <div className="w-14 h-14 rounded-lg bg-primary-fixed text-primary flex items-center justify-center mb-6">
                  <span className="material-symbols-outlined text-[32px]">minor_crash</span>
                </div>
                <div className="flex items-center justify-between mb-1">
                  <h3 className="font-title-lg text-title-lg text-primary">Camioneta / 4x4</h3>
                  <span className="text-label-sm font-label-sm bg-[#EAF2ED] text-primary px-2.5 py-0.5 rounded font-semibold">4WD</span>
                </div>
                <span className="font-label-sm text-label-sm text-secondary block mb-4">Toyota Hilux / SW4 Todo Terreno</span>
                <ul className="space-y-3 font-body-sm text-body-sm text-on-surface-variant mb-6">
                  <li className="flex items-center gap-2.5"><span className="material-symbols-outlined text-[18px] text-primary">groups</span><span><strong>Capacidad:</strong> 1 a 4 pasajeros</span></li>
                  <li className="flex items-center gap-2.5"><span className="material-symbols-outlined text-[18px] text-primary">terrain</span><span>Tracción 4x4 preparada para Puna, ripio y ríos secos</span></li>
                  <li className="flex items-center gap-2.5"><span className="material-symbols-outlined text-[18px] text-primary">luggage</span><span>Espacio amplio para 4 valijas grandes</span></li>
                  <li className="flex items-center gap-2.5"><span className="material-symbols-outlined text-[18px] text-primary">medical_services</span><span>Tubo de oxígeno medicinal y atención personalizada</span></li>
                </ul>
              </div>
              <a href="#contacto" className="w-full py-2.5 text-center bg-primary text-white hover:bg-[#1a3828] font-title-md text-title-md rounded-lg transition-colors block shadow-sm">Solicitar cotización</a>
            </div>

            {/* Trafic*/}
            <div className="bg-surface-container-lowest p-8 rounded-xl border border-outline-variant/50 shadow-sm hover:border-primary hover:shadow-lg transition-all duration-300 flex flex-col justify-between">
              <div>
                <div className="w-14 h-14 rounded-lg bg-[#e8f1fa] text-tertiary flex items-center justify-center mb-6">
                  <span className="material-symbols-outlined text-[32px]">airport_shuttle</span>
                </div>
                <div className="flex items-center justify-between mb-1">
                  <h3 className="font-title-lg text-title-lg text-primary">Trafic</h3>
                  <span className="text-label-sm font-label-sm bg-[#e8f1fa] text-tertiary px-2.5 py-0.5 rounded font-semibold">Grupos</span>
                </div>
                <span className="font-label-sm text-label-sm text-secondary block mb-4">Mercedes-Benz Sprinter Confort</span>
                <ul className="space-y-3 font-body-sm text-body-sm text-on-surface-variant mb-6">
                  <li className="flex items-center gap-2.5"><span className="material-symbols-outlined text-[18px] text-primary">group</span><span><strong>Capacidad:</strong> De 5 hasta 19 pasajeros</span></li>
                  <li className="flex items-center gap-2.5"><span className="material-symbols-outlined text-[18px] text-primary">mode_fan</span><span>Climatización bi-zona y ventanas panorámicas</span></li>
                  <li className="flex items-center gap-2.5"><span className="material-symbols-outlined text-[18px] text-primary">luggage</span><span>Bodega amplia para equipaje de todo el contingente</span></li>
                  <li className="flex items-center gap-2.5"><span className="material-symbols-outlined text-[18px] text-primary">support_agent</span><span>Atención personalizada, micrófono y asistencia en viaje</span></li>
                </ul>
              </div>
              <a href="#contacto" className="w-full py-2.5 text-center border-2 border-primary text-primary hover:bg-primary hover:text-white font-title-md text-title-md rounded-lg transition-colors block shadow-sm">Consultar disponibilidad</a>
            </div>
          </div>

          {/* Cards dinámicas */}
          <div className="mt-8">
            {isLoading && (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {Array.from({ length: 4 }).map((_, i) => <TrasladoCardSkeleton key={i} />)}
              </div>
            )}
            {!isLoading && !error && traslados.length === 0 && (
              <p className="py-8 text-center text-body-sm text-on-surface-variant">Todavía no hay traslados publicados.</p>
            )}
            {!isLoading && !error && traslados.length > 0 && (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {traslados.map((servicio) => <TrasladoCard key={servicio.id} servicio={servicio} />)}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ── POR QUÉ TOURANDINO ── */}
      <section className="py-24 px-6 md:px-12 max-w-7xl mx-auto" id="nosotros">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="text-label-sm font-label-sm text-secondary uppercase tracking-widest block mb-2">Compromiso Andino</span>
          <h2 className="font-headline-lg text-headline-lg text-primary">Por qué recorrer Jujuy con TourAndino</h2>
          <p className="font-body-md text-body-md text-on-surface-variant mt-3">La diferencia entre visitar un destino o comprender su espíritu reside en la seguridad, el conocimiento del territorio y el respeto por las comunidades locales.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {[
            { icon: "health_and_safety", bg: "bg-primary-fixed", color: "text-primary", title: "Protocolo de Altura", desc: "Vehículos provistos de tubos de oxígeno medicinal, pulsioxímetros digitales y guías capacitados en aclimatación y primeros auxilios de montaña." },
            { icon: "psychology", bg: "bg-[#e8f1fa]", color: "text-tertiary", title: "Guías Nativos", desc: "Nuestros guías son residentes nacidos en Jujuy, profesionales matriculados que transmiten historias vivas y profundos saberes de su tierra." },
            { icon: "policy", bg: "bg-[#FEF3EB]", color: "text-secondary", title: "Flexibilidad Real", desc: "Políticas claras de reprogramación sin penalidad por condiciones climáticas de altura o reprogramaciones de vuelos comerciales." },
            { icon: "eco", bg: "bg-primary-fixed", color: "text-primary", title: "Turismo Sustentable", desc: "Fomentamos el desarrollo local apoyando cooperativas artesanales, comedores familiares y preservando los ecosistemas frágiles de Jujuy." },
          ].map((item) => (
            <div key={item.title} className="p-6 rounded-xl bg-surface-container-low border border-outline-variant/30 hover:border-primary transition-all">
              <div className={`w-12 h-12 rounded-lg ${item.bg} ${item.color} flex items-center justify-center mb-5`}>
                <span className="material-symbols-outlined text-[28px]">{item.icon}</span>
              </div>
              <h3 className="font-title-lg text-title-lg text-primary mb-2">{item.title}</h3>
              <p className="font-body-sm text-body-sm text-on-surface-variant">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── RESEÑAS ── */}
      <section className="py-24 bg-surface-container-low border-t border-outline-variant/40">
        <div className="max-w-7xl mx-auto px-6 md:px-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-6">
            <div>
              <span className="text-label-sm font-label-sm text-secondary uppercase tracking-widest block mb-2">Voces De Nuestros Viajeros</span>
              <h2 className="font-headline-lg text-headline-lg text-primary">Testimonios de Quienes Vivieron Jujuy</h2>
            </div>
            <div className="flex items-center gap-2">
              <div className="flex text-secondary">
                {Array.from({ length: 5 }).map((_, i) => (
                  <span key={i} className="material-symbols-outlined text-[20px]" style={{ fontVariationSettings: "'FILL' 1" }}>star</span>
                ))}
              </div>
              <span className="font-label-md text-label-md text-on-surface-variant font-bold">4.9 / 5 Certificado de Excelencia</span>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { initials: "CP", bg: "bg-primary-fixed", color: "text-primary", name: "Carolina P. & Familia", location: "Santiago de Chile · Viajó en Octubre 2024", text: "El viaje a Salinas Grandes y Purmamarca superó cada expectativa. Nuestro chofer-guía, Marcelo, manejó con serenidad impecable en la Cuesta de Lipán y nos cuidó con la altura. Imposible pedir mejor servicio." },
              { initials: "ML", bg: "bg-secondary-fixed", color: "text-secondary", name: "Martín & Lucía Gómez", location: "Buenos Aires, Argentina · Viajó en Septiembre 2024", text: "Contratamos la camioneta 4x4 para el traslado a Iruya y luego a El Hornocal. La puntualidad, el vehículo impecable y la calidez humana de TourAndino hicieron que nuestra experiencia fuera perfecta." },
              { initials: "DW", bg: "bg-tertiary-fixed", color: "text-tertiary", name: "David & Sarah Wright", location: "Córdoba, Argentina · Viajó en Agosto 2024", text: "Excelente atención en el traslado desde el aeropuerto hasta Tilcara y luego la excursión al Pucará y Calilegua. Muy recomendable el trato personal y la puntualidad." },
            ].map((r) => (
              <div key={r.initials} className="bg-surface-container-lowest p-8 rounded-xl border border-outline-variant/40 shadow-sm flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-1 text-secondary mb-4">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <span key={i} className="material-symbols-outlined text-[18px]" style={{ fontVariationSettings: "'FILL' 1" }}>star</span>
                    ))}
                  </div>
                  <p className="font-body-md text-body-md text-on-surface italic mb-6">"{r.text}"</p>
                </div>
                <div className="flex items-center gap-3 pt-4 border-t border-outline-variant/30">
                  <div className={`w-10 h-10 rounded-full ${r.bg} ${r.color} flex items-center justify-center font-bold text-title-md`}>{r.initials}</div>
                  <div>
                    <span className="font-title-md text-title-md text-on-surface block">{r.name}</span>
                    <span className="font-body-sm text-body-sm text-on-surface-variant">{r.location}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CONTACTO ── */}
      <section className="py-20 px-6 md:px-12 bg-primary text-white relative overflow-hidden" id="contacto">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center relative z-10">
          <div className="lg:col-span-7">
            <span className="text-label-sm font-label-sm text-primary-fixed uppercase tracking-widest block mb-3">Diseñemos Tu Travesía en Jujuy</span>
            <h2 className="font-headline-lg text-headline-lg text-surface-bright mb-4">¿Querés un itinerario o traslado personalizado?</h2>
            <p className="font-body-lg text-body-lg text-primary-fixed-dim/90 mb-8 max-w-xl">Escribinos directamente a nuestra guardia operativa en Jujuy. Coordinamos excursiones a medida y traslados punto a punto con respuestas inmediatas.</p>
            <div className="flex flex-wrap gap-4 text-body-md text-surface-container-low">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-secondary-fixed text-[20px]">check_circle</span>
                <span>Respuesta rápida garantizada</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-secondary-fixed text-[20px]">check_circle</span>
                <span>Cotizaciones directas y a medida</span>
              </div>
            </div>
          </div>
          <div className="lg:col-span-5 bg-surface-container-lowest text-on-surface p-8 rounded-2xl shadow-2xl border border-outline-variant/40">
            <h3 className="font-headline-sm text-headline-sm text-primary mb-1">Contacto Directo</h3>
            <p className="font-body-sm text-body-sm text-on-surface-variant mb-6">Dejanos tus datos y un especialista jujeño te asesorará al instante.</p>
            <div className="space-y-4">
              <div>
                <label className="block font-label-sm text-label-sm text-on-surface-variant uppercase mb-1">Nombre Completo</label>
                <input type="text" placeholder="Ej. Martina Rossi" className="w-full bg-surface-container-low border border-outline-variant/60 rounded-lg p-3 font-body-sm text-body-sm text-on-surface focus:outline-none focus:border-primary" />
              </div>
              <div>
                <label className="block font-label-sm text-label-sm text-on-surface-variant uppercase mb-1">WhatsApp o Teléfono</label>
                <input type="tel" placeholder="+54 9 388 ..." className="w-full bg-surface-container-low border border-outline-variant/60 rounded-lg p-3 font-body-sm text-body-sm text-on-surface focus:outline-none focus:border-primary" />
              </div>
              <div>
                <label className="block font-label-sm text-label-sm text-on-surface-variant uppercase mb-1">Destino o Traslado de Interés</label>
                <input type="text" placeholder="Ej. El Hornocal, Salinas Grandes o Traslado a Tilcara" className="w-full bg-surface-container-low border border-outline-variant/60 rounded-lg p-3 font-body-sm text-body-sm text-on-surface focus:outline-none focus:border-primary" />
              </div>
              <button type="button" className="w-full bg-secondary hover:bg-[#8e3706] text-white font-title-md text-title-md py-3.5 rounded-lg shadow transition-colors flex items-center justify-center gap-2">
                <span className="material-symbols-outlined text-[20px]">send</span>
                <span>Solicitar Asesoramiento</span>
              </button>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
}