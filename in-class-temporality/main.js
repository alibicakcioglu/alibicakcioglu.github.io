// Arka Direğe! · AKIŞ — girdi → kural (rules.js) → görüntü (view.js) ve ses (sound.js). Yazılar TR / EN.
import { createView } from './view.js?v=4';

const K = window.ARKADIREK, D = K.DESIGN, sound = window.ARKADIREK_SOUND, $ = (id) => document.getElementById(id), all = (q) => [...document.querySelectorAll(q)];
const still = matchMedia('(prefers-reduced-motion: reduce)'), touchy = matchMedia('(pointer: coarse)').matches; document.body.classList.toggle('touch', touchy);
let s = K.newMatch(), view = null, last = 0, slow = 0, frames = 0, shown = '', lang = 'tr', scale = 1, stepPh = 0; try { lang = localStorage.getItem('arka-direk-dil') || (new URLSearchParams(location.search).get('lang') === 'en' ? 'en' : 'tr'); } catch { /* kayıt kapalı olabilir */ }

const n1 = (v) => v.toFixed(1).replace('.', lang === 'tr' ? ',' : '.'), hit = () => (touchy ? { tr: 'VUR’a bas', en: 'press SHOOT' } : { tr: 'boşluğa bas', en: 'press Space' })[lang], cap = (t) => t[0].toUpperCase() + t.slice(1);
const TEXT = {
  tr: { goals: 'Gol', tries: 'Deneme', newCross: 'Yeni orta', full: 'Tam ekran', past: 'geçmiş', now: 'şimdi', shoot: 'VUR', begin: 'Sahaya çık', soundOn: 'Ses açık', soundOff: 'Ses kapalı', sec: ' sn',
    lead: 'Korneri sen kullan. Zaman geri sarılsın. Kendi ortana gol at.', s1: 'Hedefe bas, tut, bırak', s1b: 'Tuttukça orta yükselir, top havada daha uzun kalır.', s2: 'Zaman geri sarılır', s2b: 'Köşede geçmişteki sen kalır. Sen forvete geçersin.', s3: 'Koş ve vur', s3b: 'İlk adımını attığın anda geçmişteki sen de vurur.',
    keys: touchy ? 'Sürükleyerek koş, VUR düğmesiyle bitir' : 'Fare ya da W A S D ile nişan al ve koş · Boşluk: ortala ve vur',
    title: { goal: 'GOOOL!', save: 'KALECİ ÇIKARDI', post: 'DİREKTEN DÖNDÜ', over: 'ÜSTTEN AUT', cleared: 'SAVUNMA ALDI', miss: 'YETİŞEMEDİN', idle: 'VURMADIN' } },
  en: { goals: 'Goals', tries: 'Tries', newCross: 'New cross', full: 'Full screen', past: 'past', now: 'now', shoot: 'SHOOT', begin: 'Step onto the pitch', soundOn: 'Sound on', soundOff: 'Sound off', sec: ' s',
    lead: 'Take the corner. Rewind time. Score from your own cross.', s1: 'Press, hold, release', s1b: 'The longer you hold, the higher the ball and the longer it stays in the air.', s2: 'Time rewinds', s2b: 'Your past self stays at the corner. You become the striker.', s3: 'Run and shoot', s3b: 'Your past self kicks the moment you take your first step.',
    keys: touchy ? 'Drag to run, finish with SHOOT' : 'Aim and run with the mouse or W A S D · Space crosses and shoots',
    title: { goal: 'GOAL!', save: 'SAVED', post: 'OFF THE POST', over: 'OVER THE BAR', cleared: 'CLEARED', miss: 'TOO LATE', idle: 'NO SHOT' } }
};
const T = (k) => TEXT[lang][k];
function hint() {
  const tr = lang === 'tr', ahead = K.aheadOf(s); switch (s.phase) {
    case 'aim': return s.charging ? (tr ? 'Turuncu alan bu sürede sana, mavi alan savunmacıya yeter. Bırak!' : 'Orange is what you can reach in that time, blue is the defender. Let go!') : (tr ? (touchy ? 'Hedefe bas ve basılı tut.' : 'Hedefi seç, basılı tut. Acele yok, saat henüz işlemiyor.') : (touchy ? 'Press on the target and hold.' : 'Pick a target and hold. No rush, the clock is not running yet.'));
    case 'cross': return tr ? 'Orta kaydediliyor.' : 'Recording your cross.'; case 'landed': return tr ? 'Ama orada kimse yok.' : 'But nobody is there.'; case 'rewind': return tr ? 'Zaman geri sarılıyor.' : 'Rewinding time.';
    case 'frozen': return ahead ? (tr ? 'Geçmişin bu kez ' + n1(ahead) + ' saniye önde. Koş!' : 'Your past is ' + n1(ahead) + ' s ahead this time. Run!') : (tr ? 'Zaman duruyor. İlk adımınla geçmişteki sen de vuracak.' : 'Time stands still. Your first step makes your past self kick.');
    case 'run': return s.clock > s.rec.hang * 0.62 ? (tr ? 'Halkalar birleşince ' + hit() + '!' : cap(hit()) + ' when the rings meet!') : (tr ? 'Halkaya koş!' : 'Run to the ring!'); default: return ''; }
}
function verdict() {
  const tr = lang === 'tr', r = s.result, q = s.shot, h = n1(s.rec.hang), miss = Math.max(0, K.dist(s.runner, s.rec.aim) - D.reach); if (r === 'goal') return tr ? 'Asist: ' + h + ' saniye önceki sen. Gol: şimdiki sen.' : 'Assist: you, ' + h + ' seconds ago. Goal: you, now.';
  if (r === 'miss') return miss > 0.3 ? (tr ? 'Top düştüğünde ' + n1(miss) + ' metre uzaktaydın. Daha uzun tut ya da daha yakına at.' : 'You were ' + n1(miss) + ' m away when it landed. Hold longer or aim closer.') : (tr ? 'Oradaydın ama vurmadın. Halkalar birleşince ' + hit() + '.' : 'You were there but did not shoot. ' + cap(hit()) + ' when the rings meet.');
  if (r === 'cleared') return tr ? 'Top havada uzun kalınca savunmacı da yetişti. Onun alanından uzağa at.' : 'The long flight gave the defender time too. Aim outside his area.'; return q.good < 0.36 ? (tr ? 'Topa uzaktan değdin. Biraz daha bekleyip tam üstündeyken vur.' : 'You only just touched it. Wait until the ball is right on you.') : '';
}
function words() { document.documentElement.lang = lang; all('[data-t]').forEach((e) => { e.textContent = T(e.dataset.t); }); $('keys').textContent = T('keys'); $('sound').textContent = $('sound').getAttribute('aria-pressed') === 'true' ? T('soundOn') : T('soundOff'); all('#lang span').forEach((e) => e.classList.toggle('on', e.dataset.l === lang)); shown = ''; }

