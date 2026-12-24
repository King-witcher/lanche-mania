const SHORT_FROM = 1_000_000;
const full = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 0 });
const inMillions = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 2 });

/** 1259999 -> "1,25 mi", for where there is little room; under a million, in full. Cut, so it never says more than there is. */
export function shortNumber(value: number): string {
  if (value < SHORT_FROM) return full.format(value);
  return `${inMillions.format(Math.floor(value / (SHORT_FROM / 100)) / 100)} mi`;
}
