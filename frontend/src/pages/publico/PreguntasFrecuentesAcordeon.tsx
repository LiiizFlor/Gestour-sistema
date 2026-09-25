import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { PreguntaFrecuente } from "../../types/servicio";

export function PreguntasFrecuentesAcordeon({ preguntas }: { preguntas: PreguntaFrecuente[] }) {
  const [abiertaId, setAbiertaId] = useState<string | null>(null);

  return (
    <div className="divide-y divide-gray-200 rounded-xl border border-gray-200">
      {preguntas.map((pregunta) => {
        const estaAbierta = abiertaId === pregunta.id;

        return (
          <div key={pregunta.id}>
            <button
              type="button"
              onClick={() => setAbiertaId(estaAbierta ? null : pregunta.id)}
              aria-expanded={estaAbierta}
              className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-medium text-gray-900 outline-none transition-colors hover:bg-gray-50 focus-visible:ring-2 focus-visible:ring-gray-900"
            >
              {pregunta.pregunta}
              <ChevronDown
                size={18}
                className={`flex-shrink-0 text-gray-400 transition-transform ${estaAbierta ? "rotate-180" : ""}`}
                aria-hidden="true"
              />
            </button>
            {estaAbierta && (
              <p className="px-5 pb-4 text-sm text-gray-600">{pregunta.respuesta}</p>
            )}
          </div>
        );
      })}
    </div>
  );
}
