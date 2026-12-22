// Slow Light · AKIŞ — elinin hareketi → fenerin hızı → kural (rules.js) → baykuşların karşılığı (view.js, sound.js)
import { createView } from './view.js?v=2';

const K = window.SLOWLIGHT, D = K.DESIGN, sound = window.SLOWLIGHT_SOUND, $ = (id) => document.getElementById(id);
const still = matchMedia('(prefers-reduced-motion: reduce)'), touchy = matchMedia('(pointer: coarse)').matches, press = touchy ? 'tap' : 'click';
let talk = K.newTalk(), view = null, last = 0, slow = 0, frames = 0, shown = '', endAt = 0, clock = 0;
window.slowlight = { get talk() { return talk; }, get lamp() { return lamp; }, get view() { return view; }, advance: (dt) => advance(dt) };

// ---- FENER: hedefi yumuşakça izler. Kuralın gördüğü tek şey bu hızdır. ----
const lamp = { x: 0, y: -0.06, vx: 0, vy: 0, speed: 0 }, goal = { x: 0, y: -0.06 }, keys = new Set(); let guard = 0, taps = [];
function moveLamp(dt) {
  const kx = (keys.has('ArrowRight') || keys.has('KeyD') ? 1 : 0) - (keys.has('ArrowLeft') || keys.has('KeyA') ? 1 : 0), ky = (keys.has('ArrowUp') || keys.has('KeyW') ? 1 : 0) - (keys.has('ArrowDown') || keys.has('KeyS') ? 1 : 0);
  taps = taps.filter((t) => clock - t < 0.75); // TUŞLAR: sakin basılı tutmak yavaş ışıktır; telaşla art arda basmak (0.75 saniyede 4 kez) acele sayılır
  if (kx || ky) { const v = taps.length >= 4 ? 16 : 0.42; Object.assign(goal, view.clampLamp(goal.x + kx * v * dt, goal.y + ky * v * dt)); }
  guard = Math.max(0, guard - dt); const k = 15, most = guard > 0 ? 1.2 : 9; // pencereye yeni giren imleç feneri fırlatmasın
  for (let n = 0; n < 4; n++) { const h = dt / 4; lamp.vx += ((goal.x - lamp.x) * k * k - 2 * k * lamp.vx) * h; lamp.vy += ((goal.y - lamp.y) * k * k - 2 * k * lamp.vy) * h; const v = Math.hypot(lamp.vx, lamp.vy); if (v > most) { lamp.vx *= most / v; lamp.vy *= most / v; } lamp.x += lamp.vx * h; lamp.y += lamp.vy * h; }
  lamp.speed += (Math.hypot(lamp.vx, lamp.vy) - lamp.speed) * (1 - Math.exp(-dt * 11));
}

// ---- GİRDİ ----
const stage = $('forest'); let finger = null;
stage.addEventListener('pointerdown', (e) => { if (e.button) return; finger = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: 0, at: performance.now() }; stage.setPointerCapture(e.pointerId); });
stage.addEventListener('pointermove', (e) => {
  if (e.pointerType === 'mouse') { if (talk.phase === 'open') Object.assign(goal, view.toPlane(e.clientX, e.clientY)); if (finger) finger.moved = Math.max(finger.moved, Math.hypot(e.clientX - finger.x, e.clientY - finger.y)); return; }
  if (!finger || finger.id !== e.pointerId) return; const dx = e.clientX - (finger.lx ?? finger.x), dy = e.clientY - (finger.ly ?? finger.y); finger.lx = e.clientX; finger.ly = e.clientY; finger.moved += Math.hypot(dx, dy);
  if (talk.phase === 'open') Object.assign(goal, view.clampLamp(goal.x + dx * view.unit() * 1.2, goal.y - dy * view.unit() * 1.2)); // parmak: nereye dokunduğun değil, ne kadar sürüklediğin önemli
});
const release = (e) => { if (!finger || finger.id !== e.pointerId) return; if (e.type === 'pointerup' && finger.moved < 9 && performance.now() - finger.at < 420) blink(); finger = null; };
stage.addEventListener('pointerup', release); stage.addEventListener('pointercancel', release);
document.addEventListener('pointerleave', () => { guard = 1; }); stage.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') guard = Math.max(guard, 0.7); });
addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (/^(Arrow(Up|Down|Left|Right)|Key[WASD])$/.test(e.code)) { if (!e.repeat) taps.push(clock); keys.add(e.code); e.preventDefault(); return; }
  if (e.repeat) return; if (e.code === 'KeyG') goodNight(); if (e.code === 'KeyR') reset();
  if ((e.code === 'Space' || e.code === 'Enter') && !e.target.closest('button, a')) { e.preventDefault(); if (talk.phase === 'open') blink(); else begin(); }
});
addEventListener('keyup', (e) => { keys.delete(e.code); }); addEventListener('blur', () => keys.clear());
document.addEventListener('visibilitychange', () => sound.rest(document.hidden));

