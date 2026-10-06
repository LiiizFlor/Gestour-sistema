import { useEffect, useRef, useState } from "react";
import { NavLink, Outlet, Link, useLocation } from "react-router-dom";
import {
  BarChart3,
  Bell,
  Bus,
  Car,
  ClipboardList,
  Compass,
  Home,
  LogOut,
  Menu,
  MapPin,
  Route,
  Users,
  X,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useAuth } from "../hooks/useAuth";
import { RolUsuario } from "../types/usuario";
import {
  countNoLeidas,
  listNotificaciones,
  marcarLeida,
  marcarTodasLeidas,
  Notificacion,
} from "../api/notificaciones";

interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
  end?: boolean;
  roles?: RolUsuario[];
}

interface NavGroup {
  id: string;
  label?: string;
  items: NavItem[];
}

const navGroups: NavGroup[] = [
  {
    id: "inicio",
    items: [{ to: "/panel", label: "Inicio", icon: Home, end: true }],
  },
  {
    id: "analisis",
    label: "Análisis",
    items: [{ to: "/panel/reportes", label: "Reportes", icon: BarChart3, roles: ["PROPIETARIO"] }],
  },
  {
    id: "operacion",
    label: "Operación",
    items: [
      { to: "/panel/solicitudes", label: "Solicitudes", icon: ClipboardList },
      { to: "/panel/viajes", label: "Viajes", icon: Bus },
      {to: "/panel/notificaciones", label: "Notificaciones", icon: Bell },
    ],
  },
  {
    id: "catalogo",
    label: "Catálogo",
    items: [
      { to: "/panel/servicios", label: "Servicios", icon: Route },
      { to: "/panel/vehiculos", label: "Vehículos", icon: Car },
      { to: "/panel/conductores", label: "Guías", icon: Users },
      { to: "/panel/lugares", label: "Lugares", icon: MapPin },
    ],
  },
];

function navLinkClassName({ isActive }: { isActive: boolean }): string {
  return `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
    isActive
      ? "bg-orange-50 text-orange-700"
      : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
  }`;
}

function formatRol(rol: RolUsuario | undefined): string {
  if (rol === "PROPIETARIO") return "Propietario";
  if (rol === "ADMINISTRATIVO") return "Administrativo";
  return "";
}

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
  return fecha.toLocaleDateString("es-AR", { day: "numeric", month: "short" });
}

