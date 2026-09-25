import { useState } from "react";
import { ChevronDown, ChevronUp, Plus, X } from "lucide-react";
import { Lugar } from "../../../types/lugar";

export interface ParadaItem {
  lugarId: string;
  nombre: string;
  latitud: string;
  longitud: string;
}

interface ParadasEditorProps {
  paradas: ParadaItem[];
  onChange: (paradas: ParadaItem[]) => void;
  lugaresDisponibles: Lugar[];
  error?: string;
}

export function ParadasEditor({
  paradas,
  onChange,
  lugaresDisponibles,
  error,
}: ParadasEditorProps) {
  const [seleccion, setSeleccion] = useState("");

  const idsUsados = new Set(paradas.map((parada) => parada.lugarId));
  const opciones = lugaresDisponibles.filter((lugar) => !idsUsados.has(lugar.id));

  function agregar() {
    const lugar = opciones.find((item) => item.id === seleccion);
    if (!lugar) return;

    onChange([
      ...paradas,
      { lugarId: lugar.id, nombre: lugar.nombre, latitud: lugar.latitud, longitud: lugar.longitud },
    ]);
    setSeleccion("");
  }

  function quitar(index: number) {
    onChange(paradas.filter((_, i) => i !== index));
  }

  function mover(index: number, direccion: -1 | 1) {
    const nuevoIndex = index + direccion;
    if (nuevoIndex < 0 || nuevoIndex >= paradas.length) {
      return;
    }

    const copia = [...paradas];
    [copia[index], copia[nuevoIndex]] = [copia[nuevoIndex], copia[index]];
    onChange(copia);
  }

  return (
    <div className="space-y-2">
      <div className="flex gap-2">
        <select
          value={seleccion}
          onChange={(event) => setSeleccion(event.target.value)}
          className="h-11 flex-1 rounded-lg border border-gray-300 px-3 text-sm text-gray-900 outline-none transition-colors focus-visible:border-gray-900 focus-visible:ring-2 focus-visible:ring-gray-900"
        >
          <option value="">Seleccionar lugar...</option>
          {opciones.map((lugar) => (
            <option key={lugar.id} value={lugar.id}>
              {lugar.nombre}
            </option>
          ))}
        </select>
        <button
          type="button"
          onClick={agregar}
          disabled={!seleccion}
          className="flex h-11 items-center gap-1.5 rounded-lg border border-gray-300 px-3 text-sm font-medium text-gray-700 outline-none transition-colors hover:bg-gray-50 focus-visible:ring-2 focus-visible:ring-gray-900 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Plus size={16} aria-hidden="true" />
          Agregar
        </button>
      </div>

      {error && <p className="text-xs text-red-600">{error}</p>}

      {paradas.length > 0 && (
        <ol className="space-y-1.5">
          {paradas.map((parada, index) => (
            <li
              key={parada.lugarId}
              className="flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-700"
            >
              <span className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-gray-100 text-xs font-semibold text-gray-600">
                {index + 1}
              </span>
              <span className="flex-1">{parada.nombre}</span>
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
                disabled={index === paradas.length - 1}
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
        </ol>
      )}
    </div>
  );
}
