import { ChevronDown, ChevronUp, Plus, X } from "lucide-react";

export interface PreguntaItem {
  pregunta: string;
  respuesta: string;
}

interface PreguntasFrecuentesEditorProps {
  preguntas: PreguntaItem[];
  onChange: (preguntas: PreguntaItem[]) => void;
}

export function PreguntasFrecuentesEditor({
  preguntas,
  onChange,
}: PreguntasFrecuentesEditorProps) {
  function actualizar(index: number, campo: keyof PreguntaItem, valor: string) {
    const copia = [...preguntas];
    copia[index] = { ...copia[index], [campo]: valor };
    onChange(copia);
  }

  function agregar() {
    onChange([...preguntas, { pregunta: "", respuesta: "" }]);
  }

  function quitar(index: number) {
    onChange(preguntas.filter((_, i) => i !== index));
  }

  function mover(index: number, direccion: -1 | 1) {
    const nuevoIndex = index + direccion;
    if (nuevoIndex < 0 || nuevoIndex >= preguntas.length) {
      return;
    }

    const copia = [...preguntas];
    [copia[index], copia[nuevoIndex]] = [copia[nuevoIndex], copia[index]];
    onChange(copia);
  }

  return (
    <div className="space-y-3">
      {preguntas.map((pregunta, index) => (
        <div key={index} className="rounded-lg border border-gray-200 p-3">
          <div className="flex items-start gap-2">
            <span className="mt-2.5 flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-gray-100 text-xs font-semibold text-gray-600">
              {index + 1}
            </span>
            <div className="flex-1 space-y-2">
              <input
                value={pregunta.pregunta}
                onChange={(event) => actualizar(index, "pregunta", event.target.value)}
                placeholder="Pregunta"
                className="h-11 w-full rounded-lg border border-gray-300 px-3 text-sm text-gray-900 outline-none transition-colors focus-visible:border-gray-900 focus-visible:ring-2 focus-visible:ring-gray-900"
              />
              <textarea
                value={pregunta.respuesta}
                onChange={(event) => actualizar(index, "respuesta", event.target.value)}
                placeholder="Respuesta"
                rows={2}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 outline-none transition-colors focus-visible:border-gray-900 focus-visible:ring-2 focus-visible:ring-gray-900"
              />
            </div>
            <div className="flex flex-col gap-1">
              <button
                type="button"
                onClick={() => mover(index, -1)}
                disabled={index === 0}
                aria-label="Subir pregunta"
                className="rounded p-1 text-gray-400 outline-none transition-colors hover:bg-gray-100 hover:text-gray-700 focus-visible:ring-2 focus-visible:ring-gray-900 disabled:opacity-30"
              >
                <ChevronUp size={14} aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => mover(index, 1)}
                disabled={index === preguntas.length - 1}
                aria-label="Bajar pregunta"
                className="rounded p-1 text-gray-400 outline-none transition-colors hover:bg-gray-100 hover:text-gray-700 focus-visible:ring-2 focus-visible:ring-gray-900 disabled:opacity-30"
              >
                <ChevronDown size={14} aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => quitar(index)}
                aria-label="Quitar pregunta"
                className="rounded p-1 text-gray-400 outline-none transition-colors hover:bg-red-50 hover:text-red-600 focus-visible:ring-2 focus-visible:ring-gray-900"
              >
                <X size={14} aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      ))}

      <button
        type="button"
        onClick={agregar}
        className="flex h-11 items-center gap-1.5 rounded-lg border border-gray-300 px-3 text-sm font-medium text-gray-700 outline-none transition-colors hover:bg-gray-50 focus-visible:ring-2 focus-visible:ring-gray-900"
      >
        <Plus size={16} aria-hidden="true" />
        Agregar pregunta
      </button>
    </div>
  );
}
