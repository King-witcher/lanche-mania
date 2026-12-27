"use client";

import type { Toast, ToastTone } from "../state/use-toasts";
import { cx } from "../theme";

const TONES: Record<ToastTone, string> = {
  info: "bg-[#fdf3e0] text-[#4a2e1b]",
  success: "bg-[#c4ecd8] text-[#1c4636]",
  error: "bg-[#f9cfc6] text-[#7a221a]",
  celebrate: "bg-[#fbd768] text-[#4a2e1b]",
};

export function ToastStack({ toasts, onDismiss }: { toasts: Toast[]; onDismiss: (id: number) => void }) {
  return (
    <div
      aria-live="polite"
      className="pointer-events-none absolute inset-x-0 top-32 z-50 flex flex-col items-center gap-2 px-3 sm:top-24"
    >
      {toasts.map((toast) => (
        <button
          key={toast.id}
          type="button"
          onClick={() => {
            onDismiss(toast.id);
            toast.onOpen?.();
          }}
          className={cx(
            "gm-title gm-pop pointer-events-auto max-w-md cursor-pointer rounded-2xl border-[2.5px] border-[#3b2414] px-4 py-2 text-base leading-snug shadow-[0_4px_0_rgb(59_36_20/0.22)]",
            TONES[toast.tone],
          )}
        >
          {toast.text}
          {toast.onOpen && <span className="ml-2 whitespace-nowrap underline decoration-2 underline-offset-3">Abrir</span>}
        </button>
      ))}
    </div>
  );
}
