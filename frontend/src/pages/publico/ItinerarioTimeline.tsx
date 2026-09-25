import { Parada } from "../../types/servicio";
import { Lugar } from "../../types/lugar";

type TipoPunto = "origen" | "parada" | "destino";

interface PuntoItinerario {
  nombre: string;
  tipo: TipoPunto;
}

const COLOR_POR_TIPO: Record<TipoPunto, string> = {
  origen: "bg-orange-500",
  parada: "bg-gray-500",
  destino: "bg-emerald-600",
};

const ETIQUETA_POR_TIPO: Record<TipoPunto, string> = {
  origen: "Punto de partida",
  parada: "Parada",
  destino: "Destino final",
};

interface ItinerarioTimelineProps {
  origen: Lugar;
  paradas: Parada[];
  destino: Lugar;
}

export function ItinerarioTimeline({ origen, paradas, destino }: ItinerarioTimelineProps) {
  const puntos: PuntoItinerario[] = [
    { nombre: origen.nombre, tipo: "origen" },
    ...paradas.map((parada) => ({ nombre: parada.lugar.nombre, tipo: "parada" as const })),
    { nombre: destino.nombre, tipo: "destino" },
  ];

  return (
    <ol>
      {puntos.map((punto, index) => (
        <li key={index} className="relative flex gap-4 pb-6 last:pb-0">
          {index < puntos.length - 1 && (
            <span
              className="absolute left-[15px] top-8 h-[calc(100%-2rem)] w-px bg-gray-200"
              aria-hidden="true"
            />
          )}
          <span
            className={`flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full text-xs font-semibold text-white ${COLOR_POR_TIPO[punto.tipo]}`}
          >
            {index + 1}
          </span>
          <div className="pt-1">
            <p className="text-sm font-medium text-gray-900">{punto.nombre}</p>
            <p className="text-xs text-gray-500">{ETIQUETA_POR_TIPO[punto.tipo]}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
