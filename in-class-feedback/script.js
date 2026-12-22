const DESIGN = {
  // Bölge ve maruz kalma süreleri saniye cinsindendir.
  zoneSeconds: 5,               // Her yüzeyin süresi; turun süresi bunun dört katıdır.
  warningSeconds: 0.5,          // Geçişten bu kadar önce ayrı ikaz lambası yanıp sönmeye başlar.
  warningBeatSeconds: 0.15,     // Uyarı sırasında iki LED görünümü arasındaki süre.
  rampSeconds: 1.5,             // B koşulunda uyumsuzluk etkilerinin tam güce ulaşma süresi.
  damageStages: [1, 4, 8],      // Kalıcı kir/çentik, çatlak ve kritik çatlak eşikleri.
  breakdownSeconds: 10,         // Toplam uyumsuzluk bu süreye ulaşınca araç durur.
  sandMinSpeed: 0.28,           // Yanlış lastikle kumda, tam etkide görülen hızın normal hıza oranı.
  pulseMs: 210,                 // Geçerli bir lastik seçiminde düğme darbesinin süresi (ms).
  clickSeconds: 0.038,          // Mekanik seçim sesinin sönme süresi.
  clickVolume: 0.11,            // Mekanik tıkın ses düzeyi; sıfır değeri sesi kapatır.
  // Dört satırın sırası sabittir: asfalt, ıslak zemin, kum ve çakıl.
  // surface yüzey etiketini, tire aynı sıradaki düğmenin adını belirler.
  // requiredTire bu yüzeye uyan düğmenin indeksidir (0–3); tuş sırası değişmez.
  terrains: [
    { surface: 'Asphalt', place: 'Highland pass', tire: 'Slick', requiredTire: 0 },
    { surface: 'Wet', place: 'Rainwater crossing', tire: 'Rain', requiredTire: 1 },
    { surface: 'Sand', place: 'Amber dunes', tire: 'Off-road', requiredTire: 2 },
    { surface: 'Gravel', place: 'Slate quarry', tire: 'Studded', requiredTire: 3 }
  ],
  // Arayüz paleti; kâğıt, mürekkep, panel ve sinyal renkleri CSS değişkenlerine aktarılır.
  ui: {
    paper: "#f4f3ed", card: "#fbfaf5", ink: "#212720", muted: "#586154",
    line: "#c9cdc0", cabinet: "#252c26", accent: "#ff713c", lamp: "#d8ec94",
    // Panel köşeleri ve dar ekranda kadrajı koruyan asgari resim oranı.
    minPictureRatio: 1.55, corner: "7px"
  },
  scene: {
    // Çizim koordinatları ve çözünürlük sınırı, ekran oranını ve keskinliği belirler.
    width: 1000, height: 440, pixelRatioLimit: 2,
    // Ufuk ve perspektif genişliği, yolun kokpit içinden ne kadar görüneceğini belirler.
    horizon: 185, roadDepth: 205, roadHalfWidth: 403,
    // Her saniyelik ilerlemede zeminin ve yol kenarı işaretlerinin kayma hızı.
    scenerySpeed: 2.45,
    // Sarsıntı, yana çekme ve ıslak cam bulanıklığının en yüksek görsel şiddeti.
    shake: 3.8, drift: 18, blur: 2.5,
    // Sıcak baskı paleti, yakın ve uzak yüzeylerin kontrastını belirler.
    palette: {
      skyTop: '#ec987a', skyBottom: '#ffe0a7', sun: '#ffedbc', cloud: '#ffdab0',
      farPeak: '#dba18e', farLight: '#f0b497', rearPeak: '#c57968',
      rearLight: '#e99c76', ridge: '#aa584a', ridgeLight: '#da7953',
      cliff: '#844d48', cliffLight: '#bd684e', cliffDark: '#71484a',
      grass: '#d7a05f', grassLight: '#efbd77', grassDark: '#af754d',
      distantTree: '#686a59', tree: '#304b49', treeLight: '#527063',
      treeShade: '#253e3e', bark: '#58463d',
      dashTop: '#414b48', dashLight: '#697168', dash: '#262f2f',
      dashDark: '#192224', trim: '#88785e', wheel: '#202828', wheelLight: '#48504a',
      glass: '#e4ebe0', grime: '#796744', dust: '#e5b264',
      rain: '#cde4e1', smoke: '#343a38', signal: '#f6b55f', paper: '#f2dfb8'
    },
    // Yüzeyden bağımsız olarak görülen gökyüzü, yer şekilleri ve yol kenarı malzemeleri.
    wet: {sky:'#596878', haze:'#d8e0d4', shadow:'#566677', deep:'#384756', mist:'#a8b6bc',
      far:'#8a9f9e', middle:'#677f83', water:'#7f9da5', reflection:'#b1c6c5', struct:'#485d5e'},
    sand: {sky:'#fcb678', haze:'#ffdf9e', sun:'#fff1bc', far:'#d9914f', light:'#ffe09a', middle:'#eda657',
      floor:'#edb968', shade:'#c78245', grain:'#d99f55', plant:'#546549', plantLight:'#b4ae74'},
    gravel: {sky:'#91aab0', haze:'#e7dfcc', far:'#8e9699', wall:'#6c7379', light:'#a8a8a0',
      shade:'#515963', floor:'#acaba1', grain:'#81877f', steel:'#414b4d'},
    // Sırasıyla asfalt, ıslak zemin, kum ve çakıl. Desenler renkten bağımsızdır.
    surfaces: [
      { base: '#686460', edge: '#474a49', mark: '#f5dcad', detail: '#857d70' },
      { base: '#4f6d79', edge: '#374f58', mark: '#d6dfd7', detail: '#bad7da' },
      { base: '#e8b569', edge: '#d49a54', mark: '#bd884d', detail: '#ffe3a3' },
      { base: '#999c99', edge: '#667071', mark: '#7d8380', detail: '#dbd8c8' }
    ]
  }
};

// DURUM — Tam mikrosaniyelerle hesap yapmak, kare hızından bağımsız eşikler sağlar.
const US = 1_000_000;
const toUs = seconds => Math.round(seconds * US);

function readyState(condition = 'A') {
  return {
    phase: 'ready', condition, selected: 0, zone: 0, zoneUs: 0,
    elapsedUs: 0, damageUs: 0, mismatchUs: 0, travel: 0
  };
}

let run = readyState();
let lastClockUs = null;
let animationId = 0;
let pulseTimer = 0;
let clickAudio = null;
let lastConsole = '';
let lastNarration = '';
let ui;

// GİRDİ — Komutun zamanına kadar eski lastik geçerlidir; sonra yeni komut işlenir.
function commit(command, value, now = performance.now()) {
  syncClock(now);
  if (command === 'reset') clearPulse();
  const previousPhase = run.phase;
  const accepted = applyCommand(run, command, value);
  if (accepted && command === 'tire') {
    pulseTire(ui.tires[value]);
    mechanicalClick();
  }
  lastClockUs = run.phase === 'running' ? Math.round(now * 1000) : null;
  showFrame();
  if (run.phase === 'running') requestDriveFrame();
  if (previousPhase !== 'ready' && run.phase === 'ready') ui.drive.focus({ preventScroll: true });
  if (previousPhase !== 'running' && run.phase === 'running') {
    ui.canvas.focus({ preventScroll: true });

  }
}

// Yerel click olayı klavye/yardımcı teknolojiyle de çalışır. Örtük dokunmatik
// yakalamada bırakma düğmeye gönderilse bile parmak dışarıdaysa seçim iptal edilir.
function onRelease(button, action) {
  let canceled = false;
  button.addEventListener('pointerdown', () => { canceled = false; });
  button.addEventListener('pointercancel', () => { canceled = true; });
  button.addEventListener('pointerup', event => {
    const hit = document.elementFromPoint(event.clientX, event.clientY);
    canceled = !hit || !button.contains(hit);
  });
  button.addEventListener('click', event => {
    if (!event.detail || !canceled) action();
    canceled = false;
  });
}

// Tam ekran isteği tarayıcı tarafından reddedilirse kabin pencerenin tamamını kullanır.
function fullscreenElement() {
  return document.fullscreenElement || document.webkitFullscreenElement;
}

function syncFullscreen() {
  const expanded = Boolean(fullscreenElement()) || document.body.dataset.windowMode === 'focus';
  ui.fullscreen.setAttribute('aria-pressed', String(expanded));
  ui.fullscreenLabel.textContent = expanded ? 'Exit full screen' : 'Full screen';
}

async function changeFullscreen(enter) {
  const root = document.documentElement;
  if (enter) {
    if (fullscreenElement() || document.body.dataset.windowMode === 'focus') return;
    const request = root.requestFullscreen || root.webkitRequestFullscreen;
    try {
      if (request) await request.call(root);
      else document.body.dataset.windowMode = 'focus';
    } catch {
      document.body.dataset.windowMode = 'focus';
    }
  } else {
    delete document.body.dataset.windowMode;
    const exit = document.exitFullscreen || document.webkitExitFullscreen;
    if (exit && fullscreenElement()) {
      try { await exit.call(document); } catch { /* Tarayıcı Esc ile daha önce çıkmış olabilir. */ }
    }
  }
  syncFullscreen();
}

