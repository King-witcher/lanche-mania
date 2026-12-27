"use client";

import { useEffect, useRef } from "react";
import { levelRewardFor } from "@/modules/catalog";
import { newResidents } from "../../application/residents/resident-arrivals";
import { playSuccess } from "../audio/use-sound-effects";
import { unlocksBetween, type AlreadyHas } from "../../application/level-unlocks";
import { PriceTag } from "../hud/currency";
import { Portrait } from "../hud/portrait";
import type { Overlay } from "../interaction/overlay";
import { PanelShell } from "../panels/panel-shell";
import { useSelfOpenedDialog } from "../panels/use-self-opened-dialog";
import { avatarArt } from "../scene/actor-art";
import { cx, ui } from "../theme";
import { NewDishes } from "./new-dishes";
import { UnlockRow } from "./unlock-row";
import { itemTile, shopTiles } from "./unlock-tiles";
import type { LevelUp } from "./use-level-up";

type LevelUpDialogProps = {
  levelUp: LevelUp;
  /** Of the player's own café. Missing at a neighbor's, whose screen does not know it. */
  has?: AlreadyHas;
  onClose: () => void;
  /** Opens the menu or the shop from it. Without it (at a neighbor's café) there are no shortcuts. */
  onShow?: (overlay: Overlay) => void;
};

/** Congratulations: the new level, what it pays and what it unlocks. Several levels at once share one dialog. */
export function LevelUpDialog({ levelUp: { from, to }, has, onClose, onShow }: LevelUpDialogProps) {
  const { ready, close } = useSelfOpenedDialog(onClose);
  const continueButton = useRef<HTMLButtonElement>(null);
  const unlocks = unlocksBetween(from, to, has);
  const { recipes, lines, items, waiterSlots, stoveLevels, supplies, expansions, xpBoosts, keepsakes, neighborTalk } = unlocks;
  const reward = rewardBetween(from, to);
  const shopSection = lines.length > 0 ? "lines" : (items[0]?.kind ?? supplies[0]?.kind ?? (expansions.length > 0 ? "expansion" : "comfort"));

  useEffect(() => {
    // Not autoFocus: on a short screen it would scroll the badge away.
    continueButton.current?.focus({ preventScroll: true });
    playSuccess();
  }, []);
  const show = (overlay: Overlay) => {
    if (!ready || !onShow) return;
    onClose();
    onShow(overlay);
  };

  return (
    <PanelShell title="Parabéns!" onClose={close}>
      <div className="flex flex-col items-center text-center">
        <div className="gm-level-rays grid size-28 place-items-center">
          <span className="gm-icon gm-icon-level gm-level-badge gm-title grid size-24 place-items-center text-5xl leading-none">{to}</span>
        </div>
        <p className="gm-title text-2xl leading-tight">Você chegou ao nível {to}!</p>
        <p className="mt-1 flex items-center gap-3 text-lg">
          <span className="text-base">Você ganhou</span>
          <PriceTag currency="coins" amount={reward.coins} />
          <PriceTag currency="premium" amount={reward.premium} />
        </p>
      </div>

      <NewDishes
        title="Novo no cardápio"
        recipes={recipes}
        linkLabel="Ver cardápio"
        onLink={onShow && (() => show({ kind: "panel", panel: "menu" }))}
      />
      <UnlockRow
        title="Novo na loja"
        centered
        tiles={shopTiles(unlocks)}
        linkLabel="Ver loja"
        onLink={onShow && (() => show({ kind: "panel", panel: "shop", shopSection, shopLine: lines[0]?.line.key }))}
      />
      <UnlockRow title="Novo para dar de presente" centered tiles={keepsakes.map(itemTile)} />
      {waiterSlots > 0 && (
        <p className="mt-3 flex items-center justify-center gap-2 text-sm font-semibold">
          <span aria-hidden className="gm-icon gm-icon-staff size-7" />
          {waiterSlots === 1 ? "Você já pode ter mais um garçom." : `Você já pode ter mais ${waiterSlots} garçons.`}
        </p>
      )}

      {stoveLevels.length > 0 && (
        <p className="mt-3 text-center text-sm font-semibold">
          Fogões já podem evoluir para o nível {Math.max(...stoveLevels)}, menos o simples: toque em um e escolha Evoluir.
        </p>
      )}

      {xpBoosts.map(({ key, name }) => (
        <p key={key} className="mt-3 flex items-center justify-center gap-2 text-sm font-semibold">
          <span aria-hidden className="gm-icon gm-icon-xp-boost size-7" />
          {name} de boost de XP: agora à venda na Loja, em Diamantes.
        </p>
      ))}

      {neighborTalk && (
        <p className="mt-3 flex items-center justify-center gap-2 text-sm font-semibold">
          <span aria-hidden className="gm-icon gm-icon-letter size-7" />
          Você já pode escrever cartinhas e falar na lanchonete dos vizinhos!
        </p>
      )}

      {newResidents(from, to).map(({ key, ownerName, avatarKey, cafeName }) => (
        <p key={key} className="mt-3 flex items-center justify-center gap-2 text-sm font-semibold">
          <span className="flex shrink-0">
            <Portrait art={avatarArt(avatarKey)} />
          </span>
          Novidade na vizinhança: {ownerName} abriu {cafeName}. Faça uma visita!
        </p>
      ))}

      {/* Down to the edge of the panel, over its padding: otherwise what scrolls behind the button shows again below it. */}
      <div className="sticky -bottom-2 -mb-2 bg-[#fdf3e0] pt-4 pb-3">
        <button ref={continueButton} type="button" onClick={close} className={cx(ui.button, ui.primary, "w-full py-2 text-base")}>
          Continuar
        </button>
      </div>
    </PanelShell>
  );
}

function rewardBetween(from: number, to: number) {
  const total = { coins: 0, premium: 0 };
  for (let level = from + 1; level <= to; level++) {
    const { coins, premium } = levelRewardFor(level);
    total.coins += coins;
    total.premium += premium;
  }
  return total;
}
