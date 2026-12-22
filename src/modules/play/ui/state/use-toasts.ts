"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export type ToastTone = "info" | "success" | "error" | "celebrate";
export type Toast = { id: number; text: string; tone: ToastTone };
export type ToastInput = { text: string; tone: ToastTone };

const TOAST_MS = 4_500;
const MAX_TOASTS = 5;

/** Short-lived messages; the same text is not shown twice at once. */
export function useToasts(initial: ToastInput[] = []) {
  const nextId = useRef(initial.length);
  const [toasts, setToasts] = useState<Toast[]>(() => initial.map((toast, id) => ({ ...toast, id })));
  const timers = useRef(new Set<ReturnType<typeof setTimeout>>());

  const dismiss = useCallback((id: number) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  const schedule = useCallback(
    (id: number) => {
      const timer = setTimeout(() => {
        timers.current.delete(timer);
        dismiss(id);
      }, TOAST_MS);
      timers.current.add(timer);
    },
    [dismiss],
  );

  const push = useCallback(
    (text: string, tone: ToastTone = "info") => {
      const id = nextId.current++;
      setToasts((current) =>
        current.some((toast) => toast.text === text) ? current : [...current, { id, text, tone }].slice(-MAX_TOASTS),
      );
      schedule(id);
    },
    [schedule],
  );

  useEffect(() => {
    const pending = timers.current;
    initial.forEach((_, id) => schedule(id));
    return () => {
      pending.forEach(clearTimeout);
      pending.clear();
    };
    // Only the toasts present at mount need scheduling here.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { toasts, push, dismiss };
}
