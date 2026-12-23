"use client";

import Image from "next/image";
import { type ReactNode, useState } from "react";
import {
  findRecipe,
  type Potion,
  type Recipe,
  type RecipeKey,
  type Seasoning,
  seasoningBonus,
  SUPPLIES,
  type Supply,
  type SupplyKind,
} from "@/modules/catalog";
import { formatCoins } from "@/modules/economy/client";
import { formatDuration, quantityOf } from "@/modules/kitchen/client";
import { servingsText } from "../../../application/servings";
import type { GameSnapshot } from "../../../application/snapshot";
import { CurrencyIcon, PriceTag } from "../../hud/currency";
import { cx, ui } from "../../theme";
import { canAfford } from "./afford";
import { BoardCard } from "./board-card";
import { shopShelf } from "./shelf";
import { isNewAt, MissionTag, NewTag, ShopGrid } from "./shop-card";

const AMOUNTS = [1, 5, 10] as const;

type SupplyTabProps = {
  snapshot: GameSnapshot;
  kind: SupplyKind;
  pending: boolean;
  /** The current mission asks for one of them. */
  wanted: boolean;
  onBuy: (supplyKey: string, count: number) => void;
};

/** Seasonings or potions (GDD §4). One choice of how many serves every card, so each keeps a single button. */
export function SupplyTab({ snapshot, kind, pending, wanted, onBuy }: SupplyTabProps) {
  const [count, setCount] = useState<number>(AMOUNTS[0]);
  const { level } = snapshot.progress;
  const shelf = shopShelf(
    SUPPLIES.filter((supply) => supply.kind === kind),
    level,
  );
  const hasUnlocked = shelf.some(({ unlockLevel }) => unlockLevel <= level);

  return (
    <>
      {hasUnlocked && (
        <div role="group" aria-label="Quantos comprar por vez" className="mb-3 flex items-center gap-1 text-sm">
          <span className="mr-1">Levar</span>
          {AMOUNTS.map((amount) => (
            <button
              key={amount}
              type="button"
              aria-pressed={amount === count}
              onClick={() => setCount(amount)}
              className="gm-board-tab min-w-10 px-2.5 py-1"
            >
              {amount}
            </button>
          ))}
        </div>
      )}
      <ShopGrid>
        {shelf.map((supply) => (
          <SupplyCard
            key={supply.key}
            supply={supply}
            count={count}
            snapshot={snapshot}
            pending={pending}
            wanted={wanted}
            onBuy={() => onBuy(supply.key, count)}
          />
        ))}
      </ShopGrid>
    </>
  );
}

type SupplyCardProps = Pick<SupplyTabProps, "snapshot" | "pending" | "wanted"> & { supply: Supply; count: number; onBuy: () => void };

function SupplyCard({ supply, count, snapshot: { progress, wallet, pantry }, pending, wanted, onBuy }: SupplyCardProps) {
  const { key, name, unlockLevel, visual } = supply;
  const locked = unlockLevel > progress.level;
  const missionTag = wanted && !locked;
  const price = { ...supply.price, amount: supply.price.amount * count };
  const affordable = canAfford(wallet, price);
  const { effect, details, stock } = supply.kind === "seasoning" ? seasoningTexts(supply) : potionTexts(supply);
  const quantity = quantityOf(pantry, key);

  return (
    <BoardCard name={name} details={details} className={cx(missionTag && "border-[#f8c945]!")}>
      {missionTag && <MissionTag className="absolute top-2 left-2" />}
      {!missionTag && isNewAt(progress.level, unlockLevel) && <NewTag className="absolute top-2 left-2" />}
      <Image
        src={visual.sprite}
        alt=""
        width={96}
        height={96}
        unoptimized
        className={cx("size-24 object-contain", locked && "opacity-80 grayscale")}
      />
      <p className="gm-title mt-2 leading-tight">{name}</p>
      <p className="mt-0.5 text-sm">{effect}</p>
      {supply.kind === "seasoning" && (
        <>
          <DishRow label="Combina com" dishes={recipesOf(supply.pairsWith)} level={progress.level} />
          {supply.drinks.length > 0 && <DishRow label="Vai também em" dishes={recipesOf(supply.drinks)} level={progress.level} />}
        </>
      )}
      <p className="mb-2 min-h-5 text-sm font-semibold text-[#a9dfc6]">{quantity > 0 && stock(quantity)}</p>
      <div className="mt-auto flex h-10 w-full items-center justify-center">
        {locked ? (
          <span className="gm-title text-sm text-[#fff6e3]/80">Libera no nível {unlockLevel}</span>
        ) : (
          <button
            type="button"
            disabled={pending || !affordable}
            onClick={onBuy}
            aria-label={`Comprar ${count} de ${name}`}
            title={affordable ? undefined : "Saldo insuficiente"}
            className={cx(ui.button, ui.gold, "w-full max-w-36")}
          >
            <PriceTag {...price} />
          </button>
        )}
      </div>
    </BoardCard>
  );
}

const recipesOf = (keys: readonly RecipeKey[]): Recipe[] => keys.flatMap((key) => findRecipe(key) ?? []);

/** Dishes the seasoning goes on, the ones still locked in gray. */
function DishRow({ label, dishes, level }: { label: string; dishes: readonly Recipe[]; level: number }) {
  return (
    <p className="mt-1 flex items-center justify-center gap-1 text-xs">
      {label}
      {dishes.map(({ key, name, visual: { sprite }, unlockLevel }) =>
        sprite ? (
          <Image
            key={key}
            src={sprite}
            alt={name}
            title={name}
            width={28}
            height={28}
            unoptimized
            className={cx("size-7 object-contain", unlockLevel > level && "opacity-70 grayscale")}
          />
        ) : (
          <span key={key}>{name}</span>
        ),
      )}
    </p>
  );
}

const namesOf = (dishes: readonly Recipe[]) => new Intl.ListFormat("pt-BR").format(dishes.map(({ name }) => name));

type SupplyTexts = { effect: ReactNode; details: ReactNode; stock: (quantity: number) => string };

function seasoningTexts(seasoning: Seasoning): SupplyTexts {
  const { course, drinks, bonusPerServing, servings } = seasoning;
  const pairs = recipesOf(seasoning.pairsWith);
  return {
    effect: (
      <>
        <strong>+{bonusPerServing}</strong> <CurrencyIcon currency="coins" className="inline-block size-4 align-text-bottom" /> em{" "}
        {servings} {course === "savory" ? "salgados" : "doces"}
      </>
    ),
    details: (
      <p>
        Cada pote devolve {formatCoins(bonusPerServing * servings)} moedas no total, conforme as porções são vendidas. Com {namesOf(pairs)},
        são {formatCoins(seasoningBonus(seasoning, pairs[0]) * servings)}.
        {drinks.length > 0 && ` Vai também em ${namesOf(recipesOf(drinks))}.`}
      </p>
    ),
    stock: (left) => `Você tem para ${servingsText(left)}`,
  };
}

function potionTexts({ savesMs }: Potion): SupplyTexts {
  return {
    effect: (
      <>
        <strong>−{formatDuration(savesMs)}</strong> no fogo
      </>
    ),
    details: <p>O tempo que você ganha vira prazo a mais antes de o prato estragar.</p>,
    stock: (quantity) => `Você tem ${quantity}`,
  };
}
