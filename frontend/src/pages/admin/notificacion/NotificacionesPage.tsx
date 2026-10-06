import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Bell, CheckCheck } from "lucide-react";
import {
  listNotificaciones,
  marcarLeida,
  marcarTodasLeidas,
  Notificacion,
} from "../../../api/notificaciones";

function formatFecha(iso: string): string {
  const fecha = new Date(iso);
  const ahora = new Date();
  const diffMs = ahora.getTime() - fecha.getTime();
  const diffMin = Math.floor(diffMs / 60000);
  const diffHs = Math.floor(diffMin / 60);
  const diffDias = Math.floor(diffHs / 24);

  if (diffMin < 1) return "Ahora";
  if (diffMin < 60) return `Hace ${diffMin} min`;
  if (diffHs < 24) return `Hace ${diffHs}h`;
  if (diffDias === 1) return "Ayer";
  return fecha.toLocaleDateString("es-AR", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

const ICONO_POR_TIPO: Record<string, string> = {
  NUEVA_SOLICITUD: "📋",
  CAMBIO_ESTADO: "🔄",
  CANCELACION: "❌",
};

export function NotificacionesPage() {
  const [notificaciones, setNotificaciones] = useState<Notificacion[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    cargar();
  }, []);

  async function cargar() {
    setIsLoading(true);
    try {
      const { notificaciones: lista } = await listNotificaciones();
      setNotificaciones(lista);
    } finally {
      setIsLoading(false);
    }
  }

  async function handleMarcarLeida(id: string) {
    await marcarLeida(id);
    setNotificaciones((prev) =>
      prev.map((n) => (n.id === id ? { ...n, leida: true } : n)),
    );
  }

  async function handleMarcarTodas() {
    await marcarTodasLeidas();
    setNotificaciones((prev) => prev.map((n) => ({ ...n, leida: true })));
  }

  const noLeidas = notificaciones.filter((n) => !n.leida).length;

  return (
    <div className="mx-auto max-w-2xl">
      {/* Cabecera */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Notificaciones</h1>
          {noLeidas > 0 && (
            <p className="mt-1 text-sm text-gray-500">
              {noLeidas} sin leer
            </p>
          )}
        </div>
        {noLeidas > 0 && (
          <button
            type="button"
            onClick={handleMarcarTodas}
            className="flex items-center gap-2 rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-600 transition-colors hover:bg-gray-50"
          >
            <CheckCheck size={16} aria-hidden="true" />
            Marcar todas como leídas
          </button>
        )}
      </div>

      {/* Lista */}
      {isLoading && (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="animate-pulse rounded-xl border border-gray-200 bg-white p-4">
              <div className="flex gap-3">
                <div className="h-9 w-9 rounded-full bg-gray-200 flex-shrink-0" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 w-2/3 rounded bg-gray-200" />
                  <div className="h-3 w-full rounded bg-gray-100" />
                  <div className="h-3 w-1/4 rounded bg-gray-100" />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {!isLoading && notificaciones.length === 0 && (
        <div className="flex flex-col items-center gap-3 py-24 text-center text-gray-400">
          <Bell size={32} aria-hidden="true" />
          <p className="text-sm">No hay notificaciones todavía</p>
        </div>
      )}

      {!isLoading && notificaciones.length > 0 && (
        <div className="space-y-2">
          {notificaciones.map((n) => (
            <div
              key={n.id}
              className={`rounded-xl border p-4 transition-colors ${
                n.leida
                  ? "border-gray-200 bg-white"
                  : "border-orange-200 bg-orange-50"
              }`}
            >
              <div className="flex gap-3">
                {/* Ícono */}
                <div
                  className={`flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full text-lg ${
                    n.leida ? "bg-gray-100" : "bg-orange-100"
                  }`}
                >
                  {ICONO_POR_TIPO[n.tipo] ?? "🔔"}
                </div>

                {/* Contenido */}
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <p className={`text-sm font-semibold leading-snug ${n.leida ? "text-gray-700" : "text-gray-900"}`}>
                      {n.titulo}
                    </p>
                    {!n.leida && (
                      <span className="flex-shrink-0 h-2 w-2 rounded-full bg-orange-500 mt-1.5" />
                    )}
                  </div>
                  <p className="mt-1 text-sm text-gray-500 leading-snug">{n.mensaje}</p>

                  <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1">
                    <span className="text-xs text-gray-400">{formatFecha(n.createdAt)}</span>

                    {n.solicitudId && (
                      <Link
                        to={`/panel/solicitudes/${n.solicitudId}`}
                        className="text-xs font-medium text-orange-600 hover:text-orange-700 transition-colors"
                      >
                        Ver solicitud {n.solicitud?.codigo} →
                      </Link>
                    )}

                    {!n.leida && (
                      <button
                        type="button"
                        onClick={() => handleMarcarLeida(n.id)}
                        className="text-xs font-medium text-gray-400 hover:text-gray-600 transition-colors"
                      >
                        Marcar como leída
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}