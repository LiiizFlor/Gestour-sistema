import { ChangeEvent, DragEvent, useEffect, useMemo, useRef, useState } from "react";
import { AlertCircle, Star, Trash2, Upload } from "lucide-react";

const TIPOS_PERMITIDOS = ["image/jpeg", "image/png", "image/webp"];
const CINCO_MB = 5 * 1024 * 1024;
const MAX_IMAGENES = 10;

interface ImagenesBorradorProps {
  archivos: File[];
  onChange: (archivos: File[]) => void;
}

export function ImagenesBorrador({ archivos, onChange }: ImagenesBorradorProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);

  const urls = useMemo(() => archivos.map((archivo) => URL.createObjectURL(archivo)), [archivos]);

  useEffect(() => {
    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [urls]);

  function validarYAgregar(nuevos: File[]) {
    if (nuevos.length === 0) return;

    for (const file of nuevos) {
      if (!TIPOS_PERMITIDOS.includes(file.type)) {
        setError("Solo se permiten imágenes JPG, JPEG, PNG o WEBP");
        return;
      }
      if (file.size > CINCO_MB) {
        setError("El archivo supera el tamaño máximo permitido (5 MB)");
        return;
      }
    }

    if (archivos.length + nuevos.length > MAX_IMAGENES) {
      setError(`Un servicio admite un máximo de ${MAX_IMAGENES} imágenes`);
      return;
    }

    setError(null);
    onChange([...archivos, ...nuevos]);
  }

  function handleInputChange(event: ChangeEvent<HTMLInputElement>) {
    validarYAgregar(Array.from(event.target.files ?? []));
    event.target.value = "";
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setIsDragOver(false);
    validarYAgregar(Array.from(event.dataTransfer.files));
  }

  function quitar(index: number) {
    onChange(archivos.filter((_, i) => i !== index));
  }

  function soltarReordenar(destinoIndex: number) {
    const origenIndex = draggedIndex;
    setDraggedIndex(null);

    if (origenIndex === null || origenIndex === destinoIndex) {
      return;
    }

    const copia = [...archivos];
    const [movido] = copia.splice(origenIndex, 1);
    copia.splice(destinoIndex, 0, movido);
    onChange(copia);
  }

  return (
    <section className="rounded-xl border border-gray-200 bg-white p-6">
      <h2 className="text-lg font-semibold text-gray-900">Imágenes</h2>
      <p className="mt-1 text-sm text-gray-500">
        Hasta {MAX_IMAGENES} imágenes. JPG, PNG o WEBP, máximo 5 MB cada una. Se suben apenas se
        crea el servicio.
      </p>

      <div
        onClick={() => inputRef.current?.click()}
        onDragOver={(event) => {
          event.preventDefault();
          setIsDragOver(true);
        }}
        onDragLeave={() => setIsDragOver(false)}
        onDrop={handleDrop}
        role="button"
        tabIndex={0}
        onKeyDown={(event) => {
          if (event.key === "Enter") inputRef.current?.click();
        }}
        className={`mt-4 flex h-32 cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed text-center transition-colors ${
          isDragOver ? "border-orange-500 bg-orange-50" : "border-gray-300 hover:bg-gray-50"
        }`}
      >
        <Upload size={22} className="text-gray-400" aria-hidden="true" />
        <p className="text-sm text-gray-500">
          Arrastrá imágenes acá, o hacé clic para elegir archivos
        </p>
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

      {archivos.length > 0 && (
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {archivos.map((archivo, index) => (
            <div
              key={`${archivo.name}-${archivo.lastModified}-${index}`}
              draggable
              onDragStart={() => setDraggedIndex(index)}
              onDragOver={(event) => event.preventDefault()}
              onDrop={() => soltarReordenar(index)}
              className="group relative cursor-move overflow-hidden rounded-lg border border-gray-200"
            >
              <img src={urls[index]} alt="" className="h-28 w-full object-cover" />
              {index === 0 && (
                <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-orange-500 px-2 py-0.5 text-xs font-medium text-white">
                  <Star size={10} aria-hidden="true" />
                  Portada
                </span>
              )}
              <div className="absolute inset-x-0 bottom-0 flex items-center justify-end gap-1 bg-gradient-to-t from-black/60 to-transparent p-2 opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100">
                <button
                  type="button"
                  onClick={() => quitar(index)}
                  aria-label="Quitar imagen"
                  className="rounded p-1.5 text-white outline-none transition-colors hover:bg-white/20 focus-visible:ring-2 focus-visible:ring-white"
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
