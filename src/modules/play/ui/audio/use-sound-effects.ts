"use client";

import { useCallback, useEffect } from "react";
import { runningAudio, syncAudio, wakeAudio } from "./audio-output";
import { effectsPreference, useAudioPreference } from "./audio-preference";
import { createCashSound } from "./cash-sound";
import { createGiftSounds } from "./gift-sound";
import { createServeSound } from "./serve-sound";
import { createSuccessSound } from "./success-sound";

type Effects = { ctx: AudioContext; success: () => void; cash: () => void; serve: () => void; unwrap: () => void; gift: () => void; rareGift: () => void };

/** One for the whole page: the game and a neighbor's café take turns on it. */
let effects: Effects | null = null;

function effectsOn(ctx: AudioContext): Effects {
  if (effects?.ctx !== ctx) {
    const { unwrap, reveal } = createGiftSounds(ctx, ctx.destination);
    effects = {
      ctx,
      success: createSuccessSound(ctx, ctx.destination),
      cash: createCashSound(ctx, ctx.destination),
      serve: createServeSound(ctx, ctx.destination),
      unwrap,
      gift: () => reveal(false),
      rareGift: () => reveal(true),
    };
  }
  return effects;
}

/** Silent until the first click or key of the page (browser autoplay rules), when turned off, or in a hidden tab. */
function play(effect: Exclude<keyof Effects, "ctx">): void {
  const ctx = runningAudio();
  if (ctx && effectsPreference.read()) effectsOn(ctx)[effect]();
}

/** A finished mission or a new level. */
export const playSuccess = () => play("success");
/** A customer paid. */
export const playCash = () => play("cash");
/** A dish left its stove. */
export const playServe = () => play("serve");
/** The paper of a present being opened. */
export const playUnwrap = () => play("unwrap");
/** What was in it came out. */
export const playGift = (isRare: boolean) => play(isRare ? "rareGift" : "gift");

/** On the first gesture, so the recording is loaded before the first customer pays. */
function wakeUp() {
  const ctx = wakeAudio();
  if (ctx) effectsOn(ctx);
}

/** Lets the screen make sounds (`playSuccess`, `playCash`) and turn them on or off. */
export function useSoundEffects() {
  const enabled = useAudioPreference(effectsPreference);

  useEffect(() => {
    window.addEventListener("pointerdown", wakeUp, { capture: true });
    window.addEventListener("keydown", wakeUp, { capture: true });
    return () => {
      window.removeEventListener("pointerdown", wakeUp, { capture: true });
      window.removeEventListener("keydown", wakeUp, { capture: true });
    };
  }, []);

  const toggle = useCallback(() => {
    effectsPreference.write(!effectsPreference.read());
    // This click is the gesture the browser needs; turned off, it may be the last sound wanted.
    if (effectsPreference.read()) wakeUp();
    else syncAudio();
  }, []);

  return { enabled, toggle };
}
