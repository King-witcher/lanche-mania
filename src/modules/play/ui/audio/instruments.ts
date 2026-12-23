import type { ScoreEvent } from "./score";

/**
 * The little café band, synthesized with Web Audio (no sample files):
 * FM electric piano comping, vibraphone-like melody with echo, upright-ish
 * bass, and shaker + rim click made from filtered noise.
 * Works on any BaseAudioContext, so the loop can also be rendered offline.
 */
export type Band = {
  play: (event: ScoreEvent, time: number, duration: number) => void;
  stop: () => void;
};

const midiToHz = (note: number) => 440 * 2 ** ((note - 69) / 12);

/** Attack to `peak`, decay toward `peak * sustain`, release from `end`. */
function envelope(
  param: AudioParam,
  t: number,
  end: number,
  shape: { peak: number; attack: number; decay: number; sustain: number; release: number },
) {
  param.setValueAtTime(0, t);
  param.linearRampToValueAtTime(shape.peak, t + shape.attack);
  param.setTargetAtTime(shape.peak * shape.sustain, t + shape.attack, shape.decay);
  param.setTargetAtTime(0, Math.max(end, t + shape.attack), shape.release);
  return Math.max(end, t + shape.attack) + shape.release * 6;
}

function voice(ctx: BaseAudioContext, out: AudioNode, type: OscillatorType, hz: number) {
  const osc = ctx.createOscillator();
  osc.type = type;
  osc.frequency.value = hz;
  const amp = ctx.createGain();
  amp.gain.value = 0;
  osc.connect(amp).connect(out);
  osc.onended = () => amp.disconnect();
  return { osc, amp };
}

function filter(ctx: BaseAudioContext, type: BiquadFilterType, hz: number, q = 0.7) {
  const node = ctx.createBiquadFilter();
  node.type = type;
  node.frequency.value = hz;
  node.Q.value = q;
  return node;
}

function noiseBuffer(ctx: BaseAudioContext) {
  const buffer = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  return buffer;
}

export function createBand(ctx: BaseAudioContext, destination: AudioNode, secondsPerBeat: number): Band {
  const pianoBus = filter(ctx, "lowpass", 2600);
  pianoBus.connect(destination);
  const bassBus = filter(ctx, "lowpass", 900);
  bassBus.connect(destination);
  const shakerBus = filter(ctx, "highpass", 6500);
  shakerBus.connect(destination);
  const clickBus = filter(ctx, "bandpass", 1900, 3);
  clickBus.connect(destination);

  // Melody: gentle vibraphone tremolo plus a dotted-eighth echo for a roomy feel.
  const melodyBus = ctx.createGain();
  melodyBus.gain.value = 0.88;
  const tremolo = ctx.createOscillator();
  tremolo.frequency.value = 4.5;
  const tremoloDepth = ctx.createGain();
  tremoloDepth.gain.value = 0.12;
  tremolo.connect(tremoloDepth).connect(melodyBus.gain);
  tremolo.start();
  const echo = ctx.createDelay(2);
  echo.delayTime.value = secondsPerBeat * 0.75;
  const echoTone = filter(ctx, "lowpass", 2200);
  const feedback = ctx.createGain();
  feedback.gain.value = 0.3;
  const wet = ctx.createGain();
  wet.gain.value = 0.25;
  melodyBus.connect(destination);
  melodyBus.connect(echo);
  echo.connect(echoTone).connect(feedback).connect(echo);
  echoTone.connect(wet).connect(destination);

  const noise = noiseBuffer(ctx);

  function electricPiano(note: number, t: number, duration: number) {
    const hz = midiToHz(note);
    const { osc, amp } = voice(ctx, pianoBus, "sine", hz);
    // 1:1 FM with a falling index: bright "tine" attack mellowing into a warm tone.
    const modulator = ctx.createOscillator();
    modulator.frequency.value = hz;
    const index = ctx.createGain();
    index.gain.setValueAtTime(hz * 1.4, t);
    index.gain.setTargetAtTime(hz * 0.2, t, 0.25);
    modulator.connect(index).connect(osc.frequency);
    const stopAt = envelope(amp.gain, t, t + duration, { peak: 0.05, attack: 0.006, decay: 0.6, sustain: 0.4, release: 0.15 });
    osc.start(t);
    modulator.start(t);
    osc.stop(stopAt);
    modulator.stop(stopAt);
  }

  function vibraphone(note: number, t: number, duration: number) {
    const hz = midiToHz(note);
    const bar = voice(ctx, melodyBus, "sine", hz);
    const shimmer = voice(ctx, melodyBus, "sine", hz * 4);
    const stopAt = envelope(bar.amp.gain, t, t + duration, { peak: 0.13, attack: 0.004, decay: 0.9, sustain: 0, release: 0.2 });
    envelope(shimmer.amp.gain, t, t + duration, { peak: 0.025, attack: 0.002, decay: 0.12, sustain: 0, release: 0.05 });
    for (const { osc } of [bar, shimmer]) {
      osc.start(t);
      osc.stop(stopAt);
    }
  }

  function bass(note: number, t: number, duration: number) {
    const { osc, amp } = voice(ctx, bassBus, "triangle", midiToHz(note));
    const stopAt = envelope(amp.gain, t, t + duration * 0.9, { peak: 0.22, attack: 0.008, decay: 0.3, sustain: 0.55, release: 0.06 });
    osc.start(t);
    osc.stop(stopAt);
  }

  function noiseHit(out: AudioNode, t: number, peak: number, decay: number) {
    const source = ctx.createBufferSource();
    source.buffer = noise;
    const amp = ctx.createGain();
    amp.gain.value = 0;
    source.connect(amp).connect(out);
    source.onended = () => amp.disconnect();
    const stopAt = envelope(amp.gain, t, t + 0.01, { peak, attack: 0.002, decay, sustain: 0, release: decay });
    source.start(t, Math.random() * 0.8);
    source.stop(stopAt);
  }

  return {
    play(event, time, duration) {
      switch (event.kind) {
        case "melody":
          return vibraphone(event.midi, time, duration);
        case "bass":
          return bass(event.midi, time, duration);
        case "comp":
          for (const note of event.midis) electricPiano(note, time, duration);
          return;
        case "shaker":
          return noiseHit(shakerBus, time, 0.08 * event.velocity, 0.025);
        case "click":
          return noiseHit(clickBus, time, 0.18 * event.velocity, 0.012);
      }
    },
    stop() {
      tremolo.stop();
    },
  };
}
