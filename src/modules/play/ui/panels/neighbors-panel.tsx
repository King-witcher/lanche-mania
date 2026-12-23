"use client";

import Link from "next/link";
import { CITY_LOTS } from "@/modules/catalog";
import { cafeTitle } from "../../application/cafe-title";
import type { NeighborView } from "../../application/snapshot";
import { Portrait } from "../hud/portrait";
import { avatarArt } from "../scene/actor-art";
import { cx, ui } from "../theme";
import { visitHref } from "../visit-href";
import { PanelShell } from "./panel-shell";

type NeighborsPanelProps = {
  neighbors: NeighborView[];
  /** Neighbor being visited right now (no "Visitar" link for them). */
  currentUsername?: string;
  /** Another action is running: stars wait for it. */
  pending: boolean;
  onFavorite: (neighborId: string, favorite: boolean) => void;
  onClose: () => void;
};

/** Everyone else in the house with a café: visit to eat there and help in the kitchen. */
export function NeighborsPanel({ neighbors, currentUsername, pending, onFavorite, onClose }: NeighborsPanelProps) {
  // The stable sort keeps the server's order among equals.
  const favoritesFirst = [...neighbors].sort((a, b) => Number(b.favorite) - Number(a.favorite));
  return (
    <PanelShell title="Vizinhos" onClose={onClose}>
      <p className={cx("text-sm", ui.muted)}>
        Visite a lanchonete de um vizinho para comer por lá e dar uma mão na cozinha. Comendo lá, vocês dois ganham XP; ajudando, você ganha moedas e XP.
      </p>
      <p className={cx("mt-2 text-sm", ui.muted)}>
        Na rua em volta do seu café cabem {CITY_LOTS} vizinhos. Quem tem estrela mora mais perto e não perde o lugar.
      </p>
      {neighbors.length === 0 ? (
        <p className="gm-note mt-4 p-4 text-sm">
          Ainda não há vizinhos. Quando outra pessoa da casa criar uma conta e abrir a lanchonete, ela aparece aqui.
        </p>
      ) : (
        <ul className="mt-3 flex flex-col gap-2">
          {favoritesFirst.map((neighbor) => (
            <li key={neighbor.id} className="gm-slot flex items-center gap-3 px-2 py-1">
              <Portrait art={avatarArt(neighbor.avatarKey)} />
              <div className="min-w-0 flex-1 leading-tight">
                <p className="gm-title truncate">{cafeTitle(neighbor)}</p>
                <p className={cx("truncate text-xs", ui.muted)}>
                  {neighbor.displayName} · Nível {neighbor.level}
                </p>
              </div>
              <button
                type="button"
                disabled={pending}
                onClick={() => onFavorite(neighbor.id, !neighbor.favorite)}
                aria-pressed={neighbor.favorite}
                aria-label={`${neighbor.displayName} como favorito`}
                title={neighbor.favorite ? "Tirar dos favoritos" : "Favoritar"}
                className="gm-icon-btn shrink-0"
              >
                <span
                  aria-hidden
                  className={cx("gm-icon gm-icon-star block size-8", !neighbor.favorite && "opacity-35 grayscale")}
                />
              </button>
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
