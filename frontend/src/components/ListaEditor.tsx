import { KeyboardEvent, useState } from "react";
import { ChevronDown, ChevronUp, Plus, X } from "lucide-react";

interface ListaEditorProps {
  items: string[];
  onChange: (items: string[]) => void;
  placeholder?: string;
  minLength?: number;
}

export function ListaEditor({
  items,
  onChange,
  placeholder,
  minLength = 3,
}: ListaEditorProps) {
  const [valor, setValor] = useState("");
  const [error, setError] = useState<string | null>(null);

  function agregar() {
    const texto = valor.trim();

    if (texto.length < minLength) {
      setError(`Tiene que tener al menos ${minLength} caracteres`);
      return;
    }

    onChange([...items, texto]);
    setValor("");
    setError(null);
  }

  function quitar(index: number) {
    onChange(items.filter((_, i) => i !== index));
  }

  function mover(index: number, direccion: -1 | 1) {
    const nuevoIndex = index + direccion;
    if (nuevoIndex < 0 || nuevoIndex >= items.length) {
      return;
    }

    const copia = [...items];
    [copia[index], copia[nuevoIndex]] = [copia[nuevoIndex], copia[index]];
    onChange(copia);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Enter") {
      event.preventDefault();
      agregar();
    }
  }

  return (
    <div className="space-y-2">
      <div className="flex gap-2">
        <input
          value={valor}
          onChange={(event) => {
            setValor(event.target.value);
            setError(null);
          }}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className="h-11 flex-1 rounded-lg border border-gray-300 px-3 text-sm text-gray-900 outline-none transition-colors focus-visible:border-gray-900 focus-visible:ring-2 focus-visible:ring-gray-900"
        />
        <button
          type="button"
          onClick={agregar}
          className="flex h-11 items-center gap-1.5 rounded-lg border border-gray-300 px-3 text-sm font-medium text-gray-700 outline-none transition-colors hover:bg-gray-50 focus-visible:ring-2 focus-visible:ring-gray-900"
        >
          <Plus size={16} aria-hidden="true" />
          Agregar
        </button>
      </div>

      {error && <p className="text-xs text-red-600">{error}</p>}

      {items.length > 0 && (
        <ul className="space-y-1.5">
          {items.map((item, index) => (
            <li
              key={index}
              className="flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-700"
            >
              <span className="flex-1">{item}</span>
              <button
                type="button"
                onClick={() => mover(index, -1)}
                disabled={index === 0}
                aria-label="Subir"
                className="rounded p-1 text-gray-400 outline-none transition-colors hover:bg-gray-100 hover:text-gray-700 focus-visible:ring-2 focus-visible:ring-gray-900 disabled:opacity-30"
              >
                <ChevronUp size={14} aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => mover(index, 1)}
                disabled={index === items.length - 1}
                aria-label="Bajar"
                className="rounded p-1 text-gray-400 outline-none transition-colors hover:bg-gray-100 hover:text-gray-700 focus-visible:ring-2 focus-visible:ring-gray-900 disabled:opacity-30"
              >
                <ChevronDown size={14} aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => quitar(index)}
                aria-label="Quitar"
                className="rounded p-1 text-gray-400 outline-none transition-colors hover:bg-red-50 hover:text-red-600 focus-visible:ring-2 focus-visible:ring-gray-900"
              >
                <X size={14} aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
