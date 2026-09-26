import { useEffect, useMemo, useState } from "react";
import { AlertCircle, Compass, Loader2, Search } from "lucide-react";
import { listServiciosPublicos } from "../../api/serviciosPublicos";
import { ApiError } from "../../api/client";
import { NivelDificultad, ServicioResumenFila } from "../../types/servicio";
import { ExcursionCard } from "./ExcursionCard";
import { ExcursionCardSkeleton } from "./CatalogoSkeleton";
import indioImg from "../../assets/indio_2.jpg";

type FiltroDificultad = "todas" | NivelDificultad;
type FiltroDuracionExcursion = "todas" | "medio_dia" | "dia_completo";

const DURACION_MEDIO_DIA_MAX_MINUTOS = 240;

function coincideDuracionExcursion(minutos: number, filtro: FiltroDuracionExcursion): boolean {
  if (filtro === "todas") return true;
  if (filtro === "medio_dia") return minutos <= DURACION_MEDIO_DIA_MAX_MINUTOS;
  return minutos > DURACION_MEDIO_DIA_MAX_MINUTOS;
}

export function ExcursionesPage() {
  const [servicios, setServicios] = useState<ServicioResumenFila[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const [filtroDificultad, setFiltroDificultad] = useState<FiltroDificultad>("todas");
  const [filtroDuracion, setFiltroDuracion] = useState<FiltroDuracionExcursion>("todas");

  useEffect(() => {
    window.scrollTo(0, 0);
    cargarServicios();
  }, []);

  async function cargarServicios() {
    setIsLoading(true);
    setError(null);
    try {
      const { servicios: lista } = await listServiciosPublicos();
      setServicios(lista.filter((s) => s.tipo === "EXCURSION"));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "No se pudieron cargar las excursiones");
    } finally {
      setIsLoading(false);
    }
  }

  const excursionesFiltradas = useMemo(
    () =>
      servicios.filter((s) => {
        const coincideDificultad = filtroDificultad === "todas" || s.nivelDificultad === filtroDificultad;
        return coincideDificultad && coincideDuracionExcursion(s.duracionMinutos, filtroDuracion);
      }),
    [servicios, filtroDificultad, filtroDuracion],
  );

  const hayFiltrosActivos = filtroDificultad !== "todas" || filtroDuracion !== "todas";

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 font-mulish selection:bg-orange-200 selection:text-orange-900">
      
      <section className="relative flex h-[60vh] min-h-[450px] items-center justify-center overflow-hidden">
        <img
          src={indioImg}
          alt="Monumento a los Héroes de la Independencia"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-black/40" />
        
        <div className="relative z-10 mt-16 flex w-full max-w-4xl flex-col items-center px-6 text-center sm:px-10">
          <span className="mb-4 flex items-center gap-2 rounded-full border border-white/30 bg-black/30 px-4 py-1.5 text-sm font-medium tracking-wide text-white backdrop-blur-sm">
            <Compass size={16} className="text-orange-400" /> Viví la aventura
          </span>
          <h1 className="font-volkhov text-5xl font-bold tracking-tight text-white drop-shadow-md sm:text-6xl xl:text-7xl">
            Nuestras Excursiones
          </h1>
          <p className="mt-6 max-w-2xl text-lg font-medium text-white/95 drop-shadow-md sm:text-xl">
            Sumergite en la inmensidad de Jujuy. Paisajes que quitan el aliento y cultura que abraza.
          </p>
        </div>
      </section>

      <div className="relative flex-1">
        {/* Contenedor encapsulado para que el glow no rompa la página */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
          <div className="absolute left-[10%] top-20 h-[500px] w-[500px] rounded-full bg-orange-400/10 blur-[120px]" />
          <div className="absolute right-[5%] top-80 h-[400px] w-[400px] rounded-full bg-rose-400/10 blur-[100px]" />
        </div>
        
        <div className="relative z-20 mx-auto max-w-7xl px-6 pb-24 sm:px-10">
          
          {/* Barra de Filtros Premium (Glassmorphism) */}
          <div className="mx-auto -mt-10 mb-16 flex max-w-fit flex-col items-center justify-center gap-3 rounded-[2.5rem] border border-white/60 bg-white/70 p-4 shadow-2xl shadow-orange-900/10 backdrop-blur-xl ring-1 ring-black/5 sm:flex-row sm:gap-2">
            <div className="flex h-12 items-center gap-2 rounded-full bg-orange-50 px-5 text-orange-600">
              <Search size={20} />
              <span className="text-sm font-bold">Encontrá tu viaje</span>
            </div>
            
            <div className="flex flex-col gap-2 sm:flex-row">
              <select
                value={filtroDificultad}
                onChange={(event) => setFiltroDificultad(event.target.value as FiltroDificultad)}
                className="h-12 w-full cursor-pointer appearance-none rounded-full border-none bg-transparent px-6 text-sm font-semibold text-gray-700 outline-none transition-all hover:bg-white focus:bg-white focus:ring-2 focus:ring-orange-500 sm:w-56"
              >
                <option value="todas">Cualquier dificultad</option>
                <option value="FACIL">Dificultad Fácil</option>
                <option value="MODERADA">Dificultad Moderada</option>
                <option value="DIFICIL">Dificultad Difícil</option>
              </select>

              <div className="hidden h-8 w-px bg-gray-300 sm:block" aria-hidden="true" />

              <select
                value={filtroDuracion}
                onChange={(event) => setFiltroDuracion(event.target.value as FiltroDuracionExcursion)}
                className="h-12 w-full cursor-pointer appearance-none rounded-full border-none bg-transparent px-6 text-sm font-semibold text-gray-700 outline-none transition-all hover:bg-white focus:bg-white focus:ring-2 focus:ring-orange-500 sm:w-56"
              >
                <option value="todas">Cualquier duración</option>
                <option value="medio_dia">Medio día</option>
                <option value="dia_completo">Día completo</option>
              </select>
            </div>
          </div>

          {/* Grilla Animada */}
          <div className="animate-in fade-in slide-in-from-bottom-8 duration-700 delay-150 fill-mode-both">
            {isLoading && (
              <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
                {Array.from({ length: 6 }).map((_, index) => (
                  <ExcursionCardSkeleton key={index} />
                ))}
              </div>
            )}

            {!isLoading && error && (
              <div className="mx-auto flex max-w-md flex-col items-center rounded-3xl bg-white p-8 text-center shadow-2xl shadow-orange-900/5 ring-1 ring-black/5">
                <AlertCircle size={48} className="text-red-500 mb-4" aria-hidden="true" />
                <p className="font-medium text-gray-700">{error}</p>
                <button
                  type="button"
                  onClick={cargarServicios}
                  className="mt-6 rounded-full bg-gray-900 px-8 py-3 text-sm font-bold text-white transition-colors hover:bg-gray-800"
                >
                  Reintentar
                </button>
              </div>
            )}

            {!isLoading && !error && excursionesFiltradas.length === 0 && (
              <div className="mx-auto flex max-w-lg flex-col items-center rounded-3xl bg-white p-12 text-center shadow-2xl shadow-orange-900/5 ring-1 ring-black/5">
                <div className="flex h-24 w-24 items-center justify-center rounded-full bg-orange-50 mb-6">
                  <Compass size={48} className="text-orange-400" aria-hidden="true" />
                </div>
                <h3 className="font-volkhov text-2xl font-bold text-gray-900">No hay resultados</h3>
                <p className="mt-3 text-gray-500">
                  {hayFiltrosActivos
                    ? "Cambiá las opciones de búsqueda para encontrar tu excursión ideal."
                    : "Todavía no hay excursiones publicadas en esta sección."}
                </p>
              </div>
            )}

            {!isLoading && !error && excursionesFiltradas.length > 0 && (
              <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3 relative z-30">
                {excursionesFiltradas.map((servicio) => (
                  <ExcursionCard key={servicio.id} servicio={servicio} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}