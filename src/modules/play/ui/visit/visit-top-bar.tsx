"use client";

import type { ReactNode } from "react";
import { findSurface, NEIGHBOR_RATING_MINUTES, ratingXp } from "@/modules/catalog";
import { formatStars, ReputationBadge } from "@/modules/dining/client";
import { formatCoins } from "@/modules/economy/client";
import { formatDuration } from "@/modules/kitchen/client";
import { shortNumber } from "@/shared/format/short-number";
import { MINUTE } from "@/shared/kernel";
import { cafeTitle } from "../../application/cafe-title";
import type { VisitSnapshot } from "../../application/visit-snapshot";
import { FullscreenToggle } from "../hud/fullscreen-toggle";
import { InfoPopover } from "../hud/info-popover";
import { LevelSign } from "../hud/level-sign";
import { Portrait } from "../hud/portrait";
import { SoundMenu, type SoundControls } from "../hud/sound-menu";
import { xpLeftText } from "../level-up/xp-left-text";
import { avatarArt } from "../scene/actor-art";
import { cx, ui } from "../theme";
import { PieceCard } from "./piece-card";
import { refillText } from "./refill-text";

/** What five stars are worth to the host (GDD §12). */
const RATING_WORTH = formatDuration(NEIGHBOR_RATING_MINUTES * MINUTE);

type VisitTopBarProps = {
  snapshot: VisitSnapshot;
  nowMs: number;
  pending: boolean;
  sound: SoundControls;
  /** Gives the café five stars. */
  onRate: () => void;
};

/** Like the player's own bar: how the host's café is doing on the left; on the right, what the VISITOR has. */
export function VisitTopBar({ snapshot, nowMs, pending, sound, onRate }: VisitTopBarProps) {
  const { host, hostProgress, cafe, visitor, allowance } = snapshot;
  const decor = String(cafe.decor.points);
  return (
    <header className="pointer-events-none absolute inset-x-0 top-0 z-20 flex flex-wrap items-start gap-2 p-2 sm:p-3">
      <div data-hud className="pointer-events-auto flex items-end gap-1">
        <span className="gm-chip mb-2.5 size-11 justify-center overflow-hidden">
          <Portrait art={avatarArt(host.avatarKey)} />
        </span>
        <LevelSign title={cafeTitle(host)} progress={hostProgress}>
          <p className="font-semibold">{host.displayName}</p>
          <p className="tabular-nums">
            {xpLeftText(hostProgress)} para o nível {hostProgress.level + 1}
          </p>
        </LevelSign>
      </div>

      <div data-hud className="pointer-events-auto flex flex-wrap items-center gap-1 max-lg:order-1 sm:gap-2 lg:pt-6">
        <Stars snapshot={snapshot} nowMs={nowMs} onRate={onRate} />
        <Chip icon="gm-icon-beauty" value={decor} label={`Decoração: ${decor}`}>
          <p className="font-semibold">Decoração: {decor}</p>
          {host.isResident && <RoomSurfaces cafe={cafe} playerLevel={visitor.level} />}
        </Chip>
      </div>

      <div data-hud className="pointer-events-auto ml-auto flex flex-wrap items-center gap-1 max-lg:order-1 sm:gap-2 lg:pt-6">
        {pending && <span className={cx(ui.chip, "animate-pulse max-sm:absolute max-sm:top-full max-sm:right-2")}>Salvando...</span>}
        <Chip icon="gm-icon-coin" value={shortNumber(visitor.wallet.coins)} label={`Suas moedas: ${formatCoins(visitor.wallet.coins)}`} align="right">
          <p className="font-semibold">Suas moedas: {formatCoins(visitor.wallet.coins)}</p>
        </Chip>
        <Limits allowance={allowance} nowMs={nowMs} />
      </div>

      <div data-hud className="pointer-events-auto flex items-center gap-1 max-lg:ml-auto sm:gap-2 lg:pt-5.5">
        <SoundMenu {...sound} />
        <FullscreenToggle />
      </div>
    </header>
  );
}

