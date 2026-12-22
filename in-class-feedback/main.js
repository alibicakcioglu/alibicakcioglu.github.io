// Cockpit Sequencer · AKIŞ — girdi → kural (rules.js) → geri bildirim (view.js, sound.js)
import { createView } from './view.js';

const K = window.COCKPIT, D = K.DESIGN, sound = window.COCKPIT_SOUND, $ = (id) => document.getElementById(id), all = (s) => [...document.querySelectorAll(s)];
const still = matchMedia('(prefers-reduced-motion: reduce)');
let run = K.newRun('A'), view = null, last = 0, shown = '', slow = 0, frames = 0;
window.cockpit = { get run() { return run; } };

// GİRDİ — lastik (1–4 ya da düğme), başlat, duraklat, sıfırla
function send(command, value) {
  const plan = run.plan; if (!K.applyCommand(run, command, value)) return;
  if (command === 'tire') { sound.wake(); sound.tire(); const b = all('.tire')[value]; b.classList.remove('hit'); void b.offsetWidth; b.classList.add('hit'); }
  if (command === 'drive') sound.wake();
  if (run.plan !== plan) view.setPlan(run.plan);
}
function restart() { send('reset'); send('drive'); }
all('.tire').forEach((b, i) => b.addEventListener('pointerdown', (e) => { if (e.button) return; send('tire', i); }));
all('.tire').forEach((b) => b.addEventListener('mousedown', (e) => e.preventDefault())); // odak düğmede kalmasın, boşluk tuşu duraklatmaya devam etsin
all('.tire').forEach((b, i) => b.addEventListener('click', (e) => { if (e.detail === 0) send('tire', i); }));
all('[data-condition]').forEach((b) => b.addEventListener('click', () => { if (run.phase !== 'ready') send('reset'); send('condition', b.dataset.condition); }));
$('drive').addEventListener('click', () => { if (run.phase === 'disabled' || run.phase === 'finished') restart(); else send('drive'); $('cockpit').focus({ preventScroll: true }); });
$('pause').addEventListener('click', () => { send(run.phase === 'paused' ? 'drive' : 'pause'); $('cockpit').focus({ preventScroll: true }); });
$('reset').addEventListener('click', () => { send('reset'); $('cockpit').focus({ preventScroll: true }); });
$('sound').addEventListener('click', () => { const on = sound.toggle(); $('sound').setAttribute('aria-pressed', String(on)); $('sound').textContent = on ? 'Sound on' : 'Sound off'; });
$('full').addEventListener('click', async () => { try { if (document.fullscreenElement) await document.exitFullscreen(); else await document.documentElement.requestFullscreen(); } catch { /* tarayıcı izin vermezse pencere zaten dolu */ } });
addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
  const tire = /^(?:Digit|Numpad)([1-4])$/.exec(e.code); if (tire) { send('tire', Number(tire[1]) - 1); return; }
  if (e.code === 'KeyR') send('reset');
  if (e.code === 'KeyP' || (e.code === 'Space' && !e.target.closest('button, a'))) { e.preventDefault(); if (run.phase === 'running') send('pause'); else if (run.phase === 'disabled' || run.phase === 'finished') restart(); else send('drive'); }
});
addEventListener('blur', () => send('pause')); document.addEventListener('visibilitychange', () => { if (document.hidden) send('pause'); });

// ÇIKTI — sahnenin üstündeki yazılar. Bilerek hasar ya da puan göstergesi yok: bunu araba söyler.
const ground = ['asphalt', 'the wet road', 'sand', 'gravel'], time = (s) => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
function card() {
  const p = run.phase, open = p !== 'running'; $('card').hidden = !open; document.body.dataset.phase = p; if (!open) return;
  const total = run.damage, worst = run.wrong.indexOf(Math.max(...run.wrong));
  $('cardKick').textContent = { ready: 'Premise 03 · Feedback', paused: 'Paused', disabled: 'The windscreen gave up after ' + time(run.elapsed), finished: 'Two laps in ' + time(run.elapsed) }[p];
  $('cardTitle').textContent = { ready: 'Cockpit Sequencer', paused: 'Take a breath', disabled: 'The car was telling you', finished: total < 0.5 ? 'A clean windscreen' : 'You made it' }[p];
  $('cardText').textContent = {
    ready: 'The ground keeps changing. Fit the tyre that matches it. No meter shows your mistakes: look at the glass, listen to the car.',
    paused: 'Your drive is held in place.',
    disabled: 'You drove ' + D.breakdownSeconds + ' seconds on the wrong tyre, most of it on ' + ground[worst] + '. Every second left a mark on the glass.',
    finished: total < 0.5 ? 'You were on the right tyre almost all the time. The glass shows it.' : 'You drove ' + total.toFixed(1) + ' seconds on the wrong tyre, most of it on ' + ground[worst] + '. The cracks are the record.'
  }[p];
  const sum = p === 'disabled' || p === 'finished'; $('summary').hidden = !sum; $('choice').hidden = p !== 'ready';
  if (sum) $('summary').replaceChildren(...D.terrains.map((t, i) => { const li = document.createElement('li'), bar = document.createElement('i'); li.append(t.surface, bar, run.wrong[i].toFixed(1) + ' s'); bar.style.setProperty('--w', Math.min(1, run.wrong[i] / 5)); return li; }));
  $('drive').textContent = { ready: 'Start engine', paused: 'Resume', disabled: 'Drive again', finished: 'Drive again' }[p];
}
function hud(f) {
  const key = [run.phase, run.selected, run.condition, f.ahead, f.index].join(); $('bar').style.setProperty('--p', f.progress); if (key === shown) return; shown = key;
  all('.tire').forEach((b, i) => b.setAttribute('aria-pressed', String(i === run.selected))); all('[data-condition]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.condition === run.condition)));
  $('lap').textContent = 'Lap ' + (Math.floor(f.index / 4) + 1) + ' / ' + D.laps; $('ahead').classList.toggle('on', f.ahead >= 0); if (f.ahead >= 0) $('aheadText').textContent = D.terrains[f.ahead].surface + ' ahead';
  $('pause').textContent = run.phase === 'paused' ? 'Resume' : 'Pause'; $('pause').disabled = !['running', 'paused'].includes(run.phase); card();
}
function tick(now) {
  requestAnimationFrame(tick); const dt = Math.min(0.1, (now - last) / 1000 || 0); last = now;
  if (run.phase === 'running') K.advanceDrive(run, dt); const f = K.getFrame(run); view.draw(f, dt, still.matches); sound.update(f); hud(f);
  if (++frames > 30) { slow = slow * 0.96 + dt * 0.04; if (frames % 60 === 0 && slow > 0.026) { view.lighter(); slow = 0.016; } } // yavaş bilgisayarda çözünürlüğü düşür
}
try {
  view = createView($('cockpit'), D); view.tireImages().forEach((src, i) => { all('.tire img')[i].src = src; }); view.setPlan(run.plan); requestAnimationFrame(tick); document.body.classList.add('ready');
} catch (error) { console.error(error); $('card').hidden = false; $('cardTitle').textContent = 'The cockpit could not start'; $('cardText').textContent = 'This browser needs WebGL 2. Try the latest Chrome, Edge, Firefox or Safari.'; $('drive').hidden = true; $('choice').hidden = true; }
