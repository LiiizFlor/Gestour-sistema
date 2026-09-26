import { Compass, ImageOff } from "lucide-react";
import { Link } from "react-router-dom";
import { ServicioResumenFila } from "../../types/servicio";
import { formatDuracion } from "../../utils/duracion";
import { urlImagen } from "../../utils/imagenes";
import { DificultadBadge } from "./DificultadBadge";

export function ExcursionCard({ servicio }: { servicio: ServicioResumenFila }) {
  const portada = servicio.imagenes[0];

  return (
    <Link
      to={`/excursiones/${servicio.id}`}
      className="group block overflow-hidden rounded-xl border border-gray-200 bg-white transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-gray-100">
        {portada ? (
          <img
            src={urlImagen(portada.rutaArchivo)}
            alt=""
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-gray-300">
            <ImageOff size={32} aria-hidden="true" />
          </div>
        )}
        
        {/* Etiqueta flotante indicando que es una excursión con su respectivo ícono */}
        <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1 text-xs font-medium text-gray-900 shadow-sm backdrop-blur-sm">
          <Compass size={14} className="text-orange-600" aria-hidden="true" />
          Excursión
        </span>
      </div>

      <div className="p-5">
        {/* El título ahora cambia de color al pasar el cursor (group-hover) */}
        <h3 className="font-volkhov text-lg font-semibold text-gray-900 transition-colors group-hover:text-orange-600">
          {servicio.nombre}
        </h3>
        <p className="mt-1 text-sm text-gray-500">
          {servicio.origen.nombre} → {servicio.destino.nombre}
        </p>

        <div className="mt-3 flex items-center gap-2">
          <span className="text-sm text-gray-600">{formatDuracion(servicio.duracionMinutos)}</span>
          {servicio.nivelDificultad && (
            <>
              <span className="text-gray-300">·</span>
              <DificultadBadge nivel={servicio.nivelDificultad} />
            </>
          )}
        </div>
      </div>
    </Link>
  );
}