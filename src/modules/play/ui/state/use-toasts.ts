"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export type ToastTone = "info" | "success" | "error" | "celebrate";
/** `onOpen`: the message leads somewhere, and clicking it goes there. */
export type Toast = { id: number; text: string; tone: ToastTone; onOpen?: () => void };
export type ToastInput = { text: string; tone: ToastTone };

const TOAST_MS = 4_500;
const MAX_TOASTS = 5;

/** Short-lived messages; the same text is not shown twice at once. */
export function useToasts(initial: ToastInput[] = []) {
  const nextId = useRef(initial.length);
  const [toasts, setToasts] = useState<Toast[]>(() => initial.map((toast, id) => ({ ...toast, id })));
  /** Toasts still to be dismissed. Outlives the timers: Next hides a page left behind instead of unmounting it. */
  const live = useRef(new Set(initial.keys()));
  const timers = useRef(new Set<ReturnType<typeof setTimeout>>());

  const dismiss = useCallback((id: number) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  const schedule = useCallback(
    (id: number) => {
      live.current.add(id);
      const timer = setTimeout(() => {
        timers.current.delete(timer);
        live.current.delete(id);
        dismiss(id);
      }, TOAST_MS);
      timers.current.add(timer);
    },
    [dismiss],
  );

  const push = useCallback(
    (text: string, tone: ToastTone = "info", onOpen?: () => void) => {
      const id = nextId.current++;
      setToasts((current) =>
        current.some((toast) => toast.text === text) ? current : [...current, { id, text, tone, onOpen }].slice(-MAX_TOASTS),
      );
      schedule(id);
    },
    [schedule],
  );

  useEffect(() => {
    const pending = timers.current;
    // On mount, the initial ones; when the page is shown again, those it was hidden with.
    for (const id of [...live.current]) schedule(id);
    return () => {
      pending.forEach(clearTimeout);
      pending.clear();
    };
  }, [schedule]);

  return { toasts, push, dismiss };
}
