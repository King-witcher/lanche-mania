let onEsc: (() => void) | null = null;
let listening = false;

/**
 * Lets something open inside a dialog take Esc before the dialog does.
 * The game's dialogs listen on window in the capture phase, where whoever
 * registered first wins. Call this from an effect of the dialog's content:
 * it runs before the effect of the screen that owns the dialog. The listener
 * is never removed, so it keeps its place in the line.
 */
export function reserveEsc(): void {
  if (listening) return;
  listening = true;
  window.addEventListener(
    "keydown",
    (event) => {
      if (event.key !== "Escape" || !onEsc) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      onEsc();
    },
    { capture: true },
  );
}

/** Takes Esc until the returned function is called. */
export function takeEsc(handler: () => void): () => void {
  onEsc = handler;
  return () => {
    if (onEsc === handler) onEsc = null;
  };
}
