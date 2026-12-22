const integerFormat = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 0 });

export function Coins({ amount, className = "size-5" }: { amount: number; className?: string }) {
  return (
    <span className="inline-flex items-center gap-1 tabular-nums">
      <span aria-hidden className={`gm-icon gm-icon-coin ${className}`} />
      {integerFormat.format(amount)}
      <span className="sr-only"> {amount === 1 ? "moeda" : "moedas"}</span>
    </span>
  );
}
