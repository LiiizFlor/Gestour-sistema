import { ChangeEvent, FocusEvent, useEffect } from "react";
import { DOCUMENTO_MAX, EMAIL_MAX, FECHA_NACIMIENTO_MINIMA, NOMBRE_MAX } from "@gestour/shared";
import { Pais, Provincia } from "../../types/pais";
import { FormField, inputClassName } from "./FormField";
import { SelectPaisConBuscador } from "./SelectPaisConBuscador";

export interface PasajeroFormState {
  nombre: string;
  apellido: string;
  dni: string;
  fechaNacimiento: string;
  /** El `<input type="date">` tiene una fecha a medio escribir (su valor llega vacío). */
  fechaNacimientoIncompleta?: boolean;
  telefono: string;
  email: string;
  nacionalidadPaisId: string;
  residenciaPaisId: string;
  residenciaProvinciaId: string;
  esTitular: boolean;
  viaja: boolean;
}

export function crearPasajeroVacio(esTitular: boolean): PasajeroFormState {
  return {
    nombre: "",
    apellido: "",
    dni: "",
    fechaNacimiento: "",
    fechaNacimientoIncompleta: false,
    telefono: "",
    email: "",
    nacionalidadPaisId: "",
    residenciaPaisId: "",
    residenciaProvinciaId: "",
    esTitular,
    viaja: true,
  };
}

export type ErroresPasajero = Partial<
  Record<keyof PasajeroFormState | "_general", string>
>;

interface PasajeroCamposProps {
  idPrefix: string;
  valores: PasajeroFormState;
  errores: ErroresPasajero;
  onChange: (valores: PasajeroFormState) => void;
  /** Se llama al salir de un campo, para mostrar desde ahí sus errores de dato incompleto. */
  onBlurCampo?: (campo: keyof PasajeroFormState) => void;
  paises: Pais[];
  provinciasDelPais: Provincia[] | undefined;
  onNecesitaProvincias: (paisId: string) => void;
  mostrarContacto: boolean;
  fechaMaximaNacimiento: string;
}