// ---- GİRDİ ----
const keys = new Set(), stage = $('pitch'), CODE = { ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r', ArrowUp: 'u', KeyW: 'u', ArrowDown: 'd', KeyS: 'd' }; let finger = null, stick = { x: 0, y: 0 }, goto = null, started = false;
const wish = () => ({ x: (keys.has('r') ? 1 : 0) - (keys.has('l') ? 1 : 0) + stick.x, y: (keys.has('u') ? 1 : 0) - (keys.has('d') ? 1 : 0) + stick.y });
function start() { if (started) return; started = true; sound.wake(); sound.start(); K.aimAt(s, s.aim.x, s.aim.z); $('card').hidden = true; stage.focus({ preventScroll: true }); }
function fresh() { if (!started) return; if (['run', 'shot', 'cross', 'rewind', 'landed'].includes(s.phase) && s.phase !== 'landed') { /* oyun sürerken de baştan alınabilir */ } K.newCross(s); goto = null; }
const again = () => K.again(s);
stage.addEventListener('pointerdown', (e) => { if (e.button || !started) return; sound.wake(); stage.setPointerCapture(e.pointerId); finger = { id: e.pointerId, x: e.clientX, y: e.clientY }; const p = view.pick(e.clientX, e.clientY);
  if (s.phase === 'aim') { if (p) K.aimAt(s, p.x, p.z); K.hold(s); } else if (e.pointerType !== 'mouse') { if (s.phase === 'frozen' || s.phase === 'run') { $('stick').hidden = false; $('stick').style.left = e.clientX + 'px'; $('stick').style.top = e.clientY + 'px'; $('stick').firstElementChild.style.transform = ''; } } else if (s.phase === 'run' && K.dist(K.ballNow(s), s.runner) < 2.6) K.strike(s); else if ((s.phase === 'run' || s.phase === 'frozen') && p) goto = p; });
stage.addEventListener('pointermove', (e) => { if (!started) return; if (s.phase === 'aim' && (e.pointerType === 'mouse' || finger)) { const p = view.pick(e.clientX, e.clientY); if (p) K.aimAt(s, p.x, p.z); } else if (finger && finger.id === e.pointerId && !$('stick').hidden) { const dx = e.clientX - finger.x, dy = e.clientY - finger.y, L = Math.hypot(dx, dy), k = Math.min(1, L / 44); stick = L > 7 ? { x: dx / L * k, y: -dy / L * k } : { x: 0, y: 0 }; $('stick').firstElementChild.style.transform = 'translate(' + stick.x * 40 + 'px,' + -stick.y * 40 + 'px)'; } });
const lift = (e) => { if (!finger || finger.id !== e.pointerId) return; finger = null; stick = { x: 0, y: 0 }; $('stick').hidden = true; if (s.phase === 'aim') K.release(s); }; stage.addEventListener('pointerup', lift); stage.addEventListener('pointercancel', lift);
$('shoot').addEventListener('pointerdown', (e) => { e.preventDefault(); if (s.phase === 'run') K.strike(s); });
addEventListener('keydown', (e) => { if (e.ctrlKey || e.metaKey || e.altKey) return; if (CODE[e.code]) { keys.add(CODE[e.code]); goto = null; e.preventDefault(); return; } if (e.repeat) { if (e.code === 'Space') e.preventDefault(); return; } if (e.code === 'KeyN' || e.code === 'KeyR') fresh();
  if ((e.code === 'Space' || e.code === 'Enter') && !(e.target.closest && e.target.closest('button, a'))) { e.preventDefault(); if (!started) start(); else if (s.phase === 'aim') K.hold(s); else if (s.phase === 'run') K.strike(s); else if (s.phase === 'result' && since > 0.7) again(); } });
addEventListener('keyup', (e) => { if (CODE[e.code]) keys.delete(CODE[e.code]); if ((e.code === 'Space' || e.code === 'Enter') && s.phase === 'aim') K.release(s); }); addEventListener('blur', () => { keys.clear(); }); document.addEventListener('visibilitychange', () => sound.rest(document.hidden));
$('begin').addEventListener('click', start); $('cross').addEventListener('click', () => (started ? fresh() : start())); $('fresh').addEventListener('click', fresh); $('again').addEventListener('click', again); all('nav button, #result button').forEach((b) => b.addEventListener('mousedown', (e) => e.preventDefault()));
$('sound').addEventListener('click', () => { sound.wake(); $('sound').setAttribute('aria-pressed', String(sound.toggle())); words(); }); $('lang').addEventListener('click', () => { lang = lang === 'tr' ? 'en' : 'tr'; try { localStorage.setItem('arka-direk-dil', lang); } catch { /* olmasa da olur */ } words(); });
$('full').addEventListener('click', async () => { try { if (document.fullscreenElement) await document.exitFullscreen(); else await document.documentElement.requestFullscreen(); } catch { /* izin yoksa pencere zaten dolu */ } });

// ---- ÇIKTI: zaman çizelgesi ve yazılar ----
let since = 0, was = '';
function hud() {
  const ph = s.phase, plan = ph === 'aim' || ph === 'ready', hang = plan ? K.hangOf(s) : s.rec.hang, full = D.hang[1] + D.after * 0.55, ahead = plan || ph === 'cross' || ph === 'landed' ? 0 : K.aheadOf(s) - (ph === 'result' && s.result === 'goal' ? (s.streak * D.aheadStep <= D.aheadMax ? D.aheadStep : 0) : 0), t = $('time').style, clock = Math.max(0, Math.min(s.clock, full));
  t.setProperty('--land', hang / full); t.setProperty('--clock', plan ? 0 : clock / full); t.setProperty('--ahead', Math.max(0, ahead) / full); t.setProperty('--run', plan || ph === 'cross' || ph === 'landed' ? 0 : Math.max(0, clock - Math.max(0, ahead)) / full);
  $('pastSec').textContent = n1(hang) + T('sec'); $('nowSec').textContent = plan || ph === 'cross' || ph === 'landed' ? '' : n1(Math.max(0, clock - Math.max(0, ahead))) + T('sec');
  const top = plan && started ? view.spot((D.corner.x + s.aim.x) / 2, D.gravity * hang * hang / 8 + 0.2, (D.corner.z + s.aim.z) / 2) : null; $('hang').classList.toggle('on', !!top && s.charging); if (top) { $('hang').style.left = top.x + 'px'; $('hang').style.top = top.y + 'px'; $('hang').textContent = n1(hang) + T('sec'); }
  const h = started ? hint() : '', key = [h, ph, s.goals, s.tries, lang, s.result].join('|'); if (key === shown) return; shown = key; document.body.dataset.phase = started ? ph : 'ready'; $('hint').textContent = h; $('goals').textContent = s.goals; $('tries').textContent = s.tries; $('shoot').hidden = !(touchy && (ph === 'run' || ph === 'frozen'));
  const res = ph === 'result'; $('result').hidden = !res; if (res) { $('result').dataset.r = s.result; $('resultTitle').textContent = T('title')[s.result === 'miss' && K.dist(s.runner, s.rec.aim) - D.reach <= 0.3 ? 'idle' : s.result]; $('resultText').textContent = verdict(); const a = K.aheadOf(s); $('again').textContent = lang === 'tr' ? (s.result === 'goal' ? 'Bir daha: geçmişin ' + n1(a) + ' sn önde' : 'Geri sar, tekrar dene') : (s.result === 'goal' ? 'Again: your past is ' + n1(a) + ' s ahead' : 'Rewind and try again'); }
  const B = lang === 'tr' ? { ready: 'ARKA DİREĞE!', aim: 'KORNER', cross: '● KAYIT', landed: 'KİMSE YOK', rewind: '◄◄', frozen: '❚❚', run: '► KOŞ', shot: 'ŞUT!', result: s.result === 'goal' ? 'GOOOL! ' + s.goals : 'GOL ' + s.goals } : { ready: 'ARKA DİREĞE!', aim: 'CORNER', cross: '● REC', landed: 'NOBODY', rewind: '◄◄', frozen: '❚❚', run: '► RUN', shot: 'SHOT!', result: s.result === 'goal' ? 'GOAL! ' + s.goals : 'GOALS ' + s.goals }; view.boards.write(B[ph], ['rewind', 'frozen', 'cross', 'landed'].includes(ph) ? '#7fe9ff' : '#ff8a3a');
}
const RATE = { ready: 1, aim: 1, cross: 1, landed: 0.12, rewind: -D.rewindSpeed, frozen: 0, run: 1, shot: 1, result: 1 };
function advance(dt) {
  // zaman, sen topa yaklaşınca yavaşlar: hem geçmiş hem şimdi için aynı oranda
  let want = 1; if (s.phase === 'run' && s.clock > s.rec.hang - 0.30 && s.clock < s.rec.hang + 0.16 && K.dist(s.runner, s.rec.aim) < 3) want = 0.42; if (s.phase === 'shot') want = s.step - s.shot.at < 0.05 ? 0.22 : 0.8; scale += (want - scale) * (1 - Math.exp(-dt * 16));
  const w = wish(), h = view.heading(), fx = Math.sin(h), fz = -Math.cos(h), rx = Math.cos(h), rz = Math.sin(h); let wx = fx * w.y + rx * w.x, wz = fz * w.y + rz * w.x;
  if (s.phase === 'aim' && (w.x || w.y)) { const L = Math.max(1, Math.hypot(w.x, w.y)); K.aimAt(s, s.aim.x + wx / L * 7 * dt, s.aim.z + wz / L * 7 * dt); } if (goto && (s.phase === 'run' || s.phase === 'frozen')) { const d = K.dist(goto, s.runner); if (d < 0.18) goto = null; else { const k = Math.min(1, d * 1.6 + 0.2) / d; wx = (goto.x - s.runner.x) * k; wz = (goto.z - s.runner.z) * k; } }
  const g = s.phase === 'run' || s.phase === 'shot' ? scale : 1; K.advance(s, dt * g, wx, wz); if (s.phase !== was) { was = s.phase; since = 0; if (s.phase === 'result') goto = null; } since += dt;
  s.events.splice(0).forEach((e) => { view.react(e, s); sound.say(e, s); }); const rate = RATE[s.phase] * g; view.draw(s, dt, rate, still.matches); sound.update(view.state.rate, s.phase === 'frozen', g < 0.7);
  if (s.phase === 'run') { stepPh += Math.hypot(s.runner.vx, s.runner.vz) * dt * g / 1.85; if (stepPh > 1) { stepPh = 0; sound.step(1); } } hud();
}
function tick(now) { requestAnimationFrame(tick); const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; advance(dt); if (++frames > 40) { slow = slow * 0.96 + dt * 0.04; if (frames % 60 === 0 && slow > 0.026) { view.lighter(); slow = 0.016; } } } // yavaş bilgisayarda çözünürlüğü düşür
window.arkadirek = { get s() { return s; }, get view() { return view; }, advance };
words(); try { view = createView(stage, K, { small: touchy }); requestAnimationFrame(tick); document.body.classList.add('ready'); } catch (error) { console.error(error); $('card').innerHTML = '<h2>Saha açılamadı</h2><p>Bu tarayıcıda WebGL 2 yok. Güncel Chrome, Edge, Firefox ya da Safari ile dene.</p>'; }
