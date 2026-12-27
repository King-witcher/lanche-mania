import Image from "next/image";
import { type CharacterKey, PATCH_NOTE_KINDS, type PatchNote, type PatchNoteKind, type Release } from "@/modules/catalog";
import { avatarArt } from "../scene/actor-art";
import { cx, ui } from "../theme";
import { formatDay } from "./format-day";
import { NoteItems, NotePictures } from "./note-items";

const KIND_TITLE: Record<PatchNoteKind, string> = {
  new: "Novidades",
  balance: "Balanceamento",
  improvement: "Melhorias",
};

/** A note with more art than this takes the whole row. */
const ITEMS_PER_HALF_ROW = 3;

export function ReleaseNotes({ release: { date, title, notes }, playerLevel }: { release: Release; playerLevel: number }) {
  return (
    <article>
      <header className="text-center">
        <h3 className="gm-title text-2xl leading-tight">{title}</h3>
        <p className={cx(ui.muted, "text-sm font-semibold")}>{formatDay(date)}</p>
      </header>
      <NotesByKind notes={notes} playerLevel={playerLevel} />
    </article>
  );
}

function NotesByKind({ notes, playerLevel }: { notes: readonly PatchNote[]; playerLevel: number }) {
  return PATCH_NOTE_KINDS.map((kind) => {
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
              {note.icon && <NoteIcon icon={note.icon} />}
              {note.pictures && <NotePictures itemKeys={note.pictures} />}
              {note.items && <NoteItems itemKeys={note.items} playerLevel={playerLevel} />}
            </li>
          ))}
        </ul>
      </section>
    );
  });
}

const NoteIcon = ({ icon }: { icon: string }) => (
  <div aria-hidden className="mt-auto pt-2 text-center">
    <span className={cx("gm-icon size-20 align-middle", icon)} />
  </div>
);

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
