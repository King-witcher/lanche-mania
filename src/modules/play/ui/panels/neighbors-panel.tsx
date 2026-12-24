"use client";

import Link from "next/link";
import { CITY_LOTS } from "@/modules/catalog";
import { canTalkToNeighbors } from "@/modules/social/client";
import { cafeTitle } from "../../application/cafe-title";
import type { NeighborView } from "../../application/snapshot";
import { Portrait } from "../hud/portrait";
import { LettersLocked } from "../letters/letters-locked";
import { avatarArt } from "../scene/actor-art";
import { cx, ui } from "../theme";
import { visitHref } from "../visit-href";
import { PanelShell } from "./panel-shell";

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
  /** The player's own; absent on a visit, away from it. */
  mailbox?: { unread: number; onOpen: () => void };
  onClose: () => void;
};

const mailboxText = (unread: number) =>
  unread === 0 ? "Caixa de correio" : `Caixa de correio: ${unread} ${unread === 1 ? "cartinha nova" : "cartinhas novas"}`;

/** Everyone else in the house with a café: visit to eat there and help in the kitchen, or write to them. */
export function NeighborsPanel({
  neighbors,
  playerLevel,
  currentUsername,
  pending,
  onFavorite,
  onWrite,
  mailbox,
  onClose,
}: NeighborsPanelProps) {
  // The stable sort keeps the server's order among equals.
  const favoritesFirst = [...neighbors].sort((a, b) => Number(b.favorite) - Number(a.favorite));
  const canWrite = canTalkToNeighbors(playerLevel);
  return (
    <PanelShell title="Vizinhos" onClose={onClose}>
      <p className={cx("text-sm", ui.muted)}>
        Enquanto a sua comida não fica pronta, visite um vizinho: coma por lá, limpe a sujeira e dê 5 estrelas. Tudo dá XP, e ajudar também dá moedas.
      </p>
      <p className={cx("mt-2 text-sm", ui.muted)}>
        Em volta do seu café cabem {CITY_LOTS} vizinhos. Quem tem estrela mora mais perto e não perde o lugar.
      </p>
      {!canWrite && <LettersLocked className="mt-2" />}
      {mailbox && (
        <button type="button" onClick={mailbox.onOpen} className={cx(ui.button, mailbox.unread > 0 && ui.gold, "mt-3 w-full")}>
          <span aria-hidden className="gm-icon gm-icon-letter size-7" />
          {mailboxText(mailbox.unread)}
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
