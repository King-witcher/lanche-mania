"use client";

import type { ReactNode } from "react";
import { Portrait } from "../hud/portrait";
import { Modal } from "../panels/panel-shell";
import { avatarArt } from "../scene/actor-art";

type LetterSheetProps = {
  title: string;
  /** Who is on the other side of the letter. */
  avatarKey?: string;
  /** A line under the title. */
  detail?: ReactNode;
  onClose: () => void;
  /** Without it, a click outside the paper closes it too. */
  keepOpen?: boolean;
  /** The writing, on the ruled lines. */
  children: ReactNode;
  /** Under the writing. */
  footer: ReactNode;
};

/** An open letter: the sheet of paper is the whole dialog. The stamp drawn on its corner keeps the title narrow. */
export function LetterSheet({ title, avatarKey, detail, onClose, keepOpen = false, children, footer }: LetterSheetProps) {
  return (
    <Modal title={title} onClose={() => !keepOpen && onClose()}>
      <div className="gm-letter gm-pop">
        <button type="button" onClick={onClose} aria-label="Fechar" className="gm-icon-btn gm-letter-close">
          <span aria-hidden className="gm-icon gm-icon-close block size-10" />
        </button>
        <header className="gm-letter-header">
          {avatarKey && <Portrait art={avatarArt(avatarKey)} />}
          <div className="min-w-0 leading-tight">
            <h2 className="gm-title line-clamp-2 text-lg leading-tight wrap-anywhere sm:text-xl">{title}</h2>
            {detail && <p className="text-xs opacity-75">{detail}</p>}
          </div>
        </header>
        {children}
        <footer className="flex items-center gap-2 pr-8">{footer}</footer>
      </div>
    </Modal>
  );
}
