"use client";

import type { Toast, ToastTone } from "../state/use-toasts";
import { cx } from "../theme";

const TONES: Record<ToastTone, string> = {
  info: "bg-[#fffaf2] text-[#4a2e1b] ring-[#8a5a33]/20",
  success: "bg-[#e3f5ec] text-[#1f4d3d] ring-[#2f9e6e]/30",
  error: "bg-[#fde8e4] text-[#8a2a1f] ring-[#d9534f]/30",
  celebrate: "bg-[#fff1c7] text-[#6b4a00] ring-[#e9a93b]/50",
};

export function ToastStack({ toasts, onDismiss }: { toasts: Toast[]; onDismiss: (id: number) => void }) {
  return (
    <div
      aria-live="polite"
      className="pointer-events-none absolute inset-x-0 top-24 z-50 flex flex-col items-center gap-2 px-3 sm:top-20"
    >
      {toasts.map((toast) => (
        <button
          key={toast.id}
          type="button"
          onClick={() => onDismiss(toast.id)}
          className={cx(
            "pointer-events-auto max-w-md rounded-xl px-4 py-2 text-sm font-semibold shadow-lg ring-1",
            TONES[toast.tone],
          )}
        >
          {toast.text}
        </button>
      ))}
    </div>
  );
}
