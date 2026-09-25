import { ImageOff } from "lucide-react";
import { ImagenServicio } from "../../types/servicio";
import { urlImagen } from "../../utils/imagenes";

interface GaleriaExcursionProps {
  imagenes: ImagenServicio[];
  nombreServicio: string;
  onAbrirGaleria: (indiceInicial: number) => void;
}

export function GaleriaExcursion({ imagenes, nombreServicio, onAbrirGaleria }: GaleriaExcursionProps) {
  if (imagenes.length === 0) {
    return (
      <div className="flex h-72 items-center justify-center rounded-xl bg-gray-100 text-gray-300 sm:h-96">
        <ImageOff size={40} aria-hidden="true" />
      </div>
    );
  }

  const [portada, ...resto] = imagenes;

  if (imagenes.length === 1) {
    return (
      <button
        type="button"
        onClick={() => onAbrirGaleria(0)}
        className="block h-72 w-full overflow-hidden rounded-xl sm:h-96"
      >
        <img
          src={urlImagen(portada.rutaArchivo)}
          alt={nombreServicio}
          className="h-full w-full object-cover"
        />
      </button>
    );
  }

  const secundarias = resto.slice(0, 2);
  const restantes = imagenes.length - 3;

  return (
    <div className="grid h-72 grid-cols-3 grid-rows-2 gap-2 sm:h-96">
      <button
        type="button"
        onClick={() => onAbrirGaleria(0)}
        className="col-span-2 row-span-2 overflow-hidden rounded-xl"
      >
        <img
          src={urlImagen(portada.rutaArchivo)}
          alt={nombreServicio}
          className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
        />
      </button>

      {secundarias.map((imagen, index) => {
        const esUltimaVisible = index === secundarias.length - 1 && restantes > 0;
        const filaClase = secundarias.length === 1 ? "row-span-2" : "row-span-1";

        return (
          <button
            key={imagen.id}
            type="button"
            onClick={() => onAbrirGaleria(esUltimaVisible ? 3 : index + 1)}
            className={`relative col-span-1 ${filaClase} overflow-hidden rounded-xl`}
          >
            <img
              src={urlImagen(imagen.rutaArchivo)}
              alt=""
              className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
            />
            {esUltimaVisible && (
              <span className="absolute inset-0 flex items-center justify-center bg-black/50 text-sm font-medium text-white">
                Ver galería (+{restantes})
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
