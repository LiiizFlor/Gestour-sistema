import { FormEvent, ReactNode, useState } from "react";
import { Loader2 } from "lucide-react";
import { Modal } from "../../../components/Modal";
import { ApiError } from "../../../api/client";
import * as conductoresApi from "../../../api/conductores";
import { Conductor } from "../../../types/conductor";

interface ConductorFormModalProps {
  conductor: Conductor | null;
  onClose: () => void;
  onSaved: (conductor: Conductor) => void;
}

interface FormState {
  nombre: string;
  apellido: string;
  dni: string;
  telefono: string;
  tipoLicencia: string;
  email: string;
  vencimientoLicencia: string;
}

type FieldErrors = Partial<Record<keyof FormState, string>>;

function toFormState(conductor: Conductor | null): FormState {
  return {
    nombre: conductor?.nombre ?? "",
    apellido: conductor?.apellido ?? "",
    dni: conductor?.dni ?? "",
    telefono: conductor?.telefono ?? "",
    tipoLicencia: conductor?.tipoLicencia ?? "",
    email: conductor?.email ?? "",
    vencimientoLicencia: conductor?.vencimientoLicencia?.slice(0, 10) ?? "",
  };
}

function validate(form: FormState): FieldErrors {
  const errors: FieldErrors = {};

  if (!form.nombre.trim()) errors.nombre = "El nombre es obligatorio";
  if (!form.apellido.trim()) errors.apellido = "El apellido es obligatorio";
  if (!form.dni.trim()) errors.dni = "El DNI es obligatorio";
  if (!form.telefono.trim()) errors.telefono = "El teléfono es obligatorio";
  if (!form.tipoLicencia.trim()) errors.tipoLicencia = "El tipo de licencia es obligatorio";
  if (form.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
    errors.email = "Ingresá un email válido";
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

export function ConductorFormModal({ conductor, onClose, onSaved }: ConductorFormModalProps) {
  const isEdit = conductor !== null;
  const [form, setForm] = useState<FormState>(() => toFormState(conductor));
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [generalError, setGeneralError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  function updateField(field: keyof FormState, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
    setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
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
      apellido: form.apellido.trim(),
      dni: form.dni.trim(),
      telefono: form.telefono.trim(),
      tipoLicencia: form.tipoLicencia.trim(),
      email: form.email.trim() || undefined,
      vencimientoLicencia: form.vencimientoLicencia || undefined,
    };

    try {
      const { conductor: saved } = isEdit
        ? await conductoresApi.updateConductor(conductor.id, payload)
        : await conductoresApi.createConductor(payload);
      onSaved(saved);
    } catch (err) {
      if (err instanceof ApiError && err.status === 409) {
        setFieldErrors((prev) => ({ ...prev, dni: err.message }));
      } else if (err instanceof ApiError) {
        setGeneralError(err.message);
      } else {
        setGeneralError("No se pudo guardar el guía. Intentá nuevamente.");
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Modal
      title={isEdit ? "Editar guía" : "Nuevo guía"}
      onClose={onClose}
      maxWidthClassName="max-w-lg"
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

          <Field id="apellido" label="Apellido" error={fieldErrors.apellido}>
            <input
              id="apellido"
              value={form.apellido}
              onChange={(event) => updateField("apellido", event.target.value)}
              aria-invalid={Boolean(fieldErrors.apellido)}
              aria-describedby={fieldErrors.apellido ? "apellido-error" : undefined}
              className={inputClassName(Boolean(fieldErrors.apellido))}
            />
          </Field>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field id="dni" label="DNI" error={fieldErrors.dni}>
            <input
              id="dni"
              value={form.dni}
              onChange={(event) => updateField("dni", event.target.value)}
              aria-invalid={Boolean(fieldErrors.dni)}
              aria-describedby={fieldErrors.dni ? "dni-error" : undefined}
              className={inputClassName(Boolean(fieldErrors.dni))}
            />
          </Field>

          <Field id="telefono" label="Teléfono" error={fieldErrors.telefono}>
            <input
              id="telefono"
              value={form.telefono}
              onChange={(event) => updateField("telefono", event.target.value)}
              aria-invalid={Boolean(fieldErrors.telefono)}
              aria-describedby={fieldErrors.telefono ? "telefono-error" : undefined}
              className={inputClassName(Boolean(fieldErrors.telefono))}
            />
          </Field>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field id="tipoLicencia" label="Tipo de licencia" error={fieldErrors.tipoLicencia}>
            <input
              id="tipoLicencia"
              value={form.tipoLicencia}
              onChange={(event) => updateField("tipoLicencia", event.target.value)}
              aria-invalid={Boolean(fieldErrors.tipoLicencia)}
              aria-describedby={fieldErrors.tipoLicencia ? "tipoLicencia-error" : undefined}
              className={inputClassName(Boolean(fieldErrors.tipoLicencia))}
            />
          </Field>

          <Field
            id="vencimientoLicencia"
            label="Vencimiento de licencia"
            error={fieldErrors.vencimientoLicencia}
          >
            <input
              id="vencimientoLicencia"
              type="date"
              value={form.vencimientoLicencia}
              onChange={(event) => updateField("vencimientoLicencia", event.target.value)}
              className={inputClassName(Boolean(fieldErrors.vencimientoLicencia))}
            />
          </Field>
        </div>

        <Field id="email" label="Email (opcional)" error={fieldErrors.email}>
          <input
            id="email"
            type="email"
            value={form.email}
            onChange={(event) => updateField("email", event.target.value)}
            aria-invalid={Boolean(fieldErrors.email)}
            aria-describedby={fieldErrors.email ? "email-error" : undefined}
            className={inputClassName(Boolean(fieldErrors.email))}
          />
        </Field>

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
            {isEdit ? "Guardar cambios" : "Crear guía"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
