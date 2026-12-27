import { midi } from "./score";

const VOLUME = 0.45;
/** In F major, the key of the music, and higher than the fanfare: a music box, not a trophy. */
const MELODY = ["C5", "F5", "A5", "C6", "F6"].map(midi);
const MELODY_STEP_SECONDS = 0.085;
/** What only the golden and the pearly wrappings have: it goes on up. */
const RARE_TAIL = ["A6", "C7", "F7"].map(midi);
/** Paper being handled: seconds from the start and loudness of each rustle. */
const RUSTLES = [
  { after: 0, loudness: 0.7 },
  { after: 0.17, loudness: 0.5 },
  { after: 0.36, loudness: 0.85 },
  { after: 0.55, loudness: 1 },
];

const midiToHz = (note: number) => 440 * 2 ** ((note - 69) / 12);

function noiseBuffer(ctx: BaseAudioContext) {
  const buffer = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  return buffer;
}

/** A present being opened: the paper while it shakes, then the pop and the little melody of what comes out. Synthesized. */
export function createGiftSounds(ctx: BaseAudioContext, destination: AudioNode) {
  const master = ctx.createGain();
  master.gain.value = VOLUME;
  master.connect(destination);
  const paper = ctx.createBiquadFilter();
  paper.type = "bandpass";
  paper.frequency.value = 3800;
  paper.Q.value = 0.8;
  paper.connect(master);
  const noise = noiseBuffer(ctx);

  function fading(at: number, peak: number, decay: number, out: AudioNode) {
    const amp = ctx.createGain();
    amp.gain.setValueAtTime(0, at);
    amp.gain.linearRampToValueAtTime(peak, at + 0.004);
    amp.gain.setTargetAtTime(0, at + 0.004, decay);
    amp.connect(out);
    return amp;
  }

  function rustle(at: number, loudness: number) {
    const source = ctx.createBufferSource();
    source.buffer = noise;
    const amp = fading(at, 0.3 * loudness, 0.035, paper);
    source.connect(amp);
    source.onended = () => amp.disconnect();
    source.start(at, Math.random() * 0.6);
    source.stop(at + 0.3);
  }

  function tone(hz: number, at: number, peak: number, decay: number, fallsFrom = 1) {
    const osc = ctx.createOscillator();
    osc.frequency.setValueAtTime(hz * fallsFrom, at);
    osc.frequency.exponentialRampToValueAtTime(hz, at + 0.05);
    const amp = fading(at, peak, decay, master);
    osc.connect(amp);
    osc.onended = () => amp.disconnect();
    osc.start(at);
    osc.stop(at + decay * 8);
  }

  function unwrap() {
    const start = ctx.currentTime + 0.01;
    for (const { after, loudness } of RUSTLES) rustle(start + after, loudness);
  }

  function reveal(isRare: boolean) {
    const start = ctx.currentTime + 0.01;
    tone(170, start, 0.6, 0.05, 3);
    rustle(start, 1);
    for (const [i, note] of [...MELODY, ...(isRare ? RARE_TAIL : [])].entries()) {
      const at = start + 0.08 + i * MELODY_STEP_SECONDS;
      tone(midiToHz(note), at, 0.2, 0.22);
      tone(midiToHz(note) * 4, at, 0.04, 0.05);
    }
  }

  return { unwrap, reveal };
}
