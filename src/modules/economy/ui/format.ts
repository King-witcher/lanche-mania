const integerFormat = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 0 });

/** 12345 -> "12.345" */
export function formatCoins(amount: number): string {
  return integerFormat.format(amount);
}
