export function formatARS(value: number): string {
  return new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS", maximumFractionDigits: 0 }).format(value);
}

export function priceWithDiscount(price: number, percentage?: number): number {
  if (!percentage) return price;
  return Math.round(price * (1 - percentage / 100));
}
