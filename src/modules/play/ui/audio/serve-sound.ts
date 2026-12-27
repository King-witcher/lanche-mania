import { midi } from "./score";

const VOLUME = 0.32;
/** F major without the notes that clash, like the music: any run of them sounds right. */
const LADDER = ["F4", "G4", "A4", "C5", "D5", "F5", "G5", "A5", "C6", "D6", "F6", "G6"].map(midi);
/** A pause this long starts the ladder over. */
const COMBO_SECONDS = 0.9;

const midiToHz = (note: number) => 440 * 2 ** ((note - 69) / 12);

/** A dish leaves its stove: a wooden "pop" that climbs one note at each dish served in a row. */
export function createServeSound(ctx: BaseAudioContext, destination: AudioNode) {
  const master = ctx.createGain();
  master.gain.value = VOLUME;
  master.connect(destination);
  let step = 0;
  let lastAt = Number.NEGATIVE_INFINITY;

  function tone(hz: number, peak: number, decay: number, type: OscillatorType) {
    const at = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = type;
    // Starts a little high and falls into the note, like a cork.
    osc.frequency.setValueAtTime(hz * 1.5, at);
    osc.frequency.exponentialRampToValueAtTime(hz, at + 0.025);
    const amp = ctx.createGain();
    amp.gain.setValueAtTime(0, at);
    amp.gain.linearRampToValueAtTime(peak, at + 0.004);
    amp.gain.setTargetAtTime(0, at + 0.004, decay);
    osc.connect(amp).connect(master);
    osc.onended = () => amp.disconnect();
    osc.start(at);
    osc.stop(at + decay * 8);
  }

  return function play() {
    step = ctx.currentTime - lastAt > COMBO_SECONDS ? 0 : Math.min(step + 1, LADDER.length - 1);
    lastAt = ctx.currentTime;
    const hz = midiToHz(LADDER[step]);
    tone(hz, 0.5, 0.07, "triangle");
    tone(hz * 4, 0.12, 0.02, "sine");
  };
}
