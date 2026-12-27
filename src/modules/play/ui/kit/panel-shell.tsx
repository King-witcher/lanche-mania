"use client";

import { type ReactNode, useRef } from "react";
import { cx, ui } from "../theme";

type PanelProps = { title: string; onClose: () => void; children: ReactNode };

type PanelShellProps = PanelProps & {
  wide?: boolean;
  /** There is something to lose in it: only the close button closes it, not a click outside. */
  keepOpen?: boolean;
};

/** Centered wooden panel; it grows with its content and scrolls inside when it does not fit. */
export function PanelShell({ title, onClose, children, wide = false, keepOpen = false }: PanelShellProps) {
  return (
    <Modal title={title} onClose={() => !keepOpen && onClose()}>
      <div className={cx(ui.panel, "gm-pop relative flex max-h-[82dvh] w-full flex-col", wide ? "max-w-2xl" : "max-w-lg")}>
        <SignHeader title={title} onClose={onClose} />
        <div className="overflow-y-auto px-2 pt-7 pb-2 sm:px-3">{children}</div>
      </div>
    </Modal>
  );
}

/** The front of the shop: boards behind, an awning on top and a wooden sign instead of the ribbon. */
export function ShopFront({ title, onClose, children }: PanelProps) {
  return (
    <Modal title={title} onClose={onClose}>
      <div className="gm-frame-shop gm-board gm-pop">
        <span aria-hidden className="gm-awning" />
        <SignHeader title={title} onClose={onClose} className="gm-shop-sign" />
        {children}
      </div>
    </Modal>
  );
}

type ModalProps = {
  title?: string;
  onClose: () => void;
  /** In the middle on phones too. */
  centered?: boolean;
  children: ReactNode;
};

/** Backdrop that centers a dialog (bottom aligned on phones, unless told otherwise). */
export function Modal({ title, onClose, centered = false, children }: ModalProps) {
  // A drag that starts inside (selecting text) and ends outside also clicks the backdrop: only a press that began there closes.
  const pressedBackdrop = useRef(false);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className={cx("fixed inset-0 z-40 flex justify-center bg-[#3b2414]/45 p-3 sm:items-center", centered ? "items-center" : "items-end")}
      onPointerDown={(event) => {
        pressedBackdrop.current = event.target === event.currentTarget;
      }}
      onClick={(event) => event.target === event.currentTarget && pressedBackdrop.current && onClose()}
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

/** Title (a ribbon, unless told otherwise) and close button hanging over the top edge of a framed panel. */
function SignHeader({ title, onClose, className = "gm-ribbon" }: { title: string; onClose: () => void; className?: string }) {
  return (
    <header>
      <h2 className={cx(className, "gm-sign-title")}>{title}</h2>
      <button type="button" onClick={onClose} aria-label="Fechar" className="gm-icon-btn gm-sign-close">
        <span aria-hidden className="gm-icon gm-icon-close block size-10" />
      </button>
    </header>
  );
}
