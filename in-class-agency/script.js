// In-class · Agency — "Wake the Band". Key Orchestra'nın (IMA Lab 01, Mert Seven) kural değişikliği.
// Orijinalde hangi tuşun kimi çaldıracağına sistem karar verir. Burada bunu oyuncu seçer.
// Girdi: tuş + seçilen müzisyen · Kural: ruleFor(key), give(key, m) · Durum: m.mine · Çıktı: uyanır, zıplar, çalar
window.OYUNLAR = window.OYUNLAR || {};
window.OYUNLAR['01'] = {
  key: '01', title: 'Wake the Band', sub: 'premise 01 · agency', premise: 'Agency',
  premiseText: 'The user is not a spectator; their actions change the system.', promise: 'Participation can be designed.',
  source: 'Key Orchestra, IMA Lab 01',
  caption: '', hint: 'key + click a musician = that key is theirs · press the key again to play · Space: who decides? · Esc: restart',
  anat: ['key + musician', '', 'who has which key', 'wake + jump + note'], hot: 1,
  hud: [['WHO DECIDES', 'who'], ['AWAKE', 'nAwake'], ['PLAYED', 'nNotes', 'ghosts']],

  // 1) TASARIM AYARLARI — CODE sekmesinde canlı değişir
  design: { who: 'me', perKey: 1, ring: 1, sound: true },
  knobs: [
    { key: 'who', type: 'choice', options: ['me', 'system'], note: 'me: oyuncu seçer · system: biz' },
    { key: 'perKey', step: 1, min: 1, max: 4, note: 'bir tuş en çok kaç müzisyen uyandırır' },
    { key: 'ring', step: 0.25, min: 0.25, max: 3, note: 'notanın ne kadar uzun çınladığı' },
    { key: 'sound', type: 'bool', note: 'ses açık / kapalı' }],
  code: ['<span class="c">// 3) RULE: who answers this key?</span>', '<span class="k">function</span> ruleFor(key) {',
    '  <span class="k">if</span> (DESIGN.who === \'system\')', '    <span class="k">return</span> band.filter(m =&gt; m.fixed === key); <span class="c">// we decided</span>',
    '  <span class="k">return</span> band.filter(m =&gt; m.mine === key);    <span class="c">// you decided</span>', '}',
    '<span class="c">// the participant writes the rule while playing</span>', '<span class="k">function</span> give(key, m) { m.mine = key; }'],
  tasks: [], question: '',
  overlay: { title: 'Wake the Band', text: 'Twelve musicians are asleep and your keys do nothing yet. Press a key, then click the musician it should wake. You decide who plays what.', cta: 'START' },
  view: { at: [0, 0.55, 0.2], zoom: 2.9, pitch: 0.92 },
  ownsKeys: true,

  make(ctx) {
    const { THREE, D, C, group } = ctx, $ = (id) => document.getElementById(id);

    // 2) KİMLER VAR — sistemin verdiği karar: dört aile, on iki ses. Oyuncu bunu değiştiremez.
    const FAM = {
      bells:   { id: 'char.band.bells',   name: 'bell',   col: 'warm',  shape: 'ball' },
      brass:   { id: 'char.band.brass',   name: 'tuba',   col: 'hot',   shape: 'ring' },
      strings: { id: 'char.band.strings', name: 'string', col: 'cool',  shape: 'cone' },
      drums:   { id: 'char.band.drums',   name: 'drum',   col: 'green', shape: 'cube' }
    };
    // aile, nota adı, frekans, "system" modunda sahip olduğu sabit tuş
    const CAST = [
      ['brass', 'do', 130.8, 'Q'], ['brass', 'sol', 196, 'W'], ['brass', 'la', 220, 'E'], ['bells', 'sol', 784, 'R'], ['bells', 'la', 880, 'T'], ['bells', 'do', 1046.5, 'Y'],
      ['drums', 'boom', 0, 'A'], ['drums', 'tak', 0, 'S'], ['drums', 'tss', 0, 'D'], ['strings', 'do', 261.6, 'F'], ['strings', 're', 293.7, 'G'], ['strings', 'mi', 329.6, 'H']
    ];
    const PADS = ['Q', 'W', 'E', 'R', 'T', 'Y', 'A', 'S', 'D', 'F', 'G', 'H']; // ekrandaki tuşlar; klavyedeki diğer harf ve rakamlar da çalışır

    const TOP = 0.35, SIZE = 0.6;
    const GEO = { ball: new THREE.SphereGeometry(0.09, 12, 8), ring: new THREE.TorusGeometry(0.08, 0.032, 8, 18), cone: new THREE.ConeGeometry(0.09, 0.17, 4), cube: new THREE.BoxGeometry(0.14, 0.14, 0.14) };
    const capGeo = new THREE.BoxGeometry(0.34, 0.3, 0.05), topGeo = new THREE.PlaneGeometry(0.3, 0.26), lightGeo = new THREE.CircleGeometry(0.28, 28);
    const letters = {};
    function letterTex(ch) {
      if (letters[ch]) return letters[ch];
      const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d');
      x.fillStyle = ch ? C.paper : C.mid; x.fillRect(0, 0, 64, 64); x.fillStyle = C.ink; x.font = 'bold 48px monospace'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(ch, 32, 35);
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.magFilter = THREE.NearestFilter; return (letters[ch] = t);
    }
    const proto = {}; Object.keys(FAM).forEach((f) => { proto[f] = ctx.char(FAM[f].id); });
    const band = CAST.map(([fam, name, freq, fixed], i) => {
      const r = i < 6 ? 0 : 1, c = i % 6, x = (c - 2.5) * 0.54 + (c > 2 ? 0.08 : -0.08), z = r ? 0.5 : -0.56;
      const cap = new THREE.Group(); cap.position.set(x, TOP + 0.1, z + 0.31); cap.rotation.x = -0.75;
      cap.add(ctx.mesh(capGeo, ctx.toon('paper'), 0, 0, 0));
      const plate = ctx.mesh(topGeo, ctx.flat('#ffffff', { map: letterTex('') }), 0, 0, 0.03, false); plate.userData.noOutline = true; cap.add(plate);
      const light = ctx.mesh(lightGeo, ctx.flat(FAM[fam].col), x, TOP + 0.012, z, false); light.rotation.x = -Math.PI / 2; light.userData.noOutline = true; light.scale.setScalar(0.001);
      const doll = proto[fam].root.clone(); doll.position.set(x, TOP, z);
      const note = ctx.mesh(GEO[FAM[fam].shape], ctx.flat(FAM[fam].col), 0, 0, 0, false); note.visible = false;
      group.add(cap, light, doll, note);
      return { i, fam, name, freq, fixed, mine: null, x, z, cap, plate, light, doll, note, start: -9, up: 0, shown: null, phase: i * 1.7 };
    });
    const conductor = ctx.place.s.chars[0], stand = conductor && conductor.root.parent, standWas = stand && stand.position.clone();

    let nowT = 0, notes = 0, armed = null, picked = null, hover = null;

    // 3) KURAL — bu tuşa kim cevap verir?
    function ruleFor(key) {
      if (D.who === 'system') return band.filter((m) => m.fixed === key); // sistem karar verdi
      return band.filter((m) => m.mine === key);                          // oyuncu karar verdi
    }
    // Oyuncu kuralı oynarken yazar: bu tuş artık bu müzisyenin.
    function give(key, m) {
      const before = m.mine, there = ruleFor(key).filter((o) => o !== m);
      m.mine = key;
      let note = '';
      if (there.length >= D.perKey) {                    // tuş doluysa yerini verir
        const out = there[0];
        out.mine = D.perKey === 1 ? before : null;       // m uyanıksa iki müzisyen tuş değiştirir, uyuyorsa diğeri uykuya döner
        note = out.mine ? ' ' + label(out) + ' moved to ' + out.mine + '.' : ' ' + label(out) + ' went back to sleep.';
      }
      armed = picked = null;
      play(m); say(key + ' now plays ' + label(m) + '.' + note);
      ctx.flash(1); ctx.bump('nAwake'); drawPads();
    }
    const keyOf = (m) => (D.who === 'system' ? m.fixed : m.mine);
    const label = (m) => FAM[m.fam].name + ' ' + m.name;

    // 4) GİRDİ — tuş (klavye ya da ekrandaki düğme) ve müzisyene tıklama
    function press(key) {
      if (D.who === 'me' && picked) return give(key, picked);
      const who = ruleFor(key);
      if (who.length) { armed = null; who.forEach(play); say(key + ' → ' + who.map(label).join(' + ') + (D.who === 'me' ? '. Your choice.' : '. The system’s choice.')); }
      else if (D.who === 'me') { armed = key; say(key + ' is empty. Click the musician it should wake.'); }
      else say('The system gave ' + key + ' to nobody. Press Space to decide yourself.');
      drawPads();
    }
    function tap(m) {
      if (D.who === 'system') { play(m); return say('The system tied this one to ' + m.fixed + '. Press Space to decide yourself.'); }
      if (armed) return give(armed, m);
      picked = picked === m ? null : m;
      say(picked ? 'Now press the key that should play ' + label(m) + '.' : ''); drawPads();
    }
    function setWho(w) { D.who = w; armed = picked = null; say(w === 'me' ? 'Your turn. You decide which key wakes whom.' : 'Now the system decides. Every key is already taken.'); drawPads(); ctx.renderTexts(); }

    // 5) ÇIKTI — ses, hareket, ekrandaki tuşlar
    function play(m) { m.start = nowT; notes++; sound(m); ctx.flash(3); }
    let bus = null, hiss = null;
    function sound(m) {
      const a = D.sound && ctx.audio(); if (!a) return;
      if (!bus) {
        bus = a.createDynamicsCompressor(); bus.connect(a.destination);
        hiss = a.createBuffer(1, a.sampleRate * 0.4, a.sampleRate); const d = hiss.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      }
      const t = a.currentTime + 0.01, pan = a.createStereoPanner(); pan.pan.value = m.x / 2; pan.connect(bus);
      const env = (peak, len, attack = 0.006) => { const g = a.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(peak, t + attack); g.gain.exponentialRampToValueAtTime(0.0001, t + len); g.connect(pan); return g; };
      const osc = (type, f, to, len) => { const o = a.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); o.connect(to); o.start(t); o.stop(t + len + 0.05); return o; };
      const air = (type, f, to, len) => { const s = a.createBufferSource(), q = a.createBiquadFilter(); s.buffer = hiss; q.type = type; q.frequency.value = f; s.connect(q); q.connect(to); s.start(t); s.stop(t + len); };
      if (m.fam === 'bells') { const L = 1.4 * D.ring; osc('sine', m.freq, env(0.2, L), L); osc('sine', m.freq * 2.76, env(0.06, L * 0.3), L * 0.3); }
      if (m.fam === 'brass') { const L = 0.7 * D.ring, q = a.createBiquadFilter(); q.type = 'lowpass'; q.frequency.setValueAtTime(280, t); q.frequency.linearRampToValueAtTime(1100, t + 0.07); q.frequency.linearRampToValueAtTime(380, t + L); q.connect(env(0.3, L, 0.03)); osc('sawtooth', m.freq, q, L); }
      if (m.fam === 'strings') { const L = 0.9 * D.ring, g = env(0.24, L, 0.02); osc('triangle', m.freq, g, L); osc('triangle', m.freq * 2.003, env(0.07, L * 0.6, 0.02), L); }
      if (m.name === 'boom') osc('sine', 150, env(0.7, 0.35), 0.35).frequency.exponentialRampToValueAtTime(46, t + 0.14);
      if (m.name === 'tak') { air('highpass', 1200, env(0.3, 0.18), 0.2); osc('triangle', 190, env(0.25, 0.1), 0.1); }
      if (m.name === 'tss') air('highpass', 7000, env(0.22, 0.09), 0.1);
    }
    function say(s) { $('ask').textContent = s || (D.who === 'me' ? 'Press a key, or click a musician.' : 'Press Q–Y or A–H.'); }
    function drawPads() {
      const extra = [...new Set(band.map((m) => m.mine).concat(armed))].filter((k) => k && !PADS.includes(k) && D.who === 'me').sort();
      const list = PADS.concat(extra), el = $('padKeys');
      if (el.dataset.list !== list.join('')) {
        el.dataset.list = list.join(''); el.replaceChildren(...list.map((k) => {
          const b = document.createElement('button'); b.type = 'button'; b.dataset.k = k; b.innerHTML = '<b>' + k + '</b><span></span>'; return b;
        }));
      }
      [...el.children].forEach((b) => {
        const who = ruleFor(b.dataset.k), one = who[0];
        b.className = (armed === b.dataset.k ? 'armed ' : '') + (one ? 'has' : '') + (picked && !one ? ' wait' : '');
        b.style.setProperty('--fam', one ? C[FAM[one.fam].col] || '' : 'transparent');
        b.lastChild.textContent = one ? (who.length > 1 ? who.length + ' players' : one.name) : '';
        b.setAttribute('aria-label', b.dataset.k + ', ' + (one ? who.map(label).join(' and ') : 'empty'));
      });
      $('whoBtn').textContent = D.who === 'me' ? 'YOU DECIDE' : 'SYSTEM DECIDES'; $('whoBtn').setAttribute('aria-pressed', String(D.who === 'system'));
    }
    const ready = () => { if ($('pauseGame').getAttribute('aria-pressed') === 'true') return false; ctx.audio(); if (!ctx.isPlaying()) ctx.playing(true); return true; };
    $('pads').addEventListener('mousedown', (e) => e.preventDefault()); // odak sahnede kalsın, boşluk tuşu düğmeye basmasın
    $('padKeys').addEventListener('pointerdown', (e) => { const b = e.target.closest('button'); if (b && ready()) { press(b.dataset.k); b.classList.add('down'); setTimeout(() => b.classList.remove('down'), 120); } });
    $('padKeys').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b && e.detail === 0 && ready()) press(b.dataset.k); });
    $('whoBtn').addEventListener('click', () => { if (ready()) setWho(D.who === 'me' ? 'system' : 'me'); });

    // tıklanan noktaya ekranda en yakın müzisyen
    const p3 = new THREE.Vector3();
    function under(e) {
      const r = ctx.out.getBoundingClientRect(); let best = null, bd = Math.max(26, r.height * 0.075);
      band.forEach((m) => [0.02, 0.3, 0.55].forEach((h) => {
        p3.copy(ctx.world(new THREE.Vector3(m.x, TOP + h, m.z + (h < 0.1 ? 0.3 : 0)))).project(ctx.cam);
        const d = Math.hypot((p3.x * 0.5 + 0.5) * r.width - (e.clientX - r.left), (-p3.y * 0.5 + 0.5) * r.height - (e.clientY - r.top));
        if (d < bd) { bd = d; best = m; }
      }));
      return best;
    }

    // hareket: uykuda öne eğik ve kısa; uyanınca doğrulur; çalınca çömelir, fırlar, yaylanır
    const springy = (u, amp, k = 9, w = 18) => 1 - amp * Math.exp(-u * k) * Math.cos(u * w);
    function hop(u) {
      if (u < 0) return { sy: 1, y: 0, lean: 0 };
      if (u < 0.05) return { sy: 1 - 5 * u, y: 0, lean: -3 * u };
      if (u < 0.16) { const k = (u - 0.05) / 0.11; return { sy: 0.75 + 0.5 * k, y: 0.2 * Math.sin(k * Math.PI / 2), lean: -0.15 + 0.25 * k }; }
      if (u < 0.4) { const k = (u - 0.16) / 0.24; return { sy: 1.25 - 0.15 * k, y: 0.2 * (1 - k * k), lean: 0.1 * (1 - k) }; }
      return { sy: springy(u - 0.4, 0.2), y: 0, lean: 0 };
    }
    function pose(m, t, dt) {
      const key = keyOf(m); let u = t - m.start; if (u < 0 || u > 1.6) u = -1;
      m.up += ((key ? 1 : 0) - m.up) * Math.min(1, dt * 9);
      if (m.shown !== (key || '')) { m.shown = key || ''; m.plate.material.map = letterTex(m.shown); m.plate.material.needsUpdate = true; }
      const b = hop(u), asleep = 1 - m.up, breath = Math.sin(t * (key ? 2.4 : 1.1) + m.phase) * (key ? 0.02 : 0.035);
      const want = m === picked ? 0.1 + Math.abs(Math.sin(t * 5)) * 0.05 : armed && (m === hover || !key) ? Math.abs(Math.sin(t * 4 + m.i * 0.4)) * 0.03 : 0;
      const sy = b.sy * (1 - 0.2 * asleep) + breath, sx = 1 / Math.sqrt(Math.max(0.4, b.sy)), big = SIZE * (m === hover ? 1.06 : 1);
      m.doll.scale.set(big * sx, big * sy, big * sx);
      m.doll.position.y = TOP + b.y + want;
      m.doll.rotation.set(b.lean + asleep * 0.42, asleep * 0.5 * (m.i % 2 ? 1 : -1) + (u >= 0 && u < 0.5 ? Math.sin(u * 30) * 0.1 : 0), asleep * 0.12 * (m.i % 2 ? 1 : -1));
      m.light.scale.setScalar(Math.max(0.001, m.up * (1 + (u >= 0 && u < 0.4 ? 0.25 * (1 - u / 0.4) : 0))));
      m.cap.position.y = TOP + 0.1 - (u >= 0 && u < 0.6 ? 0.04 * Math.exp(-u * 6) * Math.cos(u * 22) : 0);
      const nu = u - 0.08; m.note.visible = nu > 0 && nu < 0.9;
      if (m.note.visible) {
        const e = 1 - (1 - nu / 0.9) ** 3;
        m.note.position.set(m.x + Math.sin(nu * 5 + m.phase) * 0.08, TOP + 0.7 + e * 0.6, m.z);
        m.note.scale.setScalar(springy(nu, 1, 7, 14) * Math.min(1, (0.9 - nu) * 3) * 1.3); m.note.rotation.set(nu * 4, nu * 6, 0);
      }
      return u >= 0 && u < 0.6;
    }

    return {
      start() {
        ctx.hide(1, 3, 4, 5, 6, 7, 9, 10, 11, 12); // sahnenin direkleri, çatısı ve dört sabit bebeği
        if (stand) { stand.position.set(-1.78, 0.02, 1.1); stand.scale.setScalar(0.6); }
        band.forEach((m) => { m.mine = null; m.start = -9; m.up = 0; });
        armed = picked = hover = null; notes = 0; D.who = ctx.DEF.who; say(''); drawPads();
      },
      stop() { if (stand) { stand.position.copy(standWas); stand.scale.setScalar(1); } band.forEach((m) => { m.note.visible = false; }); ctx.out.style.cursor = ''; },
      begin() { if (!armed) say(''); },
      key(e, down) {
        if (!down || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return false;
        if (e.code === 'Space') { e.preventDefault(); setWho(D.who === 'me' ? 'system' : 'me'); return true; }
        const k = /^(?:Key([A-Z])|Digit(\d))$/.exec(e.code); if (!k) return false; // e.code klavye düzeninden bağımsızdır
        e.preventDefault(); press(k[1] || k[2]); return true;
      },
      pointer(type, e) {
        if (type === 'move') { hover = e.pointerType === 'touch' ? null : under(e); ctx.out.style.cursor = hover ? 'pointer' : ''; }
        if (type === 'leave') hover = null;
        if (type === 'down') { const m = under(e); if (m) tap(m); else if (picked || armed) { picked = armed = null; say(''); drawPads(); } }
      },
      frame(t, dt) {
        nowT = t; let k = 0, busy = false;
        band.forEach((m) => {
          const on = pose(m, t, dt), key = keyOf(m); busy = busy || on;
          const at = new THREE.Vector3(m.x, TOP + (key ? 0.95 : 0.72), m.z);
          if (m === picked) ctx.tag(k++, 'WHICH KEY?', at, true, 4);
          else if (on) ctx.tag(k++, key + ' · ' + m.name, at, true, 0);
          else if (m === hover) ctx.tag(k++, (armed ? 'give ' + armed + ' to ' : '') + label(m), at, false, 4);
          else if (!key) ctx.tag(k++, 'zZ'.slice(0, 1 + Math.floor((t * 0.8 + m.phase) % 2)), at, false, ((t * 7 + m.i * 5) % 12), 'zz');
        });
        ctx.tagsFrom(k);
        if (conductor) ctx.animChar(conductor, t * (busy ? 2.5 : 1));
      },
      view() { const a = ctx.out.clientWidth / Math.max(1, ctx.out.clientHeight), narrow = a < 0.9; if (stand) stand.visible = !narrow; return { zoom: Math.min(2.95, 14.8 * a / 3.45), at: narrow ? [0, 0.55, 0.12] : [0, 0.55, 0.46] }; },
      hud: () => ({ who: D.who === 'me' ? 'YOU' : 'SYSTEM', nAwake: band.filter(keyOf).length + '/12', nNotes: notes }),
      rule: () => (D.who === 'me' ? 'key → the musician you chose' : 'key → the musician we chose'),
      caption: () => '',
      status: () => 'who: ' + D.who + ' · awake: ' + band.filter(keyOf).length + ' · notes: ' + notes,
      knob(k) { if (k === 'who') setWho(D.who); if (k === 'perKey') drawPads(); }
    };
  }
};
