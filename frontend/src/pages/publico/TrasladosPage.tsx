import { useEffect, useMemo, useState } from "react";
import { AlertCircle, Car, Loader2, MapPin } from "lucide-react";
import { listServiciosPublicos } from "../../api/serviciosPublicos";
import { ApiError } from "../../api/client";
import { ServicioResumenFila } from "../../types/servicio";
import { TrasladoCard } from "./TrasladoCard";
import { TrasladoCardSkeleton } from "./CatalogoSkeleton";
import rutaImg from "../../assets/ruta3.jpg";

type FiltroDuracionTraslado = "todas" | "rapido" | "medio" | "largo";

function coincideDuracionTraslado(minutos: number, filtro: FiltroDuracionTraslado): boolean {
  if (filtro === "todas") return true;
  if (filtro === "rapido") return minutos <= 60;
  if (filtro === "medio") return minutos > 60 && minutos <= 180;
  return minutos > 180;
}

export function TrasladosPage() {
  const [servicios, setServicios] = useState<ServicioResumenFila[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const [filtroDuracion, setFiltroDuracion] = useState<FiltroDuracionTraslado>("todas");

  useEffect(() => {
    window.scrollTo(0, 0);
    cargarServicios();
  }, []);

  async function cargarServicios() {
    setIsLoading(true);
    setError(null);
    try {
      const { servicios: lista } = await listServiciosPublicos();
      setServicios(lista.filter((s) => s.tipo === "TRASLADO"));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "No se pudieron cargar los traslados");
    } finally {
      setIsLoading(false);
    }
  }

  const trasladosFiltrados = useMemo(
    () => servicios.filter((s) => coincideDuracionTraslado(s.duracionMinutos, filtroDuracion)),
    [servicios, filtroDuracion],
  );

  const hayFiltrosActivos = filtroDuracion !== "todas";

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 font-mulish selection:bg-emerald-200 selection:text-emerald-900">
      
      <section className="relative flex h-[60vh] min-h-[450px] items-center justify-center overflow-hidden">
        <img
          src={rutaImg}
          alt="Ruta de colores en Jujuy"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-black/40" />
        
        <div className="relative z-10 mt-16 flex w-full max-w-4xl flex-col items-center px-6 text-center sm:px-10">
          <span className="mb-4 flex items-center gap-2 rounded-full border border-white/30 bg-black/30 px-4 py-1.5 text-sm font-medium tracking-wide text-white backdrop-blur-sm">
            <Car size={16} className="text-emerald-400" /> Movilidad Premium
          </span>
          <h1 className="font-volkhov text-5xl font-bold tracking-tight text-white drop-shadow-md sm:text-6xl xl:text-7xl">
            Nuestros Traslados
          </h1>
          <p className="mt-6 max-w-2xl text-lg font-medium text-white/95 drop-shadow-md sm:text-xl">
            Relajate y disfrutá del paisaje. Nosotros nos encargamos de llevarte a tu destino con puntualidad y seguridad.
          </p>
        </div>
      </section>

      <div className="relative flex-1">
        {/* Glow Effects Encapsulados */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
          <div className="absolute right-[5%] top-10 h-[500px] w-[500px] rounded-full bg-emerald-400/10 blur-[130px]" />
          <div className="absolute left-[10%] top-60 h-[400px] w-[400px] rounded-full bg-blue-400/5 blur-[100px]" />
        </div>

        <div className="relative z-20 mx-auto max-w-7xl px-6 pb-24 sm:px-10">
          
          {/* Barra de Filtros Premium (Glassmorphism) */}
          <div className="mx-auto -mt-10 mb-16 flex max-w-fit flex-col items-center justify-center gap-3 rounded-[2.5rem] border border-white/60 bg-white/70 p-4 shadow-2xl shadow-emerald-900/10 backdrop-blur-xl ring-1 ring-black/5 sm:flex-row sm:gap-2">
            <div className="flex h-12 items-center gap-2 rounded-full bg-slate-900 px-5 text-white">
              <MapPin size={18} className="text-emerald-400" />
              <span className="text-sm font-bold">Trayectos</span>
            </div>
            
            <select
              value={filtroDuracion}
              onChange={(event) => setFiltroDuracion(event.target.value as FiltroDuracionTraslado)}
              className="h-12 w-full cursor-pointer appearance-none rounded-full border-none bg-transparent px-6 text-sm font-semibold text-gray-700 outline-none transition-all hover:bg-white focus:bg-white focus:ring-2 focus:ring-emerald-500 sm:w-72"
            >
              <option value="todas">Ver todos los destinos</option>
              <option value="rapido">Distancias cortas (hasta 1 hs)</option>
              <option value="medio">Distancias medias (1 a 3 hs)</option>
              <option value="largo">Larga distancia (+3 hs)</option>
            </select>
          </div>

          {/* Grilla Animada */}
          <div className="animate-in fade-in slide-in-from-bottom-8 duration-700 delay-150 fill-mode-both">
            {isLoading && (
              <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
                {Array.from({ length: 6 }).map((_, index) => (
                  <TrasladoCardSkeleton key={index} />
                ))}
              </div>
            )}

            {!isLoading && error && (
              <div className="mx-auto flex max-w-md flex-col items-center rounded-3xl bg-white p-8 text-center shadow-2xl shadow-emerald-900/5 ring-1 ring-black/5">
                <AlertCircle size={48} className="text-red-500 mb-4" aria-hidden="true" />
                <p className="font-medium text-gray-700">{error}</p>
                <button
                  type="button"
                  onClick={cargarServicios}
                  className="mt-6 rounded-full bg-slate-900 px-8 py-3 text-sm font-bold text-white transition-colors hover:bg-slate-800"
                >
                  Reintentar
                </button>
              </div>
            )}

            {!isLoading && !error && trasladosFiltrados.length === 0 && (
              <div className="mx-auto flex max-w-lg flex-col items-center rounded-3xl bg-white p-12 text-center shadow-2xl shadow-emerald-900/5 ring-1 ring-black/5">
                <div className="flex h-24 w-24 items-center justify-center rounded-full bg-slate-100 mb-6">
                  <Car size={48} className="text-slate-400" aria-hidden="true" />
                </div>
                <h3 className="font-volkhov text-2xl font-bold text-gray-900">No hay traslados</h3>
                <p className="mt-3 text-gray-500">
                  {hayFiltrosActivos
                    ? "No encontramos trayectos que coincidan con la distancia seleccionada."
                    : "Todavía no hay traslados publicados en esta sección."}
                </p>
              </div>
            )}

            {!isLoading && !error && trasladosFiltrados.length > 0 && (
              <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3 relative z-30">
                {trasladosFiltrados.map((servicio) => (
                  <TrasladoCard key={servicio.id} servicio={servicio} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}