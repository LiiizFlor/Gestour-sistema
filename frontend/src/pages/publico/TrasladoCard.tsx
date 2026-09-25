import { Link } from "react-router-dom";
import { ServicioResumenFila } from "../../types/servicio";
import { formatDuracion } from "../../utils/duracion";

export function TrasladoCard({ servicio }: { servicio: ServicioResumenFila }) {
  return (
    <Link
      to={`/traslados/${servicio.id}`}
      className="group bg-surface-container-lowest rounded-xl border border-outline-variant/50 shadow-sm hover:border-primary hover:shadow-lg transition-all duration-300 p-6 flex items-center gap-5"
    >
      {/* Ícono */}
      <div className="flex-shrink-0 w-14 h-14 rounded-lg bg-[#FEF3EB] text-secondary flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-colors duration-300">
        <span className="material-symbols-outlined text-[30px]">directions_car</span>
      </div>

      {/* Info */}
      <div className="min-w-0 flex-1">
        <h3 className="font-title-lg text-title-lg text-primary truncate group-hover:text-secondary transition-colors">
          {servicio.nombre}
        </h3>
        <p className="font-body-sm text-body-sm text-on-surface-variant mt-0.5 flex items-center gap-1">
          <span className="material-symbols-outlined text-[14px]">place</span>
          <span className="truncate">{servicio.origen.nombre} → {servicio.destino.nombre}</span>
        </p>
        <p className="font-body-sm text-body-sm text-secondary mt-1.5 inline-flex items-center gap-1">
          <span className="material-symbols-outlined text-[14px]">schedule</span>
          {formatDuracion(servicio.duracionMinutos)}
        </p>
      </div>

      {/* Flecha */}
      <span className="flex-shrink-0 w-9 h-9 rounded-full border-2 border-primary text-primary flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-colors duration-300">
        <span className="material-symbols-outlined text-[20px]">chevron_right</span>
      </span>
    </Link>
  );
}

