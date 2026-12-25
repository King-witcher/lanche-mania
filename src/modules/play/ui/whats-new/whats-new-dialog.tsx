"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { type CharacterKey, PATCH_NOTE_KINDS, type PatchNoteKind, type Release } from "@/modules/catalog";
import { PanelShell } from "../panels/panel-shell";
import { useSelfOpenedDialog } from "../panels/use-self-opened-dialog";
import { avatarArt } from "../scene/actor-art";
import { cx, ui } from "../theme";
import { NoteItems, NotePictures } from "./note-items";

const KIND_TITLE: Record<PatchNoteKind, string> = {
  new: "Novidades",
  balance: "Balanceamento",
  improvement: "Melhorias",
};

/** A note with more art than this takes the whole row. */
const ITEMS_PER_HALF_ROW = 3;

/** The date is a day, not a moment: UTC on both sides keeps it the same everywhere. */
const dayFormat = new Intl.DateTimeFormat("pt-BR", { day: "numeric", month: "long", timeZone: "UTC" });
const formatDay = (date: string) => dayFormat.format(new Date(`${date}T00:00Z`));

type WhatsNewDialogProps = { releases: readonly Release[]; playerLevel: number; onClose: () => void };

/** Opens by itself with what changed since the last version the player saw, and from the profile with the latest one. */
export function WhatsNewDialog({ releases, playerLevel, onClose }: WhatsNewDialogProps) {
  const { close } = useSelfOpenedDialog(onClose);
  const continueButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    // Not autoFocus: it would scroll the notes to the end.
    continueButton.current?.focus({ preventScroll: true });
  }, []);

  return (
    <PanelShell title="O que mudou" onClose={close} wide>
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

function ReleaseNotes({ release: { date, title, notes }, playerLevel }: { release: Release; playerLevel: number }) {
  return (
    <article>
      <header className="text-center">
        <h3 className="gm-title text-2xl leading-tight">{title}</h3>
        <p className={cx(ui.muted, "text-sm font-semibold")}>{formatDay(date)}</p>
      </header>
      {PATCH_NOTE_KINDS.map((kind) => {
        const ofKind = notes.filter((note) => note.kind === kind);
        if (ofKind.length === 0) return null;
        return (
          <section key={kind} className="mt-3">
            <h4 className="gm-title mb-1.5 text-lg leading-tight">{KIND_TITLE[kind]}</h4>
            {/* Two notes side by side where they fit; one left alone takes the whole row. */}
            <ul className="flex flex-wrap gap-2">
              {ofKind.map((note) => (
                <li
                  key={note.title}
                  className={cx(
                    "gm-slot flex grow flex-col px-3 pt-2 pb-3",
                    (note.items?.length ?? 0) > ITEMS_PER_HALF_ROW ? "basis-full" : "basis-72",
                  )}
                >
                  <p className="leading-tight font-bold">{note.title}</p>
                  <p className="mt-1 text-sm leading-snug">{note.text}</p>
                  {note.character && <NoteCharacter characterKey={note.character} />}
                  {note.pictures && <NotePictures itemKeys={note.pictures} />}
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

/** Who the note is about, below the text like the dishes and pieces of the other notes: beside it, they would take the width from the words. */
const NoteCharacter = ({ characterKey }: { characterKey: CharacterKey }) => (
  <Image
    src={avatarArt(characterKey).front.idle}
    alt=""
    width={336}
    height={390}
    unoptimized
    className="mx-auto mt-auto box-content h-24 w-auto pt-2"
  />
);
