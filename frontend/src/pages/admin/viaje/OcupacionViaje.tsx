interface OcupacionViajeProps {
  capacidadTotal: number;
  pasajerosOcupados: number;
}

// Umbrales para la alerta visual: cerca del límite en amber, en o por
// encima de la capacidad en red. Por debajo, texto neutro.
const UMBRAL_CERCA_DEL_LIMITE = 0.8;

export function OcupacionViaje({ capacidadTotal, pasajerosOcupados }: OcupacionViajeProps) {
  const ratio = capacidadTotal > 0 ? pasajerosOcupados / capacidadTotal : 0;
  const porcentaje = Math.min(ratio, 1) * 100;

  const alLimite = ratio >= 1;
  const cercaDelLimite = ratio >= UMBRAL_CERCA_DEL_LIMITE;

  const textoClassName = alLimite
    ? "text-red-700"
    : cercaDelLimite
      ? "text-amber-700"
      : "text-gray-900";
  const barraClassName = alLimite ? "bg-red-500" : cercaDelLimite ? "bg-amber-500" : "bg-orange-500";

  return (
    <div className="border-b border-gray-100 px-5 py-4">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-gray-700">Ocupación del viaje</span>
        <span className={`text-sm font-semibold ${textoClassName}`}>
          {pasajerosOcupados} de {capacidadTotal} pasajero{capacidadTotal === 1 ? "" : "s"}
        </span>
      </div>
      <div
        role="progressbar"
        aria-valuenow={pasajerosOcupados}
        aria-valuemin={0}
        aria-valuemax={capacidadTotal}
        className="mt-2 h-2 w-full overflow-hidden rounded-full bg-gray-100"
      >
        <div
          className={`h-full rounded-full transition-all ${barraClassName}`}
          style={{ width: `${porcentaje}%` }}
        />
      </div>
    </div>
  );
}
