let context;
const TONES = { X: [440], O: [330], win: [523, 659, 784], draw: [300, 250] };

export function play(name) {
  context ??= new AudioContext();
  context.resume();
  TONES[name].forEach((frequency, i) => {
    const osc = context.createOscillator(), gain = context.createGain();
    const at = context.currentTime + i * 0.1;
    osc.frequency.value = frequency;
    gain.gain.setValueAtTime(0.08, at);
    gain.gain.exponentialRampToValueAtTime(0.001, at + 0.15);
    osc.connect(gain).connect(context.destination);
    osc.start(at);
    osc.stop(at + 0.16);
  });
}
