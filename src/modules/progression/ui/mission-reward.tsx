import type { Mission } from "@/modules/catalog";

/** What a mission pays, as icons with amounts. */
export function MissionReward({ reward: { coins, premium, xp } }: { reward: Mission["reward"] }) {
  const parts = [
    { icon: "gm-icon-coin", amount: coins, name: "moedas" },
    { icon: "gm-icon-diamond", amount: premium, name: premium === 1 ? "Diamante" : "Diamantes" },
    { icon: "gm-icon-xp", amount: xp, name: "XP" },
  ].filter((part) => part.amount > 0);
  return (
    <span className="flex flex-wrap items-center gap-x-3 text-sm font-bold">
      <span className="sr-only">Recompensa:</span>
      {parts.map(({ icon, amount, name }) => (
        <span key={name} title={`${amount.toLocaleString("pt-BR")} ${name}`} className="inline-flex items-center gap-1 tabular-nums">
          <span aria-hidden className={`gm-icon size-5 ${icon}`} />
          {amount.toLocaleString("pt-BR")}
          <span className="sr-only">{name}</span>
        </span>
      ))}
    </span>
  );
}