function begin() { sound.wake(); if (talk.phase === 'closed') { talk = K.newTalk(); } K.open(talk); sound.light(); guard = 1.2; endAt = 0; log.replaceChildren(); stage.focus({ preventScroll: true }); }
function blink() { sound.wake(); K.blink(talk); }
function goodNight() { if (talk.phase !== 'open') return; K.goodNight(talk); endAt = clock + 2.8; }
function reset() { talk = K.newTalk(); endAt = 0; log.replaceChildren(); Object.assign(goal, { x: 0, y: -0.06 }); guard = 2; }
$('begin').addEventListener('click', begin); $('again').addEventListener('click', begin); $('night').addEventListener('click', goodNight); $('reset').addEventListener('click', reset);
$('sound').addEventListener('click', () => { sound.wake(); const on = sound.toggle(); $('sound').setAttribute('aria-pressed', String(on)); $('sound').textContent = on ? 'Sound on' : 'Sound off'; });
$('full').addEventListener('click', async () => { try { if (document.fullscreenElement) await document.exitFullscreen(); else await document.documentElement.requestFullscreen(); } catch { /* tarayıcı izin vermezse pencere zaten dolu */ } });
document.querySelectorAll('nav button').forEach((b) => b.addEventListener('mousedown', (e) => e.preventDefault()));

// ---- KONUŞMANIN YAZISI: sen ne dedin, onlar ne dedi ----
const log = $('log'), name = (i) => D.names[i], YOU = { slow: 'You move slowly', still: 'You stop and wait', walk: 'You speed up', rush: 'You rush', blink: 'You blink the light', nothing: 'You do nothing', night: 'You say good night' };
const THEY = {
  curious: (e) => name(e.owl) + ' tilts its head and comes closer', follow: (e) => (e.guest >= 0 ? name(e.owl) + ' sees ' + name(e.guest) + ' with you, and comes' : name(e.owl) + ' follows'), visiting: (e) => name(e.owl) + ' lands on your lantern', away: (e) => (e.memory > 1 ? 'They all leave again. They remember ' + e.memory + ' scares' : 'They all leave, and remember it'),
  leave: (e) => name(e.owl) + ' goes back to its branch', back: () => 'They are back, far away and wary', calm: () => 'They relax, but they still remember', bored: () => 'They look away, bored', call: (e) => name(e.owl) + ' calls you', blink: (e) => (e.who.length > 1 ? 'They blink back, one by one' : name(e.who[0]) + ' blinks back'), stare: () => 'They stare. No answer yet', nobody: () => 'Nobody is there to answer', night: () => 'They say good night', silence: () => 'No answer. They are still wary'
};
function write(e, turn) {
  const li = document.createElement('li'); if (e.you) { const y = document.createElement('span'); y.className = 'you'; y.textContent = YOU[e.you]; li.append(y); } const t = document.createElement('span'); t.className = 'they'; t.textContent = THEY[e.they]({ ...e, memory: turn.memory, guest: talk.guest }); li.append(t); log.append(li); while (log.children.length > 3) log.firstChild.remove();
}
// baykuşun ağzından çıkan söz, başının üstünde
function speak(i, text, delay = 0) { setTimeout(() => { const b = document.createElement('b'); b.textContent = text; b.dataset.owl = i; $('words').append(b); setTimeout(() => b.remove(), 1700); }, delay * 1000); }
const words = { curious: 'hoo?', follow: 'hoo?', visiting: 'hoo-hoo', call: 'hoo-hoo?', leave: 'hoo' };

