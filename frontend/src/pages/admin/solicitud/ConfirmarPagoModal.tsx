import { FormEvent, useState } from "react";
import { Loader2 } from "lucide-react";
import {
  calcularSaldoPendiente,
  hoyLocal,
  MENSAJE_FECHA_ANTERIOR_SENIA,
  validarFechaTransferencia,
} from "@gestour/shared";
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

export function ConfirmarPagoModal({ solicitud, onClose, onSaved }: ConfirmarPagoModalProps) {
  const { showToast } = useToast();
  const montoCotizado = Number(solicitud.montoCotizado);
  const senia = solicitud.pagos.find((pago) => pago.tipo === "SENIA");
  const montoSenia = senia?.monto ?? "0";
  // La fecha de un pago llega como medianoche UTC: el día calendario son los
  // primeros 10 caracteres.
  const fechaSenia = senia ? senia.fecha.slice(0, 10) : null;
  // El saldo se paga completo: el monto no se edita.
  const saldoPendiente = calcularSaldoPendiente(
    montoCotizado,
    solicitud.pagos.map((pago) => Number(pago.monto)),
  );

  const [fechaPago, setFechaPago] = useState("");
  // El error de fecha aparece al salir del campo (o al intentar confirmar) y
  // desaparece apenas la fecha es válida.
  const [fechaPagoTocada, setFechaPagoTocada] = useState(false);
  const [errorBackend, setErrorBackend] = useState<{ montoSaldo?: string; fechaPago?: string }>(
    {},
  );
  const [generalError, setGeneralError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const errorFecha = validarFechaTransferencia(fechaPago, {
    hoy: hoyLocal(),
    minima: fechaSenia,
    mensajeMinima: MENSAJE_FECHA_ANTERIOR_SENIA,
  });
  const errorFechaVisible = fechaPagoTocada
    ? (errorFecha ?? errorBackend.fechaPago)
    : errorBackend.fechaPago;
  const puedeConfirmar = errorFecha === null && saldoPendiente > 0 && !isSubmitting;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setGeneralError(null);
    setFechaPagoTocada(true);

    if (!puedeConfirmar) return;

    setIsSubmitting(true);
    try {
      const { solicitud: actualizada } = await solicitudesApi.confirmarSolicitud(solicitud.id, {
        montoSaldo: saldoPendiente,
        fechaPago,
      });
      showToast({
        title: `Solicitud ${actualizada.codigo} confirmada`,
        description: `${nombreTitular(actualizada.pasajeros)} · Monto del saldo: ${formatMonto(saldoPendiente.toFixed(2))}`,
      });
      onSaved(actualizada);
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.field === "montoSaldo" || err.field === "fechaPago") {
          setErrorBackend({ [err.field]: err.message });
        }
        setGeneralError(err.message);
      } else {
        setGeneralError("No se pudo registrar el pago del saldo");
      }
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

        <FormField id="montoSaldo" label="Monto del saldo" error={errorBackend.montoSaldo}>
          <input
            id="montoSaldo"
            type="number"
            value={saldoPendiente.toFixed(2)}
            readOnly
            aria-readonly
            className={`${inputClassName(Boolean(errorBackend.montoSaldo))} cursor-not-allowed bg-gray-50 text-gray-600`}
          />
        </FormField>

        <FormField id="fechaPago" label="Fecha de transferencia" error={errorFechaVisible}>
          <input
            id="fechaPago"
            type="date"
            min={fechaSenia ?? undefined}
            max={hoyLocal()}
            value={fechaPago}
            onChange={(event) => {
              setFechaPago(event.target.value);
              setErrorBackend((prev) => ({ ...prev, fechaPago: undefined }));
            }}
            onBlur={() => setFechaPagoTocada(true)}
            className={inputClassName(Boolean(errorFechaVisible))}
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
            disabled={!puedeConfirmar}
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
