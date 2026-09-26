import { useEffect, useState } from "react";
import { Outlet, Link, useLocation } from "react-router-dom";
import { Compass, Mail, MapPin, Phone } from "lucide-react";
import { buildWhatsappUrl } from "../utils/whatsapp";

function navLinkClassName(isScrolled: boolean): string {
  return `text-sm font-medium transition-colors ${
    isScrolled ? "text-gray-600 hover:text-orange-600" : "text-white/80 hover:text-white"
  }`;
}

export function PublicoLayout() {
  const location = useLocation();
  
  // AHORA INCLUYE TRASLADOS: El header será transparente al principio de estas 3 páginas
  const tieneHero = 
    location.pathname === "/" || 
    location.pathname === "/excursiones" || 
    location.pathname === "/traslados";

  const [hasScrolled, setHasScrolled] = useState(false);

  useEffect(() => {
    if (!tieneHero) {
      setHasScrolled(true);
      return;
    }
    
    function handleScroll() {
      setHasScrolled(window.scrollY > 24);
    }
    
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [tieneHero, location.pathname]);

  const esTransparente = tieneHero && !hasScrolled;

  return (
    <div className="min-h-screen bg-white font-mulish">
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
          esTransparente
            ? "bg-gradient-to-b from-black/60 to-transparent py-2"
            : "border-b border-orange-100 bg-white/95 backdrop-blur-md shadow-sm py-0"
        }`}
      >
        <div className="flex h-16 items-center justify-between px-6 sm:px-10">
          <Link
            to="/"
            className={`flex items-center gap-2 transition-colors ${esTransparente ? "text-white" : "text-gray-900"}`}
          >
            <Compass size={28} className="text-orange-500" aria-hidden="true" />
            <span className="font-volkhov text-xl font-bold tracking-tight">Gestour</span>
          </Link>

          <nav className="flex items-center gap-8">
            <Link to="/excursiones" className={navLinkClassName(!esTransparente)}>
              Excursiones
            </Link>
            <Link to="/traslados" className={navLinkClassName(!esTransparente)}>
              Traslados
            </Link>
            <a href="#contacto" className={navLinkClassName(!esTransparente)}>
              Contacto
            </a>
          </nav>
        </div>
      </header>

      <main>
        <Outlet />
      </main>

      <footer id="contacto" className="scroll-mt-16 bg-gray-900 text-gray-300">
        <div className="mx-auto max-w-6xl px-6 py-12 sm:px-10">
          <div className="flex flex-col gap-8 sm:flex-row sm:justify-between">
            <div>
              <div className="flex items-center gap-2 text-white">
                <Compass size={22} className="text-orange-500" aria-hidden="true" />
                <span className="font-volkhov text-lg font-bold tracking-tight">Gestour</span>
              </div>
              <p className="mt-3 max-w-xs text-sm text-gray-400">
                Excursiones y traslados por la Quebrada de Humahuaca y toda la provincia de Jujuy.
              </p>
            </div>

            <div className="space-y-3 text-sm">
              <p className="flex items-center gap-2">
                <MapPin size={16} className="text-orange-500" aria-hidden="true" />
                San Salvador de Jujuy, Argentina
              </p>
              <p className="flex items-center gap-2">
                <Phone size={16} className="text-orange-500" aria-hidden="true" />
                +54 9 388 456-7890
              </p>
              <p className="flex items-center gap-2">
                <Mail size={16} className="text-orange-500" aria-hidden="true" />
                contacto@gestour.com.ar
              </p>
              <a
                href={buildWhatsappUrl()}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white transition-all hover:scale-105 hover:bg-emerald-500 shadow-lg shadow-emerald-900/20"
              >
                Escribinos por WhatsApp
              </a>
            </div>
          </div>

          <div className="mt-10 border-t border-gray-800 pt-6 text-center text-xs text-gray-500">
            © {new Date().getFullYear()} Gestour. Todos los derechos reservados.
          </div>
        </div>
      </footer>
    </div>
  );
}