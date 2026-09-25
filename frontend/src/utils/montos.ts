export function formatMonto(value: string | number | null | undefined): string {
  if (value === null || value === undefined) {
    return "-";
  }

  const numero = typeof value === "string" ? Number(value) : value;
  if (Number.isNaN(numero)) {
    return "-";
  }

  return new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS" }).format(numero);
}
