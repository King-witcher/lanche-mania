/** "1 porção", "5 porções". Pure and client-safe (used by notices and the order dialog). */
export function servingsText(count: number): string {
  return `${count} ${count === 1 ? "porção" : "porções"}`;
}
