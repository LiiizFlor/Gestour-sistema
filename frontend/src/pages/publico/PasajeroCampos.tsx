import { useEffect } from "react";
import { Pais, Provincia } from "../../types/pais";
import { FormField, inputClassName } from "./FormField";
import { SelectPaisConBuscador } from "./SelectPaisConBuscador";

export interface PasajeroFormState {
  nombre: string;
  apellido: string;
  dni: string;
  fechaNacimiento: string;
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
            value={valores.nombre}
            onChange={(event) => set("nombre", event.target.value)}
            className={inputClassName(!!errores.nombre)}
          />
        </FormField>

        <FormField id={`${idPrefix}-apellido`} label="Apellido" error={errores.apellido}>
          <input
            id={`${idPrefix}-apellido`}
            type="text"
            value={valores.apellido}
            onChange={(event) => set("apellido", event.target.value)}
            className={inputClassName(!!errores.apellido)}
          />
        </FormField>

        <FormField id={`${idPrefix}-dni`} label="DNI o documento" error={errores.dni}>
          <input
            id={`${idPrefix}-dni`}
            type="text"
            value={valores.dni}
            onChange={(event) => set("dni", event.target.value)}
            className={inputClassName(!!errores.dni)}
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
            max={fechaMaximaNacimiento}
            value={valores.fechaNacimiento}
            onChange={(event) => set("fechaNacimiento", event.target.value)}
            className={inputClassName(!!errores.fechaNacimiento)}
          />
        </FormField>

        {mostrarContacto && (
          <>
            <FormField id={`${idPrefix}-telefono`} label="Teléfono" error={errores.telefono}>
              <input
                id={`${idPrefix}-telefono`}
                type="tel"
                value={valores.telefono}
                onChange={(event) => set("telefono", event.target.value)}
                className={inputClassName(!!errores.telefono)}
              />
            </FormField>

            <FormField id={`${idPrefix}-email`} label="Email" error={errores.email}>
              <input
                id={`${idPrefix}-email`}
                type="email"
                value={valores.email}
                onChange={(event) => set("email", event.target.value)}
                className={inputClassName(!!errores.email)}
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
            onChange={(paisId) => onChange({ ...valores, residenciaPaisId: paisId, residenciaProvinciaId: "" })}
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
