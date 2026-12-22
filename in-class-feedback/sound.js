// Cockpit Sequencer · SES — dosya yok, hepsi tarayıcıda üretilir. getFrame() çıktısını dinler.
(function (root) {
  let ac = null, on = true, out, engine, layers, last = { ahead: -1, stage: 0, phase: 'ready' };
  const buffer = (sec, fill) => { const b = ac.createBuffer(1, ac.sampleRate * sec, ac.sampleRate); fill(b.getChannelData(0), ac.sampleRate); return b; };
  function boot() {
    ac = new (window.AudioContext || window.webkitAudioContext)(); out = ac.createGain(); const comp = ac.createDynamicsCompressor(); out.gain.value = on ? 0.8 : 0; out.connect(comp); comp.connect(ac.destination);
    // motor: iki testere + alttan sinüs, boğuk filtre, düzensiz rölanti
    const a = ac.createOscillator(), b = ac.createOscillator(), sub = ac.createOscillator(), lump = ac.createOscillator(), lumpG = ac.createGain(), f = ac.createBiquadFilter(), g = ac.createGain(), am = ac.createGain();
    a.type = b.type = 'sawtooth'; b.detune.value = 9; sub.type = 'sine'; lump.type = 'sine'; f.type = 'lowpass'; f.Q.value = 2.2; g.gain.value = 0; am.gain.value = 1; lumpG.gain.value = 0.28; lump.connect(lumpG); lumpG.connect(am.gain); [a, b, sub].forEach((o) => o.connect(f)); f.connect(am); am.connect(g); g.connect(out); [a, b, sub, lump].forEach((o) => o.start()); engine = { a, b, sub, lump, f, g };
    const noise = buffer(3, (d) => { for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; });
    const knock = buffer(2.3, (d, sr) => { for (let n = 0; n < 46; n++) { const s = Math.floor(Math.random() * (d.length - 2200)), w = 260 + Math.random() * 1500, v = 0.3 + Math.random() * 0.7; for (let i = 0; i < 2000; i++) d[s + i] += Math.sin(i / sr * w * 6.283) * Math.exp(-i / 230) * v * 0.6 + (Math.random() - 0.5) * Math.exp(-i / 70) * v; } });
    const loop = (buf, type, freq, q) => { const s = ac.createBufferSource(), fl = ac.createBiquadFilter(), gn = ac.createGain(); s.buffer = buf; s.loop = true; fl.type = type; fl.frequency.value = freq; fl.Q.value = q; gn.gain.value = 0; s.connect(fl); fl.connect(gn); gn.connect(out); s.start(0, Math.random()); return gn; };
    layers = {
      road: [loop(noise, 'lowpass', 230, 0.7), loop(noise, 'bandpass', 2100, 0.6), loop(noise, 'lowpass', 520, 0.5), loop(noise, 'bandpass', 760, 0.7)],         // doğru lastikle zeminin sakin sesi
      wrong: [loop(noise, 'bandpass', 3300, 7), loop(noise, 'lowpass', 1100, 0.6), loop(noise, 'lowpass', 900, 0.8), loop(knock, 'lowpass', 3600, 0.4)],             // yanlış lastik: sürtme, su, kum, taş
      rain: loop(noise, 'highpass', 5200, 0.5), crunch: loop(knock, 'lowpass', 1100, 0.4)
    };
  }
  const to = (p, v, k = 0.09) => p.setTargetAtTime(v, ac.currentTime, k);
  function burst(freq, len, vol, type = 'highpass', when = 0) { const n = Math.floor(ac.sampleRate * len), b = buffer(len, (d) => { for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3); }), s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = b; f.type = type; f.frequency.value = freq; g.gain.value = vol; s.connect(f); f.connect(g); g.connect(out); s.start(ac.currentTime + when); }
  function tone(f0, f1, len, vol, type = 'sine', when = 0) { const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + when; o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + len); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + len); o.connect(g); g.connect(out); o.start(t); o.stop(t + len + 0.02); }
  root.COCKPIT_SOUND = {
    wake() { try { if (!ac) boot(); if (ac.state === 'suspended') ac.resume(); } catch { ac = null; } },
    toggle() { on = !on; if (ac) to(out.gain, on ? 0.8 : 0, 0.03); return on; },
    tire() { if (!ac) return; burst(2600, 0.16, 0.22); tone(190, 62, 0.12, 0.4, 'triangle', 0.05); burst(900, 0.06, 0.3, 'bandpass', 0.06); },
    update(f) {
      if (!ac) return; const run = f.phase === 'running', idle = f.phase === 'ready', sp = run ? f.speed : 0, sand = run && f.type === 2 ? f.intensity : 0, rev = run ? 0.34 + sp * 0.26 + sand * 0.42 : idle ? 0.12 : 0, hz = 26 + rev * 92;
      to(engine.a.frequency, hz, 0.12); to(engine.b.frequency, hz * 1.006, 0.12); to(engine.sub.frequency, hz / 2, 0.12); to(engine.lump.frequency, hz / 5.3, 0.1); to(engine.f.frequency, 170 + rev * 1250, 0.12); to(engine.g.gain, run ? 0.075 + sand * 0.05 : idle ? 0.055 : 0, f.phase === 'disabled' ? 0.5 : 0.12);
      for (let i = 0; i < 4; i++) { const here = run && f.type === i; to(layers.road[i].gain, here ? [0.26, 0.05, 0.1, 0.1][i] * sp : 0); to(layers.wrong[i].gain, here ? [1.5, 0.95, 0.9, 2.2][i] * f.intensity : 0, 0.06); }
      to(layers.rain.gain, f.type === 1 && (run || f.phase === 'paused') ? 0.05 : 0, 0.3); to(layers.crunch.gain, run && f.type === 3 ? 0.2 * sp : 0);
      if (run && f.ahead >= 0 && last.ahead < 0) { tone(880, 878, 0.13, 0.13); tone(1175, 1172, 0.2, 0.13, 'sine', 0.13); }
      if (f.stage > last.stage) { for (let i = 0; i < 7; i++) burst(3000 + Math.random() * 3500, 0.03 + Math.random() * 0.05, 0.85, 'highpass', i * 0.018 + Math.random() * 0.05); tone(150, 48, 0.2, 0.4); if (f.stage === 4) { burst(1700, 1.1, 0.7); for (let i = 0; i < 16; i++) tone(2200 + Math.random() * 3800, 1700, 0.12, 0.05, 'sine', 0.1 + Math.random() * 0.8); } }
      last = { ahead: f.ahead, stage: f.stage, phase: f.phase };
    }
  };
})(window);
