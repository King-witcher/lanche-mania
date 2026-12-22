"use client";

import type { ReactNode } from "react";
import { cx, ui } from "../theme";

/** Side panel on desktop, bottom sheet on small screens. The scene stays usable. */
export function PanelShell({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  return (
    <aside
      aria-label={title}
      className={cx(
        ui.panel,
        "pointer-events-auto fixed inset-x-0 bottom-0 z-30 flex max-h-[75dvh] flex-col rounded-b-none",
        "md:inset-x-auto md:top-24 md:right-3 md:bottom-24 md:max-h-none md:w-96 md:rounded-2xl",
      )}
    >
      <SheetHeader title={title} onClose={onClose} />
      <div className="flex-1 overflow-y-auto p-4">{children}</div>
    </aside>
  );
}

/** Centered dialog with a backdrop (bottom aligned on phones). */
export function Modal({ title, onClose, children }: { title?: string; onClose: () => void; children: ReactNode }) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-40 flex items-end justify-center bg-[#3b2414]/30 p-3 sm:items-center"
      onClick={(event) => event.target === event.currentTarget && onClose()}
    >
      {children}
    </div>
  );
}

export function SheetHeader({ title, onClose }: { title: string; onClose: () => void }) {
  return (
    <header className="flex items-center justify-between border-b border-[#8a5a33]/15 px-4 py-3">
      <h2 className="text-lg font-bold">{title}</h2>
      <button type="button" onClick={onClose} aria-label="Fechar" className="rounded-lg px-2 py-1 hover:bg-[#f1e2cc]">
        ✕
      </button>
    </header>
  );
}
