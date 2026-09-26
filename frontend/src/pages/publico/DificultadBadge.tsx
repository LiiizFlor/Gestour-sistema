import { NivelDificultad } from "../../types/servicio";

const ESTILOS: Record<NivelDificultad, string> = {
  FACIL: "bg-emerald-50 text-emerald-700",
  MODERADA: "bg-amber-50 text-amber-700",
  DIFICIL: "bg-red-50 text-red-700",
};

export const ETIQUETAS_DIFICULTAD: Record<NivelDificultad, string> = {
  FACIL: "Fácil",
  MODERADA: "Moderada",
  DIFICIL: "Difícil",
};

export function DificultadBadge({ nivel }: { nivel: NivelDificultad }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${ESTILOS[nivel]}`}
    >
      {ETIQUETAS_DIFICULTAD[nivel]}
    </span>
  );
}
