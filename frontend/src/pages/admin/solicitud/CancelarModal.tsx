import { FormEvent, useState } from "react";
import { AlertTriangle, Loader2 } from "lucide-react";
import { Modal } from "../../../components/Modal";
import { ApiError } from "../../../api/client";
import * as solicitudesApi from "../../../api/solicitudes";
import { MotivoCancelacion, SolicitudDetalle } from "../../../types/solicitud";
import { FormField, inputClassName } from "../servicio/FormField";
import { MOTIVO_CANCELACION_LABELS } from "./solicitud.labels";

interface CancelarModalProps {
  solicitud: SolicitudDetalle;
  onClose: () => void;
  onSaved: (solicitud: SolicitudDetalle) => void;
}

export function CancelarModal({ solicitud, onClose, onSaved }: CancelarModalProps) {
  const [motivoCancelacion, setMotivoCancelacion] = useState<MotivoCancelacion | "">("");
  const [fieldError, setFieldError] = useState<string | undefined>(undefined);
  const [generalError, setGeneralError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setGeneralError(null);

    if (!motivoCancelacion) {
      setFieldError("Seleccioná el motivo de cancelación");
      return;
    }

    setIsSubmitting(true);
    try {
      const { solicitud: actualizada } = await solicitudesApi.cancelarSolicitud(solicitud.id, {
        motivoCancelacion,
      });
      onSaved(actualizada);
    } catch (err) {
      setGeneralError(err instanceof ApiError ? err.message : "No se pudo cancelar la solicitud");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Modal title={`Cancelar ${solicitud.codigo}`} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        {solicitud.estado === "SENIADA" && (
          <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-700">
            <AlertTriangle size={16} className="mt-0.5 flex-shrink-0" aria-hidden="true" />
            La seña de esta solicitud no se reintegra: al cancelarla, la agencia la retiene.
          </div>
        )}

        <FormField id="motivoCancelacion" label="Motivo de cancelación" error={fieldError}>
          <select
            id="motivoCancelacion"
            value={motivoCancelacion}
            onChange={(event) => {
              setMotivoCancelacion(event.target.value as MotivoCancelacion);
              setFieldError(undefined);
            }}
            className={inputClassName(Boolean(fieldError))}
          >
            <option value="">Seleccionar...</option>
            {(Object.keys(MOTIVO_CANCELACION_LABELS) as MotivoCancelacion[]).map((motivo) => (
              <option key={motivo} value={motivo}>
                {MOTIVO_CANCELACION_LABELS[motivo]}
              </option>
            ))}
          </select>
        </FormField>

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
            Volver
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="flex h-11 items-center gap-2 rounded-lg bg-red-600 px-4 text-sm font-medium text-white outline-none transition-colors hover:bg-red-700 focus-visible:ring-2 focus-visible:ring-red-600 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSubmitting && <Loader2 size={16} className="animate-spin" aria-hidden="true" />}
            Cancelar solicitud
          </button>
        </div>
      </form>
    </Modal>
  );
}
