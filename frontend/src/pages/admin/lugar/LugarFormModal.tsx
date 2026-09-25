import { FormEvent, ReactNode, useState } from "react";
import { Loader2 } from "lucide-react";
import { Modal } from "../../../components/Modal";
import { ApiError } from "../../../api/client";
import * as lugaresApi from "../../../api/lugares";
import { Lugar } from "../../../types/lugar";
import { LugarMapPicker } from "./LugarMapPicker";

interface LugarFormModalProps {
  lugar: Lugar | null;
  onClose: () => void;
  onSaved: (lugar: Lugar) => void;
}

interface FormState {
  nombre: string;
  provincia: string;
  latitud: string;
  longitud: string;
  puedeSerOrigenODestino: boolean;
  puedeSerParada: boolean;
}

type FieldErrors = Partial<Record<"nombre" | "latitud" | "longitud", string>>;

function toFormState(lugar: Lugar | null): FormState {
  return {
    nombre: lugar?.nombre ?? "",
    provincia: lugar?.provincia ?? "",
    latitud: lugar?.latitud ?? "",
    longitud: lugar?.longitud ?? "",
    puedeSerOrigenODestino: lugar?.puedeSerOrigenODestino ?? true,
    puedeSerParada: lugar?.puedeSerParada ?? true,
  };
}

function validate(form: FormState): FieldErrors {
  const errors: FieldErrors = {};

  if (!form.nombre.trim()) {
    errors.nombre = "El nombre es obligatorio";
  }

  if (!form.latitud.trim()) {
    errors.latitud = "La latitud es obligatoria";
  } else {
    const lat = Number(form.latitud);
    if (Number.isNaN(lat) || lat < -90 || lat > 90) {
      errors.latitud = "Tiene que estar entre -90 y 90";
    }
  }

  if (!form.longitud.trim()) {
    errors.longitud = "La longitud es obligatoria";
  } else {
    const lng = Number(form.longitud);
    if (Number.isNaN(lng) || lng < -180 || lng > 180) {
      errors.longitud = "Tiene que estar entre -180 y 180";
    }
  }

  return errors;
}

function inputClassName(hasError: boolean): string {
  return `h-11 w-full rounded-lg border px-3 text-sm text-gray-900 outline-none transition-colors focus-visible:ring-2 ${
    hasError
      ? "border-red-400 focus-visible:border-red-500 focus-visible:ring-red-500"
      : "border-gray-300 focus-visible:border-gray-900 focus-visible:ring-gray-900"
  }`;
}

