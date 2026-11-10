// Fechas de calendario como "YYYY-MM-DD". Se comparan como strings (el
// formato ISO ordena igual que la fecha), así no hay corrimientos por zona
// horaria entre el navegador y el servidor.

const FORMATO_FECHA = /^(\d{4})-(\d{2})-(\d{2})$/;

function dosDigitos(n: number): string {
  return n.toString().padStart(2, "0");
}

function formatear(anio: number, mes: number, dia: number): string {
  return `${anio.toString().padStart(4, "0")}-${dosDigitos(mes)}-${dosDigitos(dia)}`;
}

/** Día calendario de un instante, en la zona horaria local de quien ejecuta. */
export function fechaLocal(instante: Date): string {
  return formatear(instante.getFullYear(), instante.getMonth() + 1, instante.getDate());
}

/** Fecha de hoy en la zona horaria local de quien ejecuta (navegador o servidor). */
export function hoyLocal(): string {
  return fechaLocal(new Date());
}

/** true si el string es una fecha de calendario real con formato YYYY-MM-DD. */
export function esFechaValida(valor: string): boolean {
  const partes = FORMATO_FECHA.exec(valor);
  if (!partes) return false;
  const anio = Number(partes[1]);
  const mes = Number(partes[2]);
  const dia = Number(partes[3]);
  const fecha = new Date(Date.UTC(anio, mes - 1, dia));
  return (
    fecha.getUTCFullYear() === anio && fecha.getUTCMonth() === mes - 1 && fecha.getUTCDate() === dia
  );
}

/** Suma días a una fecha YYYY-MM-DD válida. */
export function sumarDias(fecha: string, dias: number): string {
  const [anio, mes, dia] = fecha.split("-").map(Number);
  const resultado = new Date(Date.UTC(anio, mes - 1, dia + dias));
  return formatear(
    resultado.getUTCFullYear(),
    resultado.getUTCMonth() + 1,
    resultado.getUTCDate(),
  );
}

/**
 * Suma meses a una fecha YYYY-MM-DD válida. Si el día no existe en el mes de
 * destino (31 de enero + 1 mes), se ajusta al último día de ese mes.
 */
export function sumarMeses(fecha: string, meses: number): string {
  const [anio, mes, dia] = fecha.split("-").map(Number);
  const indiceMes = mes - 1 + meses;
  const anioDestino = anio + Math.floor(indiceMes / 12);
  const mesDestino = ((indiceMes % 12) + 12) % 12;
  const ultimoDia = new Date(Date.UTC(anioDestino, mesDestino + 1, 0)).getUTCDate();
  return formatear(anioDestino, mesDestino + 1, Math.min(dia, ultimoDia));
}
