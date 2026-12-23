import Image from "next/image";
import { formatStars } from "@/modules/dining/client";
import { findFurniture } from "@/modules/catalog";
import { formatCoins } from "@/modules/economy/client";
import type { GameSnapshot } from "../../../application/snapshot";
import { formatDecimal, formatFactor } from "../../format";
import { hallFacts } from "../../state/hall-facts";
import { ExplainRow, ExplainTitle } from "./explain-parts";
import { KitchenTimers } from "./kitchen-timers";

const perHour = (value: number) => `${formatDecimal(value)}/h`;

/** What each part of the café adds to "clientes/h" (GDD §6), with the player's own numbers, and how long the kitchen can be left alone. */
export function CustomersExplainer({ snapshot, nowMs }: { snapshot: GameSnapshot; nowMs: number }) {
  const facts = hallFacts(snapshot);
  const { cafe, dining } = snapshot;
  const idleSeats = facts.seats - facts.attendedSeats;

  return (
    <>
      <ExplainTitle>Clientes por hora</ExplainTitle>
      <div className="mt-2">
        <ExplainRow
          icon={<PieceIcon furnitureKey="cadeira_madeira" />}
          name={idleSeats > 0 ? "Lugares com garçom" : "Lugares"}
          amount={idleSeats > 0 ? `${facts.attendedSeats} de ${facts.seats}` : `${facts.seats}`}
          value={perHour(facts.baseFlow)}
        />
        <ExplainRow
          icon={<Icon name="gm-icon-star" />}
          name="Reputação"
          amount={formatStars(dining.reputation)}
          value={`× ${formatFactor(facts.reputationFactor)}`}
        />
        <ExplainRow
          icon={<Icon name="gm-icon-beauty" />}
          name="Pontos de decoração"
          amount={formatCoins(cafe.decorScore)}
          value={`× ${formatFactor(1 + facts.decorBonus)}`}
        />
        {facts.warmUpLeftMs > 0 && <ExplainRow icon={<Icon name="gm-icon-clock" />} name="Movimento voltando" value={`× ${formatFactor(facts.movement)}`} />}
        {!facts.isOpen && <ExplainRow icon={<Icon name="gm-icon-close" />} name="Lanchonete fechada" value="× 0" />}
        <ExplainRow icon={<Icon name="gm-icon-customers" />} name="Clientes por hora" value={`${formatCoins(Math.round(facts.flow))}/h`} strong />
      </div>
      <KitchenTimers facts={facts} kitchen={snapshot.kitchen} nowMs={nowMs} />
    </>
  );
}

const Icon = ({ name }: { name: string }) => <span className={`gm-icon ${name} size-6`} />;

/** The piece as it is in the room, so the player knows it at a glance. */
function PieceIcon({ furnitureKey }: { furnitureKey: string }) {
  const sprite = findFurniture(furnitureKey)?.visual.sprite?.front;
  return sprite && <Image src={sprite} alt="" width={24} height={24} unoptimized className="size-6 object-contain" />;
}
