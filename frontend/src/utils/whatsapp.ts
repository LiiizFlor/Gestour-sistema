const WHATSAPP_NUMERO = "5493884567890";

export function buildWhatsappUrl(mensaje?: string): string {
  const base = `https://wa.me/${WHATSAPP_NUMERO}`;
  return mensaje ? `${base}?text=${encodeURIComponent(mensaje)}` : base;
}
