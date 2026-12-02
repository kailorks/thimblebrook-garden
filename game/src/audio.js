// The game's sounds, synthesised with Web Audio on the fly: a soft dig, a pouring trickle, a
// seed tick, a bright pick chime, the well's splash and a lullaby chord at night.

export function makeAudio() {
  let ac = null;
  const wake = () => {
    if (!ac) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) ac = new Ctx();
    }
    if (ac && ac.state === 'suspended') ac.resume();
  };

  const tone = (freq, start, length, { type = 'sine', volume = 0.12, slide = 0 } = {}) => {
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ac.currentTime + start);
    if (slide) osc.frequency.linearRampToValueAtTime(freq + slide, ac.currentTime + start + length);
    gain.gain.setValueAtTime(0, ac.currentTime + start);
    gain.gain.linearRampToValueAtTime(volume, ac.currentTime + start + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + start + length);
    osc.connect(gain).connect(ac.destination);
    osc.start(ac.currentTime + start);
    osc.stop(ac.currentTime + start + length + 0.05);
  };

  const noise = (start, length, { volume = 0.1, filter = 1200 } = {}) => {
    const buffer = ac.createBuffer(1, Math.floor(ac.sampleRate * length), ac.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
    const src = ac.createBufferSource();
    src.buffer = buffer;
    const lp = ac.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = filter;
    const gain = ac.createGain();
    gain.gain.value = volume;
    src.connect(lp).connect(gain).connect(ac.destination);
    src.start(ac.currentTime + start);
  };

  const SOUNDS = {
    dig: () => { noise(0, 0.14, { volume: 0.18, filter: 600 }); tone(110, 0, 0.12, { type: 'triangle', volume: 0.08, slide: -40 }); },
    pour: () => { noise(0, 0.45, { volume: 0.07, filter: 3200 }); tone(880, 0.05, 0.08, { volume: 0.03 }); tone(990, 0.18, 0.08, { volume: 0.03 }); },
    sow: () => { tone(660, 0, 0.06, { type: 'triangle', volume: 0.06 }); tone(780, 0.07, 0.06, { type: 'triangle', volume: 0.05 }); },
    pick: () => { tone(784, 0, 0.12, { volume: 0.09 }); tone(988, 0.08, 0.12, { volume: 0.08 }); tone(1319, 0.16, 0.2, { volume: 0.07 }); },
    fill: () => { noise(0, 0.5, { volume: 0.1, filter: 900 }); tone(300, 0, 0.4, { volume: 0.04, slide: 300 }); },
    bump: () => tone(180, 0, 0.1, { type: 'square', volume: 0.03 }),
    open: () => { tone(523, 0, 0.1, { volume: 0.06 }); tone(659, 0.08, 0.14, { volume: 0.06 }); },
    coins: () => { for (let i = 0; i < 4; i += 1) tone(1200 + i * 160, i * 0.05, 0.08, { type: 'triangle', volume: 0.05 }); },
    night: () => { tone(392, 0, 0.9, { volume: 0.05 }); tone(494, 0.15, 0.9, { volume: 0.04 }); tone(587, 0.3, 1.1, { volume: 0.04 }); },
  };

  return {
    wake,
    play(name) {
      if (!ac || !SOUNDS[name]) return;
      SOUNDS[name]();
    },
  };
}
