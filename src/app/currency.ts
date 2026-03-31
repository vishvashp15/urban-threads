export const USD_TO_INR_RATE = 1;

export function formatRupees(price: number) {
  return `₹${price.toFixed(2)}`;
}

export function convertToRupees(price: number) {
  return price;
}
