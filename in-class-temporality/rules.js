// Arka Direğe! · KURALLAR — görüntü ve ses yok. Metre ve saniye. Kale çizgisi z = 0, saha +z yönünde.
// Temporality: birinci turda ortayı sen kaydedersin, ikinci turda o kayıt aynı saatle yeniden oynar ve sen ona yetişirsin.
(function (root) {
  const DESIGN = {
    corner: { x: 14.1, z: 0.45 },          // topun vurulduğu yer
    spawn: { x: -0.3, z: 13.4 },           // forvetin başladığı yer
    aim: { x: [-6.5, 6], z: [1.8, 10] },   // ortanın düşebileceği bölge
    goal: { half: 2.5, height: 2.1 },
    hang: [1.1, 2.1],                      // topun havada kalma süresi. Hemen bırakırsan kısa, basılı tutarsan uzun
    chargeSeconds: 1.1,                    // basılı tutunca en kısadan en uzuna bu sürede çıkar
    gravity: 9.8, bounce: 0.5, after: 0.95, // sektikten sonra bu kadar daha oynanır
    runSpeed: 7.4, runAccel: 26,           // forvet
    reach: 1.2, reachHeight: 2.35,         // topa yetişme mesafesi ve en yüksek kafa
    early: 0.22,                           // vuruşa bu kadar erken basarsan sayılır, ama vuruş zayıf olur
    marker: { x: 2.4, z: 4.3, react: 0.55, speed: 4.9, reach: 0.8 }, // savunmacı: zaman ona da çalışır
    rewindSpeed: 2.3,                      // geri sarma hızı
    aheadStep: 0.1, aheadMax: 0.4          // her golden sonra geçmişin bu kadar erken vurur
  };
  const D = DESIGN, clamp = (n, a, b) => Math.max(a, Math.min(b, n)), mix = (a, b, k) => a + (b - a) * k, dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

  // KAYIT — ortanın yolu zaman damgasıyla bir kez saklanır. İki tur da aynı örnekleri okur.
  function record(aim, hang) {
    const samples = [], end = hang + D.after, v = D.gravity * hang / 2, A = D.corner, dx = aim.x - A.x, dz = aim.z - A.z, hop = hang * D.bounce;
    for (let t = 0; t <= end + 1e-6; t += 1 / 120) {
      const p = Math.min(1, t / hang), curl = Math.sin(Math.PI * p) * 0.09, late = Math.max(0, t - hang), roll = 1 - Math.exp(-late * 1.5), u = late % hop;
      const y = t <= hang ? v * t - D.gravity * t * t / 2 : (v * D.bounce * u - D.gravity * u * u / 2) * (late < hop ? 1 : 0.35);
      samples.push({ t, x: A.x + dx * p - dz * curl + dx / hang * roll * 0.32, y: 0.11 + Math.max(0, y), z: A.z + dz * p + dx * -curl * 0.9 + dz / hang * roll * 0.32 });
    }
    return { aim: { ...aim }, hang, end, samples, lastRun: null };
  }
  // GEÇMİŞİ OKU — kaydın o andaki yeri. Araya gecikme eklersen geçmiş geç kalır.
  function ballAt(rec, clock) {
    const f = clamp(clock / rec.end, 0, 1) * (rec.samples.length - 1), i = Math.min(rec.samples.length - 2, Math.floor(f)), a = rec.samples[i], b = rec.samples[i + 1], k = f - i;
    return { x: mix(a.x, b.x, k), y: mix(a.y, b.y, k), z: mix(a.z, b.z, k) };
  }

  // TOP ŞU AN NEREDE? — vuruştan önce geçmişin yolunda, vuruştan sonra senin yolunda
  function ballNow(s) { const q = s.shot; if (q && s.clock >= q.clock) { const k = clamp((s.clock - q.clock) / q.seconds, 0, 1); return { x: mix(q.from.x, q.to.x, k), y: mix(q.from.y, q.to.y, k) + Math.sin(Math.PI * k) * 0.18, z: mix(q.from.z, q.to.z, k) }; } return s.rec ? ballAt(s.rec, Math.max(0, s.clock)) : { x: D.corner.x, y: 0.11, z: D.corner.z }; }
  const newMatch = () => ({ phase: 'ready', aim: { x: -3, z: 3.4 }, charge: 0, charging: false, rec: null, clock: 0, step: 0, goals: 0, tries: 0, streak: 0, runner: null, marker: null, wish: -1, shot: null, result: '', run: [], events: [] });
  const say = (s, type, data = {}) => s.events.push({ type, ...data });
  // GEÇMİŞİN ÖNE GEÇMESİ — her golden sonra kayıt senden biraz daha önce başlar
  const aheadOf = (s) => Math.min(D.aheadMax, s.streak * D.aheadStep);
  const hangOf = (s) => mix(D.hang[0], D.hang[1], 0.5 - 0.5 * Math.cos(Math.PI * s.charge)); // basılı tutunca iner çıkar

  // SÜRE = ALAN — bu havada kalma süresinde forvet ve savunmacı nereye kadar yetişir?
  const zones = (hang, ahead = 0) => ({ you: Math.max(0.6, D.runSpeed * (hang - ahead - 0.3) + D.reach * 0.6), marker: Math.max(0.4, D.marker.speed * (hang - D.marker.react - 0.08) + D.marker.reach * 0.6) });
  function aimAt(s, x, z) { if (s.phase === 'ready') s.phase = 'aim'; if (s.phase !== 'aim') return; s.aim = { x: clamp(x, ...D.aim.x), z: clamp(z, ...D.aim.z) }; }
  function hold(s) { if (s.phase === 'ready') s.phase = 'aim'; if (s.phase === 'aim' && !s.charging) { s.charging = true; s.charge = 0; } }
  // BİRİNCİ TUR — bırakınca vuruş: saat 0 burada başlar. Nişan alırken geçen süre hiçbir yere eklenmez.
  function release(s) { if (s.phase !== 'aim' || !s.charging) return; s.charging = false; s.rec = record(s.aim, hangOf(s)); s.streak = 0; s.clock = -0.12; s.phase = 'cross'; say(s, 'kick', { first: true }); }

  // İKİNCİ TURA HAZIRLIK — zaman durur. Geçmiş, öne geçtiği kadar ileride asılı kalır.
  function freeze(s) { s.phase = 'frozen'; s.clock = aheadOf(s); s.step = 0; s.wish = -1; s.shot = null; s.result = ''; s.run = []; s.runner = { ...D.spawn, vx: 0, vz: 0 }; s.marker = { x: D.marker.x, z: D.marker.z, vx: 0, vz: 0 }; }
  // İLK ADIM — şimdiki sen kıpırdadığın anda geçmişteki sen de vurur. Önceden koşmak yok.
  function begin(s) { if (s.phase !== 'frozen') return; s.phase = 'run'; s.tries++; say(s, 'kick', { first: false }); }

  function reachable(s, who, reach, height) { const b = ballAt(s.rec, s.clock); return s.clock > s.rec.hang * 0.45 && b.y <= height && dist(b, who) <= reach; }
  // VURUŞ — geçmişten gelen top ile şimdiki sen aynı anda aynı yerde misiniz?
  function strike(s) {
    if (s.phase === 'frozen') begin(s); if (s.phase !== 'run') return;
    if (reachable(s, s.runner, D.reach, D.reachHeight)) shoot(s); else { s.wish = s.step + D.early; say(s, 'swing'); }
  }
  function shoot(s) {
    const b = ballAt(s.rec, s.clock), away = dist(b, s.runner), good = 1 - clamp((away - 0.3) / (D.reach - 0.3), 0, 1), kind = b.y > 1.25 ? 'head' : b.y > 0.45 ? 'volley' : 'foot';
    const result = good < 0.1 ? 'over' : good < 0.3 ? 'save' : good < 0.36 ? 'post' : 'goal', side = b.x > 0 ? -1 : 1;
    const to = { goal: { x: side * mix(1.5, 2.15, good), y: kind === 'head' ? 0.7 : mix(1.5, 0.5, good), z: -0.9 }, save: { x: side * 0.9, y: 0.9, z: 0.55 }, post: { x: side * 2.5, y: 0.9, z: 0.05 }, over: { x: side * 1.2, y: 3.4, z: -3 } }[result];
    s.shot = { from: b, to, kind, good, result, side, at: s.step, clock: s.clock, seconds: Math.hypot(b.x - to.x, b.z - to.z) / mix(15, 23, good) }; s.phase = 'shot'; say(s, 'shot', { kind, good, result });
  }
  function finish(s, result) { s.result = result; s.phase = 'result'; s.rec.lastRun = s.run.slice(); if (result === 'goal') { s.goals++; s.streak++; } say(s, 'result', { result }); }

  function advance(s, dt, wx = 0, wz = 0) {
    if (s.phase === 'aim' && s.charging) s.charge += dt / D.chargeSeconds;
    if (s.phase === 'cross') { s.clock += dt; if (s.clock >= s.rec.end) { s.clock = s.rec.end; s.phase = 'landed'; s.wait = 0.5; say(s, 'landed'); } }
    if (s.phase === 'landed') { s.wait -= dt; if (s.wait <= 0) rewind(s); }
    // GERİ SARMA — saat geriye yürür, kayıt tersten okunur; ta ki geçmiş başlayacağı ana gelene kadar
    if (s.phase === 'rewind') { s.clock -= dt * D.rewindSpeed; if (s.shot && s.clock < s.shot.clock) s.shot = null; if (s.run.length && s.runner) { const e = s.run[clamp(Math.round((s.clock - s.run[0].t) * 60), 0, s.run.length - 1)]; Object.assign(s.runner, { x: e.x, z: e.z, vx: -e.vx, vz: -e.vz }); Object.assign(s.marker, { x: e.mx, z: e.mz, vx: 0, vz: 0 }); } if (s.clock <= aheadOf(s)) freeze(s); }
    if (s.phase === 'result') s.clock += dt;
    if (s.phase === 'frozen' && Math.hypot(wx, wz) > 0.2) begin(s);
    if (s.phase === 'run') {
      s.step += dt; s.clock += dt; const r = s.runner, m = s.marker, L = Math.hypot(wx, wz), k = L > 1 ? 1 / L : 1, tx = wx * k * D.runSpeed, tz = wz * k * D.runSpeed, d = Math.hypot(tx - r.vx, tz - r.vz), a = Math.min(1, D.runAccel * dt / Math.max(d, 1e-6));
      r.vx += (tx - r.vx) * a; r.vz += (tz - r.vz) * a; r.x = clamp(r.x + r.vx * dt, -13.5, 13.5); r.z = clamp(r.z + r.vz * dt, 0.5, 17); 
      // savunmacı: ortayı görünce düşeceği yere koşar
      const g = { x: s.rec.aim.x + 0.4, z: s.rec.aim.z - 0.4 }, q = dist(g, m), go = s.clock > D.marker.react && q > 0.25 ? Math.min(D.marker.speed, q / Math.max(dt, 1e-6)) : 0; m.vx += ((g.x - m.x) / (q || 1) * go - m.vx) * Math.min(1, dt * 9); m.vz += ((g.z - m.z) / (q || 1) * go - m.vz) * Math.min(1, dt * 9); m.x += m.vx * dt; m.z += m.vz * dt; const gap = dist(m, r); if (gap < 0.62) { const k = (0.62 - gap) / (gap || 1); m.x += (m.x - r.x) * k; m.z += (m.z - r.z) * k; } s.run.push({ t: s.clock, x: r.x, z: r.z, vx: r.vx, vz: r.vz, mx: m.x, mz: m.z });
      if (s.wish >= s.step && reachable(s, r, D.reach, D.reachHeight)) return shoot(s);
      if (s.clock > s.rec.hang - 0.02 && reachable(s, m, D.marker.reach, 2.1) && dist(ballAt(s.rec, s.clock), r) > 0.55) return finish(s, 'cleared');
      if (s.clock >= s.rec.end) finish(s, 'miss');
    }
    if (s.phase === 'shot') { s.step += dt; s.clock += dt; if (s.step >= s.shot.at + s.shot.seconds) finish(s, s.shot.result); }
  }
  function rewind(s) { if (!s.rec) return; s.phase = 'rewind'; s.clock = Math.min(s.clock, s.rec.end, s.shot ? s.shot.clock + s.shot.seconds : 99); say(s, 'rewind'); }
  const again = (s) => { if (s.phase === 'result') rewind(s); }; // aynı orta: gol attıysan geçmişin bu kez daha erken vurur
  function newCross(s) { const keep = { goals: s.goals, tries: s.tries, aim: s.aim }; Object.assign(s, newMatch(), keep, { phase: 'aim' }); }

  root.ARKADIREK = { DESIGN, newMatch, record, ballAt, ballNow, rewind, aheadOf, hangOf, zones, aimAt, hold, release, freeze, begin, strike, advance, again, newCross, dist };
})(typeof window === 'undefined' ? globalThis : window);