function hint() { // sıradaki olası hamle
  const o = talk.owls, any = (m) => o.some((x) => x.mood === m), near = o.some((x) => x.mood === 'curious' && x.since > D.flightSeconds), need = K.slowNeeded(talk).toFixed(1);
  if (talk.phase !== 'open') return ''; if (talk.guest >= 0) return talk.stillFor > D.boredSeconds ? name(talk.guest) + ' fell asleep. Move gently.' : o[talk.guest].since < 2 ? '' : o[talk.guest].since > 9 ? 'When you want to leave, say good night.' : 'Carry it gently, or ' + press + ' to blink at it.';
  if (any('away')) return 'Hold the light still.'; if (talk.walkFor > 0.8) return 'Slower. They only answer a slow light.'; if (near) return 'Someone is close. Stop and wait.'; if (any('curious')) return 'Keep it slow.'; if (any('wary')) return 'Slowly again. This time they need ' + need + ' seconds.';
  if (any('bored')) return 'Move slowly, or ' + press + ' to blink.'; return 'Move the lantern slowly.';
}
const LEVELS = ['still', 'slow', 'walk', 'rush'], scaleOf = (v) => { const e = [0, D.stillBelow, D.slowBelow, D.rushAbove, D.rushAbove * 2]; let i = 0; while (i < 3 && v >= e[i + 1]) i++; return (i + Math.min(1, (v - e[i]) / (e[i + 1] - e[i]))) / 4; };
function hud() {
  const need = K.slowNeeded(talk), waiting = talk.owls.some((o) => ['watching', 'wary', 'bored'].includes(o.mood)), first = !talk.owls.some((o) => o.mood === 'curious' || o.mood === 'visiting');
  $('dot').style.transform = 'translateX(' + (scaleOf(lamp.speed) * $('pace').clientWidth).toFixed(1) + 'px)'; $('fill').style.transform = 'scaleX(' + (waiting && first ? Math.max(0, Math.min(1, talk.slowFor / need)) : 0) + ')';
  const h = hint(), key = [h, talk.gesture, talk.memory, talk.phase].join('|'); if (key !== shown) { shown = key; $('hint').textContent = h; $('pace').dataset.now = talk.phase === 'open' ? talk.gesture : ''; document.body.dataset.phase = talk.phase; $('need').style.setProperty('--need', need / D.slowSeconds); $('needText').textContent = 'They answer after ' + need.toFixed(1) + ' s of slow light'; document.querySelectorAll('#memory i').forEach((m, i) => m.classList.toggle('on', i < talk.memory)); $('memory').setAttribute('aria-label', 'Scares they remember: ' + talk.memory); $('night').disabled = talk.phase !== 'open'; card(); }
  document.querySelectorAll('#words b').forEach((b) => { const p = view.screenOf(+b.dataset.owl); b.hidden = !p.seen; b.style.left = Math.max(44, Math.min(innerWidth - 44, p.x)).toFixed(1) + 'px'; b.style.top = Math.max(70, p.y).toFixed(1) + 'px'; });
}
function card() {
  const ready = talk.phase === 'ready', done = talk.phase === 'closed' && endAt && clock > endAt; $('card').hidden = !(ready || done); $('intro').hidden = !ready; $('end').hidden = !done; if (!done) return;
  const you = talk.turns.filter((t) => t.you), answered = you.filter((t) => !['nobody', 'stare', 'silence'].includes(t.they)).length, i = you.findIndex((t) => t.they === 'visiting'), three = i >= 0 ? you.slice(Math.max(0, i - 1), i + 2) : you.slice(0, 3), firsts = talk.turns.filter((t) => t.they === 'curious');
  $('endText').textContent = 'You took ' + you.length + ' turns. They answered ' + answered + ' of them.' + (talk.visits ? ' ' + (talk.visits > 1 ? talk.visits + ' times one landed on your lantern.' : 'One of them landed on your lantern.') : ' Nobody landed on your lantern this time.') + (talk.scares ? ' You scared them ' + (talk.scares > 1 ? talk.scares + ' times' : 'once') + (firsts.length > 1 ? ', and the next answer took longer.' : '.') : '');
  $('turns').replaceChildren(...three.map((t) => { const li = document.createElement('li'), y = document.createElement('span'), a = document.createElement('span'); y.className = 'you'; a.className = 'they'; y.textContent = t.you ? YOU[t.you] : 'You wait for them'; a.textContent = THEY[t.they]({ ...t, who: t.who || [0, 1] }); li.append(y, a); return li; }));
}

function tick(now) {
  requestAnimationFrame(tick); const dt = Math.min(0.1, (now - last) / 1000 || 0); last = now; advance(dt);
  if (++frames > 40) { slow = slow * 0.96 + dt * 0.04; if (frames % 60 === 0 && slow > 0.026) { view.lighter(); slow = 0.016; } } // yavaş bilgisayarda çözünürlüğü düşür
}
function advance(dt) {
  clock += dt; moveLamp(dt); K.step(talk, lamp.speed, dt);
  talk.events.splice(0).forEach((e, n, all) => { view.react(e); sound.say(e, (i) => view.screenOf(i).x / innerWidth * 2 - 1); write(e, talk.turns[talk.turns.length - all.length + n]); if (words[e.they]) speak(e.owl, words[e.they], e.they === 'visiting' ? 1.5 : 0.1); if (e.they === 'blink') e.who.forEach((i, k) => speak(i, 'hoo', 0.46 + k * 0.2)); if (e.they === 'stare') speak(talk.order[0], '…', 0.4); if (e.they === 'night') talk.order.forEach((i, k) => speak(i, 'hoo', 0.3 + k * 0.32)); });
  view.draw({ phase: talk.phase, lamp, speed: lamp.speed, gesture: talk.gesture, guest: talk.guest, stillFor: talk.stillFor, memory: talk.memory, owls: talk.owls.map((o) => ({ mood: o.mood, since: o.since, place: K.PLACE[o.mood] })) }, dt, still.matches); hud(); if (endAt && clock > endAt && $('card').hidden) card();
}
document.body.classList.toggle('touch', touchy); document.querySelectorAll('[data-press]').forEach((e) => { e.textContent = touchy ? 'Tap' : 'Click'; }); document.querySelectorAll('[data-move]').forEach((e) => { e.textContent = touchy ? 'Drag' : 'Move'; });
try { view = createView(stage, D, { small: touchy }); requestAnimationFrame(tick); document.body.classList.add('ready'); }
catch (error) { console.error(error); $('card').hidden = false; $('intro').innerHTML = '<h2>The forest could not open</h2><p>This browser needs WebGL 2. Try the latest Chrome, Edge, Firefox or Safari.</p>'; }
