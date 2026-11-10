import { ChangeEvent, ClipboardEvent, FocusEvent, KeyboardEvent } from "react";
import { esTeclaBloqueadaEnCantidad, MAX_PASAJEROS, rangoFechaTentativa } from "@gestour/shared";
import { ModalidadSolicitud } from "../../types/solicitud";
import { FormField, inputClassName } from "./FormField";

export interface DatosViajeValores {
  fechaTentativa: string;
  fechaTentativaIncompleta: boolean;
  cantidadPasajeros: string;
  modalidad: ModalidadSolicitud | "";
}

interface DatosViajeCamposProps {
  valores: DatosViajeValores;
  onChange: (valores: DatosViajeValores) => void;
  errorDe: (campo: keyof DatosViajeValores) => string | undefined;
  onBlurCampo: (campo: keyof DatosViajeValores) => void;
}

// Fecha tentativa, cantidad de pasajeros y modalidad: los datos del viaje
// que comparten el formulario público (excursiones y traslados) y la carga
// manual desde el panel.
export function DatosViajeCampos({ valores, onChange, errorDe, onBlurCampo }: DatosViajeCamposProps) {
  const { min, max } = rangoFechaTentativa();
  const errorFecha = errorDe("fechaTentativa");
  const errorCantidad = errorDe("cantidadPasajeros");
  const errorModalidad = errorDe("modalidad");

  // Con una fecha a medio escribir el navegador deja el valor vacío y marca badInput.
  function actualizarFecha(event: ChangeEvent<HTMLInputElement> | FocusEvent<HTMLInputElement>) {
    const incompleta = event.target.validity.badInput;
    if (event.target.value !== valores.fechaTentativa || incompleta !== valores.fechaTentativaIncompleta) {
      onChange({ ...valores, fechaTentativa: event.target.value, fechaTentativaIncompleta: incompleta });
    }
  }

  // type="number" deja escribir e, E, +, -, punto y coma: se bloquean acá.
  function bloquearTeclas(event: KeyboardEvent<HTMLInputElement>) {
    if (!event.ctrlKey && !event.metaKey && esTeclaBloqueadaEnCantidad(event.key)) {
      event.preventDefault();
    }
  }

  function bloquearPegado(event: ClipboardEvent<HTMLInputElement>) {
    if (!/^\d+$/.test(event.clipboardData.getData("text").trim())) {
      event.preventDefault();
    }
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <FormField id="fechaTentativa" label="Fecha tentativa" error={errorFecha}>
        <input
          id="fechaTentativa"
          type="date"
          required
          min={min}
          max={max}
          value={valores.fechaTentativa}
          onChange={actualizarFecha}
          onBlur={(event) => {
            actualizarFecha(event);
            onBlurCampo("fechaTentativa");
          }}
          aria-invalid={!!errorFecha}
          className={inputClassName(!!errorFecha)}
        />
      </FormField>

      <FormField id="cantidadPasajeros" label="Cantidad de pasajeros" error={errorCantidad}>
        <input
          id="cantidadPasajeros"
          type="number"
          inputMode="numeric"
          required
          min={1}
          max={MAX_PASAJEROS}
          step={1}
          value={valores.cantidadPasajeros}
          onKeyDown={bloquearTeclas}
          onPaste={bloquearPegado}
          onChange={(event) => onChange({ ...valores, cantidadPasajeros: event.target.value })}
          onBlur={() => onBlurCampo("cantidadPasajeros")}
          aria-invalid={!!errorCantidad}
          className={inputClassName(!!errorCantidad)}
        />
      </FormField>

      <FormField
        id="modalidad"
        label="Modalidad"
        error={errorModalidad}
        helperText="Privada: viajás solo con tu grupo. Compartida: viajás con otros turistas."
      >
        <select
          id="modalidad"
          required
          value={valores.modalidad}
          onChange={(event) =>
            onChange({ ...valores, modalidad: event.target.value as ModalidadSolicitud | "" })
          }
          onBlur={() => onBlurCampo("modalidad")}
          aria-invalid={!!errorModalidad}
          className={inputClassName(!!errorModalidad)}
        >
          <option value="">Seleccionar...</option>
          <option value="PRIVADA">Privada</option>
          <option value="COMPARTIDA">Compartida</option>
        </select>
      </FormField>
    </div>
  );
}
