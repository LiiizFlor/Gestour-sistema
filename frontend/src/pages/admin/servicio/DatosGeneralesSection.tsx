import { NivelDificultad, TipoServicio } from "../../../types/servicio";
import { FormField, inputClassName } from "./FormField";
import { FieldErrors, FormState, UpdateField } from "./servicioForm.types";

interface DatosGeneralesSectionProps {
  form: FormState;
  errors: FieldErrors;
  onChange: UpdateField;
}

const NIVELES: { value: NivelDificultad; label: string }[] = [
  { value: "FACIL", label: "Fácil" },
  { value: "MODERADA", label: "Moderada" },
  { value: "DIFICIL", label: "Difícil" },
];

export function DatosGeneralesSection({ form, errors, onChange }: DatosGeneralesSectionProps) {
  return (
    <section className="rounded-xl border border-gray-200 bg-white p-6">
      <h2 className="text-lg font-semibold text-gray-900">Datos generales</h2>

      <div className="mt-6 space-y-4">
        <FormField id="tipo" label="Tipo de servicio" error={errors.tipo}>
          <div className="flex gap-3">
            {(["EXCURSION", "TRASLADO"] as TipoServicio[]).map((tipo) => (
              <label
                key={tipo}
                className={`flex h-11 flex-1 cursor-pointer items-center justify-center rounded-lg border text-sm font-medium transition-colors ${
                  form.tipo === tipo
                    ? "border-orange-500 bg-orange-50 text-orange-700"
                    : "border-gray-300 text-gray-700 hover:bg-gray-50"
                }`}
              >
                <input
                  type="radio"
                  name="tipo"
                  value={tipo}
                  checked={form.tipo === tipo}
                  onChange={() => onChange("tipo", tipo)}
                  className="sr-only"
                />
                {tipo === "EXCURSION" ? "Excursión" : "Traslado"}
              </label>
            ))}
          </div>
        </FormField>

        <FormField id="nombre" label="Nombre" error={errors.nombre}>
          <input
            id="nombre"
            value={form.nombre}
            onChange={(event) => onChange("nombre", event.target.value)}
            className={inputClassName(Boolean(errors.nombre))}
          />
        </FormField>

        <FormField id="descripcion" label="Descripción" error={errors.descripcion}>
          <textarea
            id="descripcion"
            value={form.descripcion}
            onChange={(event) => onChange("descripcion", event.target.value)}
            rows={4}
            className={`w-full rounded-lg border px-3 py-2 text-sm text-gray-900 outline-none transition-colors focus-visible:ring-2 ${
              errors.descripcion
                ? "border-red-400 focus-visible:border-red-500 focus-visible:ring-red-500"
                : "border-gray-300 focus-visible:border-gray-900 focus-visible:ring-gray-900"
            }`}
          />
        </FormField>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormField
            id="duracionMinutos"
            label="Duración (minutos)"
            error={errors.duracionMinutos}
          >
            <input
              id="duracionMinutos"
              type="number"
              min={1}
              value={form.duracionMinutos}
              onChange={(event) => onChange("duracionMinutos", event.target.value)}
              className={inputClassName(Boolean(errors.duracionMinutos))}
            />
          </FormField>

          {form.tipo === "EXCURSION" && (
            <FormField
              id="nivelDificultad"
              label="Nivel de dificultad"
              error={errors.nivelDificultad}
            >
              <select
                id="nivelDificultad"
                value={form.nivelDificultad}
                onChange={(event) =>
                  onChange("nivelDificultad", event.target.value as NivelDificultad)
                }
                className={inputClassName(Boolean(errors.nivelDificultad))}
              >
                <option value="">Seleccionar...</option>
                {NIVELES.map((nivel) => (
                  <option key={nivel.value} value={nivel.value}>
                    {nivel.label}
                  </option>
                ))}
              </select>
            </FormField>
          )}
        </div>

        <FormField id="puntoDeEncuentro" label="Punto de encuentro (opcional)">
          <input
            id="puntoDeEncuentro"
            value={form.puntoDeEncuentro}
            onChange={(event) => onChange("puntoDeEncuentro", event.target.value)}
            placeholder="Ej: Terminal de ómnibus, plataforma 4"
            className={inputClassName(false)}
          />
        </FormField>
      </div>
    </section>
  );
}
