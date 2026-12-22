// Slow Light · SES — hepsi tarayıcıda üretilir, ses dosyası yok. Her baykuşun kendi perdesi vardır; birlikte öttüklerinde uyumlu çıkar.
(function (root) {
  const PITCH = [262, 196, 220, 294, 330, 392]; let a = null, out, wet, noise, on = true, wind;
  const now = () => a.currentTime;
  function node(type, props = {}) { const n = a['create' + type](); Object.entries(props).forEach(([k, v]) => { if (n[k] instanceof AudioParam) n[k].value = v; else n[k] = v; }); return n; }
  function chain(...n) { n.reduce((p, q) => (p.connect(q), q)); return n[n.length - 1]; }
  function send(n, pan = 0, room = 0.5) { const p = node('StereoPanner', { pan: Math.max(-0.9, Math.min(0.9, pan)) }), r = node('Gain', { gain: room }); n.connect(p); p.connect(out); p.connect(r); r.connect(wet); }
  function hiss(from, dur, freq, q, gain, pan = 0, room = 0.4, type = 'bandpass') { const s = node('BufferSource', { buffer: noise }), f = node('BiquadFilter', { type, frequency: freq, Q: q }), g = node('Gain', { gain: 0 }), t = now() + from; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + dur * 0.25); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); send(chain(s, f, g), pan, room); s.start(t, Math.random() * 1.5); s.stop(t + dur + 0.05); return f; }

  // "hu" — sinüs + biraz nefes. rise > 1 soru gibi yükselir, < 1 alçalır
  function hoo(f, at = 0, { rise = 0.86, dur = 0.42, gain = 0.2, pan = 0 } = {}) {
    const t = now() + at, g = node('Gain', { gain: 0 }), lp = node('BiquadFilter', { type: 'lowpass', frequency: f * 3.4 });
    [[1, 1], [2, 0.16], [3, 0.05]].forEach(([k, amp]) => { const o = node('Oscillator', { type: 'sine' }), h = node('Gain', { gain: amp }), v = node('Oscillator', { frequency: 5.2 }), d = node('Gain', { gain: f * k * 0.006 }); o.frequency.setValueAtTime(f * k * 0.93, t); o.frequency.exponentialRampToValueAtTime(f * k, t + dur * 0.28); o.frequency.exponentialRampToValueAtTime(f * k * rise, t + dur); v.connect(d); d.connect(o.frequency); chain(o, h, lp); o.start(t); v.start(t); o.stop(t + dur + 0.1); v.stop(t + dur + 0.1); });
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + 0.05); g.gain.setValueAtTime(gain, t + dur * 0.5); g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.06); lp.connect(g); send(g, pan, 0.75); hiss(at, dur * 0.8, f * 2.1, 3, gain * 0.22, pan, 0.4);
  }
  function wings(at, beats, gain, pan, gap = 0.12) { for (let i = 0; i < beats; i++) hiss(at + i * gap, gap * 1.25, 520 + Math.random() * 320, 0.8, gain * 3.6 * (1 - i / beats * 0.55), pan, 0.25); }
  function squawk(f, at, pan, gain) { const t = now() + at, o = node('Oscillator', { type: 'square' }), b = node('BiquadFilter', { type: 'bandpass', frequency: 1500, Q: 1.4 }), g = node('Gain', { gain: 0 }); o.frequency.setValueAtTime(f * 2.2, t); o.frequency.exponentialRampToValueAtTime(f * 3.3, t + 0.07); o.frequency.exponentialRampToValueAtTime(f * 1.5, t + 0.24); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.26); send(chain(o, b, g), pan, 0.7); o.start(t); o.stop(t + 0.3); }
  function tick(at, f, gain) { const t = now() + at, o = node('Oscillator', { type: 'triangle', frequency: f }), g = node('Gain', { gain: 0 }); g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.05); send(chain(o, g), 0, 0.2); o.start(t); o.stop(t + 0.07); }
  function yawn(f, at, pan) { const t = now() + at, o = node('Oscillator', { type: 'triangle' }), l = node('BiquadFilter', { type: 'lowpass', frequency: 680 }), g = node('Gain', { gain: 0 }); o.frequency.setValueAtTime(f * 0.7, t); o.frequency.linearRampToValueAtTime(f * 0.88, t + 0.35); o.frequency.exponentialRampToValueAtTime(f * 0.42, t + 1.15); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.10, t + 0.3); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.2); send(chain(o, l, g), pan, 0.6); o.start(t); o.stop(t + 1.3); }

  function wake() {
    if (a) { if (a.state === 'suspended') a.resume(); return; } const X = root.AudioContext || root.webkitAudioContext; if (!X) return; a = new X();
    out = node('Gain', { gain: on ? 0.85 : 0 }); const lim = node('DynamicsCompressor', { threshold: -14, ratio: 5, attack: 0.004, release: 0.18 }); chain(out, lim, a.destination);
    noise = a.createBuffer(1, a.sampleRate * 2, a.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const imp = a.createBuffer(2, a.sampleRate * 2.4, a.sampleRate); for (let c = 0; c < 2; c++) { const q = imp.getChannelData(c); let l = 0; for (let i = 0; i < q.length; i++) { const t = i / a.sampleRate; l += ((Math.random() * 2 - 1) - l) * 0.35; q[i] = l * Math.exp(-t * 2.9) * (t < 0.012 ? 0 : 1); } } wet = node('Gain', { gain: 0.9 }); chain(wet, node('Convolver', { buffer: imp }), out);
    // gece: rüzgâr ve cırcır böcekleri
    const s = node('BufferSource', { buffer: noise, loop: true }), f = node('BiquadFilter', { type: 'lowpass', frequency: 260 }); wind = node('Gain', { gain: 0.10 }); const lfo = node('Oscillator', { frequency: 0.07 }), lg = node('Gain', { gain: 0.05 }); lfo.connect(lg); lg.connect(wind.gain); chain(s, f, wind, out); s.start(); lfo.start();
    [[4150, -0.6, 0.013, 17], [4620, 0.55, 0.009, 14.5]].forEach(([hz, pan, gain, rate]) => { const o = node('Oscillator', { frequency: hz }), g = node('Gain', { gain: 0 }), m = node('Oscillator', { type: 'sine', frequency: rate }), mg = node('Gain', { gain }), slow = node('Oscillator', { type: 'square', frequency: 0.42 + rate * 0.004 }), sg = node('Gain', { gain: 0.5 }), gate = node('Gain', { gain: 0.5 }), p = node('StereoPanner', { pan }); m.connect(mg); mg.connect(g.gain); slow.connect(sg); sg.connect(gate.gain); chain(o, g, gate, p, out); [o, m, slow].forEach((x) => x.start()); });
  }
  // Kuralın verdiği karşılık → ses. pan: baykuşun ekrandaki yeri (−1…1)
  function say(e, pan) {
    if (!a || !on) return; const i = e.owl, f = PITCH[i], p = i >= 0 ? pan(i) : 0;
    if (e.you === 'blink') { tick(0, 2100, 0.10); tick(0.24, 1500, 0.08); }
    if (e.they === 'curious' || e.they === 'follow') { hoo(f, 0.05, { rise: 1.3, dur: 0.5, gain: e.they === 'curious' ? 0.24 : 0.17, pan: p }); wings(0.45, 7, 0.07, p, 0.15); }
    if (e.they === 'visiting') { wings(0.02, 8, 0.10, p, 0.14); hoo(f * 0.75, 1.55, { dur: 0.3, gain: 0.17, pan: p * 0.4 }); hoo(f * 0.75, 1.92, { dur: 0.5, gain: 0.2, pan: p * 0.4 }); }
    if (e.they === 'away') { squawk(330, 0, -0.3, 1.3); squawk(262, 0.09, 0.4, 1.0); squawk(392, 0.2, 0.1, 0.7); hiss(0, 0.9, 300, 0.6, 1.3, 0, 0.5, 'lowpass'); for (let k = 0; k < 6; k++) wings(k * 0.035, 10, 0.3, k / 2.5 - 1, 0.10); }
    if (e.they === 'blink') (e.who || []).forEach((k, n) => hoo(PITCH[k], 0.46 + n * 0.2, { dur: 0.34, rise: 0.9, gain: 0.16, pan: pan(k) }));
    if (e.they === 'bored') { yawn(294, 0, 0.4); yawn(220, 0.7, -0.5); }
    if (e.they === 'call') { hoo(f, 0, { dur: 0.3, rise: 1.02, gain: 0.2, pan: p }); hoo(f, 0.36, { dur: 0.55, rise: 1.34, gain: 0.24, pan: p }); }
    if (e.they === 'leave') { hoo(f, 0, { dur: 0.4, rise: 0.8, gain: 0.13, pan: p }); wings(0.3, 7, 0.08, p, 0.14); }
    if (e.they === 'back') wings(0, 8, 0.05, 0.2, 0.15);
    if (e.they === 'night') [2, 5, 4, 3, 0, 1].forEach((k, n) => hoo(PITCH[k], 0.3 + n * 0.32, { dur: 0.5, rise: 0.84, gain: 0.14, pan: (k - 2.5) / 3.5 }));
  }
  function light() { if (!a || !on) return; tick(0, 1800, 0.08); const f = hiss(0.05, 0.7, 400, 0.7, 0.16, 0, 0.3); f.frequency.exponentialRampToValueAtTime(1500, now() + 0.35); }
  function toggle() { on = !on; if (a) out.gain.setTargetAtTime(on ? 0.85 : 0, now(), 0.05); return on; }
  function rest(quiet) { if (a) out.gain.setTargetAtTime(on && !quiet ? 0.85 : 0, now(), 0.15); }
  root.SLOWLIGHT_SOUND = { wake, say, light, toggle, rest, get on() { return on; } };
})(window);
