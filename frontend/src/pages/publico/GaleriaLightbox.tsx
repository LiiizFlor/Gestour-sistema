import { useCallback, useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { ImagenServicio } from "../../types/servicio";
import { urlImagen } from "../../utils/imagenes";

interface GaleriaLightboxProps {
  imagenes: ImagenServicio[];
  indiceInicial: number;
  nombreServicio: string;
  onClose: () => void;
}

export function GaleriaLightbox({
  imagenes,
  indiceInicial,
  nombreServicio,
  onClose,
}: GaleriaLightboxProps) {
  const [indice, setIndice] = useState(indiceInicial);

  const anterior = useCallback(() => {
    setIndice((actual) => (actual - 1 + imagenes.length) % imagenes.length);
  }, [imagenes.length]);

  const siguiente = useCallback(() => {
    setIndice((actual) => (actual + 1) % imagenes.length);
  }, [imagenes.length]);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
      if (event.key === "ArrowLeft") anterior();
      if (event.key === "ArrowRight") siguiente();
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onClose, anterior, siguiente]);

  const imagenActual = imagenes[indice];
  const haySiguienteAnterior = imagenes.length > 1;

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4"
      onClick={onClose}
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Cerrar"
        className="absolute right-4 top-4 rounded-full p-2 text-white/80 outline-none transition-colors hover:bg-white/10 hover:text-white focus-visible:ring-2 focus-visible:ring-white"
      >
        <X size={24} aria-hidden="true" />
      </button>

      {haySiguienteAnterior && (
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            anterior();
          }}
          aria-label="Imagen anterior"
          className="absolute left-2 rounded-full p-2 text-white/80 outline-none transition-colors hover:bg-white/10 hover:text-white focus-visible:ring-2 focus-visible:ring-white sm:left-4"
        >
          <ChevronLeft size={32} aria-hidden="true" />
        </button>
      )}

      <img
        src={urlImagen(imagenActual.rutaArchivo)}
        alt={nombreServicio}
        onClick={(event) => event.stopPropagation()}
        className="max-h-[90vh] max-w-[90vw] object-contain"
      />

      {haySiguienteAnterior && (
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            siguiente();
          }}
          aria-label="Imagen siguiente"
          className="absolute right-2 rounded-full p-2 text-white/80 outline-none transition-colors hover:bg-white/10 hover:text-white focus-visible:ring-2 focus-visible:ring-white sm:right-4"
        >
          <ChevronRight size={32} aria-hidden="true" />
        </button>
      )}

      {haySiguienteAnterior && (
        <p className="absolute bottom-4 text-sm text-white/70">
          {indice + 1} / {imagenes.length}
        </p>
      )}
    </div>
  );
}
