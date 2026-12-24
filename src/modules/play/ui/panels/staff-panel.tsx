"use client";

import { stationsIn } from "@/modules/cafe/client";
import { FURNITURE, levelForWaiters, maxWaitersForLevel, waiterHirePrice } from "@/modules/catalog";
import { SEATS_PER_WAITER, stationsInUse } from "@/modules/dining/client";
import type { GameSnapshot } from "../../application/snapshot";
import { Portrait } from "../hud/portrait";
import { artOf, waiterCharacter } from "../scene/actor-art";
import { hallFacts } from "../state/hall-facts";
import { cx, ui } from "../theme";
import { PanelShell } from "./panel-shell";
import { BuyButton } from "./shop/buy-button";

/** Level of the first counter with a station: before it, the panel does not mention them. */
const FIRST_STATION_LEVEL = Math.min(...FURNITURE.filter(({ stationSeats }) => stationSeats).map(({ unlockLevel }) => unlockLevel));

type StaffPanelProps = { snapshot: GameSnapshot; pending: boolean; onClose: () => void; onHire: () => void };

export function StaffPanel({ snapshot, pending, onClose, onHire }: StaffPanelProps) {
  const { dining, progress, wallet } = snapshot;
  const count = dining.waiters.length;
  const limit = maxWaitersForLevel(progress.level);
  const price = waiterHirePrice(count);
  const atLimit = count >= limit;
  const nextLevel = levelForWaiters(limit + 1);
  const { seats, waiterSeats } = hallFacts(snapshot);
  const stations = stationsIn(snapshot.cafe);
  const unattended = Math.max(0, seats - waiterSeats);

  return (
    <PanelShell title="Equipe" onClose={onClose}>
      <p className="gm-title text-lg">
        Garçons: {count}/{limit}
      </p>
      <p className="mt-1 text-sm">
        Cada um cuida de {SEATS_PER_WAITER} lugares{stations.length > 0 && ", mais os do aparador"}. O salão tem {seats}
        {unattended > 0 && (
          <>
            , <strong className="text-[#c2403c]">{unattended} sem garçom</strong>
          </>
        )}
        .
      </p>
      {(progress.level >= FIRST_STATION_LEVEL || stations.length > 0) && <StationsLine waiters={count} stations={stations} />}
      <ul className="mt-3 flex flex-col gap-2">
        {dining.waiters.map(({ id, name }) => {
          const character = waiterCharacter(name);
          return (
            <li key={id} className="gm-slot flex items-center gap-3 px-2 pt-1">
              <Portrait art={artOf(character)} />
              <div className="min-w-0 leading-tight">
                <p className="gm-title">{name}</p>
                <p className={cx("text-xs", ui.muted)}>{character.personality}</p>
              </div>
            </li>
          );
        })}
      </ul>
      <div className="mt-4 text-center">
        {atLimit ? (
          <p className="gm-note px-4 py-3 text-sm">
            {nextLevel ? `Próximo garçom no nível ${nextLevel}.` : "Sua equipe está completa."}
          </p>
        ) : (
          <BuyButton
            price={{ currency: "coins", amount: price }}
            affordable={wallet.coins >= price}
            disabled={pending}
            label="Contratar garçom"
            className="py-2"
            onBuy={onHire}
          >
            Contratar garçom
          </BuyButton>
        )}
      </div>
    </PanelShell>
  );
}

/** How many waiters have a counter with a station, and what that adds (GDD §6). */
function StationsLine({ waiters, stations }: { waiters: number; stations: readonly number[] }) {
  const inUse = stationsInUse(waiters, stations);
  const extra = inUse.reduce((sum, seats) => sum + seats, 0);
  return (
    <p className="mt-1 text-sm">
      <strong>
        Aparadores: {inUse.length}/{waiters}
      </strong>
      {extra > 0 && <span className="font-bold text-[#1f7a55]"> +{extra} {extra === 1 ? "lugar" : "lugares"}</span>}
      {inUse.length < waiters ? ". Troque um balcão por outro com aparador." : ". Contam os melhores, um por garçom."}
    </p>
  );
}
