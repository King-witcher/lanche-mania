"use client";

import { cx } from "../theme";
import { InfoPopover } from "../kit/info-popover";

type Sound = { enabled: boolean; toggle: () => void };
export type SoundControls = { music: Sound; effects: Sound };

/** One round button for everything the player hears; its card turns the music and the effects on and off. */
export function SoundMenu({ music, effects }: SoundControls) {
  return (
    <InfoPopover
      label="Som"
      align="right"
      fit
      triggerClassName="gm-chip gm-icon-btn relative size-11 justify-center"
      trigger={<NoteIcon enabled={music.enabled || effects.enabled} />}
    >
      <div className="flex flex-col gap-2 text-base font-semibold">
        <SoundSwitch label="Música" {...music} />
        <SoundSwitch label="Efeitos" {...effects} />
      </div>
    </InfoPopover>
  );
}

function SoundSwitch({ label, enabled, toggle }: Sound & { label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={enabled}
      onClick={toggle}
      className="flex cursor-pointer items-center justify-between gap-4 hover:brightness-105"
    >
      {label}
      <span className="relative grid size-9 place-items-center">
        <NoteIcon enabled={enabled} />
      </span>
    </button>
  );
}

/** The eighth note, crossed out when off. The parent is `relative` and centers it. */
function NoteIcon({ enabled }: { enabled: boolean }) {
  return (
    <>
      <span aria-hidden className={cx("gm-icon gm-icon-music size-7", !enabled && "opacity-35")} />
      {!enabled && (
        <span
          aria-hidden
          className="absolute top-1/2 left-1/2 h-1 w-8 -translate-x-1/2 -translate-y-1/2 -rotate-45 rounded-full bg-[#d9534f]"
        />
      )}
    </>
  );
}
