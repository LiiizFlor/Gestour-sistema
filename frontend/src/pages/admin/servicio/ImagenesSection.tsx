import { ChangeEvent, DragEvent, useRef, useState } from "react";
import { AlertCircle, Loader2, Star, Trash2, Upload } from "lucide-react";
import * as imagenesApi from "../../../api/servicioImagenes";
import { ApiError } from "../../../api/client";
import { ImagenServicio } from "../../../types/servicio";
import { urlImagen } from "../../../utils/imagenes";

const TIPOS_PERMITIDOS = ["image/jpeg", "image/png", "image/webp"];
const CINCO_MB = 5 * 1024 * 1024;
const MAX_IMAGENES = 10;

interface ImagenesSectionProps {
  servicioId: string;
  imagenes: ImagenServicio[];
  onImagenesChange: (imagenes: ImagenServicio[]) => void;
}

export function ImagenesSection({
  servicioId,
  imagenes,
  onImagenesChange,
}: ImagenesSectionProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [mutandoId, setMutandoId] = useState<string | null>(null);

  function validarArchivos(files: File[]): string | null {
    for (const file of files) {
      if (!TIPOS_PERMITIDOS.includes(file.type)) {
        return "Solo se permiten imágenes JPG, JPEG, PNG o WEBP";
      }
      if (file.size > CINCO_MB) {
        return "El archivo supera el tamaño máximo permitido (5 MB)";
      }
    }
    if (imagenes.length + files.length > MAX_IMAGENES) {
      return `Un servicio admite un máximo de ${MAX_IMAGENES} imágenes`;
    }
    return null;
  }

  async function subir(files: File[]) {
    if (files.length === 0) return;

    const mensajeError = validarArchivos(files);
    if (mensajeError) {
      setError(mensajeError);
      return;
    }

    setError(null);
    setIsUploading(true);

    try {
      const { imagenes: actualizadas } = await imagenesApi.subirImagenes(servicioId, files);
      onImagenesChange(actualizadas);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "No se pudieron subir las imágenes");
    } finally {
      setIsUploading(false);
    }
  }

  function handleInputChange(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);
    subir(files);
    event.target.value = "";
  }

  function handleDropArchivos(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setIsDragOver(false);
    const files = Array.from(event.dataTransfer.files);
    subir(files);
  }

  async function handleEliminar(imagenId: string) {
    setMutandoId(imagenId);
    setError(null);

    try {
      const { imagenes: actualizadas } = await imagenesApi.eliminarImagen(servicioId, imagenId);
      onImagenesChange(actualizadas);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "No se pudo eliminar la imagen");
    } finally {
      setMutandoId(null);
    }
  }

  async function handleMarcarPortada(imagenId: string) {
    setMutandoId(imagenId);
    setError(null);

    try {
      const { imagenes: actualizadas } = await imagenesApi.marcarPortada(servicioId, imagenId);
      onImagenesChange(actualizadas);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "No se pudo marcar como portada");
    } finally {
      setMutandoId(null);
    }
  }

  async function handleSoltarReordenar(destinoId: string) {
    const idArrastrada = draggedId;
    setDraggedId(null);

    if (!idArrastrada || idArrastrada === destinoId) {
      return;
    }

    const ordenActual = [...imagenes].sort((a, b) => a.orden - b.orden);
    const desdeIndex = ordenActual.findIndex((imagen) => imagen.id === idArrastrada);
    const hastaIndex = ordenActual.findIndex((imagen) => imagen.id === destinoId);
    if (desdeIndex === -1 || hastaIndex === -1) return;

    const [movida] = ordenActual.splice(desdeIndex, 1);
    ordenActual.splice(hastaIndex, 0, movida);

    setError(null);

    try {
      const { imagenes: actualizadas } = await imagenesApi.reordenarImagenes(
        servicioId,
        ordenActual.map((imagen) => imagen.id),
      );
      onImagenesChange(actualizadas);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "No se pudo reordenar las imágenes");
    }
  }

  const imagenesOrdenadas = [...imagenes].sort((a, b) => a.orden - b.orden);

  return (
    <section className="rounded-xl border border-gray-200 bg-white p-6">
      <h2 className="text-lg font-semibold text-gray-900">Imágenes</h2>
      <p className="mt-1 text-sm text-gray-500">
        Hasta {MAX_IMAGENES} imágenes. JPG, PNG o WEBP, máximo 5 MB cada una.
      </p>

      <div
        onClick={() => inputRef.current?.click()}
        onDragOver={(event) => {
          event.preventDefault();
          setIsDragOver(true);
        }}
        onDragLeave={() => setIsDragOver(false)}
        onDrop={handleDropArchivos}
        role="button"
        tabIndex={0}
        onKeyDown={(event) => {
          if (event.key === "Enter") inputRef.current?.click();
        }}
        className={`mt-4 flex h-32 cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed text-center transition-colors ${
          isDragOver ? "border-orange-500 bg-orange-50" : "border-gray-300 hover:bg-gray-50"
        }`}
      >
        {isUploading ? (
          <>
            <Loader2 size={22} className="animate-spin text-gray-400" aria-hidden="true" />
            <p className="text-sm text-gray-500">Subiendo...</p>
          </>
        ) : (
          <>
            <Upload size={22} className="text-gray-400" aria-hidden="true" />
            <p className="text-sm text-gray-500">
              Arrastrá imágenes acá, o hacé clic para elegir archivos
            </p>
          </>
        )}
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          onChange={handleInputChange}
          className="hidden"
        />
      </div>

      {error && (
        <p role="alert" className="mt-2 flex items-center gap-1.5 text-sm text-red-600">
          <AlertCircle size={14} aria-hidden="true" />
          {error}
        </p>
      )}

      {imagenesOrdenadas.length > 0 && (
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {imagenesOrdenadas.map((imagen) => (
            <div
              key={imagen.id}
              draggable
              onDragStart={() => setDraggedId(imagen.id)}
              onDragOver={(event) => event.preventDefault()}
              onDrop={() => handleSoltarReordenar(imagen.id)}
              className="group relative cursor-move overflow-hidden rounded-lg border border-gray-200"
            >
              <img
                src={urlImagen(imagen.rutaArchivo)}
                alt=""
                className="h-28 w-full object-cover"
              />
              {imagen.esPortada && (
                <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-orange-500 px-2 py-0.5 text-xs font-medium text-white">
                  <Star size={10} aria-hidden="true" />
                  Portada
                </span>
              )}
              <div className="absolute inset-x-0 bottom-0 flex items-center justify-end gap-1 bg-gradient-to-t from-black/60 to-transparent p-2 opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100">
                {!imagen.esPortada && (
                  <button
                    type="button"
                    onClick={() => handleMarcarPortada(imagen.id)}
                    disabled={mutandoId === imagen.id}
                    aria-label="Marcar como portada"
                    className="rounded p-1.5 text-white outline-none transition-colors hover:bg-white/20 focus-visible:ring-2 focus-visible:ring-white disabled:opacity-50"
                  >
                    <Star size={14} aria-hidden="true" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => handleEliminar(imagen.id)}
                  disabled={mutandoId === imagen.id}
                  aria-label="Eliminar imagen"
                  className="rounded p-1.5 text-white outline-none transition-colors hover:bg-white/20 focus-visible:ring-2 focus-visible:ring-white disabled:opacity-50"
                >
                  <Trash2 size={14} aria-hidden="true" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
