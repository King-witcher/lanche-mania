const FILE = "/sounds/cha-ching.wav";
/** It repeats all day long: under the music and the fanfare. */
const VOLUME = 0.2;
/** Customers who pay together ring once. */
const MIN_GAP_SECONDS = 0.35;
/** Never twice exactly the same, or it tires the ear. */
const PITCH_SPREAD = 0.05;

/** The cash register, for each customer who pays. A recording, unlike the rest: synthesized coins did not sound like money. */
export function createCashSound(ctx: BaseAudioContext, destination: AudioNode) {
  const volume = ctx.createGain();
  volume.gain.value = VOLUME;
  volume.connect(destination);
  let recording: AudioBuffer | null = null;
  let silentUntil = 0;

  fetch(FILE)
    .then((response) => response.arrayBuffer())
    .then((data) => ctx.decodeAudioData(data))
    .then((buffer) => {
      recording = buffer;
    })
    // Without it, the game only goes on without this sound.
    .catch(() => {});

  return function play() {
    if (!recording || ctx.currentTime < silentUntil) return;
    silentUntil = ctx.currentTime + MIN_GAP_SECONDS;
    const source = ctx.createBufferSource();
    source.buffer = recording;
    source.playbackRate.value = 1 + (Math.random() - 0.5) * PITCH_SPREAD;
    source.connect(volume);
    source.start();
  };
}
