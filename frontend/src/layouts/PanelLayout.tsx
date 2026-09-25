import { useEffect, useState } from "react";
import { NavLink, Outlet, useLocation } from "react-router-dom";
import {
  BarChart3,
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

interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
  end?: boolean;
  // Si se omite, el ítem es visible para cualquier rol autenticado.
  roles?: RolUsuario[];
}

interface NavGroup {
  id: string;
  // Sin label: el grupo se muestra sin encabezado (caso de "Inicio").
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
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setIsMobileMenuOpen(false)}
          />
          <div className="fixed inset-y-0 left-0 flex w-64 flex-col bg-white shadow-xl">
            <SidebarContent
              onNavigate={() => setIsMobileMenuOpen(false)}
              onClose={() => setIsMobileMenuOpen(false)}
            />
          </div>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-center justify-between border-b border-gray-200 bg-white px-4 py-3 lg:hidden">
          <div className="flex items-center gap-2">
            <Compass size={22} className="text-orange-600" aria-hidden="true" />
            <span className="text-base font-semibold text-gray-900">Gestour</span>
          </div>
          <button
            type="button"
            onClick={() => setIsMobileMenuOpen(true)}
            aria-label="Abrir menú"
            className="rounded-lg p-2 text-gray-600 outline-none transition-colors hover:bg-gray-100 focus-visible:ring-2 focus-visible:ring-orange-500"
          >
            <Menu size={22} aria-hidden="true" />
          </button>
        </div>

        <main className="flex-1 p-6 sm:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
