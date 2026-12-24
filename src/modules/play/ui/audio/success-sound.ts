import { midi } from "./score";

const VOLUME = 0.5;
/** In F major, the key of the music: no note clashes with it. */
const FANFARE = ["F4", "A4", "C5", "F5"].map(midi);
const FANFARE_CHORD = ["A5", "C6", "F6"].map(midi);
const FANFARE_STEP_SECONDS = 0.11;
/** A mission that also levels the player up asks for it twice: it rings once. */
const FANFARE_SECONDS = 2;
/** The sparkle at the end is not a clean note: these ratios give it the metal. */
const SPARKLE_PARTIALS = [
  { ratio: 1, peak: 0.16, decay: 0.09 },
  { ratio: 2.76, peak: 0.07, decay: 0.05 },
  { ratio: 5.4, peak: 0.03, decay: 0.025 },
];

const midiToHz = (note: number) => 440 * 2 ** ((note - 69) / 12);

type Tone = { hz: number; at: number; peak: number; decay: number; type?: OscillatorType };

/** The fanfare of a finished mission or a new level, synthesized like the music (no sample files). */
export function createSuccessSound(ctx: BaseAudioContext, destination: AudioNode) {
  const master = ctx.createGain();
  master.gain.value = VOLUME;
  master.connect(destination);
  let fanfareEndsAt = 0;

  function tone({ hz, at, peak, decay, type = "sine" }: Tone) {
    const osc = ctx.createOscillator();
    osc.type = type;
    osc.frequency.value = hz;
    const amp = ctx.createGain();
    amp.gain.setValueAtTime(0, at);
    amp.gain.linearRampToValueAtTime(peak, at + 0.003);
    amp.gain.setTargetAtTime(0, at + 0.003, decay);
    osc.connect(amp).connect(master);
    osc.onended = () => amp.disconnect();
    osc.start(at);
    osc.stop(at + decay * 8);
  }

  const sparkle = (note: number, at: number, loudness: number) => {
    for (const { ratio, peak, decay } of SPARKLE_PARTIALS) tone({ hz: midiToHz(note) * ratio, at, peak: peak * loudness, decay });
  };

  function play() {
    if (ctx.currentTime < fanfareEndsAt) return;
    const start = ctx.currentTime + 0.02;
    fanfareEndsAt = start + FANFARE_SECONDS;
    FANFARE.forEach((note, i) => {
      const at = start + i * FANFARE_STEP_SECONDS;
      tone({ hz: midiToHz(note), at, peak: 0.2, decay: 0.16, type: "triangle" });
      tone({ hz: midiToHz(note) * 2, at, peak: 0.06, decay: 0.1 });
    });
    const landing = start + FANFARE.length * FANFARE_STEP_SECONDS;
    for (const note of FANFARE_CHORD) tone({ hz: midiToHz(note), at: landing, peak: 0.1, decay: 0.4, type: "triangle" });
    tone({ hz: midiToHz(FANFARE[0]), at: landing, peak: 0.16, decay: 0.35, type: "triangle" });
    for (const [i, note] of FANFARE_CHORD.entries()) sparkle(note + 12, landing + 0.12 + i * 0.09, 0.35);
  }

  return play;
}
