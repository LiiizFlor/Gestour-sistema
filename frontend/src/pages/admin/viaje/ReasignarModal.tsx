import { FormEvent, useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { Modal } from "../../../components/Modal";
import { ApiError } from "../../../api/client";
import * as viajesApi from "../../../api/viajes";
import { useToast } from "../../../hooks/useToast";
import { formatFecha } from "../../../utils/dates";
import { AsignacionVehiculo, ViajeDetalle } from "../../../types/viaje";
import { Vehiculo } from "../../../types/vehiculo";
import { Conductor } from "../../../types/conductor";
import { FormField, inputClassName } from "../servicio/FormField";

interface ReasignarModalProps {
  viaje: ViajeDetalle;
  asignacion: AsignacionVehiculo | null;
  onClose: () => void;
  onSaved: (viaje: ViajeDetalle) => void;
}

export function ReasignarModal({ viaje, asignacion, onClose, onSaved }: ReasignarModalProps) {
  const { showToast } = useToast();

  const [vehiculos, setVehiculos] = useState<Vehiculo[]>([]);
  const [conductores, setConductores] = useState<Conductor[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [vehiculoId, setVehiculoId] = useState(asignacion?.vehiculoId ?? "");
  const [conductorId, setConductorId] = useState(asignacion?.conductorId ?? "");
  const [fieldError, setFieldError] = useState<string | undefined>(undefined);
  const [generalError, setGeneralError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    setIsLoading(true);
    setLoadError(null);

    Promise.all([
      viajesApi.getVehiculosDisponibles(viaje.fecha),
      viajesApi.getConductoresDisponibles(viaje.fecha),
    ])
      .then(([{ vehiculos: vehiculosLibres }, { conductores: conductoresLibres }]) => {
        // El vehículo/conductor ya asignados a esta misma asignación figuran
        // como "ocupados" en la consulta de disponibilidad (son ellos
        // mismos quienes generan esa ocupación), así que hay que agregarlos
        // a mano para poder mostrarlos preseleccionados en el select.
        setVehiculos(
          asignacion && !vehiculosLibres.some((v) => v.id === asignacion.vehiculoId)
            ? [asignacion.vehiculo, ...vehiculosLibres]
            : vehiculosLibres,
        );
        setConductores(
          asignacion && !conductoresLibres.some((c) => c.id === asignacion.conductorId)
            ? [asignacion.conductor, ...conductoresLibres]
            : conductoresLibres,
        );
      })
      .catch((err) => {
        setLoadError(
          err instanceof ApiError ? err.message : "No se pudo cargar la disponibilidad",
        );
      })
      .finally(() => setIsLoading(false));
  }, [viaje.fecha, asignacion]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setGeneralError(null);

    if ((vehiculoId && !conductorId) || (!vehiculoId && conductorId)) {
      setFieldError("El vehículo y el guía se asignan juntos");
      return;
    }
    if (!vehiculoId && !conductorId && !asignacion) {
      setFieldError("Seleccioná un vehículo y un guía");
      return;
    }
    setFieldError(undefined);

    setIsSubmitting(true);
    try {
      const { viaje: actualizado } = await viajesApi.actualizarAsignacion(viaje.id, {
        vehiculoId: vehiculoId || undefined,
        conductorId: conductorId || undefined,
        asignacionId: asignacion?.id,
      });

      if (vehiculoId && conductorId) {
        const vehiculoElegido = vehiculos.find((v) => v.id === vehiculoId);
        const conductorElegido = conductores.find((c) => c.id === conductorId);
        showToast({
          title: "Asignación actualizada",
          description: `${vehiculoElegido?.dominio ?? ""} · Guía: ${conductorElegido?.apellido ?? ""}, ${conductorElegido?.nombre ?? ""}`,
        });
      } else {
        showToast({
          title: "Asignación quitada",
          description: `Viaje del ${formatFecha(viaje.fecha)} — ${viaje.servicio.nombre}`,
        });
      }

      onSaved(actualizado);
    } catch (err) {
      setGeneralError(
        err instanceof ApiError ? err.message : "No se pudo actualizar la asignación",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Modal title={asignacion ? "Reasignar vehículo y guía" : "Asignar vehículo y guía"} onClose={onClose}>
      {isLoading ? (
        <div className="flex flex-col items-center gap-2 py-8 text-gray-500">
          <Loader2 size={22} className="animate-spin" aria-hidden="true" />
          <p className="text-sm">Buscando disponibilidad...</p>
        </div>
      ) : loadError ? (
        <p className="py-4 text-sm text-red-600">{loadError}</p>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <FormField id="vehiculoId" label="Vehículo" error={fieldError}>
            <select
              id="vehiculoId"
              value={vehiculoId}
              onChange={(event) => {
                setVehiculoId(event.target.value);
                setFieldError(undefined);
              }}
              className={inputClassName(Boolean(fieldError))}
            >
              <option value="">{asignacion ? "Quitar asignación" : "Seleccionar..."}</option>
              {vehiculos.map((vehiculo) => (
                <option key={vehiculo.id} value={vehiculo.id}>
                  {vehiculo.dominio} — {vehiculo.marca} {vehiculo.modelo}
                </option>
              ))}
            </select>
          </FormField>

          <FormField id="conductorId" label="Guía">
            <select
              id="conductorId"
              value={conductorId}
              onChange={(event) => {
                setConductorId(event.target.value);
                setFieldError(undefined);
              }}
              className={inputClassName(false)}
            >
              <option value="">{asignacion ? "Quitar asignación" : "Seleccionar..."}</option>
              {conductores.map((conductor) => (
                <option key={conductor.id} value={conductor.id}>
                  {conductor.apellido}, {conductor.nombre}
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
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex h-11 items-center gap-2 rounded-lg bg-orange-500 px-4 text-sm font-medium text-white outline-none transition-colors hover:bg-orange-600 focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isSubmitting && <Loader2 size={16} className="animate-spin" aria-hidden="true" />}
              Guardar
            </button>
          </div>
        </form>
      )}
    </Modal>
  );
}
