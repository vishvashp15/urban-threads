export function formatRupees(price: number): string {
  return `₹${price.toFixed(2)}`;
}
