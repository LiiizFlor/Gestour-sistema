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
    <div>
      <section className="relative flex h-[70vh] min-h-[420px] items-end overflow-hidden">
        <img
          src={quebradaImg}
          alt=""
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-black/10" />
        <div className="relative z-10 px-6 pb-14 sm:px-10">
          <h1 className="text-4xl font-bold tracking-tight text-white sm:text-5xl xl:text-6xl">
            Gestour
          </h1>
          <p className="mt-3 max-w-lg text-lg text-white/85 xl:text-xl">
            Excursiones y traslados por la Quebrada de Humahuaca y toda la provincia de Jujuy.
          </p>
        </div>
      </section>

      <section id="excursiones" className="mx-auto max-w-6xl scroll-mt-16 px-6 py-16 sm:px-10">
        <h2 className="text-2xl font-bold text-gray-900 sm:text-3xl">Excursiones</h2>
        <p className="mt-2 text-base text-gray-500">
          Recorridos guiados para descubrir los paisajes de Jujuy.
        </p>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
          <select
            value={filtroDificultad}
            onChange={(event) => setFiltroDificultad(event.target.value as FiltroDificultad)}
            className="h-11 rounded-lg border border-gray-300 px-3 text-sm text-gray-900 outline-none transition-colors focus-visible:border-gray-900 focus-visible:ring-2 focus-visible:ring-gray-900"
          >
            <option value="todas">Cualquier dificultad</option>
            <option value="FACIL">Fácil</option>
            <option value="MODERADA">Moderada</option>
            <option value="DIFICIL">Difícil</option>
          </select>

          <select
            value={filtroDuracion}
            onChange={(event) => setFiltroDuracion(event.target.value as FiltroDuracion)}
            className="h-11 rounded-lg border border-gray-300 px-3 text-sm text-gray-900 outline-none transition-colors focus-visible:border-gray-900 focus-visible:ring-2 focus-visible:ring-gray-900"
          >
            <option value="todas">Cualquier duración</option>
            <option value="medio_dia">Medio día</option>
            <option value="dia_completo">Día completo</option>
          </select>
        </div>

        <div className="mt-8">
          {isLoading && (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, index) => (
                <ExcursionCardSkeleton key={index} />
              ))}
            </div>
          )}

          {!isLoading && error && (
            <div className="flex flex-col items-center gap-3 py-16 text-center">
              <AlertCircle size={28} className="text-red-500" aria-hidden="true" />
              <p className="text-sm text-gray-600">{error}</p>
              <button
                type="button"
                onClick={cargarServicios}
                className="h-10 rounded-lg border border-gray-300 px-4 text-sm font-medium text-gray-700 outline-none transition-colors hover:bg-gray-50 focus-visible:ring-2 focus-visible:ring-gray-900"
              >
                Reintentar
              </button>
            </div>
          )}

          {!isLoading && !error && excursionesFiltradas.length === 0 && (
            <div className="flex flex-col items-center gap-2 py-16 text-center text-gray-500">
              <Compass size={28} className="text-gray-300" aria-hidden="true" />
              <p className="text-sm">
                {hayFiltrosActivos
                  ? "Ninguna excursión coincide con los filtros elegidos."
                  : "Todavía no hay excursiones publicadas."}
              </p>
            </div>
          )}

          {!isLoading && !error && excursionesFiltradas.length > 0 && (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {excursionesFiltradas.map((servicio) => (
                <ExcursionCard key={servicio.id} servicio={servicio} />
              ))}
            </div>
          )}
        </div>
      </section>

      <section id="traslados" className="scroll-mt-16 bg-gray-50 py-16">
        <div className="mx-auto max-w-6xl px-6 sm:px-10">
          <h2 className="text-2xl font-bold text-gray-900 sm:text-3xl">Traslados</h2>
          <p className="mt-2 text-base text-gray-500">Movilidad directa entre los puntos que necesités.</p>

          <div className="mt-8">
            {isLoading && (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {Array.from({ length: 4 }).map((_, index) => (
                  <TrasladoCardSkeleton key={index} />
                ))}
              </div>
            )}

            {!isLoading && !error && traslados.length === 0 && (
              <p className="py-8 text-center text-sm text-gray-500">
                Todavía no hay traslados publicados.
              </p>
            )}

            {!isLoading && !error && traslados.length > 0 && (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {traslados.map((servicio) => (
                  <TrasladoCard key={servicio.id} servicio={servicio} />
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
