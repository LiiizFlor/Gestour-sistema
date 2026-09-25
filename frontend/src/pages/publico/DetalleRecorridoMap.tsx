import { useEffect, useMemo } from "react";
import { MapContainer, Marker, Polyline, Popup, TileLayer, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { Parada } from "../../types/servicio";
import { Lugar } from "../../types/lugar";

const CENTRO_JUJUY: [number, number] = [-23.9, -65.4];

function crearIconoNumerado(numero: number, colorClase: string): L.DivIcon {
  return L.divIcon({
    html: `<div class="flex h-7 w-7 items-center justify-center rounded-full border-2 border-white text-xs font-semibold text-white shadow ${colorClase}">${numero}</div>`,
    className: "",
    iconSize: [28, 28],
    iconAnchor: [14, 14],
  });
}

function aPosicion(lugar: Lugar): [number, number] {
  return [Number(lugar.latitud), Number(lugar.longitud)];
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

interface DetalleRecorridoMapProps {
  origen: Lugar;
  destino: Lugar;
  paradas: Parada[];
}

export function DetalleRecorridoMap({ origen, destino, paradas }: DetalleRecorridoMapProps) {
  const posiciones = useMemo(
    () => [origen, ...paradas.map((parada) => parada.lugar), destino].map(aPosicion),
    [origen, destino, paradas],
  );

  return (
    <div className="isolate h-80 w-full overflow-hidden rounded-xl border border-gray-200 sm:h-96">
      <MapContainer
        center={CENTRO_JUJUY}
        zoom={9}
        scrollWheelZoom={false}
        className="h-full w-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {posiciones.length > 1 && (
          <Polyline positions={posiciones} pathOptions={{ color: "#f97316", weight: 3 }} />
        )}

        <Marker position={aPosicion(origen)} icon={crearIconoNumerado(1, "bg-orange-500")}>
          <Popup>{origen.nombre}</Popup>
        </Marker>
        {paradas.map((parada, index) => (
          <Marker
            key={parada.id}
            position={aPosicion(parada.lugar)}
            icon={crearIconoNumerado(index + 2, "bg-gray-600")}
          >
            <Popup>{parada.lugar.nombre}</Popup>
          </Marker>
        ))}
        <Marker
          position={aPosicion(destino)}
          icon={crearIconoNumerado(paradas.length + 2, "bg-emerald-600")}
        >
          <Popup>{destino.nombre}</Popup>
        </Marker>

        <FitBounds posiciones={posiciones} />
      </MapContainer>
    </div>
  );
}
