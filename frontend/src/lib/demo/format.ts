/** Display formatting only. All financial calculations are supplied by FastAPI. */
export function formatIdr(amount: string | null, signed = false) {
  if (amount === null) return "Not available";
  const value = BigInt(amount),
    zero = BigInt(0);
  const sign = value < zero ? "− " : signed && value > zero ? "+ " : "";
  return `${sign}IDR ${(value < zero ? -value : value).toLocaleString("en-GB")}`;
}
export function stateLabel(value: string) {
  return value.replaceAll("_", " ");
}
