// Island Derby · KURALLAR — ekran ve ses yok, yalnız tek bir oyuncunun ne yaptığı yazılı.
// Emergence: diziliş, pas düzeni ya da skor burada yazmaz. Hepsi on oyuncu bu kurallara uyunca ortaya çıkar.
(function (root) {
  const PITCH = { x: 2.3, z: 1.2, goal: 0.42 };      // yarı boy, yarı en, kale yarı genişliği
  const SPEED = { run: 0.95, pass: 2.3, shot: 3.1, dribble: 1.25 };
  const len = Math.hypot, clamp = (n, a, b) => Math.max(a, Math.min(b, n));

  // PUANLAR — 100 üzerinden. speed 75 = normal koşu · shot 82 = 100 şutun 82'si kaleyi bulur · kalecide shot = kurtarış oranı
  const pace = (p) => 0.4 + 0.8 * p.speed / 100;

  function createMatch(D, rand = Math.random, ratings = []) {
    const players = [], ball = { x: 0, z: 0, vx: 0, vz: 0 };
    const m = { players, ball, goals: [0, 0], passes: 0, time: 0, rest: 0, last: null, scorer: null, holder: null, held: 0, events: [] };
    for (let team = 0; team < 2; team++) for (let n = 0; n < 5; n++) players.push({ team, n, keeper: n === 0, dir: team ? -1 : 1, x: 0, z: 0, vx: 0, vz: 0, cool: 0, near: false, ...(ratings[team * 5 + n] || { speed: 75, shot: 75 }) });

    // Başlangıç: herkes kendi yarı sahasında RASTGELE bir yerde. Diziliş yok.
    function kickOff() {
      players.forEach((p) => {
        p.x = -p.dir * (p.keeper ? PITCH.x - 0.12 : 0.35 + rand() * 1.5); p.z = p.keeper ? 0 : (rand() * 2 - 1) * (PITCH.z - 0.15);
        p.vx = p.vz = 0; p.cool = 0;
      });
      Object.assign(ball, { x: 0, z: (rand() - 0.5) * 0.4, vx: 0, vz: 0 }); m.last = m.holder = null; m.scorer = null;
    }
    const mates = (p) => players.filter((q) => q.team === p.team && q !== p && !q.keeper);
    const rivals = (p) => players.filter((q) => q.team !== p.team);
    const toBall = (p) => len(ball.x - p.x, ball.z - p.z);

    // KURAL 1 — Topa kim koşar? "everyone": herkes · "nearest": takımında topa en yakın olan
    function runsToBall(p) {
      if (D.chase === 'everyone') return true;
      return mates(p).every((q) => toBall(q) >= toBall(p));
    }
    // KURAL 2 — Takım arkadaşın sana D.space'ten yakınsa ondan uzaklaş.
    function keepSpace(p, want, strength) {
      mates(p).forEach((q) => {
        const dx = p.x - q.x, dz = p.z - q.z, d = len(dx, dz) || 0.01;
        if (d < D.space) { const push = strength * (D.space - d) / D.space; want.x += dx / d * push; want.z += dz / d * push; }
      });
    }
    // KURAL 3 — Topa koşmuyorsan: topa ulaşılır mesafede kal, rakibin dibinden çık.
    function stayUseful(p, want) {
      const d = toBall(p), reach = 1.35;
      if (d > reach) { want.x += (ball.x - p.x) / d * (d - reach); want.z += (ball.z - p.z) / d * (d - reach); }
      want.x += p.dir * (m.last && m.last.team === p.team ? 0.4 : -0.3);   // top bizdeyse ileri, değilse geri
      rivals(p).forEach((q) => { const dx = p.x - q.x, dz = p.z - q.z, r = len(dx, dz) || 0.01; if (r < 0.5) { want.x += dx / r * (0.5 - r); want.z += dz / r * (0.5 - r); } });
    }
    function move(p, dt) {
      const want = { x: 0, z: 0 };
      if (p.keeper) { want.x = (-p.dir * (PITCH.x - 0.12) - p.x) * 4; want.z = (clamp(ball.z, -0.36, 0.36) - p.z) * 4; }
      else if (p.near) {
        const ax = ball.x + ball.vx * 0.22 - p.dir * 0.05 - p.x, az = ball.z + ball.vz * 0.22 - p.z, d = len(ax, az) || 0.01;
        want.x = ax / d * 1.3; want.z = az / d * 1.3; keepSpace(p, want, 0.45);
      } else { keepSpace(p, want, 1.7); stayUseful(p, want); }
      const w = len(want.x, want.z), top = SPEED.run * pace(p) * (p.keeper ? 0.9 : p.near ? 1.08 : 0.92), k = w > 1 ? 1 / w : 1;
      p.vx += (want.x * k * top - p.vx) * Math.min(1, dt * 6); p.vz += (want.z * k * top - p.vz) * Math.min(1, dt * 6);
      p.x = clamp(p.x + p.vx * dt, -PITCH.x + 0.06, PITCH.x - 0.06); p.z = clamp(p.z + p.vz * dt, -PITCH.z + 0.04, PITCH.z - 0.04);
      p.cool = Math.max(0, p.cool - dt);
    }
    function bodies() { // iki beden üst üste binmez
      for (let i = 0; i < players.length; i++) for (let j = i + 1; j < players.length; j++) {
        const a = players[i], b = players[j], dx = b.x - a.x, dz = b.z - a.z, d = len(dx, dz) || 0.01, over = 0.25 - d;
        if (over > 0) { const s = over / 2 / d; if (!a.keeper) { a.x -= dx * s; a.z -= dz * s; } if (!b.keeper) { b.x += dx * s; b.z += dz * s; } }
      }
    }
    // KURAL 4 — Top ayağındaysa: kale yakınsa vur, boşta arkadaş varsa ver, yoksa sür.
    function openness(p, q) { // pas yolunda en yakın rakip ne kadar uzakta?
      const dx = q.x - p.x, dz = q.z - p.z, L = dx * dx + dz * dz || 0.01;
      return Math.min(...rivals(p).map((r) => { const t = clamp(((r.x - p.x) * dx + (r.z - p.z) * dz) / L, 0, 1); return len(p.x + dx * t - r.x, p.z + dz * t - r.z); }));
    }
    function kick(p, x, z, speed, kind) {
      const dx = x - ball.x, dz = z - ball.z, d = len(dx, dz) || 0.01;
      ball.vx = dx / d * speed; ball.vz = dz / d * speed; p.cool = kind === 'dribble' ? 0.16 : 0.45;
      m.last = { team: p.team, p, kind }; if (kind !== 'dribble') { m.events.push(kind); m.holder = null; }
    }
    // KURAL 5 — Topu D.passIn saniyeden uzun tutamazsın: süre dolunca en uygun arkadaşına vermek zorundasın.
    function mustPass(p) { return D.mustPass && !p.keeper && m.holder === p && m.held >= D.passIn; }
    function forcedPass(p) {
      let best = null, score = -9;
      mates(p).forEach((q) => { const d = len(q.x - p.x, q.z - p.z), s = Math.min(openness(p, q), 0.6) * 1.6 + (q.x - p.x) * p.dir * 0.2 - Math.abs(d - 1) * 0.2; if (s > score) { score = s; best = q; } });
      give(p, best);
    }
    function give(p, q) { const d = len(q.x - p.x, q.z - p.z); kick(p, q.x + q.vx * 0.35, q.z + q.vz * 0.35, Math.min(SPEED.shot, SPEED.pass * (0.55 + d * 0.4)), 'pass'); }
    function touch(p) {
      if (p.keeper && m.last && m.last.kind === 'shot' && m.last.team !== p.team && rand() * 100 >= p.shot) { p.cool = 0.5; return; } // kurtaramadı
      if (m.holder !== p) { m.holder = p; m.held = 0; }
      if (m.last && m.last.kind === 'pass' && m.last.team === p.team && m.last.p !== p) { m.passes++; m.events.push('received'); }
      const gx = p.dir * PITCH.x, far = len(gx - p.x, p.z), pressed = Math.min(...rivals(p).map((r) => len(r.x - p.x, r.z - p.z)));
      if (!p.keeper && far < 1.05) {
        const onTarget = rand() * 100 < p.shot, side = rand() < 0.5 ? -1 : 1;   // şut puanı = isabet yüzdesi
        return kick(p, gx, side * (onTarget ? rand() * (PITCH.goal - 0.08) : PITCH.goal + 0.12 + rand() * 0.35), SPEED.shot, 'shot');
      }
      let best = null, score = 0.2;
      mates(p).forEach((q) => { const d = len(q.x - p.x, q.z - p.z), o = openness(p, q); if (d < 0.4 || o < 0.2) return; const s = o + (q.x - p.x) * p.dir * 0.35 - Math.abs(d - 1) * 0.15; if (s > score) { score = s; best = q; } });
      if (best && (p.keeper || pressed < 0.4 || rand() < 0.05)) return give(p, best);
      if (p.keeper) return kick(p, 0, (rand() * 2 - 1) * PITCH.z, SPEED.shot, 'clear');
      kick(p, p.x + p.dir, p.z * 0.6 + (rand() - 0.5) * 0.7, SPEED.dribble, 'dribble');
    }
    function step(dt) {
      m.time += dt; m.events.length = 0;
      if (m.rest > 0) { m.rest -= dt; if (m.rest <= 0) kickOff(); return m; }
      players.forEach((p) => { p.near = !p.keeper && runsToBall(p); });
      players.forEach((p) => move(p, dt)); bodies();
      const drag = Math.exp(-0.95 * dt); ball.vx *= drag; ball.vz *= drag; ball.x += ball.vx * dt; ball.z += ball.vz * dt;
      if (Math.abs(ball.z) > PITCH.z) { ball.z = Math.sign(ball.z) * PITCH.z; ball.vz *= -0.6; }
      if (m.holder) { m.held += dt; if (toBall(m.holder) > 0.6) m.holder = null; else if (mustPass(m.holder)) forcedPass(m.holder); }
      const free = players.filter((p) => p.cool === 0 && toBall(p) < 0.2).sort((a, b) => toBall(a) - toBall(b))[0];
      if (free) touch(free);
      if (Math.abs(ball.x) > PITCH.x) {
        if (Math.abs(ball.z) < PITCH.goal) { const team = ball.x > 0 ? 0 : 1; m.goals[team]++; m.scorer = team; m.rest = 2.4; ball.vx = ball.vz = 0; ball.x = Math.sign(ball.x) * (PITCH.x + 0.12); m.events.push('goal'); }
        else { ball.x = Math.sign(ball.x) * PITCH.x; ball.vx *= -0.6; }
      }
      return m;
    }
    // Ortaya çıkan düzeni ölçer: takım arkadaşları ortalama ne kadar uzak?
    m.apart = () => { let s = 0, n = 0; players.forEach((p) => { if (!p.keeper) mates(p).forEach((q) => { s += len(p.x - q.x, p.z - q.z); n++; }); }); return s / n; };
    m.drop = (x, z) => { if (m.rest > 0) return; Object.assign(ball, { x: clamp(x, -PITCH.x + 0.1, PITCH.x - 0.1), z: clamp(z, -PITCH.z, PITCH.z), vx: 0, vz: 0 }); m.last = m.holder = null; };
    m.reset = () => { m.goals = [0, 0]; m.passes = 0; m.time = 0; m.rest = 0; kickOff(); };
    m.step = step; kickOff(); return m;
  }
  root.DERBY = { createMatch, PITCH };
})(typeof window === 'undefined' ? globalThis : window);
