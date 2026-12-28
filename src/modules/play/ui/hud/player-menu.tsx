"use client";

import type { ReactNode } from "react";
import { LogoutButton } from "@/modules/identity/client";
import { cafeTitle } from "../../application/cafe-title";
import type { PlayerView } from "../../application/contracts/snapshot";
import { Portrait } from "../kit/portrait";
import { usePinnedCard } from "../kit/use-pinned-card";
import { avatarArt } from "../scene/actor-art";
import { cx, ui } from "../theme";
import { type SoundControls, SoundSwitches } from "./sound-switches";

const CARD_ID = "player-menu";

/** One line of the menu, apart from what is above it. */
const row =
  "gm-row gm-title flex w-full cursor-pointer items-center gap-3 border-t-2 border-dashed border-[#ecd3a4] px-2 py-1.5 text-left text-base hover:bg-[#f3d08e]/50";

type PlayerMenuProps = {
  player: PlayerView;
  sound: SoundControls;
  /** Changes the names and the avatar. */
  onEditProfile: () => void;
  /** Hands over the link to this café. */
  onShare: () => void;
  /** Shows what changed in each release. */
  onNews: () => void;
};

/** The player's avatar, round like the other controls. Opens what is about them and the game, not about the café: who they are, sound, news and leaving. */
export function PlayerMenu({ player, sound, onEditProfile, onShare, onNews }: PlayerMenuProps) {
  const { rootRef, pinned, toggle, close } = usePinnedCard();
  const leadTo = (open: () => void) => () => {
    close();
    open();
  };

  return (
    // Flex: as text, the round button would leave room for a line below it and stand higher than its neighbors.
    <div ref={rootRef} className="relative flex">
      <button
        type="button"
        onClick={toggle}
        aria-label="Você e o jogo"
        title="Você e o jogo"
        aria-expanded={pinned}
        aria-controls={pinned ? CARD_ID : undefined}
        className="gm-chip gm-icon-btn size-11 justify-center overflow-hidden"
      >
        <Portrait art={avatarArt(player.avatarKey)} />
      </button>
      {pinned && (
        <section
          id={CARD_ID}
          aria-label="Você e o jogo"
          // On a phone lying down it does not fit whole: it scrolls inside.
          className={cx(
            ui.tip,
            "absolute top-full right-0 z-40 mt-2 max-h-[calc(100dvh-6rem)] w-76 max-w-[calc(100vw-1rem)] overflow-y-auto p-1.5",
          )}
        >
          <div className="flex items-center gap-2.5 px-2 pt-1 pb-2.5">
            <span className="gm-chip size-13 shrink-0 justify-center overflow-hidden">
              <Portrait art={avatarArt(player.avatarKey)} />
            </span>
            <div className="min-w-0 flex-1 leading-tight">
              <p className="gm-title line-clamp-2 wrap-anywhere">{cafeTitle(player)}</p>
              <p className={cx("truncate text-sm", ui.muted)}>{player.displayName}</p>
            </div>
            <button type="button" onClick={leadTo(onEditProfile)} aria-label="Editar o perfil" className={cx(ui.button, "shrink-0")}>
              Editar
            </button>
          </div>
          <MenuRow icon="gm-icon-share" onClick={leadTo(onShare)}>
            Compartilhar
          </MenuRow>
          <MenuRow icon="gm-icon-news" onClick={leadTo(onNews)}>
            Novidades
          </MenuRow>
          <SoundSwitches {...sound} className={row} />
          <LogoutButton className={row} />
        </section>
      )}
    </div>
  );
}

const RowIcon = ({ icon }: { icon: string }) => <span aria-hidden className={cx("gm-icon size-7 shrink-0", icon)} />;

function MenuRow({ icon, onClick, children }: { icon: string; onClick: () => void; children: ReactNode }) {
  return (
    <button type="button" onClick={onClick} className={row}>
      <RowIcon icon={icon} />
      {children}
    </button>
  );
}
