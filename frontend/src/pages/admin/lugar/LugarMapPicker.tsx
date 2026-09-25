import { useRef } from "react";
import { MapContainer, Marker, TileLayer, useMapEvents } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import markerIcon2x from "leaflet/dist/images/marker-icon-2x.png";
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";

// Vite no resuelve las rutas relativas que Leaflet arma por defecto para el
// ícono del marcador; hay que apuntarlas a mano a los assets importados.
type IconDefaultPrototype = L.Icon.Default & { _getIconUrl?: string };
delete (L.Icon.Default.prototype as IconDefaultPrototype)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

const CENTRO_JUJUY: [number, number] = [-23.9, -65.4];

interface LugarMapPickerProps {
  position: [number, number] | null;
  onChange: (lat: number, lng: number) => void;
}

function ClickHandler({ onChange }: { onChange: (lat: number, lng: number) => void }) {
  useMapEvents({
    click(event) {
      onChange(event.latlng.lat, event.latlng.lng);
    },
  });
  return null;
}

export function LugarMapPicker({ position, onChange }: LugarMapPickerProps) {
  const markerRef = useRef<L.Marker>(null);

  return (
    <div className="h-72 w-full overflow-hidden rounded-lg border border-gray-300">
      <MapContainer
        center={position ?? CENTRO_JUJUY}
        zoom={position ? 13 : 9}
        scrollWheelZoom
        className="h-full w-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <ClickHandler onChange={onChange} />
        {position && (
          <Marker
            position={position}
            draggable
            ref={markerRef}
            eventHandlers={{
              dragend: () => {
                const latLng = markerRef.current?.getLatLng();
                if (latLng) {
                  onChange(latLng.lat, latLng.lng);
                }
              },
            }}
          />
        )}
      </MapContainer>
    </div>
  );
}