function bindInput() {
  ui.tires.forEach((button, index) => onRelease(button, () => commit('tire', index)));
  ui.conditions.forEach(button => onRelease(button, () => commit('condition', button.dataset.condition)));
  onRelease(ui.reset, () => commit('reset'));
  onRelease(ui.drive, () => {
    if (document.hidden) return;
    if (run.phase === 'ready') changeFullscreen(true);
    commit('drive');
  });
  onRelease(ui.fullscreen, () => changeFullscreen(ui.fullscreen.getAttribute('aria-pressed') !== 'true'));
  document.addEventListener('fullscreenchange', syncFullscreen);
  document.addEventListener('webkitfullscreenchange', syncFullscreen);
  const guide = document.getElementById('field-guide');
  onRelease(document.getElementById('guide-open'), () => {
    if (run.phase === 'running') commit('pause');
    guide.showModal();
  });
  onRelease(document.getElementById('guide-close'), () => guide.close());
  onRelease(ui.overlayAction, () => {
    if (run.phase === 'disabled') commit('reset');
    else if (!document.hidden && run.phase === 'paused') commit('drive');
  });

  window.addEventListener('keydown', event => {
    if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey || event.defaultPrevented ||
        event.target.isContentEditable || event.target.closest?.('input, textarea, select')) return;
    if (guide.open) return;
    if (event.key === 'Escape' && document.body.dataset.windowMode === 'focus') {
      changeFullscreen(false);
      return;
    }
    // Üst sıra ve sayısal takımdaki fiziksel konumları farklı klavye düzenlerinde de tanı.
    const digitCode = /^(?:Digit|Numpad)([1-4])$/.exec(event.code);
    const tireKey = /^[1-4]$/.test(event.key) ? event.key : digitCode?.[1];
    if (!tireKey && event.key.toLowerCase() !== 'r') return;
    event.preventDefault();
    if (!event.repeat) commit(tireKey ? 'tire' : 'reset', Number(tireKey) - 1);
  });

  function suspend() {
    if (run.phase === 'running') commit('pause');
  }
  window.addEventListener('blur', suspend);
  window.addEventListener('pagehide', suspend);
  document.addEventListener('visibilitychange', () => { if (document.hidden) suspend(); });
}

// KURAL — Bu bölüm saat, ses, DOM ve çizim yüzeyi kullanmaz.
function tireMatches(state) {
  return state.selected === DESIGN.terrains[state.zone].requiredTire;
}

function applyCommand(state, command, value) {
  switch (command) {
    case 'reset':
      Object.assign(state, readyState(state.condition));
      return true;
    case 'drive':
      if (state.phase !== 'ready' && state.phase !== 'paused') return false;
      if (state.phase === 'ready') state.selected = 0;
      state.phase = 'running';
      return true;
    case 'pause':
      if (state.phase !== 'running') return false;
      state.phase = 'paused';
      return true;
    case 'condition':
      if (state.phase !== 'ready' || !['A', 'B'].includes(value)) return false;
      state.condition = value;
      return true;
    case 'tire':
      if ((state.phase !== 'running' && state.phase !== 'ready') || !Number.isInteger(value) || !DESIGN.terrains[value]) return false;
      state.selected = value;
      if (tireMatches(state)) state.mismatchUs = 0;
      return true;
    default:
      return false;
  }
}

// B'deki doğrusal yükselişin alanı. Kumdaki görünür yavaşlama da aynı eğriyi izler.
function rampArea(seconds) {
  const ramp = DESIGN.rampSeconds;
  if (ramp <= 0) return seconds;
  if (seconds >= ramp) return seconds - ramp / 2;
  return seconds * seconds / (2 * ramp);
}

function advanceDrive(state, deltaUs) {
  if (state.phase !== 'running' || deltaUs <= 0) return;
  const zoneLength = toUs(DESIGN.zoneSeconds);
  const limit = toUs(DESIGN.breakdownSeconds);
  let remaining = deltaUs;
  // Uzun bir kare birden çok sınırı aşabilir. Her yüzeydeki gerçek süreyi ayrı işleriz.
  while (remaining > 0 && state.phase === 'running') {
    const wrong = !tireMatches(state);
    const step = Math.min(remaining, zoneLength - state.zoneUs, wrong ? limit - state.damageUs : Infinity);
    let travelStep = step / US;
    if (wrong) {
      const from = state.mismatchUs / US;
      state.damageUs += step;
      state.mismatchUs += step;
      if (state.zone === 2) {
        const exposure = state.condition === 'A' ? step / US : rampArea(state.mismatchUs / US) - rampArea(from);
        travelStep -= (1 - DESIGN.sandMinSpeed) * exposure;
      }
    }
    state.elapsedUs += step;
    state.zoneUs += step;
    state.travel += travelStep;
    remaining -= step;

    if (state.damageUs >= limit) {
      state.phase = 'disabled';
    } else if (state.zoneUs === zoneLength) {
      state.zone = (state.zone + 1) % DESIGN.terrains.length;
      state.zoneUs = 0;
      if (tireMatches(state)) state.mismatchUs = 0;
    }
  }
}

function getFrame(state, reducedMotion = false) {
  const disabled = state.phase === 'disabled';
  const stage = disabled ? 4 : DESIGN.damageStages.filter(t => state.damageUs >= toUs(t)).length;
  let intensity = 0;
  if (state.phase !== 'ready' && !disabled && !tireMatches(state)) {
    intensity = state.condition === 'A' || DESIGN.rampSeconds <= 0
      ? 1 : Math.min(1, state.mismatchUs / toUs(DESIGN.rampSeconds));
  }
  const lead = Math.min(toUs(DESIGN.warningSeconds), toUs(DESIGN.zoneSeconds));
  const blinkTime = state.zoneUs - (toUs(DESIGN.zoneSeconds) - lead);
  const transitionSoon = state.phase === 'running' && blinkTime >= 0;
  const warning = transitionSoon && (reducedMotion ||
    Math.floor(blinkTime / Math.max(1, toUs(DESIGN.warningBeatSeconds))) % 2 === 0);
  return {
    phase: state.phase, selected: state.selected, zone: state.zone, travel: state.travel,
    elapsed: state.elapsedUs / US, damage: state.damageUs / US, stage, intensity, transitionSoon, warning, reducedMotion
  };
}

// ÇIKTI — Sadece koşu sırasında saat ilerler. Duraklamadan sonraki ilk zaman damgası sıfırdan bağlanır.
function syncClock(now) {
  if (run.phase !== 'running' || lastClockUs === null) return;
  const currentUs = Math.max(lastClockUs, Math.round(now * 1000));
  advanceDrive(run, currentUs - lastClockUs);
  lastClockUs = currentUs;
}

function requestDriveFrame() {
  if (animationId) return;
  animationId = requestAnimationFrame(() => {
    animationId = 0;
    syncClock(performance.now());
    showFrame();
    if (run.phase === 'running') requestDriveFrame();
  });
}

function clearPulse() {
  clearTimeout(pulseTimer);
  ui.tires.forEach(button => button.classList.remove('is-pulsing'));
}

function pulseTire(button) {
  clearPulse();
  void button.offsetWidth;
  button.classList.add('is-pulsing');
  pulseTimer = setTimeout(() => button.classList.remove('is-pulsing'), DESIGN.pulseMs);
}

function mechanicalClick() {
  const Audio = window.AudioContext || window.webkitAudioContext;
  if (!Audio || !DESIGN.clickVolume) return;
  // İlk kullanıcı hareketinde ses açılır; ses kapalıyken görsel onay yine çalışır.
  try {
    if (!clickAudio) clickAudio = new Audio();
    if (clickAudio.state === 'suspended') clickAudio.resume().catch(() => {});
    const at = clickAudio.currentTime;
    const end = at + DESIGN.clickSeconds;
    const strike = clickAudio.createOscillator();
    const gain = clickAudio.createGain();
    strike.type = 'triangle';
    strike.frequency.setValueAtTime(1350, at);
    strike.frequency.exponentialRampToValueAtTime(100, end);
    gain.gain.setValueAtTime(DESIGN.clickVolume, at);
    gain.gain.exponentialRampToValueAtTime(0.0001, end);
    strike.connect(gain).connect(clickAudio.destination);
    strike.start(at);
    strike.stop(end);
    strike.onended = () => { strike.disconnect(); gain.disconnect(); };
  } catch { /* Ses aygıtı kullanılamıyorsa düğmenin görsel darbesi yeterlidir. */ }
}

const phaseText = { ready: 'Ready', running: 'Driving', paused: 'Paused', disabled: 'Disabled' };
const driveText = { ready: 'Start engine', running: 'Driving', paused: 'Resume', disabled: 'Disabled' };

function announceFrame(frame) {
  const cues = [
    'The dash vibrates and dark smoke rises.', 'Water blurs the glass and the wheel drifts.',
    'Dust billows and the road slows.', 'Stones strike the glass and the cockpit jolts.'
  ];
  const faint = [
    'The dash begins to tremble.', 'Water beads on the glass.',
    'A veil of dust starts to rise.', 'A few stones tick against the glass.'
  ];
  const wear = ['', 'Small chips mark the glass.', 'Cracks and grime spread across the glass.',
    'Deep cracks and heavy smoke obscure the view.', 'The windshield has shattered.'];
  const cueSet = frame.intensity < 1 ? faint : cues;
  const physicalCue = frame.phase === 'running' && frame.intensity > 0 ? cueSet[frame.zone] : '';
  const text = [
    phaseText[frame.phase] + '.', DESIGN.terrains[frame.zone].surface + '.',
    DESIGN.terrains[frame.selected].tire + ' equipped.', physicalCue, wear[frame.stage],
    frame.phase === 'disabled' ? 'Vehicle Disabled — Reset.' : ''
  ].filter(Boolean).join(' ');
  if (text !== lastNarration) {
    ui.live.textContent = text;
    lastNarration = text;
  }
}

