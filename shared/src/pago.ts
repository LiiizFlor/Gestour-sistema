// Reglas de los pagos de una solicitud, compartidas entre el panel y la API
// para que el mensaje que ve el administrativo sea el mismo que devuelve el
// backend si algo se cuela.

import { esFechaValida } from "./fechas";

export const MENSAJE_FECHA_TRANSFERENCIA_VACIA = "Ingresá la fecha de transferencia";
export const MENSAJE_FECHA_TRANSFERENCIA_INVALIDA = "La fecha de transferencia no es válida";
export const MENSAJE_FECHA_TRANSFERENCIA_FUTURA = "La fecha de transferencia no puede ser futura";
export const MENSAJE_FECHA_ANTERIOR_COTIZACION = "La fecha no puede ser anterior a la cotización";
export const MENSAJE_FECHA_ANTERIOR_SENIA = "La fecha no puede ser anterior a la seña";

/** Redondea a centavos para no arrastrar errores de punto flotante (0.1 + 0.2). */
export function redondearCentavos(monto: number): number {
  return Math.round(monto * 100) / 100;
}

/** Saldo pendiente = monto cotizado − suma de todos los pagos registrados. */
export function calcularSaldoPendiente(montoCotizado: number, montosPagados: number[]): number {
  const totalPagado = montosPagados.reduce((acc, monto) => acc + monto, 0);
  return redondearCentavos(montoCotizado - totalPagado);
}

export function mismoMonto(a: number, b: number): boolean {
  return redondearCentavos(a) === redondearCentavos(b);
}

export interface OpcionesFechaTransferencia {
  /** Hoy como YYYY-MM-DD. */
  hoy: string;
  /** Fecha mínima admitida como YYYY-MM-DD (la cotización o la seña). */
  minima: string | null;
  /** Mensaje cuando la fecha es anterior a la mínima. */
  mensajeMinima: string;
}

/**
 * Valida la fecha de una transferencia (YYYY-MM-DD). Devuelve el mensaje de
 * error o null si es válida.
 */
export function validarFechaTransferencia(
  fecha: string,
  { hoy, minima, mensajeMinima }: OpcionesFechaTransferencia,
): string | null {
  if (!fecha.trim()) return MENSAJE_FECHA_TRANSFERENCIA_VACIA;
  if (!esFechaValida(fecha)) return MENSAJE_FECHA_TRANSFERENCIA_INVALIDA;
  if (fecha > hoy) return MENSAJE_FECHA_TRANSFERENCIA_FUTURA;
  if (minima && fecha < minima) return mensajeMinima;
  return null;
}
