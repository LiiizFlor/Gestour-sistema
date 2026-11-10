import { FormEvent, useState } from "react";
import { Loader2 } from "lucide-react";
import { Modal } from "../../../components/Modal";
import { ApiError } from "../../../api/client";
import * as solicitudesApi from "../../../api/solicitudes";
import { ModalidadSolicitud, SolicitudDetalle } from "../../../types/solicitud";
import { useToast } from "../../../hooks/useToast";
import { formatMonto } from "../../../utils/montos";
import { FormField, inputClassName } from "../servicio/FormField";
import { nombreTitular } from "./solicitud.labels";

interface CotizarModalProps {
  solicitud: SolicitudDetalle;
  onClose: () => void;
  onSaved: (solicitud: SolicitudDetalle) => void;
}

export function CotizarModal({ solicitud, onClose, onSaved }: CotizarModalProps) {
  const { showToast } = useToast();
  const [montoCotizado, setMontoCotizado] = useState("");
  // Precargada con la que eligió el turista; en solicitudes viejas viene vacía
  // y hay que elegir una para poder cotizar.
  const [modalidad, setModalidad] = useState<ModalidadSolicitud | "">(solicitud.modalidad ?? "");
  const [fieldErrors, setFieldErrors] = useState<{ montoCotizado?: string; modalidad?: string }>(
    {},
  );
  const [generalError, setGeneralError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setGeneralError(null);

    const monto = Number(montoCotizado);
    const errors: { montoCotizado?: string; modalidad?: string } = {};
    if (!montoCotizado.trim() || Number.isNaN(monto) || monto <= 0) {
      errors.montoCotizado = "Ingresá un monto válido";
    }
    if (!modalidad) {
      errors.modalidad = "Seleccioná una modalidad";
    }
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setIsSubmitting(true);
    try {
      const { solicitud: actualizada } = await solicitudesApi.cotizarSolicitud(solicitud.id, {
        montoCotizado: monto,
        modalidad: modalidad as ModalidadSolicitud,
      });
      showToast({
        title: `Solicitud ${actualizada.codigo} cotizada`,
        description: `${nombreTitular(actualizada.pasajeros)} · Monto cotizado: ${formatMonto(actualizada.montoCotizado)}`,
      });
      onSaved(actualizada);
    } catch (err) {
      setGeneralError(err instanceof ApiError ? err.message : "No se pudo cotizar la solicitud");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Modal title={`Cotizar ${solicitud.codigo}`} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <FormField id="montoCotizado" label="Monto cotizado" error={fieldErrors.montoCotizado}>
          <input
            id="montoCotizado"
            type="number"
            min={0}
            step="0.01"
            value={montoCotizado}
            onChange={(event) => {
              setMontoCotizado(event.target.value);
              setFieldErrors((prev) => ({ ...prev, montoCotizado: undefined }));
            }}
            className={inputClassName(Boolean(fieldErrors.montoCotizado))}
          />
        </FormField>

        <FormField id="modalidad" label="Modalidad" error={fieldErrors.modalidad}>
          <select
            id="modalidad"
            value={modalidad}
            onChange={(event) => {
              setModalidad(event.target.value as ModalidadSolicitud);
              setFieldErrors((prev) => ({ ...prev, modalidad: undefined }));
            }}
            className={inputClassName(Boolean(fieldErrors.modalidad))}
          >
            <option value="">Seleccionar...</option>
            <option value="PRIVADA">Privada</option>
            <option value="COMPARTIDA">Compartida</option>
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
            Cancelar
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="flex h-11 items-center gap-2 rounded-lg bg-orange-500 px-4 text-sm font-medium text-white outline-none transition-colors hover:bg-orange-600 focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSubmitting && <Loader2 size={16} className="animate-spin" aria-hidden="true" />}
            Cotizar
          </button>
        </div>
      </form>
    </Modal>
  );
}
