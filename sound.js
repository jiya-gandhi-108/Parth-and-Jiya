// Everything you hear is played live by the browser: a music-box tune, a dance beat and the effects.
const Sound = (() => {
  let ac, out, music, echo, on = true, mode = 'soft', step = 0, next = 0;
  const hz = n => 440 * 2 ** ((n - 69) / 12);
  const chords = [[53,57,60,64],[55,59,62,65],[52,55,59,64],[57,60,64,67],[50,53,57,60],[55,59,62,67],[48,52,55,59],[48,55,60,64]];
  const tune = [76,0,72,74, 74,0,0,71, 71,72,74,67, 72,0,0,0, 77,0,76,74, 74,76,79,0, 76,0,74,72, 72,0,0,0];

  function tone(f, t, len, vol, type = 'sine', dest = music, slide) {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + len);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .012);
    g.gain.exponentialRampToValueAtTime(.0001, t + len);
    o.connect(g).connect(dest); o.start(t); o.stop(t + len + .05);
  }
  function noise(t, len, vol, freq, type = 'lowpass', dest = out) {
    const b = ac.createBuffer(1, ac.sampleRate * len, ac.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 2;
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = b; f.type = type; f.frequency.value = freq; g.gain.value = vol;
    s.connect(f).connect(g).connect(dest); s.start(t);
  }
  function tick() {
    if (!ac) return;
    if (next < ac.currentTime) next = ac.currentTime + .05;
    while (next < ac.currentTime + .25) {
      const dance = mode === 'dance', beat = dance ? .24 : .34;
      const ch = chords[(step >> 3) % 8], i = step % 8;
      tone(hz(ch[[0,2,1,3,2,3,1,2][i]] + 12), next, 1.1, .05, 'triangle');
      if (i === 0) tone(hz(ch[0] - 12), next, 2.4, .09);
      if (i % 2 === 0) { const n = tune[(step >> 1) % 32]; if (n) tone(hz(n + (dance ? 0 : 12)), next, 1.6, .055, dance ? 'square' : 'sine'), dance || tone(hz(n + 24), next, .6, .012); }
      if (dance) {
        if (i % 2 === 0) tone(130, next, .2, .32, 'sine', music, 42);
        if (i % 2) noise(next, .05, .12, 7000, 'highpass', music);
        if (i % 4 === 2) noise(next, .14, .16, 1800, 'bandpass', music);
      }
      step++; next += beat;
    }
  }
  const at = f => (...a) => { if (ac && on) f(ac.currentTime, ...a); };
  return {
    start() {
      if (ac) return ac.resume();
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      ac = new AC(); out = ac.createGain(); out.gain.value = .9; out.connect(ac.destination);
      music = ac.createGain(); music.gain.value = .8; music.connect(out);
      echo = ac.createDelay(1); echo.delayTime.value = .34; const fb = ac.createGain(); fb.gain.value = .3;
      music.connect(echo); echo.connect(fb).connect(echo); fb.connect(out);
      ac.resume(); setInterval(tick, 90);
    },
    toggle() { on = !on; if (out) out.gain.value = on ? .9 : 0; return on; },
    mood(m) { mode = m; },
    blip: at((t, girl) => tone((girl ? 620 : 300) * (1 + Math.random() * .35), t, .07, .05, 'triangle', out)),
    pop: at(t => tone(520, t, .12, .12, 'sine', out, 880)),
    chime: at(t => [76,79,84,88].forEach((n, i) => tone(hz(n), t + i * .09, 1.2, .1, 'sine', out))),
    slap: at(t => { noise(t, .16, 1.1, 2600, 'bandpass'); tone(220, t, .1, .3, 'square', out, 90); }),
    angry: at(t => { tone(150, t, .7, .16, 'sawtooth', out, 420); noise(t + .1, 1.1, .3, 3200, 'highpass'); }),
    boing: at((t, f = 260) => tone(f, t, .28, .2, 'triangle', out, f * 2.2)),
    beep: at(t => tone(880, t, .13, .14, 'square', out)),
    shutter: at(t => { noise(t, .07, .8, 4200, 'bandpass'); noise(t + .1, .06, .6, 2500, 'bandpass'); }),
    print: at(t => { for (let i = 0; i < 16; i++) noise(t + i * .1, .07, .25, 900 + (i % 2) * 500, 'bandpass'); }),
    boom: at(t => { noise(t, 1.1, .55, 420); noise(t + .15, .9, .12, 5200, 'highpass'); }),
    whistle: at(t => tone(500, t, .7, .035, 'sine', out, 1700)),
  };
})();