function Field({
  id,
  label,
  error,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm font-medium text-gray-700">
        {label}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} className="text-xs text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}

function parsePosition(form: FormState): [number, number] | null {
  if (!form.latitud.trim() || !form.longitud.trim()) {
    return null;
  }

  const lat = Number(form.latitud);
  const lng = Number(form.longitud);

  return Number.isFinite(lat) && Number.isFinite(lng) ? [lat, lng] : null;
}

export function LugarFormModal({ lugar, onClose, onSaved }: LugarFormModalProps) {
  const isEdit = lugar !== null;
  const [form, setForm] = useState<FormState>(() => toFormState(lugar));
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [generalError, setGeneralError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  function updateField<K extends keyof FormState>(field: K, value: FormState[K]) {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (field === "nombre" || field === "latitud" || field === "longitud") {
      setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  }

  function handleMapChange(lat: number, lng: number) {
    setForm((prev) => ({ ...prev, latitud: lat.toFixed(6), longitud: lng.toFixed(6) }));
    setFieldErrors((prev) => ({ ...prev, latitud: undefined, longitud: undefined }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setGeneralError(null);

    const errors = validate(form);
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setIsSubmitting(true);

    const payload = {
      nombre: form.nombre.trim(),
      provincia: form.provincia.trim() || undefined,
      latitud: Number(form.latitud),
      longitud: Number(form.longitud),
      puedeSerOrigenODestino: form.puedeSerOrigenODestino,
      puedeSerParada: form.puedeSerParada,
    };

    try {
      const { lugar: saved } = isEdit
        ? await lugaresApi.updateLugar(lugar.id, payload)
        : await lugaresApi.createLugar(payload);
      onSaved(saved);
    } catch (err) {
      if (err instanceof ApiError && err.status === 409) {
        setFieldErrors((prev) => ({ ...prev, nombre: err.message }));
      } else if (err instanceof ApiError) {
        setGeneralError(err.message);
      } else {
        setGeneralError("No se pudo guardar el lugar. Intentá nuevamente.");
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Modal
      title={isEdit ? "Editar lugar" : "Nuevo lugar"}
      onClose={onClose}
      maxWidthClassName="max-w-2xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field id="nombre" label="Nombre" error={fieldErrors.nombre}>
            <input
              id="nombre"
              value={form.nombre}
              onChange={(event) => updateField("nombre", event.target.value)}
              aria-invalid={Boolean(fieldErrors.nombre)}
              aria-describedby={fieldErrors.nombre ? "nombre-error" : undefined}
              className={inputClassName(Boolean(fieldErrors.nombre))}
            />
          </Field>

          <Field id="provincia" label="Provincia (opcional)">
            <input
              id="provincia"
              placeholder="Jujuy"
              value={form.provincia}
              onChange={(event) => updateField("provincia", event.target.value)}
              className={inputClassName(false)}
            />
          </Field>
        </div>

        <div className="space-y-1.5">
          <p className="block text-sm font-medium text-gray-700">Ubicación</p>
          <LugarMapPicker position={parsePosition(form)} onChange={handleMapChange} />
          <p className="text-xs text-gray-500">
            Hacé clic en el mapa para ubicar el lugar, o arrastrá el marcador para ajustarlo.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field id="latitud" label="Latitud" error={fieldErrors.latitud}>
            <input
              id="latitud"
              inputMode="decimal"
              value={form.latitud}
              onChange={(event) => updateField("latitud", event.target.value)}
              aria-invalid={Boolean(fieldErrors.latitud)}
              aria-describedby={fieldErrors.latitud ? "latitud-error" : undefined}
              className={inputClassName(Boolean(fieldErrors.latitud))}
            />
          </Field>

          <Field id="longitud" label="Longitud" error={fieldErrors.longitud}>
            <input
              id="longitud"
              inputMode="decimal"
              value={form.longitud}
              onChange={(event) => updateField("longitud", event.target.value)}
              aria-invalid={Boolean(fieldErrors.longitud)}
              aria-describedby={fieldErrors.longitud ? "longitud-error" : undefined}
              className={inputClassName(Boolean(fieldErrors.longitud))}
            />
          </Field>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:gap-6">
          <label className="flex items-center gap-2 text-sm font-medium text-gray-700">
            <input
              type="checkbox"
              checked={form.puedeSerOrigenODestino}
              onChange={(event) => updateField("puedeSerOrigenODestino", event.target.checked)}
              className="h-4 w-4 rounded border-gray-300 accent-orange-500 focus-visible:ring-2 focus-visible:ring-orange-500"
            />
            Puede ser origen o destino
          </label>

          <label className="flex items-center gap-2 text-sm font-medium text-gray-700">
            <input
              type="checkbox"
              checked={form.puedeSerParada}
              onChange={(event) => updateField("puedeSerParada", event.target.checked)}
              className="h-4 w-4 rounded border-gray-300 accent-orange-500 focus-visible:ring-2 focus-visible:ring-orange-500"
            />
            Puede ser parada
          </label>
        </div>

        {generalError && (
          <p role="alert" className="text-sm text-red-600">
            {generalError}
          </p>
        )}

        <div className="flex justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="h-11 rounded-lg border border-gray-300 px-4 text-sm font-medium text-gray-700 outline-none transition-colors hover:bg-gray-50 focus-visible:ring-2 focus-visible:ring-gray-900 disabled:opacity-50"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="flex h-11 items-center gap-2 rounded-lg bg-orange-500 px-4 text-sm font-medium text-white outline-none transition-colors hover:bg-orange-600 focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSubmitting && <Loader2 size={16} className="animate-spin" aria-hidden="true" />}
            {isEdit ? "Guardar cambios" : "Crear lugar"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
