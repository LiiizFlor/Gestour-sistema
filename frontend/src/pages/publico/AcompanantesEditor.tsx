import { Plus, Trash2, UserRound } from "lucide-react";
import { Pais, Provincia } from "../../types/pais";
import {
  crearPasajeroVacio,
  ErroresPasajero,
  PasajeroCampos,
  PasajeroFormState,
} from "./PasajeroCampos";

interface AcompanantesEditorProps {
  acompanantes: PasajeroFormState[];
  onChange: (acompanantes: PasajeroFormState[]) => void;
  errores: ErroresPasajero[];
  paises: Pais[];
  provinciasPorPais: Record<string, Provincia[]>;
  onNecesitaProvincias: (paisId: string) => void;
  fechaMaximaNacimiento: string;
  onBlurCampo?: (index: number, campo: keyof PasajeroFormState) => void;
  /** Tope de acompañantes; al alcanzarlo se deshabilita "Agregar acompañante". */
  maximo?: number;
}

export function AcompanantesEditor({
  acompanantes,
  onChange,
  errores,
  paises,
  provinciasPorPais,
  onNecesitaProvincias,
  fechaMaximaNacimiento,
  onBlurCampo,
  maximo,
}: AcompanantesEditorProps) {
  const alcanzoMaximo = maximo !== undefined && acompanantes.length >= maximo;

  function agregar() {
    if (alcanzoMaximo) return;
    onChange([...acompanantes, crearPasajeroVacio(false)]);
  }

  function quitar(index: number) {
    onChange(acompanantes.filter((_, i) => i !== index));
  }

  function actualizar(index: number, valores: PasajeroFormState) {
    const copia = [...acompanantes];
    copia[index] = valores;
    onChange(copia);
  }

  return (
    <div className="space-y-4">
      {acompanantes.length === 0 && (
        <p className="flex items-center gap-2 rounded-lg border border-dashed border-gray-300 px-4 py-6 text-sm text-gray-500">
          <UserRound size={18} className="flex-shrink-0 text-gray-400" aria-hidden="true" />
          Todavía no agregaste acompañantes. Si viajás solo, podés continuar sin agregar ninguno.
        </p>
      )}

      {acompanantes.map((acompanante, index) => (
        <div key={index} className="rounded-xl border border-gray-200 p-4 sm:p-5">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-gray-900">Acompañante {index + 1}</h3>
            <button
              type="button"
              onClick={() => quitar(index)}
              className="flex items-center gap-1.5 rounded-lg px-2 py-1 text-sm font-medium text-red-600 outline-none transition-colors hover:bg-red-50 focus-visible:ring-2 focus-visible:ring-red-500"
            >
              <Trash2 size={15} aria-hidden="true" />
              Quitar
            </button>
          </div>

          <PasajeroCampos
            idPrefix={`acompanante-${index}`}
            valores={acompanante}
            errores={errores[index] ?? {}}
            onChange={(valores) => actualizar(index, valores)}
            onBlurCampo={onBlurCampo ? (campo) => onBlurCampo(index, campo) : undefined}
            paises={paises}
            provinciasDelPais={provinciasPorPais[acompanante.residenciaPaisId]}
            onNecesitaProvincias={onNecesitaProvincias}
            mostrarContacto={false}
            fechaMaximaNacimiento={fechaMaximaNacimiento}
          />
        </div>
      ))}

      <button
        type="button"
        onClick={agregar}
        disabled={alcanzoMaximo}
        className="flex h-11 items-center gap-1.5 rounded-lg border border-gray-300 px-4 text-sm font-medium text-gray-700 outline-none transition-colors hover:bg-gray-50 focus-visible:ring-2 focus-visible:ring-gray-900 disabled:cursor-not-allowed disabled:opacity-50"
      >
        <Plus size={16} aria-hidden="true" />
        Agregar acompañante
      </button>
      {alcanzoMaximo && (
        <p className="text-xs text-gray-500">
          Llegaste al máximo de {maximo} acompañante{maximo === 1 ? "" : "s"} para esta reserva.
        </p>
      )}
    </div>
  );
}
