import type { ReactNode } from "react";

export type UnlockSectionProps = {
  title: string;
  /** Text of the shortcut on the right. It only shows with `onLink`. */
  linkLabel?: string;
  onLink?: () => void;
};

/** One group of what a level unlocks: its name, and a shortcut to where the new things are. */
export function UnlockSection({ title, linkLabel, onLink, children }: UnlockSectionProps & { children: ReactNode }) {
  return (
    <section className="mt-4">
      <div className="mb-1.5 flex items-baseline justify-between gap-2">
        <h3 className="gm-title text-lg leading-tight">{title}</h3>
        {onLink && (
          <button type="button" onClick={onLink} className="gm-title cursor-pointer text-sm text-[#1f7a55] underline underline-offset-2">
            {linkLabel}
          </button>
        )}
      </div>
      {children}
    </section>
  );
}
