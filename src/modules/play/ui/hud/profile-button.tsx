"use client";

import type { PlayerView } from "../../application/contracts/snapshot";
import { avatarArt } from "../scene/actor-art";
import { Portrait } from "../kit/portrait";

/** The player's avatar, round like the other controls. Opens the profile: names, avatar and leaving the game. */
export function ProfileButton({ player, onOpen }: { player: PlayerView; onOpen: () => void }) {
  return (
    <button type="button" onClick={onOpen} aria-label="Seu perfil" title="Seu perfil" className="gm-chip gm-icon-btn size-11 justify-center overflow-hidden">
      <Portrait art={avatarArt(player.avatarKey)} />
    </button>
  );
}
