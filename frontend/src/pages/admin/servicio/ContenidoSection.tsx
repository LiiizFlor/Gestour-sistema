import { ListaEditor } from "../../../components/ListaEditor";
import { PreguntasFrecuentesEditor } from "./PreguntasFrecuentesEditor";
import { FormState, UpdateField } from "./servicioForm.types";

interface ContenidoSectionProps {
  form: FormState;
  onChange: UpdateField;
}

export function ContenidoSection({ form, onChange }: ContenidoSectionProps) {
  return (
    <section className="rounded-xl border border-gray-200 bg-white p-6">
      <h2 className="text-lg font-semibold text-gray-900">Contenido</h2>

      <div className="mt-6 space-y-6">
        <div>
          <p className="mb-2 text-sm font-medium text-gray-700">Recomendaciones</p>
          <ListaEditor
            items={form.recomendaciones}
            onChange={(items) => onChange("recomendaciones", items)}
            placeholder="Ej: Llevar protector solar"
          />
        </div>

        <div>
          <p className="mb-2 text-sm font-medium text-gray-700">Precauciones de seguridad</p>
          <ListaEditor
            items={form.precaucionesSeguridad}
            onChange={(items) => onChange("precaucionesSeguridad", items)}
            placeholder="Ej: No apto para personas con problemas cardíacos"
          />
        </div>

        <div>
          <p className="mb-2 text-sm font-medium text-gray-700">Incluye</p>
          <ListaEditor
            items={form.incluye}
            onChange={(items) => onChange("incluye", items)}
            placeholder="Ej: Transporte con aire acondicionado"
          />
        </div>

        <div>
          <p className="mb-2 text-sm font-medium text-gray-700">No incluye</p>
          <ListaEditor
            items={form.noIncluye}
            onChange={(items) => onChange("noIncluye", items)}
            placeholder="Ej: Almuerzo"
          />
        </div>

        <div>
          <p className="mb-2 text-sm font-medium text-gray-700">Actividades</p>
          <ListaEditor
            items={form.actividades}
            onChange={(items) => onChange("actividades", items)}
            placeholder="Ej: Caminata por el cerro"
          />
        </div>

        <div>
          <p className="mb-2 text-sm font-medium text-gray-700">Idiomas</p>
          <ListaEditor
            items={form.idiomas}
            onChange={(items) => onChange("idiomas", items)}
            placeholder="Ej: Español"
          />
        </div>

        <div>
          <p className="mb-2 text-sm font-medium text-gray-700">Preguntas frecuentes</p>
          <PreguntasFrecuentesEditor
            preguntas={form.preguntasFrecuentes}
            onChange={(preguntas) => onChange("preguntasFrecuentes", preguntas)}
          />
        </div>
      </div>
    </section>
  );
}
