"use client";

import { useEffect, useRef, useState } from "react";
import { RELEASES, type Release } from "@/modules/catalog";
import { PanelShell } from "../kit/panel-shell";
import { useSelfOpenedDialog } from "../kit/use-self-opened-dialog";
import { cx, ui } from "../theme";
import { ReleaseList } from "./release-list";
import { ReleaseNotes } from "./release-notes";

const [LATEST, ...OLDER] = RELEASES;

/** The dialog shows one thing at a time; `lastRead` is the version the player came back to the list from. */
type Page = { kind: "latest" } | { kind: "list"; lastRead?: number } | { kind: "older"; release: Release };

type WhatsNewDialogProps = {
  /** What the player has not seen yet: none when they open it themselves. */
  unseen?: readonly Release[];
  playerLevel: number;
  onClose: () => void;
};

/**
 * Opens by itself when there is a new version, and from the profile. Only the
 * newest one shows; the others are a list behind a button, which tells how many
 * of them the player missed.
 */
export function WhatsNewDialog({ unseen = [], playerLevel, onClose }: WhatsNewDialogProps) {
  const { ready, close } = useSelfOpenedDialog(onClose);
  const [page, setPage] = useState<Page>({ kind: "latest" });
  const goTo = (next: Page) => ready && setPage(next);

  const top = useRef<HTMLDivElement>(null);
  const mainButton = useRef<HTMLButtonElement>(null);
  const lastReadRow = useRef<HTMLButtonElement>(null);

  // biome-ignore lint/correctness/useExhaustiveDependencies: each page starts from its top, or from the row the player left.
  useEffect(() => {
    const row = lastReadRow.current;
    (row ?? top.current)?.scrollIntoView({ block: row ? "center" : "start" });
    // Not autoFocus: it would scroll the notes to the end.
    (row ?? mainButton.current)?.focus({ preventScroll: true });
  }, [page]);

  const missed = unseen.filter(({ version }) => version !== LATEST.version);
  const button = cx(ui.button, "flex-1 py-2 text-base");

  return (
    <PanelShell title="O que mudou" onClose={close} wide>
      <div ref={top} className="scroll-mt-7">
        {page.kind === "latest" && <ReleaseNotes release={LATEST} playerLevel={playerLevel} />}
        {page.kind === "older" && <ReleaseNotes release={page.release} playerLevel={playerLevel} />}
        {page.kind === "list" && (
          <ReleaseList
            releases={OLDER}
            unseen={new Set(missed.map(({ version }) => version))}
            lastRead={page.lastRead}
            lastReadRow={lastReadRow}
            onOpen={(release) => goTo({ kind: "older", release })}
          />
        )}
      </div>
      {/* Below the panel's own padding, or the notes would show under the buttons while scrolling. */}
      <div className="sticky -bottom-2 -mb-2 flex flex-wrap gap-2 bg-[#fdf3e0] pt-4 pb-3">
        {page.kind === "latest" && (
          <>
            <button type="button" onClick={() => goTo({ kind: "list" })} className={button}>
              {missed.length > 0 ? missedText(missed.length) : "Versões anteriores"}
            </button>
            <button ref={mainButton} type="button" onClick={close} className={cx(button, ui.primary)}>
              Continuar
            </button>
          </>
        )}
        {page.kind === "list" && (
          <button ref={mainButton} type="button" onClick={() => goTo({ kind: "latest" })} className={button}>
            Voltar
          </button>
        )}
        {page.kind === "older" && (
          <button ref={mainButton} type="button" onClick={() => goTo({ kind: "list", lastRead: page.release.version })} className={button}>
            Voltar
          </button>
        )}
      </div>
    </PanelShell>
  );
}

const missedText = (count: number) => `Você perdeu mais ${count} ${count === 1 ? "versão" : "versões"}`;
