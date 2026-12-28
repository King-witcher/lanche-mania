"use client";

import { cx } from "../theme";
import { InfoPopover } from "../kit/info-popover";
import { type SoundControls, SoundSwitches } from "./sound-switches";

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
      <div className="flex w-44 flex-col gap-2">
        <SoundSwitches music={music} effects={effects} className="gm-row gm-title flex cursor-pointer items-center gap-3 text-left text-base" />
      </div>
    </InfoPopover>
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