export function PasajeroCampos({
  idPrefix,
  valores,
  errores,
  onChange,
  onBlurCampo,
  paises,
  provinciasDelPais,
  onNecesitaProvincias,
  mostrarContacto,
  fechaMaximaNacimiento,
}: PasajeroCamposProps) {
  useEffect(() => {
    if (valores.residenciaPaisId) {
      onNecesitaProvincias(valores.residenciaPaisId);
    }
    // Solo cuando cambia el país elegido, no en cada render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [valores.residenciaPaisId]);

  function set<K extends keyof PasajeroFormState>(campo: K, valor: PasajeroFormState[K]) {
    onChange({ ...valores, [campo]: valor });
  }

  function texto(campo: "nombre" | "apellido" | "dni" | "telefono" | "email") {
    return {
      value: valores[campo],
      onChange: (event: ChangeEvent<HTMLInputElement>) => set(campo, event.target.value),
      onBlur: () => onBlurCampo?.(campo),
      "aria-invalid": !!errores[campo],
      className: inputClassName(!!errores[campo]),
    };
  }

  // Con una fecha a medio escribir el navegador deja el valor vacío y marca
  // badInput: así se distingue "vacía" de "incompleta".
  function actualizarFechaNacimiento(
    event: ChangeEvent<HTMLInputElement> | FocusEvent<HTMLInputElement>,
  ) {
    const incompleta = event.target.validity.badInput;
    if (
      event.target.value !== valores.fechaNacimiento ||
      incompleta !== !!valores.fechaNacimientoIncompleta
    ) {
      onChange({
        ...valores,
        fechaNacimiento: event.target.value,
        fechaNacimientoIncompleta: incompleta,
      });
    }
  }

  const requiereProvincia = provinciasDelPais !== undefined && provinciasDelPais.length > 0;

  return (
    <div className="space-y-4">
      {errores._general && (
        <p role="alert" className="text-xs text-red-600">
          {errores._general}
        </p>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormField id={`${idPrefix}-nombre`} label="Nombre" error={errores.nombre}>
          <input
            id={`${idPrefix}-nombre`}
            type="text"
            autoComplete={mostrarContacto ? "given-name" : "off"}
            maxLength={NOMBRE_MAX}
            {...texto("nombre")}
          />
        </FormField>

        <FormField id={`${idPrefix}-apellido`} label="Apellido" error={errores.apellido}>
          <input
            id={`${idPrefix}-apellido`}
            type="text"
            autoComplete={mostrarContacto ? "family-name" : "off"}
            maxLength={NOMBRE_MAX}
            {...texto("apellido")}
          />
        </FormField>

        <FormField id={`${idPrefix}-dni`} label="DNI o documento" error={errores.dni}>
          <input
            id={`${idPrefix}-dni`}
            type="text"
            autoComplete="off"
            maxLength={DOCUMENTO_MAX}
            {...texto("dni")}
          />
        </FormField>

        <FormField
          id={`${idPrefix}-fechaNacimiento`}
          label="Fecha de nacimiento"
          error={errores.fechaNacimiento}
        >
          <input
            id={`${idPrefix}-fechaNacimiento`}
            type="date"
            min={FECHA_NACIMIENTO_MINIMA}
            max={fechaMaximaNacimiento}
            value={valores.fechaNacimiento}
            onChange={actualizarFechaNacimiento}
            onBlur={(event) => {
              actualizarFechaNacimiento(event);
              onBlurCampo?.("fechaNacimiento");
            }}
            aria-invalid={!!errores.fechaNacimiento}
            className={inputClassName(!!errores.fechaNacimiento)}
          />
        </FormField>

        {mostrarContacto && (
          <>
            <FormField id={`${idPrefix}-telefono`} label="Teléfono" error={errores.telefono}>
              <input
                id={`${idPrefix}-telefono`}
                type="tel"
                autoComplete="tel"
                {...texto("telefono")}
              />
            </FormField>

            <FormField id={`${idPrefix}-email`} label="Email" error={errores.email}>
              <input
                id={`${idPrefix}-email`}
                type="email"
                autoComplete="email"
                maxLength={EMAIL_MAX}
                {...texto("email")}
              />
            </FormField>
          </>
        )}

        <FormField
          id={`${idPrefix}-nacionalidad`}
          label="Nacionalidad"
          error={errores.nacionalidadPaisId}
        >
          <SelectPaisConBuscador
            id={`${idPrefix}-nacionalidad`}
            paises={paises}
            value={valores.nacionalidadPaisId}
            onChange={(paisId) => set("nacionalidadPaisId", paisId)}
            onBlur={() => onBlurCampo?.("nacionalidadPaisId")}
            hasError={!!errores.nacionalidadPaisId}
          />
        </FormField>

        <FormField
          id={`${idPrefix}-residenciaPais`}
          label="País de residencia"
          error={errores.residenciaPaisId}
        >
          <SelectPaisConBuscador
            id={`${idPrefix}-residenciaPais`}
            paises={paises}
            value={valores.residenciaPaisId}
            onChange={(paisId) =>
              onChange({ ...valores, residenciaPaisId: paisId, residenciaProvinciaId: "" })
            }
            onBlur={() => onBlurCampo?.("residenciaPaisId")}
            hasError={!!errores.residenciaPaisId}
          />
        </FormField>

        {requiereProvincia && (
          <FormField
            id={`${idPrefix}-residenciaProvincia`}
            label="Provincia de residencia"
            error={errores.residenciaProvinciaId}
          >
            <select
              id={`${idPrefix}-residenciaProvincia`}
              value={valores.residenciaProvinciaId}
              onChange={(event) => set("residenciaProvinciaId", event.target.value)}
              onBlur={() => onBlurCampo?.("residenciaProvinciaId")}
              aria-invalid={!!errores.residenciaProvinciaId}
              className={inputClassName(!!errores.residenciaProvinciaId)}
            >
              <option value="">Seleccionar...</option>
              {provinciasDelPais.map((provincia) => (
                <option key={provincia.id} value={provincia.id}>
                  {provincia.nombre}
                </option>
              ))}
            </select>
          </FormField>
        )}
      </div>
    </div>
  );
}
