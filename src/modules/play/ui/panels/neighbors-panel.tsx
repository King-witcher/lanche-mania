"use client";

import Link from "next/link";
import { CITY_LOTS } from "@/modules/catalog";
import { canTalkToNeighbors } from "@/modules/social/client";
import { cafeTitle } from "../../application/cafe-title";
import type { NeighborView } from "../../application/contracts/snapshot";
import { mailText } from "../gifts/gift-text";
import { Portrait } from "../kit/portrait";
import { LettersLocked } from "../letters/letters-locked";
import { avatarArt } from "../scene/actor-art";
import { cx, ui } from "../theme";
import { visitHref } from "../visit-href";
import { PanelShell } from "../kit/panel-shell";

type NeighborsPanelProps = {
  neighbors: NeighborView[];
  playerLevel: number;
  /** Neighbor being visited right now (no "Visitar" link for them). */
  currentUsername?: string;
  /** Another action is running: stars wait for it. */
  pending: boolean;
  onFavorite: (neighborId: string, favorite: boolean) => void;
  /** Writes a letter to them. */
  onWrite: (neighborId: string) => void;
  /** Chooses a present for them. */
  onGift: (neighborId: string) => void;
  /** The player's own; absent on a visit, away from it. */
  mailbox?: { letters: number; gifts: number; onOpen: () => void };
  onClose: () => void;
};

/** Everyone else in the house with a café: visit to eat there and help in the kitchen, or write to them. */
export function NeighborsPanel({
  neighbors,
  playerLevel,
  currentUsername,
  pending,
  onFavorite,
  onWrite,
  onGift,
  mailbox,
  onClose,
}: NeighborsPanelProps) {
  // The stable sort keeps the server's order among equals.
  const favoritesFirst = [...neighbors].sort((a, b) => Number(b.favorite) - Number(a.favorite));
  const canWrite = canTalkToNeighbors(playerLevel);
  const mail = mailbox ? mailText(mailbox) : "";
  return (
    <PanelShell title="Vizinhos" onClose={onClose}>
      <p className={cx("text-sm", ui.muted)}>
        Enquanto a sua comida não fica pronta, visite um vizinho: coma por lá, limpe a sujeira e dê 5 estrelas. Tudo dá XP, e ajudar também dá moedas.
      </p>
      <p className={cx("mt-2 text-sm", ui.muted)}>
        Em volta do seu café cabem {CITY_LOTS} vizinhos. Os favoritos moram mais perto e não perdem o lugar.
      </p>
      {!canWrite && <LettersLocked className="mt-2" />}
      {mailbox && (
        <button type="button" onClick={mailbox.onOpen} className={cx(ui.button, mail && ui.gold, "mt-3 w-full")}>
          <span aria-hidden className={cx("gm-icon size-7", mailbox.gifts > 0 ? "gm-icon-gift" : "gm-icon-letter")} />
          Caixa de correio{mail && `: ${mail}`}
        </button>
      )}
      {neighbors.length === 0 ? (
        <p className="gm-note mt-4 p-4 text-sm">
          Ainda não há vizinhos. Quando outra pessoa da casa criar uma conta e abrir a lanchonete, ela aparece aqui.
        </p>
      ) : (
        <ul className="mt-3 flex flex-col gap-2">
          {favoritesFirst.map((neighbor) => (
            <li key={neighbor.id} className="gm-slot flex items-center gap-1.5 px-2 py-1 sm:gap-3">
              <Portrait art={avatarArt(neighbor.avatarKey)} />
              <div className="min-w-0 flex-1 leading-tight">
                <p className="gm-title line-clamp-2 wrap-anywhere max-sm:text-sm">{cafeTitle(neighbor)}</p>
                <p className={cx("truncate text-xs", ui.muted)}>
                  {neighbor.displayName} · Nível {neighbor.level}
                </p>
              </div>
              {canWrite && !neighbor.isResident && (
                <button
                  type="button"
                  onClick={() => onWrite(neighbor.id)}
                  aria-label={`Escrever uma cartinha para ${neighbor.displayName}`}
                  title="Escrever uma cartinha"
                  className="gm-icon-btn shrink-0"
                >
                  <span aria-hidden className="gm-icon gm-icon-letter block size-8" />
                </button>
              )}
              {/* On a narrow screen there is no room for one more: the sheet of the letter has it too. */}
              {canWrite && !neighbor.isResident && (
                <button
                  type="button"
                  onClick={() => onGift(neighbor.id)}
                  aria-label={`Dar um presente para ${neighbor.displayName}`}
                  title="Dar um presente"
                  className="gm-icon-btn hidden shrink-0 sm:block"
                >
                  <span aria-hidden className="gm-icon gm-icon-gift block size-8" />
                </button>
              )}
              {!neighbor.isResident && (
                <button
                  type="button"
                  disabled={pending}
                  onClick={() => onFavorite(neighbor.id, !neighbor.favorite)}
                  aria-pressed={neighbor.favorite}
                  aria-label={`${neighbor.displayName} como favorito`}
                  title={neighbor.favorite ? "Tirar dos favoritos" : "Favoritar"}
                  className="gm-icon-btn shrink-0"
                >
                  <span aria-hidden className={cx("gm-icon gm-icon-star block size-8", !neighbor.favorite && "opacity-35 grayscale")} />
                </button>
              )}
              {neighbor.username === currentUsername ? (
                <span className={cx("text-xs font-semibold", ui.muted)}>Você está aqui</span>
              ) : (
                <Link href={visitHref(neighbor.username)} className={cx(ui.button, ui.primary)}>
                  Visitar
                </Link>
              )}
            </li>
          ))}
        </ul>
      )}
    </PanelShell>
  );
}
