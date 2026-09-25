import { Lugar } from "../../../types/lugar";
import { FormField, inputClassName } from "./FormField";
import { ParadasEditor } from "./ParadasEditor";
import { RecorridoMap } from "./RecorridoMap";
import { FieldErrors, FormState, UpdateField } from "./servicioForm.types";

interface RecorridoSectionProps {
  form: FormState;
  errors: FieldErrors;
  onChange: UpdateField;
  lugaresOrigenDestino: Lugar[];
  lugaresParada: Lugar[];
}

export function RecorridoSection({
  form,
  errors,
  onChange,
  lugaresOrigenDestino,
  lugaresParada,
}: RecorridoSectionProps) {
  const origen = lugaresOrigenDestino.find((lugar) => lugar.id === form.origenId) ?? null;
  const destino = lugaresOrigenDestino.find((lugar) => lugar.id === form.destinoId) ?? null;

  return (
    <section className="rounded-xl border border-gray-200 bg-white p-6">
      <h2 className="text-lg font-semibold text-gray-900">Recorrido</h2>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField id="origenId" label="Origen" error={errors.origenId}>
              <select
                id="origenId"
                value={form.origenId}
                onChange={(event) => onChange("origenId", event.target.value)}
                className={inputClassName(Boolean(errors.origenId))}
              >
                <option value="">Seleccionar...</option>
                {lugaresOrigenDestino.map((lugar) => (
                  <option key={lugar.id} value={lugar.id}>
                    {lugar.nombre}
                  </option>
                ))}
              </select>
            </FormField>

            <FormField id="destinoId" label="Destino" error={errors.destinoId}>
              <select
                id="destinoId"
                value={form.destinoId}
                onChange={(event) => onChange("destinoId", event.target.value)}
                className={inputClassName(Boolean(errors.destinoId))}
              >
                <option value="">Seleccionar...</option>
                {lugaresOrigenDestino.map((lugar) => (
                  <option key={lugar.id} value={lugar.id}>
                    {lugar.nombre}
                  </option>
                ))}
              </select>
            </FormField>
          </div>

          {form.tipo === "EXCURSION" && (
            <div className="space-y-1.5">
              <p className="block text-sm font-medium text-gray-700">Paradas</p>
              <ParadasEditor
                paradas={form.paradas}
                onChange={(paradas) => onChange("paradas", paradas)}
                lugaresDisponibles={lugaresParada}
                error={errors.paradas}
              />
            </div>
          )}
        </div>

        <RecorridoMap origen={origen} destino={destino} paradas={form.paradas} />
      </div>
    </section>
  );
}
