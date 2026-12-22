// In-class · Asset Based — "Island Derby" (Premise 07 · Emergence)
// Girdi: tek bir kuralı değiştir · Kural: rules.js · Durum: on oyuncu + top · Çıktı: kimsenin yazmadığı bir maç
window.OYUNLAR = window.OYUNLAR || {};
window.OYUNLAR['07'] = {
  key: '07', title: 'Island Derby', sub: 'premise 07 · emergence', premise: 'Emergence',
  premiseText: 'Experience cannot be fully predetermined.', promise: 'Design conditions, not outcomes.',
  caption: '', hint: '1 everyone runs · 2 nearest runs · ← → personal space · P must pass on/off · L lines between teammates · click the pitch to drop the ball · Esc restart',
  anat: ['change one rule', '', '10 players + ball', 'a game nobody wrote'], hot: 1,
  hud: [['RED – BLUE', 'score', 'ghosts'], ['PASSES', 'nPass'], ['TEAMMATES APART', 'apart']],
  // TASARIM AYARLARI — CODE sekmesinde canlı değişir
  design: { chase: 'nearest', space: 1, mustPass: true, passIn: 1, lines: true, speed: 1, sound: true },
  knobs: [
    { key: 'chase', type: 'choice', options: ['everyone', 'nearest'], note: 'topa kim koşar?' },
    { key: 'space', step: 0.1, min: 0, max: 2, note: 'arkadaşından ne kadar uzak dursun' },
    { key: 'mustPass', type: 'bool', note: 'pas verme zorunluluğu' },
    { key: 'passIn', step: 0.5, min: 0.5, max: 3, note: 'sn · topu en fazla bu kadar tutabilir' },
    { key: 'lines', type: 'bool', note: 'takım arkadaşlarını birleştiren çizgiler' },
    { key: 'speed', step: 0.25, min: 0.25, max: 3, note: 'oyunun hızı' },
    { key: 'sound', type: 'bool', note: 'ses açık / kapalı' }],
  code: ['<span class="c">// rules.js · one player, not the team</span>', '<span class="k">function</span> runsToBall(p) {',
    '  <span class="k">if</span> (D.chase === \'everyone\') <span class="k">return true</span>;', '  <span class="k">return</span> mates(p).every(q =&gt;', '    toBall(q) &gt;= toBall(p)); <span class="c">// am I the nearest?</span>', '}',
    '<span class="c">// too close to a teammate? move away</span>', '<span class="k">if</span> (d &lt; D.space) want += away(q);',
    '<span class="c">// held the ball too long? you must pass</span>', '<span class="k">if</span> (D.mustPass &amp;&amp; held &gt;= D.passIn) pass();'],
  tasks: [], question: '',
  overlay: { title: 'Island Derby', text: 'Ten islanders play by themselves. You cannot move anyone. You can only change the rule they all share, then watch a different game appear.', cta: 'KICK OFF' },
  view: { at: [0, 0.4, 0], zoom: 2.4, pitch: 0.92 },
  ownsKeys: true,

  make(ctx) {
    const { THREE, D, C, group } = ctx, $ = (id) => document.getElementById(id), TEAMS = window.DERBY_TEAMS;
    const G = 0.17, SIZE = 0.4, match = window.DERBY.createMatch(D, Math.random, TEAMS.flatMap((t) => t.ratings));
    const dolls = match.players.map((p) => {
      const o = ctx.char(TEAMS[p.team].squad[p.n]), root = new THREE.Group(); root.add(o.root); root.scale.setScalar(SIZE); group.add(root);
      return { p, o, root, step: p.n * 1.3, face: p.dir * Math.PI / 2, kick: 9 };
    });
    // top: ada motorunun deseniyle beyaz-siyah
    const ball = ctx.mesh(new THREE.SphereGeometry(0.115, 16, 12), ctx.toon('paper'), 0, G + 0.115, 0);
    const patch = new THREE.SphereGeometry(0.042, 6, 5), dark = ctx.flat('ink');
    [[0, 1, 0], [0, -1, 0], [1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1]].forEach(([x, y, z]) => { const s = ctx.mesh(patch, dark, x * 0.09, y * 0.09, z * 0.09, false); s.userData.noOutline = true; ball.add(s); });
    group.add(ball);
    const mark = ctx.mesh(new THREE.ConeGeometry(0.09, 0.15, 4), ctx.flat('warm'), 0, 0, 0, false); mark.rotation.x = Math.PI; group.add(mark); // oyuncunun arkasında kalsa da topun yeri belli olsun
    // takım arkadaşlarını birleştiren çizgiler: ortaya çıkan şekli gösterir
    const lineGeo = new THREE.BoxGeometry(1, 0.008, 0.035), lineMat = TEAMS.map((t) => ctx.flat(t.color)), lines = [];
    [0, 1].forEach((team) => { const f = match.players.filter((p) => p.team === team && !p.keeper); f.forEach((a, i) => f.slice(i + 1).forEach((b) => { const o = ctx.mesh(lineGeo, lineMat[team], 0, G + 0.012 + team * 0.004, 0, false); o.userData.noOutline = true; group.add(o); lines.push({ a, b, o }); })); });

    let apart = 0, cheer = 0, hover = null, focus = null, spin = new THREE.Vector3(1, 0, 0);
    const words = { everyone: 'Everyone runs to the ball.', nearest: 'Only the nearest one runs. The others find space.' };
    function say(s) { $('ask').textContent = s; }
    function draw() {
      document.querySelectorAll('#rules [data-chase]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.chase === D.chase)));
      $('space').value = D.space; $('spaceOut').textContent = Number(D.space).toFixed(1); $('linesBtn').setAttribute('aria-pressed', String(!!D.lines));
      $('mustBtn').textContent = D.mustPass ? 'ON' : 'OFF'; $('mustBtn').setAttribute('aria-pressed', String(!!D.mustPass)); $('passIn').value = D.passIn; $('passIn').disabled = !D.mustPass; $('passOut').textContent = Number(D.passIn).toFixed(1) + ' s';
    }
    function setChase(v) { D.chase = v; match.reset(); say(words[v]); // yeni kural, yeni maç
      ctx.flash(0); draw(); ctx.renderTexts(); }
    function setSpace(v) { D.space = Math.round(Math.max(0, Math.min(2, v)) * 10) / 10; say(D.space < 0.3 ? 'Teammates do not mind standing close.' : 'Teammates closer than ' + D.space.toFixed(1) + ' move apart.'); ctx.flash(0); draw(); ctx.renderTexts(); }
    function setPass(on, sec) { D.mustPass = on; D.passIn = Math.round(sec * 2) / 2; say(on ? 'Nobody may keep the ball longer than ' + D.passIn.toFixed(1) + ' seconds.' : 'Players may keep the ball as long as they like.'); ctx.flash(0); draw(); ctx.renderTexts(); }

    // OYUNCU PUANLARI — her sakinin hızı ve isabeti 100 üzerinden; oyun sürerken değişir
    const base = match.players.map((p) => ({ speed: p.speed, shot: p.shot })), rows = [];
    const slider = (label, value, set) => {
      const w = document.createElement('label'), i = document.createElement('input'), o = document.createElement('output');
      i.type = 'range'; i.min = 0; i.max = 100; i.value = value; i.setAttribute('aria-label', label); o.textContent = value;
      i.addEventListener('input', () => { o.textContent = i.value; set(Number(i.value)); }); w.append(i, o); w.show = (v) => { i.value = v; o.textContent = v; }; return w;
    };
    function row(cls, name, a, b, on) { const r = document.createElement('div'), n = document.createElement('b'); r.className = 'pl ' + cls; n.textContent = name; r.append(n, a, b); if (on) { r.addEventListener('pointerenter', () => { focus = on; }); r.addEventListener('pointerleave', () => { focus = null; }); } $('plRows').append(r); }
    $('plRows').replaceChildren();
    const everyone = ['speed', 'shot'].map((k) => slider('All players, ' + k, 75, (v) => { match.players.forEach((p, i) => { if (k === 'shot' && p.keeper) return; p[k] = v; rows[i][k].show(v); }); }));
    row('all', 'ALL', everyone[0], everyone[1]);
    match.players.forEach((p) => {
      const r = { speed: slider(p.name + ' speed', p.speed, (v) => { p.speed = v; }), shot: slider(p.name + (p.keeper ? ' saves' : ' shot accuracy'), p.shot, (v) => { p.shot = v; }) };
      rows.push(r); row(TEAMS[p.team].color + (p.keeper ? ' keeper' : ''), p.name + (p.keeper ? ' (GK)' : ''), r.speed, r.shot, p);
    });
    const openSquad = (on) => { $('squad').hidden = !on; $('squadBtn').setAttribute('aria-pressed', String(on)); if (!on) focus = null; };
    $('squadBtn').addEventListener('click', () => { if (ready()) openSquad($('squad').hidden); });
    $('squadClose').addEventListener('click', () => openSquad(false));
    $('squadReset').addEventListener('click', () => { match.players.forEach((p, i) => { Object.assign(p, base[i]); rows[i].speed.show(p.speed); rows[i].shot.show(p.shot); }); everyone.forEach((s) => s.show(75)); });

    const ready = () => { if ($('pauseGame').getAttribute('aria-pressed') === 'true') return false; ctx.audio(); if (!ctx.isPlaying()) ctx.playing(true); return true; };
    $('rules').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b || !ready()) return; if (b.dataset.chase) setChase(b.dataset.chase); if (b.id === 'mustBtn') setPass(!D.mustPass, D.passIn); if (b.id === 'linesBtn') { D.lines = !D.lines; draw(); } });
    $('space').addEventListener('input', (e) => { if (ready()) setSpace(Number(e.target.value)); });

    $('passIn').addEventListener('input', (e) => { if (ready()) setPass(true, Number(e.target.value)); });

    // ses: top, düdük ve tribün uğultusu; dosya yok
    let hiss = null;
    function sound(kind) {
      const a = D.sound && ctx.isPlaying() && ctx.audio(); if (!a) return; const t = a.currentTime;
      const env = (peak, L, at = 0.005) => { const g = a.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(peak, t + at); g.gain.exponentialRampToValueAtTime(0.0001, t + L); g.connect(a.destination); return g; };
      if (kind === 'pass' || kind === 'shot' || kind === 'clear') { const o = a.createOscillator(); o.frequency.setValueAtTime(kind === 'shot' ? 210 : 170, t); o.frequency.exponentialRampToValueAtTime(60, t + 0.09); o.connect(env(kind === 'shot' ? 0.3 : 0.14, 0.13)); o.start(t); o.stop(t + 0.15); }
      if (kind === 'goal') {
        if (!hiss) { hiss = a.createBuffer(1, a.sampleRate * 1.8, a.sampleRate); const d = hiss.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
        const s = a.createBufferSource(), q = a.createBiquadFilter(); s.buffer = hiss; q.type = 'bandpass'; q.frequency.value = 900; q.Q.value = 0.7; s.connect(q); q.connect(env(0.22, 1.7, 0.25)); s.start(t);
        const o = a.createOscillator(); o.type = 'square'; o.frequency.value = 2100; o.connect(env(0.025, 0.4)); o.start(t); o.stop(t + 0.4);
      }
    }
    function pose(d, t, dt) {
      const p = d.p, v = Math.hypot(p.vx, p.vz), won = match.rest > 0 && match.scorer === p.team, lost = match.rest > 0 && !won;
      d.step += v * dt * 17; d.kick += dt;
      const toward = v > 0.12 ? Math.atan2(p.vx, p.vz) : Math.atan2(match.ball.x - p.x, match.ball.z - p.z);
      let turn = toward - d.face; turn = Math.atan2(Math.sin(turn), Math.cos(turn)); d.face += turn * Math.min(1, dt * 9);
      const hop = won ? Math.abs(Math.sin(t * 8 + p.n)) * 0.22 : Math.abs(Math.sin(d.step)) * 0.045 * Math.min(1, v * 2), k = d.kick < 0.3 ? Math.sin(d.kick / 0.3 * Math.PI) : 0;
      d.root.position.set(p.x, G + hop, p.z);
      d.root.rotation.set(0, won ? t * 5 + p.n : d.face, 0);
      d.o.root.rotation.x = lost ? 0.35 : v * 0.16 - k * 0.45; d.o.root.rotation.z = Math.sin(d.step) * 0.13 * Math.min(1, v * 2);
      d.root.scale.set(SIZE, SIZE * (1 + Math.sin(t * 2 + p.n) * 0.015), SIZE);
    }
    return {
      start() { Object.assign(D, { chase: ctx.DEF.chase, space: ctx.DEF.space, mustPass: ctx.DEF.mustPass, passIn: ctx.DEF.passIn }); match.reset(); say(words[D.chase]); draw(); },
      stop() { openSquad(false); }, begin() { say(words[D.chase]); },
      key(e, down) {
        if (!down || e.ctrlKey || e.metaKey || e.altKey) return false;
        if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); setSpace(D.space + (e.key === 'ArrowRight' ? 0.1 : -0.1)); return true; }
        if (e.repeat) return false;
        if (e.key === '1' || e.key === '2') { setChase(e.key === '1' ? 'everyone' : 'nearest'); return true; }
        if (e.code === 'KeyP') { setPass(!D.mustPass, D.passIn); return true; }
        if (e.code === 'KeyL') { D.lines = !D.lines; draw(); return true; }
        return false;
      },
      pointer(type, e) {
        if (type === 'move' && e.pointerType !== 'touch') { const h = ctx.toLocal(e, G + 0.2); hover = h && match.players.map((p) => [Math.hypot(p.x - h.x, p.z - h.z), p]).sort((a, b) => a[0] - b[0]).filter(([d]) => d < 0.24).map(([, p]) => p)[0] || null; }
        if (type === 'leave') hover = null;
        if (type !== 'down') return; const at = ctx.toLocal(e, G); if (!at) return;
        const { x, z } = window.DERBY.PITCH; if (Math.abs(at.x) < x && Math.abs(at.z) < z) { match.drop(at.x, at.z); say('New ball. Same rule.'); }
      },
      frame(t, dt) {
        const h = Math.min(0.05, dt) * D.speed;
        if (ctx.isPlaying()) for (let left = h; left > 0; left -= 1 / 60) {
          match.step(Math.min(left, 1 / 60));
          match.events.forEach((ev) => { sound(ev); if (ev === 'goal') { cheer = t; say(TEAMS[match.scorer].name + ' scores! Nobody planned that.'); } if (ev !== 'goal' && ev !== 'received' && match.last) { const d = dolls.find((q) => q.p === match.last.p); if (d) d.kick = 0; } });
        }
        dolls.forEach((d) => pose(d, t, h));
        const b = match.ball, sp = Math.hypot(b.vx, b.vz); ball.position.set(b.x, G + 0.115, b.z); mark.position.set(b.x, G + 0.72 + Math.sin(t * 5) * 0.03, b.z);
        if (sp > 0.02) { spin.set(b.vz / sp, 0, -b.vx / sp); ball.rotateOnWorldAxis(spin, sp * h / 0.115); }
        lines.forEach(({ a, b: c, o }) => { const dx = c.x - a.x, dz = c.z - a.z, d = Math.hypot(dx, dz) || 0.01; o.visible = !!D.lines && match.rest <= 0; o.position.x = (a.x + c.x) / 2; o.position.z = (a.z + c.z) / 2; o.scale.x = d; o.rotation.y = -Math.atan2(dz, dx); });
        if (match.rest <= 0) { const now = match.apart(); apart += (now - apart) * Math.min(1, dt * 1.5); }
        ctx.place.s.chars.forEach((ch, i) => { ch.root.position.y = t - cheer < 2.4 && cheer ? Math.abs(Math.sin(t * 9 + i)) * 0.3 : 0; });
        let k = 0; if (match.rest > 0 && cheer) ctx.tag(k++, 'GOAL!', new THREE.Vector3(b.x * 0.86, G + 0.95, b.z), true, 0);
        const who = focus || hover, over = (p, h) => new THREE.Vector3(p.x, G + h, p.z);
        if (who) ctx.tag(k++, who.name + ' · speed ' + who.speed + (who.keeper ? ' · saves ' : ' · shot ') + who.shot, over(who, 0.72), false, 8);
        const left = D.passIn - match.held; // topu tutanın kalan süresi
        if (D.mustPass && match.holder && !match.holder.keeper && match.held > 0.25 && match.rest <= 0) ctx.tag(k++, Math.max(0, left).toFixed(1), over(match.holder, 0.86), left < 0.7, 14);
        ctx.tagsFrom(k);
      },
      view() { const a = ctx.out.clientWidth / Math.max(1, ctx.out.clientHeight), narrow = a < 0.9; const open = !narrow && !$('squad').hidden; // puan penceresi açıkken saha sola kayar
        return { zoom: Math.min(open ? 2.1 : 2.5, 14.8 * a / 5.1), at: narrow ? [0, 0.4, 0.75] : [open ? 1.35 : 0, 0.4, 0.08] };  },
      hud: () => ({ score: match.goals.join(' – '), nPass: match.passes, apart: apart.toFixed(1) }),
      rule: () => (D.chase === 'everyone' ? 'everyone runs' : 'nearest one runs') + ' · ' + Number(D.space).toFixed(1) + ' apart' + (D.mustPass ? ' · pass in ' + Number(D.passIn) + ' s' : ''),
      caption: () => '', status: () => D.chase + ' · space ' + D.space + ' · passes ' + match.passes,
      knob(k) { if (k === 'chase') setChase(D.chase); if (k === 'space') setSpace(D.space); if (k === 'mustPass' || k === 'passIn') setPass(D.mustPass, D.passIn); draw(); }
    };
  }
};
