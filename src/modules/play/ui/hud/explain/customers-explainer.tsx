import Image from "next/image";
import type { ReactNode } from "react";
import { formatStars } from "@/modules/dining/client";
import { findComfort, findFurniture } from "@/modules/catalog";
import { formatCoins } from "@/modules/economy/client";
import type { GameSnapshot } from "../../../application/snapshot";
import { formatDecimal } from "../../format";
import { hallFacts } from "../../state/hall-facts";
import { cx, ui } from "../../theme";
import { ExplainRow, ExplainText, ExplainTip, ExplainTitle } from "./explain-parts";
import { KitchenTimers } from "./kitchen-timers";
import { missingDecorText } from "./missing-decor";
import { moreText } from "./more-text";

/** What brings customers and what each one leaves on top (GDD §6), with the player's own numbers, and how long the kitchen can be left alone. */
export function CustomersExplainer({ snapshot, nowMs }: { snapshot: GameSnapshot; nowMs: number }) {
  const facts = hallFacts(snapshot);
  const { cafe, dining, kitchen, progress } = snapshot;
  const missingDecor = missingDecorText(cafe.decor);
  const nextComfort = findComfort(cafe.comfortLevel + 1);
  const comfortForSale = nextComfort && nextComfort.unlockLevel <= progress.level ? nextComfort : null;

  return (
    <>
      <ExplainTitle>Clientes por hora</ExplainTitle>
      {facts.servingsOnCounters === 0 && <ExplainTip tone="warning">Balcões vazios: ninguém vem até ter comida.</ExplainTip>}
      <div className="mt-2">
        <ExplainRow
          icon={<PieceIcon furnitureKey="cadeira_madeira" />}
          amount={seatsText(facts)}
          value={`${formatDecimal(facts.baseFlow)}/h`}
        />
        <ExplainRow icon={<Icon name="gm-icon-home" />} amount="Popularidade" value={moreText(facts.popularity)} />
        <div className="ml-3 border-l-2 border-[#c99a62]/50 pl-3">
          <ExplainRow
            icon={<Icon name="gm-icon-star" />}
            amount={`Nota da casa: ${formatStars(dining.reputation)}`}
            value={moreText(facts.starFactor)}
          />
          <ExplainRow icon={<Icon name="gm-icon-beauty" />} amount={`Decoração: ${cafe.decor.points}`} value={moreText(facts.decorFactor)} />
          {missingDecor && <Hint>{missingDecor}</Hint>}
          {(cafe.comfortLevel > 0 || comfortForSale) && (
            <ExplainRow icon={<Icon name="gm-icon-seating" />} amount="Conforto" value={moreText(facts.comfortFactor)} />
          )}
          {comfortForSale && <Hint>À venda na Loja: {comfortForSale.name}.</Hint>}
        </div>
        {facts.crowd > 1 && <ExplainRow icon={<Icon name="gm-icon-customers" />} amount="Inauguração" value={moreText(facts.crowd)} />}
        <ExplainRow
          icon={<Icon name="gm-icon-customers" />}
          amount="Clientes"
          value={`${formatCoins(Math.round(facts.comingPerHour))}/h`}
          strong
        />
        <ExplainRow icon={<Icon name="gm-icon-coin" />} amount="Gorjeta" value={`${moreText(facts.tipFactor)} em moedas e XP`} />
      </div>
      <ExplainText>A popularidade traz mais clientes e aumenta a gorjeta de cada um.</ExplainText>
      <KitchenTimers facts={facts} kitchen={kitchen} nowMs={nowMs} />
    </>
  );
}

function seatsText({ seats, attendedSeats }: { seats: number; attendedSeats: number }): string {
  if (attendedSeats < seats) return `${attendedSeats} de ${seats} lugares com garçom`;
  return seats === 1 ? "1 lugar" : `${seats} lugares`;
}

const Icon = ({ name }: { name: string }) => <span className={`gm-icon ${name} size-6`} />;

/** What would make the row above it bigger. */
const Hint = ({ children }: { children: ReactNode }) => <p className={cx(ui.muted, "-mt-1 pb-1 pl-8 text-xs leading-snug")}>{children}</p>;

/** The piece as it is in the room, so the player knows it at a glance. */
function PieceIcon({ furnitureKey }: { furnitureKey: string }) {
  const sprite = findFurniture(furnitureKey)?.visual.sprite?.front;
  return sprite && <Image src={sprite} alt="" width={24} height={24} unoptimized className="size-6 object-contain" />;
}
