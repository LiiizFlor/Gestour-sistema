import { FormEvent, useState } from "react";
import { Loader2 } from "lucide-react";
import { Modal } from "../../../components/Modal";
import { ApiError } from "../../../api/client";
import * as solicitudesApi from "../../../api/solicitudes";
import { SolicitudDetalle } from "../../../types/solicitud";
import { useToast } from "../../../hooks/useToast";
import { formatMonto } from "../../../utils/montos";
import { FormField, inputClassName } from "../servicio/FormField";
import { nombreTitular } from "./solicitud.labels";

interface ConfirmarPagoModalProps {
  solicitud: SolicitudDetalle;
  onClose: () => void;
  onSaved: (solicitud: SolicitudDetalle) => void;
}

function hoyISO(): string {
  return new Date().toISOString().slice(0, 10);
}

export function ConfirmarPagoModal({ solicitud, onClose, onSaved }: ConfirmarPagoModalProps) {
  const { showToast } = useToast();
  const montoCotizado = Number(solicitud.montoCotizado);
  const montoSenia = solicitud.pagos.find((pago) => pago.tipo === "SENIA")?.monto ?? "0";
  const saldoPendiente = montoCotizado - Number(montoSenia);

  const [montoSaldo, setMontoSaldo] = useState(saldoPendiente.toFixed(2));
  const [fechaPago, setFechaPago] = useState("");
  const [fieldErrors, setFieldErrors] = useState<{ montoSaldo?: string; fechaPago?: string }>({});
  const [generalError, setGeneralError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setGeneralError(null);

    const monto = Number(montoSaldo);
    const errors: { montoSaldo?: string; fechaPago?: string } = {};
    if (!montoSaldo.trim() || Number.isNaN(monto) || monto <= 0) {
      errors.montoSaldo = "Ingresá un monto válido";
    }
    if (!fechaPago) {
      errors.fechaPago = "Ingresá la fecha de la transferencia";
    }
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setIsSubmitting(true);
    try {
      const { solicitud: actualizada } = await solicitudesApi.confirmarSolicitud(solicitud.id, {
        montoSaldo: monto,
        fechaPago,
      });
      showToast({
        title: `Solicitud ${actualizada.codigo} confirmada`,
        description: `${nombreTitular(actualizada.pasajeros)} · Monto del saldo: ${formatMonto(monto)}`,
      });
      onSaved(actualizada);
    } catch (err) {
      setGeneralError(
        err instanceof ApiError ? err.message : "No se pudo registrar el pago del saldo",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Modal title={`Registrar pago del saldo — ${solicitud.codigo}`} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <dl className="grid grid-cols-2 gap-x-4 gap-y-1.5 rounded-lg bg-gray-50 p-4 text-sm">
          <dt className="text-gray-500">Monto cotizado</dt>
          <dd className="text-gray-900">{formatMonto(montoCotizado.toFixed(2))}</dd>
          <dt className="text-gray-500">Ya señado</dt>
          <dd className="text-gray-900">{formatMonto(montoSenia)}</dd>
          <dt className="text-gray-500">Saldo pendiente</dt>
          <dd className="font-medium text-gray-900">{formatMonto(saldoPendiente.toFixed(2))}</dd>
        </dl>

        <FormField id="montoSaldo" label="Monto del saldo" error={fieldErrors.montoSaldo}>
          <input
            id="montoSaldo"
            type="number"
            min={0}
            step="0.01"
            value={montoSaldo}
            onChange={(event) => {
              setMontoSaldo(event.target.value);
              setFieldErrors((prev) => ({ ...prev, montoSaldo: undefined }));
            }}
            className={inputClassName(Boolean(fieldErrors.montoSaldo))}
          />
        </FormField>

        <FormField id="fechaPago" label="Fecha de transferencia" error={fieldErrors.fechaPago}>
          <input
            id="fechaPago"
            type="date"
            max={hoyISO()}
            value={fechaPago}
            onChange={(event) => {
              setFechaPago(event.target.value);
              setFieldErrors((prev) => ({ ...prev, fechaPago: undefined }));
            }}
            className={inputClassName(Boolean(fieldErrors.fechaPago))}
          />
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
            Confirmar pago
          </button>
        </div>
      </form>
    </Modal>
  );
}
