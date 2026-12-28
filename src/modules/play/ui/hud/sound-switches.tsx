import { cx } from "../theme";

type Sound = { enabled: boolean; toggle: () => void };
export type SoundControls = { music: Sound; effects: Sound };

/** Turns the music and the effects on and off, one line each. `className`: how a line looks where it stands. */
export function SoundSwitches({ music, effects, className }: SoundControls & { className: string }) {
  return (
    <>
      <SoundSwitch icon="gm-icon-music" label="Música" className={className} {...music} />
      <SoundSwitch icon="gm-icon-effects" label="Efeitos" className={className} {...effects} />
    </>
  );
}

type SoundSwitchProps = Sound & { icon: string; label: string; className: string };

function SoundSwitch({ icon, label, className, enabled, toggle }: SoundSwitchProps) {
  return (
    <button type="button" role="switch" aria-checked={enabled} onClick={toggle} className={className}>
      <span aria-hidden className={cx("gm-icon size-7 shrink-0", icon)} />
      <span className="flex-1">{label}</span>
      <span
        aria-hidden
        className={cx(
          "flex h-6.5 w-11.5 shrink-0 items-center rounded-full border-2 border-[#3b2414] px-0.5",
          enabled ? "justify-end bg-[#6cc79a]" : "bg-[#d9c7a5]",
        )}
      >
        <span className="size-4.5 rounded-full border-2 border-[#3b2414] bg-[#fff6e2]" />
      </span>
    </button>
  );
}
