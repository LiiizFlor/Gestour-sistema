import { ImageOff } from "lucide-react";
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
      className="group block overflow-hidden rounded-xl border border-outline-variant/50 bg-surface-container-lowest shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col"
    >
      {/* Imagen */}
      <div className="relative h-64 overflow-hidden bg-surface-container">
        {portada ? (
          <img
            src={urlImagen(portada.rutaArchivo)}
            alt=""
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-outline-variant">
            <ImageOff size={32} aria-hidden="true" />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />

        {/* Badges sobre la imagen */}
        <div className="absolute top-4 left-4 flex flex-wrap gap-2">
          {servicio.nivelDificultad && <DificultadBadge nivel={servicio.nivelDificultad} />}
          <span className="rounded-full px-3 py-1 font-label-sm text-label-sm bg-surface-container-lowest/90 text-on-surface flex items-center gap-1 backdrop-blur-sm font-semibold">
            <span className="material-symbols-outlined text-[15px]">schedule</span>
            {formatDuracion(servicio.duracionMinutos)}
          </span>
        </div>

        {/* Título sobre la imagen */}
        <div className="absolute bottom-4 left-4 right-4 text-white">
          <span className="font-label-sm text-label-sm uppercase text-secondary-fixed tracking-wider block text-[10px]">
            {servicio.origen.nombre}
          </span>
          <h3 className="font-headline-sm text-headline-sm text-white">{servicio.nombre}</h3>
        </div>
      </div>

      {/* Cuerpo */}
      <div className="p-6 flex-1 flex flex-col justify-between">
        <p className="font-body-md text-body-md text-on-surface-variant mb-6 line-clamp-3">
          {servicio.descripcion ?? `${servicio.origen.nombre} → ${servicio.destino.nombre}`}
        </p>
        <div className="pt-4 border-t border-outline-variant/30 flex items-center justify-between mt-auto">
          <span className="inline-flex items-center gap-1.5 text-body-sm text-on-surface-variant">
            <span className="material-symbols-outlined text-primary text-[18px]">place</span>
            {servicio.destino.nombre}
          </span>
          <span className="bg-secondary text-white font-title-md text-title-md px-4 py-2 rounded-lg shadow-sm flex items-center gap-1 text-[14px] group-hover:bg-[#8e3706] transition-colors">
            <span>Ver detalle</span>
            <span className="material-symbols-outlined text-[16px]">chevron_right</span>
          </span>
        </div>
      </div>
    </Link>
  );
}