function showConsole(frame) {
  const { phase, selected, zone, warning, transitionSoon } = frame;
  const snapshot = [phase, selected, zone, warning, transitionSoon, run.condition].join('/');
  if (snapshot === lastConsole) return;
  lastConsole = snapshot;
  document.body.dataset.phase = phase;
  ui.phase.textContent = phaseText[phase];
  ui.surface.textContent = DESIGN.terrains[zone].surface;
  const terrain = DESIGN.terrains[zone];
  ui.place.textContent = terrain.place;
  ui.canvas.setAttribute('aria-label', terrain.surface + ' — ' + terrain.place + ', viewed from the cockpit.');
  ui.inputNote.textContent = phase === 'ready' ? 'Try 1–4. Each drive starts on Slick.' : 'Press 1–4 or tap a tire';
  ui.warningLamp.classList.toggle('is-armed', transitionSoon);
  ui.warningLamp.classList.toggle('is-lit', warning);
  const next = DESIGN.terrains[(zone + 1) % DESIGN.terrains.length].surface;
  const warningText = transitionSoon ? next + ' ahead' : 'Standby';
  if (ui.warningText.textContent !== warningText) ui.warningText.textContent = warningText;
  ui.driveLabel.textContent = driveText[phase];
  ui.note.textContent = run.condition === 'A' || DESIGN.rampSeconds <= 0
    ? 'Hazards appear at full strength as soon as a mismatch begins.'
    : `Hazards build to full strength over ${DESIGN.rampSeconds} seconds after a mismatch begins.`;
  ui.drive.disabled = phase === 'running' || phase === 'disabled';
  ui.tires.forEach((button, i) => {
    button.setAttribute('aria-pressed', String(i === selected));
    button.setAttribute('aria-disabled', String(phase !== 'running' && phase !== 'ready'));
  });
  ui.conditions.forEach(button => {
    button.setAttribute('aria-pressed', String(button.dataset.condition === run.condition));
    button.setAttribute('aria-disabled', String(phase !== 'ready'));
  });
  ui.steps.forEach((step, i) => {
    step.classList.toggle('is-active', i === zone);
    if (i === zone) step.setAttribute('aria-current', 'step');
    else step.removeAttribute('aria-current');
  });
  ui.overlay.hidden = phase !== 'paused' && phase !== 'disabled';
  if (!ui.overlay.hidden) {
    const paused = phase === 'paused';
    ui.overlayTitle.textContent = paused ? 'Drive paused' : 'Vehicle Disabled — Reset';
    ui.overlayDescription.textContent = paused ? 'Your drive is held in place.' : 'Reset to return to the starting line.';
    ui.overlayAction.textContent = paused ? 'Resume' : 'Reset';
  }
}

function showFrame() {
  const frame = getFrame(run, ui.motion.matches);
  drawCockpit(ui.canvas, frame);
  showConsole(frame);
  announceFrame(frame);
}

function mountConsole() {
  const id = name => document.getElementById(name);
  const all = selector => Array.from(document.querySelectorAll(selector));
  ui = {
    warningLamp: id('transition-lamp'), warningText: id('transition-text'), place: id('place-label'),
    fullscreen: id('fullscreen-toggle'), fullscreenLabel: id('fullscreen-label'), inputNote: id('input-note'),
    canvas: id('cockpit'), drive: id('drive'), driveLabel: id('drive-label'), reset: id('reset'),
    phase: id('phase-label'), surface: id('surface-label'), note: id('condition-note'), live: id('live'), overlay: id('scene-overlay'),
    overlayAction: id('overlay-action'), overlayTitle: id('overlay-title'), overlayDescription: id('overlay-description'),
    tires: all('[data-tire]'), steps: all('[data-step]'), conditions: all('[data-condition]'),
    motion: matchMedia('(prefers-reduced-motion: reduce)')
  };
  const style = document.documentElement.style;
  for (const [name, value] of Object.entries(DESIGN.ui)) {
    const cssName = name.replace(/[A-Z]/g, letter => '-' + letter.toLowerCase());
    style.setProperty('--' + cssName, value);
  }
  style.setProperty('--pulse-duration', DESIGN.pulseMs + 'ms');
  function label(element, selector, text) {
    const node = element.querySelector(selector);
    if (node) node.textContent = text;
  }
  ui.tires.forEach((button, i) => {
    const surfaces = DESIGN.terrains.filter(terrain => terrain.requiredTire === i);
    label(button, '.tire-name', DESIGN.terrains[i].tire);
    label(button, '.tire-surface', surfaces.map(terrain => terrain.surface).join(' / '));
  });
  ui.steps.forEach((step, i) => label(step, '.step-name', DESIGN.terrains[i].surface));
  ui.canvas.setAttribute('tabindex', '-1');
  bindInput();
  showFrame();
  if (typeof ResizeObserver !== 'undefined') new ResizeObserver(showFrame).observe(ui.canvas);
  window.addEventListener('resize', showFrame);
  ui.motion.addEventListener('change', showFrame);
}

// ÇIKTI · Ön cam, arazi ve kokpit. Çizim, kuralların ürettiği kareyi yalnızca okur.
function drawCockpit(canvas, frame) {
  if (!canvas.cockpitPainter) canvas.cockpitPainter = createCockpitPainter(canvas);
  canvas.cockpitPainter(frame);
}

