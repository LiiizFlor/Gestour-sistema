import { useCallback, useEffect, useState } from "react";
import { AlertCircle, Loader2 } from "lucide-react";
import * as reportesApi from "../../../api/reportes";
import { ApiError } from "../../../api/client";
import { Breadcrumb } from "../../../components/Breadcrumb";
import {
  EmbudoConversionResponse,
  EstacionalidadResponse,
  IngresosResponse,
  OperacionResponse,
  PerfilTuristaResponse,
  ProductoResponse,
} from "../../../types/reporte";
import { EmbudoConversionSection } from "./EmbudoConversionSection";
import { IngresosSection } from "./IngresosSection";
import { EstacionalidadSection } from "./EstacionalidadSection";
import { ProductoSection } from "./ProductoSection";
import { OperacionSection } from "./OperacionSection";
import { PerfilTuristaSection } from "./PerfilTuristaSection";

const SECCIONES = [
  { id: "embudo", label: "Embudo de conversión" },
  { id: "ingresos", label: "Ingresos" },
  { id: "estacionalidad", label: "Estacionalidad" },
  { id: "producto", label: "Producto" },
  { id: "operacion", label: "Operación y flota" },
  { id: "perfil-turista", label: "Perfil del turista" },
];

interface ReportesData {
  embudo: EmbudoConversionResponse;
  ingresos: IngresosResponse;
  estacionalidad: EstacionalidadResponse;
  producto: ProductoResponse;
  operacion: OperacionResponse;
  perfilTurista: PerfilTuristaResponse;
}

export function ReportesPage() {
  const [fechaDesde, setFechaDesde] = useState("");
  const [fechaHasta, setFechaHasta] = useState("");

  const [data, setData] = useState<ReportesData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const cargar = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    const params = {
      fechaDesde: fechaDesde || undefined,
      fechaHasta: fechaHasta || undefined,
    };

    try {
      const [embudo, ingresos, estacionalidad, producto, operacion, perfilTurista] =
        await Promise.all([
          reportesApi.getEmbudoConversion(params),
          reportesApi.getIngresos(params),
          reportesApi.getEstacionalidad(params),
          reportesApi.getProducto(params),
          reportesApi.getOperacion(params),
          reportesApi.getPerfilTurista(params),
        ]);
      setData({ embudo, ingresos, estacionalidad, producto, operacion, perfilTurista });
    } catch (err) {
      setLoadError(err instanceof ApiError ? err.message : "No se pudieron cargar los reportes");
    } finally {
      setIsLoading(false);
    }
  }, [fechaDesde, fechaHasta]);

  useEffect(() => {
    cargar();
  }, [cargar]);

  return (
    <>
      <Breadcrumb items={[{ label: "Panel", to: "/panel" }, { label: "Reportes" }]} />

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold text-gray-900 sm:text-2xl">Reportes</h1>
          <p className="mt-1 text-sm text-gray-500">
            Datos de ejemplo para validar el diseño de las pantallas antes de conectar los
            cálculos reales.
          </p>
        </div>
      </div>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="flex items-center gap-2">
          <label htmlFor="fechaDesde" className="text-sm font-medium text-gray-700">
            Desde
          </label>
          <input
            id="fechaDesde"
            type="date"
            value={fechaDesde}
            onChange={(event) => setFechaDesde(event.target.value)}
            className="h-11 rounded-lg border border-gray-300 px-3 text-sm text-gray-900 outline-none transition-colors focus-visible:border-gray-900 focus-visible:ring-2 focus-visible:ring-gray-900"
          />
        </div>
        <div className="flex items-center gap-2">
          <label htmlFor="fechaHasta" className="text-sm font-medium text-gray-700">
            Hasta
          </label>
          <input
            id="fechaHasta"
            type="date"
            value={fechaHasta}
            onChange={(event) => setFechaHasta(event.target.value)}
            className="h-11 rounded-lg border border-gray-300 px-3 text-sm text-gray-900 outline-none transition-colors focus-visible:border-gray-900 focus-visible:ring-2 focus-visible:ring-gray-900"
          />
        </div>
        <p className="text-sm text-gray-500 sm:ml-2">
          Por defecto, los últimos 12 meses. Con datos de ejemplo, el rango todavía no afecta el
          resultado.
        </p>
      </div>

      {!isLoading && !loadError && (
        <nav className="mt-6 flex gap-6 overflow-x-auto border-b border-gray-200">
          {SECCIONES.map((seccion) => (
            <a
              key={seccion.id}
              href={`#${seccion.id}`}
              className="whitespace-nowrap border-b-2 border-transparent py-3 text-sm font-medium text-gray-600 outline-none transition-colors hover:border-gray-300 hover:text-gray-900 focus-visible:ring-2 focus-visible:ring-orange-500"
            >
              {seccion.label}
            </a>
          ))}
        </nav>
      )}

      {isLoading && (
        <div className="flex flex-col items-center gap-2 py-24 text-gray-500">
          <Loader2 size={24} className="animate-spin" aria-hidden="true" />
          <p className="text-sm">Cargando reportes...</p>
        </div>
      )}

      {!isLoading && loadError && (
        <div className="flex flex-col items-center gap-3 py-24 text-center">
          <AlertCircle size={28} className="text-red-500" aria-hidden="true" />
          <p className="text-sm text-gray-600">{loadError}</p>
          <button
            type="button"
            onClick={cargar}
            className="mt-2 h-10 rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 outline-none transition-colors hover:bg-gray-50 focus-visible:ring-2 focus-visible:ring-gray-900"
          >
            Reintentar
          </button>
        </div>
      )}

      {!isLoading && !loadError && data && (
        <div className="mt-6 space-y-8">
          <EmbudoConversionSection data={data.embudo} />
          <IngresosSection data={data.ingresos} />
          <EstacionalidadSection data={data.estacionalidad} />
          <ProductoSection data={data.producto} />
          <OperacionSection data={data.operacion} />
          <PerfilTuristaSection data={data.perfilTurista} />
        </div>
      )}
    </>
  );
}
