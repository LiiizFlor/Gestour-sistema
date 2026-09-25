import { FormEvent, ReactNode, useState } from "react";
import { Loader2 } from "lucide-react";
import { Modal } from "../../../components/Modal";
import { ApiError } from "../../../api/client";
import * as vehiculosApi from "../../../api/vehiculos";
import { TipoVehiculo, Vehiculo } from "../../../types/vehiculo";

interface VehiculoFormModalProps {
  vehiculo: Vehiculo | null;
  onClose: () => void;
  onSaved: (vehiculo: Vehiculo) => void;
}

interface FormState {
  dominio: string;
  marca: string;
  modelo: string;
  tipo: TipoVehiculo | "";
  capacidadPasajeros: string;
  fechaUltimoService: string;
}

type FieldErrors = Partial<Record<keyof FormState, string>>;

const TIPOS: { value: TipoVehiculo; label: string }[] = [
  { value: "AUTO", label: "Auto" },
  { value: "CAMIONETA", label: "Camioneta" },
  { value: "MINIBUS", label: "Minibús" },
  { value: "TRAFIC", label: "Trafic" },
];

function toFormState(vehiculo: Vehiculo | null): FormState {
  return {
    dominio: vehiculo?.dominio ?? "",
    marca: vehiculo?.marca ?? "",
    modelo: vehiculo?.modelo ?? "",
    tipo: vehiculo?.tipo ?? "",
    capacidadPasajeros: vehiculo ? String(vehiculo.capacidadPasajeros) : "",
    fechaUltimoService: vehiculo?.fechaUltimoService?.slice(0, 10) ?? "",
  };
}

function validate(form: FormState): FieldErrors {
  const errors: FieldErrors = {};

  if (!form.dominio.trim()) errors.dominio = "El dominio es obligatorio";
  if (!form.marca.trim()) errors.marca = "La marca es obligatoria";
  if (!form.modelo.trim()) errors.modelo = "El modelo es obligatorio";
  if (!form.tipo) errors.tipo = "El tipo es obligatorio";

  const capacidad = Number(form.capacidadPasajeros);
  if (!form.capacidadPasajeros.trim() || Number.isNaN(capacidad)) {
    errors.capacidadPasajeros = "La capacidad es obligatoria";
  } else if (!Number.isInteger(capacidad) || capacidad < 1 || capacidad > 60) {
    errors.capacidadPasajeros = "Tiene que ser un entero entre 1 y 60";
  }

  if (form.fechaUltimoService) {
    const fecha = new Date(form.fechaUltimoService);
    if (fecha > new Date()) {
      errors.fechaUltimoService = "No puede ser una fecha futura";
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
  helperText,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  helperText?: string;
  children: ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm font-medium text-gray-700">
        {label}
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} className="text-xs text-red-600">
          {error}
        </p>
      ) : helperText ? (
        <p className="text-xs text-gray-500">{helperText}</p>
      ) : null}
    </div>
  );
}

export function VehiculoFormModal({ vehiculo, onClose, onSaved }: VehiculoFormModalProps) {
  const isEdit = vehiculo !== null;
  const [form, setForm] = useState<FormState>(() => toFormState(vehiculo));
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
      dominio: form.dominio.trim(),
      marca: form.marca.trim(),
      modelo: form.modelo.trim(),
      tipo: form.tipo as TipoVehiculo,
      capacidadPasajeros: Number(form.capacidadPasajeros),
      fechaUltimoService: form.fechaUltimoService || undefined,
    };

    try {
      const { vehiculo: saved } = isEdit
        ? await vehiculosApi.updateVehiculo(vehiculo.id, payload)
        : await vehiculosApi.createVehiculo(payload);
      onSaved(saved);
    } catch (err) {
      if (err instanceof ApiError && err.status === 409) {
        setFieldErrors((prev) => ({ ...prev, dominio: err.message }));
      } else if (err instanceof ApiError) {
        setGeneralError(err.message);
      } else {
        setGeneralError("No se pudo guardar el vehículo. Intentá nuevamente.");
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Modal
      title={isEdit ? "Editar vehículo" : "Nuevo vehículo"}
      onClose={onClose}
      maxWidthClassName="max-w-lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field
            id="dominio"
            label="Dominio"
            error={fieldErrors.dominio}
            helperText="Se guarda en mayúsculas y sin espacios."
          >
            <input
              id="dominio"
              value={form.dominio}
              onChange={(event) => updateField("dominio", event.target.value)}
              aria-invalid={Boolean(fieldErrors.dominio)}
              aria-describedby={fieldErrors.dominio ? "dominio-error" : undefined}
              className={inputClassName(Boolean(fieldErrors.dominio))}
            />
          </Field>

          <Field id="tipo" label="Tipo" error={fieldErrors.tipo}>
            <select
              id="tipo"
              value={form.tipo}
              onChange={(event) => updateField("tipo", event.target.value)}
              aria-invalid={Boolean(fieldErrors.tipo)}
              className={inputClassName(Boolean(fieldErrors.tipo))}
            >
              <option value="">Seleccionar...</option>
              {TIPOS.map((tipo) => (
                <option key={tipo.value} value={tipo.value}>
                  {tipo.label}
                </option>
              ))}
            </select>
          </Field>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field id="marca" label="Marca" error={fieldErrors.marca}>
            <input
              id="marca"
              value={form.marca}
              onChange={(event) => updateField("marca", event.target.value)}
              aria-invalid={Boolean(fieldErrors.marca)}
              aria-describedby={fieldErrors.marca ? "marca-error" : undefined}
              className={inputClassName(Boolean(fieldErrors.marca))}
            />
          </Field>

          <Field id="modelo" label="Modelo" error={fieldErrors.modelo}>
            <input
              id="modelo"
              value={form.modelo}
              onChange={(event) => updateField("modelo", event.target.value)}
              aria-invalid={Boolean(fieldErrors.modelo)}
              aria-describedby={fieldErrors.modelo ? "modelo-error" : undefined}
              className={inputClassName(Boolean(fieldErrors.modelo))}
            />
          </Field>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field
            id="capacidadPasajeros"
            label="Capacidad"
            error={fieldErrors.capacidadPasajeros}
            helperText="Asientos disponibles para pasajeros, sin contar al guía."
          >
            <input
              id="capacidadPasajeros"
              type="number"
              min={1}
              max={60}
              value={form.capacidadPasajeros}
              onChange={(event) => updateField("capacidadPasajeros", event.target.value)}
              aria-invalid={Boolean(fieldErrors.capacidadPasajeros)}
              aria-describedby={
                fieldErrors.capacidadPasajeros ? "capacidadPasajeros-error" : undefined
              }
              className={inputClassName(Boolean(fieldErrors.capacidadPasajeros))}
            />
          </Field>

          <Field
            id="fechaUltimoService"
            label="Último service (opcional)"
            error={fieldErrors.fechaUltimoService}
          >
            <input
              id="fechaUltimoService"
              type="date"
              value={form.fechaUltimoService}
              onChange={(event) => updateField("fechaUltimoService", event.target.value)}
              className={inputClassName(Boolean(fieldErrors.fechaUltimoService))}
            />
          </Field>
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
            {isEdit ? "Guardar cambios" : "Crear vehículo"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
