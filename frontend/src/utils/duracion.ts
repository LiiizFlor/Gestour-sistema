export function formatDuracion(duracionMinutos: number): string {
  const horas = Math.floor(duracionMinutos / 60);
  const minutos = duracionMinutos % 60;

  if (horas === 0) {
    return `${minutos}m`;
  }

  if (minutos === 0) {
    return `${horas}h`;
  }

  return `${horas}h ${minutos}m`;
}
