import { useEffect, useMemo } from "react";
import { MapContainer, Marker, Polyline, TileLayer, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

const CENTRO_JUJUY: [number, number] = [-23.9, -65.4];

function crearIconoNumerado(numero: number, colorClase: string): L.DivIcon {
  return L.divIcon({
    html: `<div class="flex h-7 w-7 items-center justify-center rounded-full border-2 border-white text-xs font-semibold text-white shadow ${colorClase}">${numero}</div>`,
    className: "",
    iconSize: [28, 28],
    iconAnchor: [14, 14],
  });
}

interface PuntoConCoordenadas {
  latitud: string;
  longitud: string;
}

function aPosicion(punto: PuntoConCoordenadas): [number, number] {
  return [Number(punto.latitud), Number(punto.longitud)];
}

function FitBounds({ posiciones }: { posiciones: [number, number][] }) {
  const map = useMap();

  useEffect(() => {
    if (posiciones.length === 1) {
      map.setView(posiciones[0], 13);
    } else if (posiciones.length > 1) {
      map.fitBounds(posiciones, { padding: [30, 30] });
    }
  }, [map, posiciones]);

  return null;
}

interface RecorridoMapProps {
  origen: PuntoConCoordenadas | null;
  destino: PuntoConCoordenadas | null;
  paradas: PuntoConCoordenadas[];
}

export function RecorridoMap({ origen, destino, paradas }: RecorridoMapProps) {
  const posiciones = useMemo(() => {
    const puntos: [number, number][] = [];
    if (origen) puntos.push(aPosicion(origen));
    paradas.forEach((parada) => puntos.push(aPosicion(parada)));
    if (destino) puntos.push(aPosicion(destino));
    return puntos;
  }, [origen, destino, paradas]);

  return (
    <div className="h-80 w-full overflow-hidden rounded-lg border border-gray-300">
      <MapContainer center={CENTRO_JUJUY} zoom={9} scrollWheelZoom className="h-full w-full">
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {posiciones.length > 1 && (
          <Polyline positions={posiciones} pathOptions={{ color: "#f97316", weight: 3 }} />
        )}

        {origen && (
          <Marker position={aPosicion(origen)} icon={crearIconoNumerado(1, "bg-orange-500")} />
        )}
        {paradas.map((parada, index) => (
          <Marker
            key={index}
            position={aPosicion(parada)}
            icon={crearIconoNumerado(index + 2, "bg-gray-600")}
          />
        ))}
        {destino && (
          <Marker
            position={aPosicion(destino)}
            icon={crearIconoNumerado(paradas.length + 2, "bg-emerald-600")}
          />
        )}

        <FitBounds posiciones={posiciones} />
      </MapContainer>
    </div>
  );
}
