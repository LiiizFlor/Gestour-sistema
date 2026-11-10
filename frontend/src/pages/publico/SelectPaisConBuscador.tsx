import { FocusEvent, useEffect, useRef, useState } from "react";
import { Search } from "lucide-react";
import { Pais } from "../../types/pais";
import { inputClassName } from "./FormField";

// País de la tabla para quien no encuentra el suyo en la lista.
const NOMBRE_OTRO = "Otro";

interface SelectPaisConBuscadorProps {
  id: string;
  paises: Pais[];
  value: string;
  onChange: (paisId: string) => void;
  /** Se llama cuando el foco sale del buscador y de su lista. */
  onBlur?: () => void;
  hasError?: boolean;
  placeholder?: string;
}

export function SelectPaisConBuscador({
  id,
  paises,
  value,
  onChange,
  onBlur,
  hasError,
  placeholder = "Buscar país...",
}: SelectPaisConBuscadorProps) {
  const [query, setQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const paisSeleccionado = paises.find((pais) => pais.id === value) ?? null;
  const paisOtro = paises.find((pais) => pais.nombre === NOMBRE_OTRO) ?? null;
  const paisesDeLaLista = paises.filter((pais) => pais.nombre !== NOMBRE_OTRO);

  useEffect(() => {
    setQuery(paisSeleccionado ? paisSeleccionado.nombre : "");
    // Solo debe resincronizar cuando cambia el valor seleccionado desde
    // afuera, no en cada tecleo (query se maneja localmente).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
        setQuery(paisSeleccionado ? paisSeleccionado.nombre : "");
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [paisSeleccionado]);

  const coincidencias = query.trim()
    ? paisesDeLaLista.filter((pais) =>
        pais.nombre.toLowerCase().includes(query.trim().toLowerCase()),
      )
    : paisesDeLaLista;

  // "Otro" va siempre al final, así aparece también cuando la búsqueda no
  // encuentra ningún país.
  const opciones = paisOtro ? [...coincidencias.slice(0, 150), paisOtro] : coincidencias.slice(0, 150);

  function seleccionar(pais: Pais) {
    onChange(pais.id);
    setQuery(pais.nombre);
    setIsOpen(false);
  }

  function handleBlur(event: FocusEvent<HTMLDivElement>) {
    // Pasar del buscador a una opción de la lista no cuenta como salir.
    if (containerRef.current?.contains(event.relatedTarget as Node | null)) return;
    onBlur?.();
  }

  return (
    <div className="relative" ref={containerRef} onBlur={handleBlur}>
      <div className="relative">
        <Search
          size={16}
          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          aria-hidden="true"
        />
        <input
          id={id}
          type="text"
          role="combobox"
          aria-expanded={isOpen}
          aria-controls={`${id}-listado`}
          aria-invalid={!!hasError}
          autoComplete="off"
          value={query}
          onFocus={() => setIsOpen(true)}
          onChange={(event) => {
            setQuery(event.target.value);
            setIsOpen(true);
            if (value) onChange("");
          }}
          placeholder={placeholder}
          className={`${inputClassName(!!hasError)} pl-9`}
        />
      </div>

      {isOpen && (
        <ul
          id={`${id}-listado`}
          className="absolute z-20 mt-1 max-h-56 w-full overflow-y-auto rounded-lg border border-gray-200 bg-white py-1 shadow-lg"
        >
          {coincidencias.length === 0 && (
            <li className="px-3 py-2 text-sm text-gray-500">Sin resultados</li>
          )}
          {opciones.map((pais) => (
            <li key={pais.id}>
              <button
                type="button"
                onClick={() => seleccionar(pais)}
                className={`block w-full px-3 py-2 text-left text-sm outline-none transition-colors hover:bg-gray-50 focus-visible:bg-gray-50 ${
                  pais.id === value ? "font-medium text-gray-900" : "text-gray-700"
                } ${pais === paisOtro ? "border-t border-gray-100" : ""}`}
              >
                {pais.nombre}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
