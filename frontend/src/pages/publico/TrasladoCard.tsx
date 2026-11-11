import { Car, ImageOff } from "lucide-react";
import { Link } from "react-router-dom";
import { ServicioResumenFila } from "../../types/servicio";
import { formatDuracion } from "../../utils/duracion";
import { urlImagen } from "../../utils/imagenes";

export function TrasladoCard({ servicio }: { servicio: ServicioResumenFila }) {
  const portada = servicio.imagenes[0];

  return (
    <Link
      to={`/traslados/${servicio.id}`}
      className="group block overflow-hidden rounded-xl border border-gray-200 bg-white transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
    >
      {/* Contenedor de la imagen con altura equilibrada y el badge de auto */}
      <div className="relative h-44 overflow-hidden bg-gray-100">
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
        
        {/* Etiqueta flotante indicando que es un traslado con su respectivo ícono */}
        <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1 text-xs font-medium text-gray-900 shadow-sm backdrop-blur-sm">
          <Car size={14} className="text-orange-600" aria-hidden="true" />
          Traslado
        </span>
      </div>

      <div className="p-5">
        <h3 className="font-volkhov text-lg font-semibold text-gray-900 transition-colors group-hover:text-orange-600">
          {servicio.nombre}
        </h3>
        <p className="mt-1 text-sm text-gray-500">
          {servicio.origen.nombre} → {servicio.destino.nombre}
        </p>

        <div className="mt-3 flex items-center gap-2">
          <span className="text-sm text-gray-600">{formatDuracion(servicio.duracionMinutos)}</span>
        </div>
      </div>
    </Link>
  );
}