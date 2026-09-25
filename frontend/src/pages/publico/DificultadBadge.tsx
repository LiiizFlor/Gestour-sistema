import { NivelDificultad } from "../../types/servicio";

const ESTILOS: Record<NivelDificultad, string> = {
  FACIL: "bg-[#EAF2ED] text-[#2D5A43]",
  MODERADA: "bg-[#FEF3EB] text-[#C05621]",
  DIFICIL: "bg-[#FDE8E8] text-[#BA1A1A]",
};

export const ETIQUETAS_DIFICULTAD: Record<NivelDificultad, string> = {
  FACIL: "Fácil",
  MODERADA: "Moderada",
  DIFICIL: "Difícil",
};

export function DificultadBadge({ nivel }: { nivel: NivelDificultad }) {
  return (
    <span
      className={`rounded-full px-3 py-1 font-label-sm text-label-sm font-bold shadow-sm uppercase ${ESTILOS[nivel]}`}
    >
      {ETIQUETAS_DIFICULTAD[nivel]}
    </span>
  );
}