/** What the visitor may still do here and at the other neighbors'. A resident takes no helps. */
function Limits({ allowance, nowMs }: { allowance: VisitSnapshot["allowance"]; nowMs: number }) {
  const { appetiteLeft, appetiteMax, helpsLeft, helpsMax } = allowance;
  return (
    <>
      <Chip icon="gm-icon-appetite" value={`${appetiteLeft}/${appetiteMax}`} label={`Seu apetite: ${appetiteLeft} de ${appetiteMax} porções`} align="right">
        <p className="font-semibold">Seu apetite</p>
        <p>Porções que você ainda pode comer, somando todos os vizinhos.</p>
        {appetiteLeft < appetiteMax && <p>Parte dele volta {refillText(allowance.appetiteRefillAt, nowMs)}.</p>}
      </Chip>
      {helpsMax > 0 && (
        <Chip icon="gm-icon-help" value={`${helpsLeft}/${helpsMax}`} label={`Suas ajudas aqui: ${helpsLeft} de ${helpsMax}`} align="right">
          <p className="font-semibold">Suas ajudas aqui</p>
          <p>Limpe a sujeira do chão e das mesas e os fogões com prato estragado: você ganha moedas e XP.</p>
          {helpsLeft < helpsMax && <p>Mais uma {refillText(allowance.helpsRefillAt, nowMs)}.</p>}
        </Chip>
      )}
    </>
  );
}

/** They are no pieces to point at in the scene. */
function RoomSurfaces({ cafe, playerLevel }: { cafe: VisitSnapshot["cafe"]; playerLevel: number }) {
  return [cafe.floorKey, cafe.wallKey, cafe.doorKey].map((key) => {
    const surface = findSurface(key);
    return (
      surface && (
        <div key={key} className="mt-2">
          <PieceCard piece={surface} playerLevel={playerLevel} />
        </div>
      )
    );
  });
}

type ChipProps = { icon: string; value: string; label: string; align?: "left" | "right"; children: ReactNode };

function Chip({ icon, value, label, align, children }: ChipProps) {
  return (
    <InfoPopover
      label={label}
      triggerClassName="gm-chip h-9 pr-2 pl-1 text-base sm:h-10 sm:pr-3 sm:text-lg tabular-nums hover:brightness-105"
      align={align}
      fit
      trigger={
        <>
          <span aria-hidden className={cx("gm-icon size-7 sm:size-8", icon)} />
          {value}
        </>
      }
    >
      <div className="max-w-64">{children}</div>
    </InfoPopover>
  );
}

/** The host's rating. Clicking on it gives five stars, now and then. */
function Stars({ snapshot: { dining, host, visitor, allowance }, nowMs, onRate }: Pick<VisitTopBarProps, "snapshot" | "nowMs" | "onRate">) {
  const { canRate } = allowance;
  const stars = formatStars(dining.reputation);
  return (
    <InfoPopover
      label={`Nota da casa: ${stars} estrelas.${canRate ? " Dar 5 estrelas" : ""}`}
      triggerClassName="rounded-full hover:brightness-105"
      fit
      onAct={canRate ? onRate : undefined}
      trigger={<ReputationBadge reputation={dining.reputation} />}
    >
      <div className="max-w-64">
        <p className="font-semibold">Nota da casa: {stars}</p>
        {canRate && (
          <>
            <p>Gostou? Clique para dar 5 estrelas!</p>
            <p>
              Você ganha {ratingXp(visitor.level)} XP. Para {host.displayName}, vale por {RATING_WORTH} com o melhor cardápio.
            </p>
          </>
        )}
        {!canRate && !host.isResident && (
          <p>Você já deu 5 estrelas aqui. Pode dar de novo {refillText(allowance.ratingRefillAt, nowMs)}.</p>
        )}
      </div>
    </InfoPopover>
  );
}
