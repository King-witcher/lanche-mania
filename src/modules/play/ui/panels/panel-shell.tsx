"use client";

import type { ReactNode } from "react";
import { cx, ui } from "../theme";

type PanelProps = { title: string; onClose: () => void; children: ReactNode };

/** Centered wooden panel; it grows with its content and scrolls inside when it does not fit. */
export function PanelShell({ title, onClose, children, wide = false }: PanelProps & { wide?: boolean }) {
  return (
    <Modal title={title} onClose={onClose}>
      <div className={cx(ui.panel, "gm-pop relative flex max-h-[82dvh] w-full flex-col", wide ? "max-w-2xl" : "max-w-lg")}>
        <SignHeader title={title} onClose={onClose} />
        <div className="overflow-y-auto px-2 pt-7 pb-2 sm:px-3">{children}</div>
      </div>
    </Modal>
  );
}

/** Large chalkboard with a fixed height, so switching sections never moves it. */
export function BoardPanel({ title, onClose, children }: PanelProps) {
  return (
    <Modal title={title} onClose={onClose}>
      <div className="gm-frame-chalk gm-pop relative flex h-[min(35rem,82dvh)] w-full max-w-3xl flex-col">
        <SignHeader title={title} onClose={onClose} />
        {children}
      </div>
    </Modal>
  );
}

/** Backdrop that centers a dialog (bottom aligned on phones). */
export function Modal({ title, onClose, children }: { title?: string; onClose: () => void; children: ReactNode }) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-40 flex items-end justify-center bg-[#3b2414]/45 p-3 sm:items-center"
      onClick={(event) => event.target === event.currentTarget && onClose()}
    >
      {children}
    </div>
  );
}

/** Small wooden dialog with a title ribbon, to use inside a Modal. */
export function DialogCard({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  return (
    <div className={cx(ui.panel, "gm-pop relative w-full max-w-sm")}>
      <SignHeader title={title} onClose={onClose} />
      <div className="px-2 pt-7 pb-1">{children}</div>
    </div>
  );
}

/** Ribbon and close button hanging over the top edge of a framed panel. */
function SignHeader({ title, onClose }: { title: string; onClose: () => void }) {
  return (
    <header>
      <h2 className="gm-ribbon gm-sign-title">{title}</h2>
      <button type="button" onClick={onClose} aria-label="Fechar" className="gm-icon-btn gm-sign-close">
        <span aria-hidden className="gm-icon gm-icon-close block size-10" />
      </button>
    </header>
  );
}