// Campanita con dropdown
function Campanita() {
  const [open, setOpen] = useState(false);
  const [noLeidas, setNoLeidas] = useState(0);
  const [notificaciones, setNotificaciones] = useState<Notificacion[]>([]);
  const [cargando, setCargando] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  // Polling cada 30s para el badge
  useEffect(() => {
    async function fetchCount() {
      try {
        const { count } = await countNoLeidas();
        setNoLeidas(count);
      } catch {
        // silencioso
      }
    }
    fetchCount();
    const intervalo = setInterval(fetchCount, 30_000);
    return () => clearInterval(intervalo);
  }, []);

  // Cargar lista al abrir
  useEffect(() => {
    if (!open) return;
    async function fetchLista() {
      setCargando(true);
      try {
        const { notificaciones: lista } = await listNotificaciones();
        setNotificaciones(lista.filter((n) => !n.leida));
        setNoLeidas(0);
      } catch {
        // silencioso
      } finally {
        setCargando(false);
      }
    }
    fetchLista();
  }, [open]);

  // Cerrar al hacer click afuera
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  async function handleMarcarLeida(id: string) {
    await marcarLeida(id);
    setNotificaciones((prev) =>
      prev.filter((n) => n.id !== id));
  }

  async function handleMarcarTodas() {
    await marcarTodasLeidas();
    setNotificaciones([]);
  }

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="Notificaciones"
        className="relative rounded-lg p-2 text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-700"
      >
        <Bell size={20} aria-hidden="true" />
        {noLeidas > 0 && (
          <span className="absolute right-1 top-1 flex h-4 w-4 items-center justify-center rounded-full bg-orange-500 text-[10px] font-bold text-white">
            {noLeidas > 9 ? "9+" : noLeidas}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-11 z-50 w-80 rounded-xl border border-gray-200 bg-white shadow-xl">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-gray-100 px-4 py-3">
            <span className="text-sm font-semibold text-gray-900">Notificaciones</span>
            {notificaciones.some((n) => !n.leida) && (
              <button
                type="button"
                onClick={handleMarcarTodas}
                className="text-xs font-medium text-orange-600 hover:text-orange-700 transition-colors"
              >
                Marcar todas como leídas
              </button>
            )}
          </div>

          {/* Lista */}
          <div className="max-h-96 overflow-y-auto divide-y divide-gray-50">
            {cargando && (
              <div className="py-8 text-center text-sm text-gray-400">Cargando...</div>
            )}
            {!cargando && notificaciones.length === 0 && (
              <div className="py-8 text-center text-sm text-gray-400">
                No hay notificaciones
              </div>
            )}
            {!cargando &&
              notificaciones.map((n) => (
                <div
                  key={n.id}
                  className={`flex gap-3 px-4 py-3 transition-colors ${
                    n.leida ? "bg-white" : "bg-orange-50"
                  }`}
                >
                  {/* Punto indicador */}
                  <div className="mt-1.5 flex-shrink-0">
                    <div
                      className={`h-2 w-2 rounded-full ${
                        n.leida ? "bg-gray-300" : "bg-orange-500"
                      }`}
                    />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-gray-900 leading-snug">
                      {n.titulo}
                    </p>
                    <p className="mt-0.5 text-xs text-gray-500 leading-snug">{n.mensaje}</p>
                    <div className="mt-1.5 flex items-center gap-3">
                      <span className="text-[11px] text-gray-400">{formatFecha(n.createdAt)}</span>
                      {n.solicitudId && (
                        <Link
                          to={`/panel/solicitudes/${n.solicitudId}`}
                          onClick={() => setOpen(false)}
                          className="text-[11px] font-medium text-orange-600 hover:text-orange-700"
                        >
                          Ver solicitud →
                        </Link>
                      )}
                      {!n.leida && (
                        <button
                          type="button"
                          onClick={() => handleMarcarLeida(n.id)}
                          className="text-[11px] font-medium text-gray-400 hover:text-gray-600"
                        >
                          Marcar leída
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
          </div>

          {/* Footer */}
          {notificaciones.length > 0 && (
            <div className="border-t border-gray-100 px-4 py-2.5">
              <Link
                to="/panel/notificaciones"
                onClick={() => setOpen(false)}
                className="text-xs font-medium text-orange-600 hover:text-orange-700"
              >
                Ver todas las notificaciones
              </Link>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// Sidebar
function SidebarContent({
  onNavigate,
  onClose,
}: {
  onNavigate?: () => void;
  onClose?: () => void;
}) {
  const { usuario, logout } = useAuth();

  return (
    <>
      <div className="flex items-center justify-between px-6 py-5">
        <div className="flex items-center gap-2">
          <Compass size={24} className="text-orange-600" aria-hidden="true" />
          <span className="text-lg font-semibold text-gray-900">Gestour</span>
        </div>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar menú"
            className="rounded p-1 text-gray-400 outline-none transition-colors hover:text-gray-600 focus-visible:ring-2 focus-visible:ring-orange-500"
          >
            <X size={20} aria-hidden="true" />
          </button>
        )}
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-2">
        {navGroups.map((group) => {
          const itemsVisibles = group.items.filter(
            (item) => !item.roles || (usuario && item.roles.includes(usuario.rol)),
          );
          if (itemsVisibles.length === 0) return null;
          return (
            <div
              key={group.id}
              className="border-t border-gray-100 pt-6 first:border-t-0 first:pt-0"
            >
              {group.label && (
                <p className="px-3 pb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">
                  {group.label}
                </p>
              )}
              <div className="space-y-1">
                {itemsVisibles.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    onClick={onNavigate}
                    className={navLinkClassName}
                  >
                    {({ isActive }) => (
                      <>
                        <item.icon
                          size={18}
                          className={isActive ? "text-orange-600" : "text-gray-400"}
                          aria-hidden="true"
                        />
                        {item.label}
                      </>
                    )}
                  </NavLink>
                ))}
              </div>
            </div>
          );
        })}
      </nav>

      <div className="border-t border-gray-200 p-4">
        <p className="truncate text-sm font-medium text-gray-900">
          {usuario?.nombre} {usuario?.apellido}
        </p>
        <p className="text-xs text-gray-500">{formatRol(usuario?.rol)}</p>
        <button
          type="button"
          onClick={logout}
          className="mt-3 flex h-10 w-full items-center gap-2 rounded-lg px-3 text-sm font-medium text-gray-600 outline-none transition-colors hover:bg-gray-100 focus-visible:ring-2 focus-visible:ring-orange-500"
        >
          <LogOut size={16} aria-hidden="true" />
          Cerrar sesión
        </button>
      </div>
    </>
  );
}

// Layout principal
export function PanelLayout() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [location.pathname]);

  return (
    <div className="flex min-h-screen bg-gray-100">
      <aside className="hidden lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-64 lg:flex-shrink-0 lg:flex-col lg:border-r lg:border-gray-200 lg:bg-white">
        <SidebarContent />
      </aside>

      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="fixed inset-0 bg-black/50" onClick={() => setIsMobileMenuOpen(false)} />
          <div className="fixed inset-y-0 left-0 flex w-64 flex-col bg-white shadow-xl">
            <SidebarContent
              onNavigate={() => setIsMobileMenuOpen(false)}
              onClose={() => setIsMobileMenuOpen(false)}
            />
          </div>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Header mobile + campanita */}
        <div className="flex items-center justify-between border-b border-gray-200 bg-white px-4 py-3">
          <div className="flex items-center gap-2 lg:hidden">
            <Compass size={22} className="text-orange-600" aria-hidden="true" />
            <span className="text-base font-semibold text-gray-900">Gestour</span>
          </div>
          {/* En desktop ocupa el espacio de la derecha */}
          <div className="hidden lg:block" />
          <div className="flex items-center gap-2">
            <Campanita />
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen(true)}
              aria-label="Abrir menú"
              className="rounded-lg p-2 text-gray-600 outline-none transition-colors hover:bg-gray-100 focus-visible:ring-2 focus-visible:ring-orange-500 lg:hidden"
            >
              <Menu size={22} aria-hidden="true" />
            </button>
          </div>
        </div>

        <main className="flex-1 p-6 sm:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}