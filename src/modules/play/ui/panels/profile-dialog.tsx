"use client";

import { type FormEvent, useState } from "react";
import { CAFE_NAME_MAX_LENGTH } from "@/modules/cafe/client";
import { CUSTOMERS } from "@/modules/catalog";
import { DISPLAY_NAME_MAX_LENGTH, LogoutButton } from "@/modules/identity/client";
import { cafeTitle } from "../../application/cafe-title";
import type { PlayerView } from "../../application/contracts/snapshot";
import { Portrait } from "../kit/portrait";
import { avatarArt } from "../scene/actor-art";
import { cx, ui } from "../theme";
import { PanelShell } from "../kit/panel-shell";

export type ProfileChanges = { displayName: string; cafeName: string; avatarKey: string };

const FORM_ID = "profile-form";

type ProfileDialogProps = {
  player: PlayerView;
  pending: boolean;
  onSave: (changes: ProfileChanges) => void;
  /** Hands over the link to this café. */
  onShare: () => void;
  /** Shows the latest release notes again. */
  onNews: () => void;
  onClose: () => void;
};

/** Who the player is for the neighbors: the café's name, their own and the avatar who walks around on visits (GDD §10). */
export function ProfileDialog({ player, pending, onSave, onShare, onNews, onClose }: ProfileDialogProps) {
  const [cafeName, setCafeName] = useState(player.cafeName ?? "");
  const [displayName, setDisplayName] = useState(player.displayName);
  const [avatarKey, setAvatarKey] = useState(player.avatarKey);
  const chosen = CUSTOMERS.find(({ key }) => key === avatarKey);

  const save = (event: FormEvent) => {
    event.preventDefault();
    onSave({ displayName, cafeName, avatarKey });
  };

  return (
    <PanelShell title="Seu perfil" onClose={onClose}>
      <form id={FORM_ID} onSubmit={save} className="flex flex-col gap-3">
        <div className="flex items-end gap-2">
          <label className="flex min-w-0 flex-1 flex-col gap-1 text-sm font-bold">
            Nome da lanchonete
            <input
              value={cafeName}
              onChange={(event) => setCafeName(event.target.value)}
              maxLength={CAFE_NAME_MAX_LENGTH}
              placeholder={cafeTitle({ cafeName: null, displayName: displayName.trim() || player.username })}
              autoComplete="off"
              className="gm-input px-3 py-2 text-base font-semibold"
            />
          </label>
          <button type="button" onClick={onShare} title="Compartilhar o link da sua lanchonete" className={cx(ui.button, ui.gold, "h-11")}>
            <span aria-hidden className="gm-icon gm-icon-share size-7" />
            Compartilhar
          </button>
        </div>
        <label className="flex flex-col gap-1 text-sm font-bold">
          Seu nome
          <input
            value={displayName}
            onChange={(event) => setDisplayName(event.target.value)}
            maxLength={DISPLAY_NAME_MAX_LENGTH}
            required
            autoComplete="nickname"
            className="gm-input px-3 py-2 text-base font-semibold"
          />
        </label>

        <fieldset>
          <legend className="text-sm font-bold">Seu avatar</legend>
          <p className={cx("text-xs", ui.muted)}>É quem anda pela sua lanchonete e pela dos vizinhos.</p>
          <div className="mt-2 grid max-h-[28dvh] grid-cols-4 gap-1.5 overflow-y-auto p-1 sm:grid-cols-6">
            {CUSTOMERS.map((character) => (
              <label
                key={character.key}
                className={cx(
                  "gm-slot flex cursor-pointer flex-col items-center px-1 pt-1 has-focus-visible:outline-3 has-focus-visible:outline-[#f2a541]",
                  character.key === avatarKey && "bg-[#f8c945]!",
                )}
              >
                <input
                  type="radio"
                  name="avatar"
                  value={character.key}
                  checked={character.key === avatarKey}
                  onChange={() => setAvatarKey(character.key)}
                  className="sr-only"
                />
                <Portrait art={avatarArt(character.key)} />
                <span className="w-full truncate pb-1 text-center text-xs font-semibold">{character.name}</span>
              </label>
            ))}
          </div>
          <p className={cx("mt-1 min-h-10 text-sm", ui.muted)}>{chosen?.personality}</p>
        </fieldset>
      </form>
      {/* Outside the form: leaving is a form of its own. */}
      <div className="mt-2 flex flex-wrap gap-2">
        <LogoutButton />
        <button type="button" onClick={onNews} className={ui.button}>
          Novidades
        </button>
        <button type="submit" form={FORM_ID} disabled={pending} className={cx(ui.button, ui.primary, "flex-1")}>
          Salvar
        </button>
      </div>
    </PanelShell>
  );
}
