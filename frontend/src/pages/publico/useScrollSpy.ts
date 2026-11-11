import { useEffect, useState, useRef } from "react";
import { useLocation } from "react-router-dom";

export function useScrollSpy(ids: string[]): string | null {
  const [activeId, setActiveId] = useState<string | null>(null);
  const elementosVisibles = useRef<Set<string>>(new Set());
  
  // Obtenemos la ruta actual para saber cuándo cambiamos de servicio
  const location = useLocation();
  const key = ids.join("|");

  useEffect(() => {
    if (ids.length === 0) {
      setActiveId(null);
      return;
    }

    // Al cambiar de página, forzamos la marca en la primera sección
    setActiveId(ids[0]);
    elementosVisibles.current.clear();

    let observer: IntersectionObserver | null = null;

    const timeoutId = setTimeout(() => {
      const elements = ids
        .map((id) => document.getElementById(id))
        .filter((el): el is HTMLElement => el !== null);

      if (elements.length === 0) return;

      observer = new IntersectionObserver(
        (entries) => {
          let huboCambios = false;

          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              elementosVisibles.current.add(entry.target.id);
              huboCambios = true;
            } else {
              elementosVisibles.current.delete(entry.target.id);
              huboCambios = true;
            }
          });

          if (huboCambios && elementosVisibles.current.size > 0) {
            const primerVisible = ids.find((id) => elementosVisibles.current.has(id));
            if (primerVisible) {
              setActiveId(primerVisible);
            }
          }
        },
        { 
          rootMargin: "-100px 0px -40% 0px", 
          threshold: 0 
        }
      );

      elements.forEach((el) => observer?.observe(el));
    }, 100);

    return () => {
      clearTimeout(timeoutId);
      observer?.disconnect();
      elementosVisibles.current.clear();
    };
    
    // AGREGAMOS 'location.pathname' AQUÍ: 
    // Esto fuerza a React a recrear el observador cuando la URL cambia.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, location.pathname]);

  return activeId;
}