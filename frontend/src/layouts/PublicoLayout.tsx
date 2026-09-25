import { useEffect, useState } from "react";
import { Outlet, Link, useLocation } from "react-router-dom";
import { buildWhatsappUrl } from "../utils/whatsapp";
import { useScrollSpy } from "../pages/publico/useScrollSpy";

export function PublicoLayout() {
  const location = useLocation();
  const tieneHero = location.pathname === "/";

  const [hasScrolled, setHasScrolled] = useState(false);

  useEffect(() => {
    if (!tieneHero) return;
    function handleScroll() {
      setHasScrolled(window.scrollY > 24);
    }
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [tieneHero]);

  const esTransparente = tieneHero && !hasScrolled;

  const activeSection = useScrollSpy(["excursiones", "traslados", "contacto"]);

  return (
    <div className="min-h-screen bg-background text-on-background">

      {/* ── HEADER ── */}
      <header
        className={`fixed inset-x-0 top-0 z-40 transition-colors duration-300 ${
          esTransparente
            ? "bg-gradient-to-b from-black/50 to-transparent"
            : "border-b border-outline-variant/30 bg-surface/90 backdrop-blur-md"
        }`}
      >
        <div className="max-w-7xl mx-auto flex h-20 items-center justify-between px-6 md:px-12">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-lg bg-primary-container flex items-center justify-center transition-transform group-hover:scale-105 duration-200 shadow-sm">
              <span className="material-symbols-outlined text-[24px] text-white">landscape</span>
            </div>
            <div className="flex flex-col">
              <span
                className={`font-headline-md text-headline-md tracking-tight leading-none transition-colors ${
                  esTransparente ? "text-white" : "text-primary"
                }`}
              >
                TourAndino
              </span>
              <span className="text-[9px] font-label-sm tracking-widest text-secondary uppercase mt-0.5">
                Jujuy · Turismo &amp; Traslados
              </span>
            </div>
          </Link>

          {/* Nav */}
          <nav className="hidden md:flex items-center gap-8">
            {[
              { href: "#excursiones", label: "Excursiones", id: "excursiones" },
              { href: "#traslados",   label: "Traslados",   id: "traslados"   },
              { href: "#contacto",    label: "Contacto",     id: "contacto"    },
            ].map((link) => (
              <a
                key={link.href}
                href={link.href}
                className={`font-body-md text-body-md transition-colors px-3 py-1 rounded-lg ${
                  activeSection === link.id
                    ? esTransparente
                      ? "bg-white/15 text-white"
                      : "bg-primary-fixed text-primary font-semibold"
                    : esTransparente
                      ? "text-white/80 hover:text-white"
                      : "text-on-surface-variant hover:text-primary"
                }`}
              >
                {link.label}
              </a>
            ))}
          </nav>
        </div>
      </header>

      <main>
        <Outlet />
      </main>

      {/* ── FOOTER ── */}
      <footer className="bg-surface-container-high text-primary border-t border-outline-variant/40">
        <div className="max-w-7xl mx-auto px-6 md:px-12 py-16 flex flex-col gap-12">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
            <div className="md:col-span-5">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-8 h-8 rounded bg-primary text-white flex items-center justify-center">
                  <span className="material-symbols-outlined text-[20px]">landscape</span>
                </div>
                <span className="font-headline-md text-headline-md text-primary">TourAndino</span>
              </div>
              <p className="font-body-sm text-body-sm text-on-surface-variant max-w-sm mb-6">
                Empresa de viajes y traslados por la provincia de Jujuy, especializada en travesías
                personalizadas, servicios a medida y expediciones por la Quebrada de Humahuaca,
                Yungas y Puna.
              </p>
              <div className="flex items-center space-x-3">
                <span className="text-label-sm font-label-sm bg-surface-container rounded px-2.5 py-1 text-primary font-semibold">
                  EVyT Legajo 14.892
                </span>
                <span className="text-label-sm font-label-sm bg-surface-container rounded px-2.5 py-1 text-primary font-semibold">
                  Turismo Jujuy
                </span>
              </div>
            </div>

            <div className="md:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <h4 className="font-title-lg text-title-lg text-primary mb-4">Explorar</h4>
                <ul className="space-y-3 font-body-sm text-body-sm">
                  <li><a href="#excursiones" className="text-on-surface-variant hover:text-primary transition-colors">Excursiones en Jujuy</a></li>
                  <li><a href="#traslados" className="text-on-surface-variant hover:text-primary transition-colors">Traslados</a></li>
                  <li><a href="#" className="text-on-surface-variant hover:text-primary transition-colors">Políticas de Sostenibilidad</a></li>
                </ul>
              </div>
              <div>
                <h4 className="font-title-lg text-title-lg text-primary mb-4">Soporte &amp; Contacto</h4>
                <ul className="space-y-3 font-body-sm text-body-sm">
                  <li><a href="#contacto" className="text-on-surface-variant hover:text-primary transition-colors">Contacto y Presupuestos</a></li>
                  <li>
                    <a
                      href={buildWhatsappUrl()}
                      target="_blank"
                      rel="noreferrer"
                      className="text-on-surface-variant hover:text-primary transition-colors"
                    >
                      Guardia Operativa (WhatsApp)
                    </a>
                  </li>
                  <li><a href="#" className="text-on-surface-variant hover:text-primary transition-colors">Preguntas Frecuentes</a></li>
                </ul>
              </div>
            </div>
          </div>

          <div className="pt-8 border-t border-outline-variant/30 flex flex-col md:flex-row justify-between items-center gap-4 text-label-sm font-label-sm text-on-surface-variant">
            <span>
              © {new Date().getFullYear()} TourAndino Viajes y Turismo. Legajo EVyT N° 14.892 -
              San Salvador de Jujuy, Argentina. Todos los derechos reservados.
            </span>
            <div className="flex items-center gap-1">
              <span className="material-symbols-outlined text-[15px]">lock</span>
              Operador Habilitado
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}