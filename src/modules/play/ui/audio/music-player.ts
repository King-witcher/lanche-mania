import { createBand } from "./instruments";
import { LOOP_SECONDS, SCORE_EVENTS, SECONDS_PER_BEAT, stepToSeconds, type ScoreEvent } from "./score";

const VOLUME = 0.45;
const FADE_SECONDS = 0.4;
/** Notes are scheduled this far ahead on the audio clock, so timer jitter never shows. */
const LOOKAHEAD_SECONDS = 0.3;
const TICK_MS = 60;

export type MusicPlayer = {
  /** Idempotent. */
  play: () => void;
  pause: () => void;
  isPlaying: () => boolean;
  dispose: () => void;
};

function durationOf(event: ScoreEvent) {
  return "length" in event ? stepToSeconds(event.step + event.length) - stepToSeconds(event.step) : 0;
}

/** Plays the score in a seamless loop. */
export function createMusicPlayer(ctx: AudioContext): MusicPlayer {
  const master = ctx.createGain();
  master.gain.value = 0;
  const limiter = ctx.createDynamicsCompressor();
  limiter.threshold.value = -12;
  limiter.ratio.value = 4;
  master.connect(limiter).connect(ctx.destination);
  const band = createBand(ctx, master, SECONDS_PER_BEAT);

  let cursor = 0;
  let loopStart: number | null = null;
  let ticker: ReturnType<typeof setInterval> | null = null;

  function schedule() {
    const now = ctx.currentTime;
    // Way behind (the context keeps running for the effects while the music is off): restart cleanly.
    if (loopStart === null || now - loopStart > LOOP_SECONDS * 2) {
      loopStart = now + 0.1;
      cursor = 0;
    }
    const horizon = now + LOOKAHEAD_SECONDS;
    for (;;) {
      const event = SCORE_EVENTS[cursor];
      const time = loopStart + stepToSeconds(event.step);
      if (time > horizon) break;
      if (time >= now) band.play(event, time, durationOf(event));
      cursor += 1;
      if (cursor === SCORE_EVENTS.length) {
        cursor = 0;
        loopStart += LOOP_SECONDS;
      }
    }
  }

  return {
    play() {
      master.gain.cancelScheduledValues(ctx.currentTime);
      master.gain.setTargetAtTime(VOLUME, ctx.currentTime, FADE_SECONDS);
      if (ticker) return;
      schedule();
      ticker = setInterval(schedule, TICK_MS);
    },
    pause() {
      if (ticker) clearInterval(ticker);
      ticker = null;
      master.gain.cancelScheduledValues(ctx.currentTime);
      master.gain.setTargetAtTime(0, ctx.currentTime, FADE_SECONDS / 4);
    },
    isPlaying: () => ticker !== null,
    dispose() {
      if (ticker) clearInterval(ticker);
      band.stop();
      limiter.disconnect();
    },
  };
}