function createCockpitPainter(canvas) {
  const cfg = DESIGN.scene;
  const ink = cfg.palette;
  const width = cfg.width;
  const height = cfg.height;
  const horizon = cfg.horizon;
  const ctx = canvas.getContext('2d');
  const mountainPlate = document.createElement('canvas');
  const worldPlate = document.createElement('canvas');
  const bg = mountainPlate.getContext('2d');
  const world = worldPlate.getContext('2d');
  let backdropZone = -1;
  let wheelX = 225;
  let pixelsX = 0;
  let pixelsY = 0;
  let round = 1;

  function polygon(c, points, fill) {
    c.beginPath();
    c.moveTo(points[0][0], points[0][1]);
    for (let i = 1; i < points.length; i++) c.lineTo(points[i][0], points[i][1]);
    c.closePath();
    c.fillStyle = fill;
    c.fill();
  }

  function line(c, points, color, weight) {
    c.beginPath();
    c.moveTo(points[0][0], points[0][1]);
    for (let i = 1; i < points.length; i++) c.lineTo(points[i][0], points[i][1]);
    c.strokeStyle = color;
    c.lineWidth = weight;
    c.stroke();
  }

  function ellipse(c, x, y, rx, ry, fill) {
    if (rx <= 0 || ry <= 0) return;
    c.beginPath();
    c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    c.fillStyle = fill;
    c.fill();
  }

  // Tohumlu desenler aynı yerde kalır; her karede rastgele titreşim üretmez.
  function noise(n) {
    const value = Math.sin(n * 78.233 + 11.17) * 43758.5453;
    return value - Math.floor(value);
  }

  function pine(c, x, y, size, distant = false) {
    const crown = distant ? ink.distantTree : ink.tree;
    c.save();
    c.translate(x, y);
    c.scale(size, size);
    c.fillStyle = ink.bark;
    c.fillRect(-0.049, -0.29, 0.098, 0.29);
    polygon(c, [[0,-1],[-0.16,-0.66],[-0.09,-0.69],[-0.23,-0.46],[-0.15,-0.48],[-0.3,-0.2],[-0.18,-0.22],[-0.35,-0.09],[-0.04,-0.12],[0.17,-0.08],[0.29,-0.1],[0.16,-0.32],[0.23,-0.29],[0.1,-0.53],[0.16,-0.52],[0.06,-0.75],[0.085,-0.73]], crown);
    if (!distant) {
      polygon(c, [[0,-1],[-0.16,-0.66],[-0.04,-0.71],[-0.22,-0.47],[-0.07,-0.53],[-0.28,-0.21],[-0.085,-0.31],[-0.23,-0.13],[0.015,-0.25]], ink.treeLight);
      polygon(c, [[0.01,-0.82],[0.105,-0.55],[0.06,-0.58],[0.18,-0.37],[0.1,-0.39],[0.28,-0.11],[0.10,-0.12],[0.02,-0.28]], ink.treeShade);
    }
    c.restore();
  }

  function mountains() {
    // Plakayı sadece boyut değiştiğinde yeniden basarız.
    bg.setTransform(pixelsX / width, 0, 0, pixelsY / height, 0, 0);
    const sky = bg.createLinearGradient(0, 0, 0, horizon + 10);
    sky.addColorStop(0, ink.skyTop);
    sky.addColorStop(1, ink.skyBottom);
    bg.fillStyle = sky;
    bg.fillRect(0, 0, width, height);
    ellipse(bg, 657, 83, 32 * round, 32, ink.sun);
    polygon(bg, [[55,57],[101,57],[112,53],[140,53],[153,51],[176,51],[189,55],[215,55],[223,59],[55,59]], ink.cloud);
    polygon(bg, [[759,74],[793,74],[803,70],[842,70],[854,73],[893,73],[906,76],[755,76]], ink.cloud);
    polygon(bg, [[310,109],[351,105],[370,106],[386,103],[406,104],[420,109]], ink.cloud);
    polygon(bg, [[0,148],[48,128],[89,138],[159,99],[199,120],[243,113],[288,135],[337,120],[366,123],[419,98],[439,103],[455,96],[496,122],[524,110],[548,115],[611,83],[636,104],[654,99],[701,122],[735,105],[768,123],[818,94],[841,98],[866,79],[907,109],[936,91],[1000,129],[1000,240],[0,240]], ink.farPeak);
    polygon(bg, [[339,133],[419,98],[438,104],[424,105],[394,126],[411,119],[396,137]], ink.farLight);
    polygon(bg, [[538,134],[611,83],[599,106],[605,102],[590,121],[603,114],[568,136]], ink.farLight);
    polygon(bg, [[814,126],[866,79],[852,106],[855,103],[845,120]], ink.farLight);
    polygon(bg, [[0,97],[42,102],[78,124],[134,115],[200,142],[237,136],[284,152],[325,144],[371,151],[409,136],[465,145],[489,131],[525,139],[559,125],[591,134],[639,118],[680,141],[734,110],[774,131],[812,116],[862,124],[924,92],[1000,108],[1000,253],[0,253]], ink.rearPeak);
    polygon(bg, [[238,144],[283,152],[326,144],[369,151],[400,141],[377,157],[340,158],[328,165]], ink.rearLight);
    polygon(bg, [[599,146],[639,118],[624,135],[627,139],[607,157]], ink.rearLight);
    polygon(bg, [[668,157],[734,110],[725,128],[736,119],[720,148],[688,159]], ink.rearLight);
    polygon(bg, [[0,81],[52,100],[84,100],[109,113],[135,113],[146,126],[165,130],[192,149],[216,152],[235,165],[266,172],[299,176],[345,190],[385,200],[0,280]], ink.ridge);
    polygon(bg, [[0,81],[49,100],[84,100],[104,111],[68,110],[48,105],[35,107],[72,119],[93,122],[132,123],[147,131],[110,130],[151,143],[140,143],[170,151],[123,146],[113,139],[93,138],[82,130],[54,127],[39,116],[0,112]], ink.ridgeLight);
    polygon(bg, [[19,124],[71,140],[91,141],[114,154],[146,159],[176,170],[220,173],[249,183],[179,176],[140,173],[106,163],[86,163],[63,148],[26,142]], ink.cliffDark);
    polygon(bg, [[1000,83],[952,90],[931,104],[895,107],[880,118],[867,120],[839,140],[803,149],[788,151],[760,164],[729,170],[704,183],[665,190],[639,206],[1000,257]], ink.cliff);
    polygon(bg, [[1000,83],[952,90],[929,105],[895,107],[880,118],[866,121],[845,137],[873,131],[887,121],[915,119],[929,109],[961,106],[973,95],[1000,96]], ink.cliffLight);
    polygon(bg, [[1000,119],[967,127],[926,129],[901,143],[870,144],[852,153],[868,149],[899,148],[928,139],[951,138],[970,129],[1000,129]], ink.cliffDark);
    polygon(bg, [[416,152],[448,145],[462,146],[489,131],[475,146],[479,144],[460,154],[461,150],[432,161]], ink.rearLight);
    polygon(bg, [[533,147],[559,125],[580,131],[570,132],[559,130],[554,139],[548,139]], ink.rearLight);
    polygon(bg, [[753,145],[774,131],[811,116],[795,132],[795,128],[780,142],[767,145],[756,151]], ink.rearLight);
    // Durgun uzaklık ile kayan yakın yol arasında çam sırtları derinlik verir.
    polygon(bg, [[0,173],[54,160],[125,163],[197,177],[264,174],[338,190],[418,184],[478,187],[562,180],[642,177],[701,171],[757,174],[830,160],[895,166],[957,149],[1000,153],[1000,278],[0,278]], ink.distantTree);
    for (let i = 0; i < 156; i++) {
      const x = i * 6.5;
      const y = 181 - 8 * Math.sin(x / 103 + 0.5) - 9 * Math.cos(x / 145);
      pine(bg, x, y, 5 + noise(i + 3) * 13, true);
    }
    polygon(bg, [[0,183],[67,175],[151,179],[212,184],[277,183],[347,193],[426,185],[500,190],[547,184],[597,185],[654,182],[692,185],[756,178],[838,173],[922,179],[1000,171],[1000,440],[0,440]], ink.grass);
    polygon(bg, [[0,200],[71,184],[170,186],[222,189],[149,190],[184,196],[96,197],[66,202]], ink.grassLight);
    polygon(bg, [[0,229],[122,202],[245,194],[307,197],[370,194],[347,199],[256,203],[232,207],[151,212],[100,218],[52,230],[0,240]], ink.grassDark);
    polygon(bg, [[664,197],[731,189],[763,189],[830,182],[917,185],[856,186],[819,192],[775,193],[753,197],[702,201]], ink.grassLight);
    polygon(bg, [[677,213],[741,204],[874,198],[955,184],[1000,187],[1000,205],[913,205],[865,208],[803,208],[769,213]], ink.grassDark);
    for (let i = 0; i < 34; i++) {
      const baseX = i < 18 ? 10 + noise(i + 17) * 386 : 695 + noise(i + 4) * 300;
      const ground = 183 + noise(i + 21) * 22;
      const size = (6 + noise(i + 20) * 18) * (0.7 + Math.abs(baseX - 550) / 700);
      pine(bg, baseX, ground, size);
    }
    // İnce baskı tanesi düz renklerin yüzeyini birleştirir.
    bg.save();
    bg.globalAlpha = 0.09;
    for (let i = 0; i < 3000; i++) {
      bg.fillStyle = i % 2 ? ink.paper : ink.cliffDark;
      bg.fillRect(noise(i * 3 + 9) * width, noise(i * 3 + 11) * height, 0.65, 0.65);
    }
    bg.restore();
  }

  // Yol doğru lastikle de okunur. Sis, su yansımaları, kum sırtları ve ocak basamakları
  // çevrenin parçasıdır; ön camdaki uyumsuzluk etkileri ayrı çizilir.
  function sky(colors) {
    const gradient = bg.createLinearGradient(0, 0, 0, horizon);
    gradient.addColorStop(0, colors.sky);
    gradient.addColorStop(1, colors.haze);
    bg.fillStyle = gradient;
    bg.fillRect(0, 0, width, height);
  }

  function shape(path, color) {
    bg.fillStyle = color;
    bg.fill(new Path2D(path));
  }

  function stormCrossing(c) {
    sky(c);
    // Alçak bulut güvertesi, sis içindeki tepeler ve altta geniş bir göl.
    shape('M0 0H1000V49Q900 21 847 47Q787 38 758 64Q709 57 670 48Q620 66 568 52Q510 85 450 68Q400 91 359 74Q296 81 263 64Q210 82 153 63Q95 76 0 54Z', c.shadow);
    shape('M0 0H1000V23Q927 11 869 28Q811 22 774 39Q709 43 653 31Q594 48 557 38Q502 58 453 49Q382 66 335 54Q289 57 244 42Q189 66 150 45Q76 59 0 38Z', c.deep);
    for (let i = 0; i < 52; i++) {
      const x = noise(i + 20) * width, y = 82 + noise(i + 26) * 60;
      line(bg, [[x,y],[x-7,y+14]], c.mist, 0.65);
    }
    shape('M0 124Q56 92 129 117T277 124Q336 104 402 134T538 141Q634 99 711 120T855 121Q927 89 1000 104V230H0Z', c.far);
    shape('M0 136Q95 115 201 149T404 146Q454 139 536 166Q619 148 659 157Q752 121 819 140T1000 122V230H0Z', c.middle);
    bg.fillStyle = c.water;
    bg.fillRect(0, 178, width, height - 178);
    for (let i = 0; i < 90; i++) {
      const x = noise(i+24) * width, y = 182 + noise(i+49)*179;
      bg.fillStyle = i % 4 ? c.reflection : c.middle;
      bg.fillRect(x,y,4 + noise(i+31) * (y-160) * 0.85, 0.8 + (y-170)*0.008);
    }
    // Kıyı boyunca çam siluetleri; suyun üstündeki beton viyadük ayrı bir yer işaretidir.
    for (let i=0; i<105; i++) {
      const x=i*10;
      const base = 177 + Math.sin(x/84)*7;
      pine(bg,x,base,9+noise(i+113)*22);
    }
    const deckY = x => 181 - (x - 565) * 0.125;
    for (let x=590; x<1050; x+=55) {
      const y=deckY(x), s=(x-550)/450;
      polygon(bg,[[x,y],[x+4+s*6,y],[x+3+s*6,193],[x+1,193]],c.struct);
      line(bg,[[x-1,y-4],[x-1,y-7-s*6]],c.struct,1+s);
    }
    polygon(bg,[[559,180],[1000,124],[1000,133],[559,183]],c.struct);
    line(bg,[[560,177],[1000,115]],c.struct,1.8);
  }

  function dunes(c) {
    sky(c);
    ellipse(bg,713,72,29*round,29,c.sun);
    // Üst üste binen hilal biçimli kumullar; keskin rüzgâraltı yüzleri ve eş yükselti çizgileri.
    shape('M0 146Q93 137 148 107Q209 81 276 104Q355 145 417 143Q515 142 587 110Q691 57 797 104Q894 143 1000 102V310H0Z',c.far);
    shape('M0 146Q93 137 148 107Q200 84 224 93Q202 105 184 128Q158 151 108 168ZM589 110Q665 71 710 84Q675 98 644 132Q629 146 591 153Z',c.light);
    shape('M0 133Q91 97 158 129Q272 181 384 142Q459 114 533 134Q632 171 733 140Q882 88 1000 133V318H0Z',c.middle);
    shape('M63 117Q100 110 154 127Q230 159 285 160Q231 175 173 164Q134 155 110 135Z M702 150Q805 116 871 116Q846 134 818 147Q750 172 681 169Z',c.shade);
    shape('M0 163Q128 197 249 166Q342 137 416 164Q497 194 572 180Q678 167 745 174Q844 190 928 161Q971 147 1000 151V440H0Z',c.floor);
    shape('M0 177Q105 196 210 170Q159 195 101 206Q47 215 0 211ZM630 185Q726 163 790 179Q760 177 708 192Q656 208 617 203ZM844 197Q909 190 1000 158V173Q926 202 844 205Z',c.shade);
    for (let i=0;i<55;i++) {
      const x=noise(i+9)*width, y=204+noise(i+82)*150;
      const s=7+(y-192)*0.32;
      bg.beginPath(); bg.moveTo(x-s,y); bg.quadraticCurveTo(x,y-3.4,x+s,y-0.5);
      bg.strokeStyle=i%4 ? c.grain : c.light; bg.lineWidth=.6+(y-197)*.007; bg.stroke();
    }
  }

  function quarry(c) {
    sky(c);
    polygon(bg,[[0,77],[67,94],[114,86],[172,121],[235,116],[271,133],[347,109],[396,128],[438,118],[495,151],[577,129],[610,139],[690,102],[734,107],[805,74],[862,100],[904,83],[1000,113],[1000,320],[0,320]],c.far);
    // Kırık yüzeyli basamaklar ve düz şev yolları kaya ocağının siluetini oluşturur.
    polygon(bg,[[0,59],[105,56],[125,76],[200,73],[218,91],[288,90],[305,113],[371,111],[390,131],[456,131],[466,143],[549,151],[586,204],[0,239]],c.wall);
    polygon(bg,[[0,83],[121,78],[199,75],[210,87],[134,88],[124,108],[26,110]],c.light);
    polygon(bg,[[0,130],[130,121],[151,105],[270,99],[286,93],[305,113],[227,116],[213,127],[110,131],[91,146],[0,150]],c.shade);
    polygon(bg,[[0,151],[93,145],[111,130],[211,126],[228,115],[365,113],[385,129],[257,131],[244,141],[137,145],[119,158],[0,168]],c.light);
    polygon(bg,[[578,172],[641,154],[651,142],[723,141],[745,115],[826,117],[848,88],[917,83],[937,59],[1000,53],[1000,241],[576,231]],c.wall);
    polygon(bg,[[610,174],[651,147],[724,145],[741,128],[816,126],[826,117],[847,89],[868,89],[850,121],[836,137],[754,140],[731,159],[662,163]],c.light);
    polygon(bg,[[784,168],[809,144],[874,138],[896,112],[976,106],[1000,77],[1000,111],[980,122],[910,125],[887,150],[818,156]],c.shade);
    shape('M0 183L63 175 122 183 171 170 259 182 321 173 425 187 520 181 620 185 742 175 820 180 899 170 1000 175V440H0Z',c.floor);
    for (let i=0;i<200;i++) {
      const x=noise(i+17)*width, y=187+noise(i+94)*180;
      const size=(1+noise(i+22)*2.6)*(y-160)/100;
      polygon(bg,[[x-size,y],[x-size*.3,y-size*.7],[x+size*.7,y-size*.34],[x+size,y+size*.12]],i%3 ? c.grain : c.light);
    }
    // Maden taşıyıcısının çelik kafesi ve ayakları.
    const topY = x => 136 - (x-100)*.18;
    for (let x=102; x<339; x+=19) {
      line(bg,[[x,topY(x)],[x+18,topY(x+18)+8],[x+18,topY(x+18)]],c.steel,1.5);
    }
    for (const x of [117,232,322]) {
      const y=topY(x)+7;
      polygon(bg,[[x,y],[x+5,y],[x+9,181],[x+6,181]],c.steel);
      line(bg,[[x+3,y+3],[x-10,181]],c.steel,2.5);
    }
    line(bg,[[96,137],[352,91]],c.steel,3);
    line(bg,[[96,145],[352,99]],c.steel,2.1);
    polygon(bg,[[326,86],[350,83],[361,89],[362,101],[333,105]],c.steel);
  }

  function backdrop(zone) {
    bg.setTransform(pixelsX / width, 0, 0, pixelsY / height, 0, 0);
    if (zone === 0) mountains();
    if (zone === 1) stormCrossing(cfg.wet);
    if (zone === 2) dunes(cfg.sand);
    if (zone === 3) quarry(cfg.gravel);
  }

  function boulder(x,y,size) {
    const c=cfg.gravel;
    polygon(world,[[x-size,y],[x-size*.75,y-size*.54],[x-size*.2,y-size*.79],[x+size*.42,y-size*.65],[x+size,y-size*.1],[x+size*.57,y+size*.12]],c.shade);
    polygon(world,[[x-size,y],[x-size*.75,y-size*.54],[x-size*.2,y-size*.79],[x+size*.12,y-size*.45],[x-size*.19,y-size*.07]],c.light);
    polygon(world,[[x+size*.12,y-size*.45],[x+size*.42,y-size*.65],[x+size,y-size*.1],[x+size*.54,y-size*.03]],c.wall);
  }

  function cactus(x,y,size) {
    world.save();
    world.translate(x,y); world.scale(size,size);
    world.lineCap='round'; world.lineJoin='round';
    line(world,[[0,0],[0,-.95]],cfg.sand.plant,.12);
    line(world,[[0,-.38],[-.2,-.5],[-.2,-.72]],cfg.sand.plant,.09);
    line(world,[[0,-.61],[.19,-.69],[.19,-.84]],cfg.sand.plant,.085);
    line(world,[[-.022,-.03],[-.022,-.9]],cfg.sand.plantLight,.018);
    world.restore();
  }

  function ensureSize() {
    const box = canvas.getBoundingClientRect();
    const ratio = Math.min(window.devicePixelRatio || 1, cfg.pixelRatioLimit);
    const w = Math.max(1, Math.round(box.width * ratio));
    const h = Math.max(1, Math.round(box.height * ratio));
    if (w === pixelsX && h === pixelsY) return;
    pixelsX = w;
    pixelsY = h;
    for (const plate of [canvas, mountainPlate, worldPlate]) {
      plate.width = w;
      plate.height = h;
    }
    round = width / height * h / w;
    const visible = Math.min(1, canvas.parentElement.clientWidth / box.width);
    wheelX = width * ((1 - visible) / 2 + .225 * visible);
    backdropZone = -1;
  }

  function center(p, travel) {
    return 550 + 46 * Math.sin(6.1 * p) - 49 * p + 15 * Math.sin(travel * 0.32) * Math.sin(Math.PI * p);
  }

  function roadPoint(p, side, travel) {
    return [center(p, travel) + side * (2 + p * cfg.roadHalfWidth), horizon + p * cfg.roadDepth];
  }

  function ribbon(from, to, nearSide, farSide, travel, fill) {
    const pts = [];
    const steps = Math.max(2, Math.ceil((to - from) * 34));
    for (let j = 0; j <= steps; j++) pts.push(roadPoint(from + (to - from) * j / steps, nearSide, travel));
    for (let j = steps; j >= 0; j--) pts.push(roadPoint(from + (to - from) * j / steps, farSide, travel));
    polygon(world, pts, fill);
  }

  function depth(d) {
    return 2.25 / (1.88 + Math.max(0, d));
  }

  function roadside(x, y, p, side, variant) {
    const size = p * 48;
    if (variant % 3 === 0) {
      // Reflektör dikmeleri düz hareketin ve güçlü perspektifin okunmasını sağlar.
      const w = 0.105 * size;
      polygon(world, [[x-w,y],[x-w*0.72,y-size*0.72],[x+w*0.5,y-size*0.78],[x+w*0.8,y]], ink.paper);
      polygon(world, [[x-w*0.72,y-size*0.61],[x+w*0.54,y-size*0.65],[x+w*0.56,y-size*0.5],[x-w*0.79,y-size*0.46]], ink.cliffDark);
      polygon(world, [[x,y],[x+w,y],[x+w*2.6,y+size*0.05],[x+w*0.8,y+size*0.07]], ink.grassDark);
    } else {
      const scale = 0.2 + noise(variant + 3) * 0.47;
      const s = size * scale;
      polygon(world, [[x-s*0.65,y],[x-s*0.4,y-s*0.27],[x-s*0.08,y-s*0.35],[x+s*0.16,y-s*0.29],[x+s*0.34,y-s*0.33],[x+s*0.62,y-s*0.04],[x+s*0.87,y+s*0.01]], ink.grassDark);
      polygon(world, [[x-s*0.65,y],[x-s*0.4,y-s*0.27],[x-s*0.08,y-s*0.35],[x+s*0.10,y-s*0.20],[x-s*0.21,y-s*0.18]], ink.grassLight);
      line(world, [[x+s*side,y],[x+s*1.08*side,y-s*0.22],[x+s*1.14*side,y]], ink.grassDark, Math.max(0.4,s*0.05));
    }
  }

  function drawRoad(frame) {
    const t = frame.travel;
    const zone = frame.zone;
    const surface = cfg.surfaces[zone];
    const far = 1.38;
    const distance = t * cfg.scenerySpeed;
    const verge = [ink.grassLight, cfg.wet.struct, cfg.sand.shade, cfg.gravel.grain][zone];
    ribbon(0, far, -1.155, 1.13, t, verge);
    ribbon(0, far, -1.085, 1.07, t, surface.edge);
    ribbon(0, far, -1, 1, t, surface.base);
    if (zone < 2) {
      ribbon(0, far, -0.956, -0.936, t, surface.mark);
      ribbon(0, far, 0.936, 0.956, t, surface.mark);
      const shift = distance % 3.5;
      for (let i = 0; i < 29; i++) {
        const z = i * 3.5 - shift;
        if (z + 1.65 <= 0) continue;
        ribbon(depth(z + 1.65), depth(z), -0.012, 0.012, t, surface.mark);
      }
    } else {
      // Kumda sürekli teker izleri, çakılda kırık ve taşlı bir omuz görünür.
      for (const track of [-0.49, 0.49]) {
        ribbon(0, far, track - 0.042, track + 0.042, t, surface.mark);
        if (zone === 2) ribbon(0, far, track + 0.018, track + 0.038, t, surface.detail);
      }
    }
    if (zone === 1) {
      for (const side of [-1,1]) {
        ribbon(0, far, side * 1.14, side * 1.17, t, cfg.wet.reflection);
      }
    }
    const seeds = zone === 3 ? 260 : 70;
    const fieldLength = zone === 3 || zone === 1 ? 19 : 35;
    for (let i = 0; i < seeds; i++) {
      const z = (noise(i + 170) * fieldLength - distance % fieldLength + fieldLength) % fieldLength;
      const p = depth(z);
      const pos = roadPoint(p, (noise(i + 765) - 0.5) * 1.88, t);
      const [x, y] = pos;
      const s = p * (zone === 1 ? 7.5 : 2.6) * (0.8 + 1.1 * noise(i + 72));
      if (zone === 1) {
        polygon(world, [[x-s*3,y],[x+s*2.4,y-s*0.32],[x+s*5.9,y-s*0.13],[x+s,y+s*0.22],[x-s*5.8,y+s*0.15]], surface.detail);
      } else if (zone === 2) {
        line(world, [[x-s*2,y],[x-s*0.5,y-s*0.37],[x+s,y-s*0.35],[x+s*2.5,y]], surface.detail, Math.max(0.24,p*1.1));
      } else if (zone === 3) {
        polygon(world, [[x-s,y],[x-s*0.23,y-s*0.6],[x+s*0.5,y-s*0.37],[x+s,y+s*0.1],[x-s*0.4,y+s*0.18]], i % 3 ? surface.detail : surface.edge);
      } else {
        line(world, [[x-s,y],[x+s*0.85,y-s*0.12]], surface.detail, Math.max(0.3,p*0.75));
      }
    }
    // Uzaktakiler önce çizilir. Direk, kaya ve çamlar yaklaşırken düzenli büyür.
    const cycle = 84;
    for (let i = 27; i >= 0; i--) {
      const index = (Math.floor(distance / 3) + i) % 28;
      const z = (index * 3 - distance % cycle + cycle) % cycle;
      const p = depth(z);
      for (const side of [-1, 1]) {
        const variant = index + (side === 1 ? 7 : 0);
        const [x,y] = roadPoint(p, side * (1.13 + (variant % 3 ? 0.28 * noise(variant + 43) : 0)), t);
        if (zone === 1) {
          const h = 25*p;
          polygon(world,[[x-h*.19,y],[x-h*.14,y-h],[x+h*.15,y-h],[x+h*.22,y]],cfg.wet.struct);
          line(world,[[x-h*.15,y-h],[x+h*.15,y-h]],cfg.wet.reflection,Math.max(.5,h*.09));
          continue;
        }
        if (zone === 2) {
          if (variant % 4 === 0) cactus(x,y,p*(50+noise(variant)*35));
          continue;
        }
        if (zone === 3) {
          boulder(x,y,p*(6+noise(variant+38)*18));
          const [rx,ry]=roadPoint(p,side*(1.75+noise(variant+52)*.6),t);
          boulder(rx,ry,p*(22+noise(variant+86)*49));
          continue;
        }
        roadside(x, y, p, side, variant);
        const [tx,ty] = roadPoint(p, side * (1.6 + 0.75 * noise(variant + 82)), t);
        if (variant % 3 !== 1) pine(world, tx, ty, p * (95 + 49 * noise(variant + 41)));
        if (variant % 7 === 2 || variant % 7 === 4) {
          const [gx,gy] = roadPoint(p, side * (2.32 + noise(variant + 74) * 0.5), t);
          const size = p * (220 + noise(variant + 128) * 49);
          polygon(world, [[gx-size*0.3,gy+size*0.02],[gx+size*0.14,gy-size*0.04],
            [gx+size*0.98,gy+size*0.01],[gx+size*0.83,gy+size*0.052],[gx+size*0.18,gy+size*0.055]], ink.grassDark);
          pine(world, gx + side*size*0.48, gy + size*0.03, size*0.65);
          pine(world, gx - side*size*0.30, gy - size*0.05, size*0.59);
          pine(world, gx, gy, size);
        }
      }
    }
  }

  function hood() {
    // Kaput, cam dibinde iki katmanlı bir siluet oluşturur.
    polygon(ctx, [[122,371],[190,354],[327,342],[447,339],[634,340],[770,348],[881,361],[912,373]], ink.dashLight);
    polygon(ctx, [[132,371],[205,355],[341,345],[456,342],[634,343],[768,350],[885,365],[909,375]], ink.dashTop);
    polygon(ctx, [[312,349],[376,345],[424,345],[354,350],[234,360]], ink.dashLight);
    polygon(ctx, [[643,346],[734,353],[789,357],[712,355]], ink.dashLight);
    line(ctx, [[318,353],[372,348],[378,348]], ink.dashDark, 1.5);
    line(ctx, [[683,351],[743,358]], ink.dashDark, 1.5);
  }

  function steam(frame, dark, amount) {
    if (amount <= 0) return;
    ctx.save();
    const clock = frame.elapsed * (frame.reducedMotion ? 0.25 : 1);
    const tall = dark ? 197 : 116;
    const breadth = dark ? 36 : 8;
    const base = dark ? 598 : 616;
    const color = dark ? ink.dashDark : ink.smoke;
    const fade = ctx.createLinearGradient(0, 349, 0, 349 - tall);
    fade.addColorStop(0, color + 'e6');
    fade.addColorStop(0.56, color + '90');
    fade.addColorStop(1, color + '00');
    const left = [];
    const right = [];
    for (let i = 0; i <= 30; i++) {
      const p = i / 30;
      const curl = Math.sin(p * 7.4 - clock * 2.4);
      const x = base + p * (30 + curl * (dark ? 29 : 16));
      const y = 349 - p * tall;
      const w = 1.5 + breadth * (0.18 + p) * (0.88 + 0.18 * Math.sin(p * 29 - clock * 6));
      left.push([x - w, y]);
      right.push([x + w, y]);
    }
    ctx.globalAlpha = Math.min(1, amount);
    polygon(ctx, left.concat(right.reverse()), fade);
    for (let i = 0; i < 18; i++) {
      const p = (clock * (dark ? 0.29 : 0.22) + i / 18) % 1;
      const curl = Math.sin(p * 7.4 - clock * 2.4);
      const x = base + p * (30 + curl * (dark ? 29 : 16));
      const y = 349 - p * tall;
      const size = (4 + p * 30) * (dark ? 1.15 : 0.41);
      ctx.globalAlpha = Math.min(1, amount * (1-p) * (dark ? 0.61 : 0.4));
      ellipse(ctx, x-size*0.57, y-size*0.24, size*0.96, size, color);
      ellipse(ctx, x+size*0.69, y, size*0.79, size*0.81, color);
    }
    ctx.restore();
  }

  function sandCloud(frame) {
    ctx.save();
    const clock = frame.elapsed * (frame.reducedMotion ? 0.25 : 1);
    const haze = ctx.createLinearGradient(0, 350, 0, 209);
    haze.addColorStop(0, ink.dust + 'dd');
    haze.addColorStop(0.44, ink.grassLight + '91');
    haze.addColorStop(1, ink.grassLight + '00');
    ctx.globalAlpha = frame.intensity;
    ctx.fillStyle = haze;
    ctx.fillRect(31, 204, width - 62, 160);
    for (let i = 0; i < 36; i++) {
      const lift = (clock * 0.4 + noise(i + 22)) % 1;
      const x = noise(i + 82) * width + Math.sin(lift * 3.2 + i) * 23;
      const y = 369 - lift * (95 + 103 * noise(i + 76));
      const size = 23 + lift * 43;
      ctx.globalAlpha = frame.intensity * (1 - lift) * 0.55;
      ellipse(ctx, x, y, size*1.7, size*0.72, i % 3 ? ink.dust : ink.grassLight);
      ctx.globalAlpha = frame.intensity * Math.sin(Math.PI * lift) * 0.7;
      for (let j = 0; j < 4; j++) {
        const grainX = x + (noise(i * 4 + j + 36) - 0.5) * size * 4;
        const grainY = y + (noise(i * 4 + j + 53) - 0.5) * size * 3;
        ctx.fillStyle = j % 2 ? ink.grassDark : ink.paper;
        ctx.fillRect(grainX, grainY, 1 + j * 0.4, 1.4);
      }
    }
    ctx.restore();
  }

  function wetGlass(frame) {
    const clock = frame.elapsed * (frame.reducedMotion ? 0.2 : 1);
    ctx.save();
    ctx.globalAlpha = frame.intensity * 0.12;
    ctx.fillStyle = ink.rain;
    ctx.fillRect(0, 0, width, 368);
    for (let i = 0; i < 52; i++) {
      const slide = (clock * (0.29 + 0.13 * noise(i + 11)) + noise(i + 28)) % 1;
      const x = noise(i + 5) * width - slide * (16 + 22 * noise(i + 9));
      const y = slide * 425 - 44;
      const s = 2.8 + 5.5 * noise(i + 16);
      ctx.globalAlpha = frame.intensity * (0.3 + 0.34 * noise(i + 21));
      ctx.beginPath();
      ctx.moveTo(x, y - s * 2.1);
      ctx.quadraticCurveTo(x - s * 0.42, y - s * 0.54, x - s * 0.47, y);
      ctx.bezierCurveTo(x - s * 0.35, y + s * 0.91, x + s * 0.66, y + s * 0.49, x + s * 0.32, y - s * 0.10);
      ctx.closePath();
      ctx.fillStyle = ink.rain;
      ctx.fill();
      line(ctx, [[x-s*0.13,y-s*0.65],[x-s*0.24,y-s*0.02]], ink.paper, Math.max(0.7,s*0.18));
    }
    // Sıçrama yelpazeleri, damlalardan bağımsız olarak camın dibinden yükselir.
    for (let j = 0; j < 6; j++) {
      const p = (clock * 0.71 + j / 6) % 1;
      const x = 63 + noise(j + 72) * 865;
      const s = (29 + 72 * p) * (0.7 + noise(j + 6));
      ctx.globalAlpha = frame.intensity * (1 - p) * 0.52;
      polygon(ctx, [[x-s*1.7,367],[x-s*0.7,367-s*0.62],[x-s*0.6,367-s*0.24],[x-s*0.38,367-s*1.17],[x-s*0.19,367-s*0.64],[x+s*0.39,367-s*1.39],[x+s*0.14,367-s*0.48],[x+s*0.89,367-s*0.88],[x+s*0.52,367-s*0.32],[x+s*1.28,367-s*0.19],[x+s*1.47,367]], ink.rain);
    }
    ctx.restore();
  }

  function chip(c, x, y, s) {
    polygon(c, [[x-s*0.37,y-s*0.19],[x+s*0.11,y-s*0.3],[x+s*0.38,y+s*0.08],[x+s*0.08,y+s*0.37],[x-s*0.28,y+s*0.26]], ink.dashTop);
    line(c, [[x-s*0.75,y-s],[x-s*0.27,y-s*0.34],[x,y],[x+s*0.52,y+s*0.39],[x+s*0.76,y+s*0.81]], ink.glass, Math.max(0.7,s*0.096));
    line(c, [[x-s*1.28,y+s*0.7],[x-s*0.52,y+s*0.51],[x,y],[x+s*0.45,y-s*0.7],[x+s*0.9,y-s*0.93]], ink.paper, Math.max(0.66,s*0.088));
  }

  function stoneStorm(frame) {
    ctx.save();
    const clock = frame.elapsed * (frame.reducedMotion ? 0.25 : 1);
    for (let i = 0; i < 18; i++) {
      const p = (clock * 0.8 + noise(i + 30)) % 1;
      const tx = 38 + noise(i + 91) * (width - 76);
      const ty = 66 + noise(i + 105) * 252;
      const launch = Math.min(1, p / 0.64);
      const x = 550 + (tx - 550) * launch;
      const y = 250 + (ty - 250) * launch - Math.sin(launch * Math.PI) * 35;
      ctx.globalAlpha = frame.intensity;
      if (p < 0.64) {
        const s = 0.7 + launch * (2.8 + noise(i + 73) * 3.5);
        polygon(ctx, [[x-s,y],[x-s*0.33,y-s*0.69],[x+s*0.79,y-s*0.36],[x+s*0.69,y+s*0.56],[x-s*0.3,y+s*0.6]], ink.dashTop);
        polygon(ctx, [[x-s,y],[x-s*0.33,y-s*0.69],[x+s*0.79,y-s*0.36],[x,y]], ink.dashLight);
      } else {
        ctx.globalAlpha *= (1 - p) / 0.36;
        chip(ctx, tx, ty, 5 + noise(i + 144) * 7);
      }
    }
    ctx.restore();
  }

  function fracturedGlass(x, y, radius, spokes, rings, seed) {
    // Ortak düğümler kullanan halkalar taş çipi etrafında örümcek ağına dönüşür.
    const segments = [];
    for (let a = 0; a < spokes; a++) {
      const angle = (a + 0.32 * noise(a + seed)) * Math.PI * 2 / spokes;
      const beam = [[x,y]];
      for (let r = 1; r <= rings; r++) {
        const turn = angle + (noise(seed + a * 7 + r) - 0.5) * 0.17;
        const d = radius * (r - 0.47 + noise(seed + a * 6 + r + 26) * 0.7) / rings;
        beam.push([x + Math.cos(turn) * d * 1.27, y + Math.sin(turn) * d]);
      }
      segments.push(beam);
      line(ctx, beam, ink.dashTop, 1.65);
      line(ctx, beam.map(([px,py]) => [px+0.7,py-0.5]), ink.glass, 0.98);
    }
    for (let a = 0; a < spokes; a++) {
      const next = segments[(a + 1) % spokes];
      for (let r = 1; r < rings; r++) {
        if (r > 1 && noise(seed + r * 21 + a) < 0.22) continue;
        const curr = segments[a][r];
        const end = next[r];
        const mid = [(curr[0]+end[0])*0.5+(noise(a+r+7)-0.5)*9, (curr[1]+end[1])*0.5+3];
        line(ctx, [curr,mid,end], ink.glass, 1);
        if (r % 2 === 1 && a % 3 === 1) {
          ctx.save();
          ctx.globalAlpha *= 0.19;
          polygon(ctx, [curr, mid, end, next[r-1], segments[a][r-1]], ink.glass);
          ctx.restore();
        }
      }
    }
    chip(ctx, x, y, 7);
  }

  function damageGlass(frame) {
    if (frame.stage === 0) return;
    ctx.save();
    const severe = frame.stage >= 3;
    const stained = frame.stage >= 2;
    // Kalıcı kir kenarlarda daha yoğundur; kritik uyarıda orta şerit açık kalır.
    if (stained) {
      for (const side of [-1,1]) {
        const edge = side < 0 ? 0 : width;
        const fade = ctx.createLinearGradient(edge, 0, edge - side * (severe ? 348 : 267), 0);
        fade.addColorStop(0, ink.grime + 'bd');
        fade.addColorStop(0.65, ink.grime + '5c');
        fade.addColorStop(1, ink.grime + '00');
        ctx.fillStyle = fade;
        ctx.fillRect(Math.min(edge,edge-side*348), 0, 348, 370);
      }
    }
    const count = stained ? 75 : 12;
    for (let i = 0; i < count; i++) {
      const side = i % 2 ? 1 : 0;
      const reach = stained ? 244 : 143;
      const inset = 20 + noise(i+45) * reach;
      const x = side ? width - inset : inset;
      const y = 36 + noise(i+63) * 294;
      const size = 1.8 + noise(i+81) * (stained ? 9 : 4);
      ctx.globalAlpha = 0.28 + noise(i + 9) * 0.26;
      ellipse(ctx, x, y, size*1.4, size, ink.grime);
      ellipse(ctx, x+size*1.85, y-size*0.85, size*0.4, size*0.35, ink.grime);
    }
    ctx.globalAlpha = 1;
    chip(ctx, 149, 98, 6.3);
    chip(ctx, 869, 273, 7.5);
    if (stained) {
      fracturedGlass(149, 98, severe ? 194 : 119, 10, severe ? 5 : 3, 11);
      fracturedGlass(869, 273, severe ? 177 : 112, 9, severe ? 4 : 3, 43);
    }
    if (severe) fracturedGlass(695, 29, 98, 8, 3, 73);
    if (frame.stage === 4) {
      ctx.globalAlpha = 0.29;
      ctx.fillStyle = ink.glass;
      ctx.fillRect(0, 0, width, 373);
      ctx.globalAlpha = 1;
      fracturedGlass(499, 150, 607, 25, 8, 99);
    }
    ctx.restore();
  }

  function dashShell(frame) {
    // A sütunları ve park edilmiş silecekler camın fiziksel sınırlarını gösterir.
    polygon(ctx, [[0,0],[25,0],[99,334],[142,370],[0,385]], ink.dashDark);
    polygon(ctx, [[19,0],[28,0],[108,329],[144,364],[116,351],[94,332]], ink.dashLight);
    polygon(ctx, [[0,111],[19,179],[56,330],[85,350],[41,344],[0,314]], ink.dashTop);
    polygon(ctx, [[1000,0],[975,0],[918,319],[884,360],[876,374],[1000,391]], ink.dashDark);
    polygon(ctx, [[972,0],[980,0],[928,319],[904,349],[883,363],[911,324]], ink.dashLight);
    polygon(ctx, [[1000,113],[978,214],[957,322],[931,348],[967,340],[1000,301]], ink.dashTop);
    line(ctx, [[187,355],[325,346],[442,345]], ink.dashDark, 3.4);
    line(ctx, [[247,364],[278,353],[355,346]], ink.dashDark, 3.1);
    line(ctx, [[570,344],[707,345],[800,351]], ink.dashDark, 3.2);
    line(ctx, [[644,358],[679,350],[723,347]], ink.dashDark, 2.7);
    // Gösterge panelinin katmanları ön camın alt kenarına oturur.
    polygon(ctx, [[0,337],[83,342],[156,351],[288,352],[375,349],[497,347],[629,349],[735,351],[847,347],[923,337],[1000,333],[1000,440],[0,440]], ink.dashDark);
    polygon(ctx, [[0,343],[78,347],[152,356],[296,357],[394,352],[539,351],[718,355],[850,351],[933,341],[1000,339],[1000,354],[932,357],[849,373],[686,379],[429,371],[319,379],[157,383],[62,365],[0,359]], ink.dashLight);
    polygon(ctx, [[0,347],[77,352],[159,360],[295,361],[403,356],[540,355],[721,360],[852,355],[940,344],[1000,342],[1000,353],[921,363],[845,379],[684,384],[428,375],[317,382],[148,386],[57,368],[0,362]], ink.dashTop);
    polygon(ctx, [[0,360],[63,368],[151,385],[318,381],[427,373],[682,382],[849,376],[924,361],[1000,354],[1000,440],[0,440]], ink.dash);
    polygon(ctx, [[0,390],[122,404],[312,416],[407,396],[664,400],[725,406],[879,399],[1000,373],[1000,440],[0,440]], ink.dashDark);
    // Yol göstergesi sayısal bir ölçü yerine dört fiziksel LED kullanır.
    polygon(ctx, [[644,365],[757,364],[769,373],[746,392],[632,388],[627,379]], ink.dashDark);
    polygon(ctx, [[643,368],[755,368],[758,372],[746,387],[636,384],[632,380]], ink.dashTop);
    for (let i = 0; i < 4; i++) {
      const x = 646 + 26 * i;
      const active = frame.zone === i;
      polygon(ctx, [[x,373],[x+18,373],[x+15,379],[x-3,379]], ink.dashDark);
      if (active) {
        polygon(ctx, [[x+1,374],[x+16,374],[x+14,378],[x-1,378]], ink.signal);
        polygon(ctx, [[x+4,382],[x+9,380],[x+12,382]], ink.paper);
      } else line(ctx, [[x+2,376],[x+12,376]], ink.dashLight, 1.2);
    }
    // Enine havalandırma ızgaraları için pirinç renkli dış kenar ve gömme kanallar.
    polygon(ctx, [[790,372],[856,365],[899,357],[906,358],[896,373],[849,385],[771,392]], ink.trim);
    polygon(ctx, [[791,374],[856,367],[901,359],[893,371],[848,382],[776,389]], ink.dashDark);
    for (let i = 0; i < 6; i++) {
      const x = 798 + i * 16;
      const y = 373 - i * 1.95;
      line(ctx, [[x,y],[x-5,y+9]], ink.dashLight, 2.1);
    }
    // Dar kadrajda gösterge ile direksiyon aynı eksende kalır.
    ctx.save();
    ctx.translate(wheelX - 225, 0);
    polygon(ctx, [[104,396],[123,368],[169,350],[252,349],[286,359],[331,381],[325,400]], ink.dashDark);
    line(ctx, [[108,388],[130,366],[171,354],[247,353],[282,362],[321,382]], ink.dashLight, 2.8);
    for (let i = 0; i < 13; i++) {
      const a = Math.PI * (1.15 + 0.7 * i / 12);
      line(ctx, [[220+Math.cos(a)*55,394+Math.sin(a)*30],[220+Math.cos(a)*49,394+Math.sin(a)*26]], i > 9 ? ink.signal : ink.paper, 1.6);
    }
    const needle = frame.phase === 'ready' || frame.phase === 'disabled' ? 3.69 : 4.58 + 0.13*Math.sin(frame.travel*0.32);
    line(ctx, [[220,390],[220+Math.cos(needle)*40,390+Math.sin(needle)*22]], ink.signal, 2.3);
    ellipse(ctx, 220, 390, 4.7, 3.2, ink.trim);
    ctx.restore();
  }

  function steering(frame) {
    ctx.save();
    ctx.translate(wheelX, 433);
    ctx.scale(round * 1.08, 1.08);
    const turn = frame.zone === 1 && !frame.reducedMotion ? Math.sin(frame.elapsed*3.1)*0.10*frame.intensity : 0;
    ctx.rotate(turn + Math.sin(frame.travel * 0.33) * 0.025);
    // Ağır, iki kollu direksiyonun üst kenarına sıcak bir ışık vurur.
    ctx.lineCap = 'butt';
    ctx.beginPath();
    ctx.arc(0,0,92,0,Math.PI*2);
    ctx.strokeStyle = ink.dashDark;
    ctx.lineWidth = 19;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0,-1,92,Math.PI*0.98,Math.PI*2.02);
    ctx.strokeStyle = ink.wheel;
    ctx.lineWidth = 13;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0,-1,98,Math.PI*1.06,Math.PI*1.91);
    ctx.strokeStyle = ink.wheelLight;
    ctx.lineWidth = 4.1;
    ctx.stroke();
    polygon(ctx, [[-90,-25],[-82,-34],[-42,-17],[-20,-17],[-6,-10],[-17,4],[-45,1]], ink.dashTop);
    polygon(ctx, [[90,-25],[83,-35],[41,-18],[19,-17],[5,-10],[16,4],[47,1]], ink.dashTop);
    polygon(ctx, [[-89,-31],[-84,-34],[-39,-16],[-42,-12]], ink.dashLight);
    polygon(ctx, [[85,-34],[91,-30],[44,-12],[40,-16]], ink.dashLight);
    polygon(ctx, [[-37,-12],[-24,-21],[25,-21],[38,-11],[30,12],[-31,12]], ink.dashTop);
    line(ctx, [[-29,-13],[-21,-17],[23,-17],[30,-13]], ink.wheelLight, 2.1);
    polygon(ctx, [[-8,-9],[0,-14],[8,-9],[0,-5]], ink.trim);
    polygon(ctx, [[-3.4,-99],[3.4,-99],[3.2,-85],[-3.2,-85]], ink.signal);
    ctx.restore();
  }

  function mirror() {
    // Dikiz aynasındaki ters manzara ikinci bir uzaklık düzlemi oluşturur.
    polygon(ctx, [[482,0],[497,0],[494,19],[500,25],[488,29],[476,20]], ink.dashDark);
    polygon(ctx, [[433,16],[539,15],[548,21],[543,42],[535,46],[434,43],[429,37]], ink.dashDark);
    polygon(ctx, [[436,19],[537,18],[543,22],[539,39],[534,42],[436,40],[432,36]], ink.dashLight);
    ctx.save();
    ctx.beginPath();
    [[438,21],[537,20],[539,23],[536,37],[531,39],[438,37],[435,35]].forEach(([x,y],i) => {
      if (i === 0) ctx.moveTo(x,y); else ctx.lineTo(x,y);
    });
    ctx.closePath();
    ctx.clip();
    ctx.translate(540,19);
    ctx.scale(-1,1);
    ctx.drawImage(mountainPlate,0,pixelsY*.18,pixelsX,pixelsY*.30,0,0,106,22);
    ctx.restore();
    line(ctx, [[436,17],[533,16]], ink.dashLight, 1.5);
  }

  return function paint(frame) {
    ensureSize();
    if (frame.zone !== backdropZone) {
      backdrop(frame.zone);
      backdropZone = frame.zone;
    }
    const sx = pixelsX / width;
    const sy = pixelsY / height;
    world.setTransform(sx, 0, 0, sy, 0, 0);
    world.drawImage(mountainPlate, 0, 0, width, height);
    drawRoad(frame);
    ctx.setTransform(sx, 0, 0, sy, 0, 0);
    const physical = frame.reducedMotion ? 0 : frame.intensity;
    const t = frame.elapsed;
    const wet = frame.zone === 1;
    const shaking = frame.zone === 0 || frame.zone === 3;
    const driftX = wet ? Math.sin(t * 3.1) * cfg.drift * physical : 0;
    const shakeX = shaking ? Math.sin(t * (frame.zone === 0 ? 69 : 33)) * cfg.shake * physical * 0.55 : 0;
    const shakeY = shaking ? Math.sin(t * (frame.zone === 0 ? 79 : 39)) * cfg.shake * physical * (frame.zone === 3 ? 1.55 : 0.61) : 0;
    ctx.save();
    ctx.fillStyle = ink.dashDark;
    ctx.fillRect(0,0,width,height);
    // Kenar payı, yatay savrulma ve dikey sarsıntıda boş piksel açılmasını önler.
    const padX = 1 + Math.abs(driftX + shakeX);
    const padY = 1 + Math.abs(shakeY);
    if (wet && frame.intensity > 0) ctx.filter = 'blur(' + (cfg.blur * frame.intensity * sx).toFixed(2) + 'px)';
    ctx.drawImage(worldPlate, driftX+shakeX-padX, shakeY-padY, width+padX*2, height+padY*2);
    ctx.restore();
    ctx.save();
    ctx.translate(shakeX*0.35, shakeY*0.52);
    hood();
    ctx.restore();
    if (frame.stage >= 2) steam(frame, frame.stage === 4, frame.stage === 2 ? 0.52 : frame.stage === 3 ? 1.03 : 1.65);
    if (frame.intensity > 0) {
      if (frame.zone === 0) steam(frame, true, frame.intensity*1.4);
      if (wet) wetGlass(frame);
      if (frame.zone === 2) sandCloud(frame);
      if (frame.zone === 3) stoneStorm(frame);
    }
    damageGlass(frame);
    ctx.save();
    ctx.translate(shakeX*0.65, shakeY*0.78);
    dashShell(frame);
    steering(frame);
    mirror();
    ctx.restore();
  };
}

// Bütün çizim sabitleri hazır olduktan sonra konsolu başlat.
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mountConsole, { once: true });
else queueMicrotask(mountConsole);
