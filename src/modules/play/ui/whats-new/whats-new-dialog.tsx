"use client";

import { useEffect, useRef } from "react";
import { PATCH_NOTE_KINDS, type PatchNoteKind, type Release } from "@/modules/catalog";
import { PanelShell } from "../panels/panel-shell";
import { useSelfOpenedDialog } from "../panels/use-self-opened-dialog";
import { cx, ui } from "../theme";
import { NoteItems } from "./note-items";

const KIND_TITLE: Record<PatchNoteKind, string> = {
  new: "Novidades",
  balance: "Balanceamento",
  improvement: "Melhorias",
};

/** The date is a day, not a moment: UTC on both sides keeps it the same everywhere. */
const dayFormat = new Intl.DateTimeFormat("pt-BR", { day: "numeric", month: "long", timeZone: "UTC" });
const formatDay = (date: string) => dayFormat.format(new Date(`${date}T00:00Z`));

type WhatsNewDialogProps = { releases: readonly Release[]; playerLevel: number; onClose: () => void };

/** Opens by itself with what changed since the last version the player saw. */
export function WhatsNewDialog({ releases, playerLevel, onClose }: WhatsNewDialogProps) {
  const { close } = useSelfOpenedDialog(onClose);
  const continueButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    // Not autoFocus: it would scroll the notes to the end.
    continueButton.current?.focus({ preventScroll: true });
  }, []);

  return (
    <PanelShell title="O que mudou" onClose={close}>
      <div className="flex flex-col gap-6">
        {releases.map((release) => (
          <ReleaseNotes key={release.version} release={release} playerLevel={playerLevel} />
        ))}
      </div>
      {/* Below the panel's own padding, or the notes would show under the button while scrolling. */}
      <div className="sticky -bottom-2 -mb-2 bg-[#fdf3e0] pt-4 pb-3">
        <button ref={continueButton} type="button" onClick={close} className={cx(ui.button, ui.primary, "w-full py-2 text-base")}>
          Continuar
        </button>
      </div>
    </PanelShell>
  );
}

function ReleaseNotes({ release: { version, date, title, notes }, playerLevel }: { release: Release; playerLevel: number }) {
  return (
    <article>
      <header className="text-center">
        <h3 className="gm-title text-2xl leading-tight">{title}</h3>
        <p className={cx(ui.muted, "text-sm font-semibold")}>
          Versão {version} · {formatDay(date)}
        </p>
      </header>
      {PATCH_NOTE_KINDS.map((kind) => {
        const ofKind = notes.filter((note) => note.kind === kind);
        if (ofKind.length === 0) return null;
        return (
          <section key={kind} className="mt-3">
            <h4 className="gm-title mb-1.5 text-lg leading-tight">{KIND_TITLE[kind]}</h4>
            <ul className="flex flex-col gap-2">
              {ofKind.map((note) => (
                <li key={note.title} className="gm-slot px-3 pt-2 pb-3">
                  <p className="leading-tight font-bold">{note.title}</p>
                  <p className="mt-1 text-sm leading-snug">{note.text}</p>
                  {note.items && <NoteItems itemKeys={note.items} playerLevel={playerLevel} />}
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </article>
  );
}
