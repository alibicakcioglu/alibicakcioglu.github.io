// Cockpit Sequencer · KURALLAR — ekran ve ses yok. Süreler saniye.
// Feedback: arabanın gizlediği tek şey, toplam ne kadar süre yanlış lastikle gittiğindir (state.damage).
(function (root) {
  const DESIGN = {
    laps: 2,                      // her turda dört zemin bir kez gelir, sırası her sürüşte karışır
    zoneSeconds: [5, 8],          // bir zeminin uzunluğu: tam hızda en az / en çok kaç saniye
    warningSeconds: 1.2,          // ikaz lambası geçişten bu kadar önce yanar
    rampSeconds: 1.5,             // B koşulu: tepki bu sürede tam güce ulaşır
    damageStages: [1, 4, 7],      // camın kötüleştiği eşikler: çentik, çatlak, ağır çatlak
    breakdownSeconds: 10,         // toplam yanlış lastik süresi buna ulaşınca araba durur
    metersPerSecond: 27,          // tam hızda yolun akışı
    // slow: yanlış lastikle hızın ne kadarı kalır
    terrains: [
      { surface: 'Asphalt', tire: 'Slick', requiredTire: 0, slow: 0.86 },
      { surface: 'Wet', tire: 'Rain', requiredTire: 1, slow: 0.8 },
      { surface: 'Sand', tire: 'Off-road', requiredTire: 2, slow: 0.4 },
      { surface: 'Gravel', tire: 'Studded', requiredTire: 3, slow: 0.7 }
    ]
  };

  // Yol planı: ilk zemin hep asfalt, sonrası karışık. Aynı zemin art arda gelmez.
  function makePlan(rand) {
    const plan = [], [low, high] = DESIGN.zoneSeconds;
    for (let lap = 0; lap < DESIGN.laps; lap++) {
      let order;
      do { order = [0, 1, 2, 3].map((t) => [rand(), t]).sort((a, b) => a[0] - b[0]).map((p) => p[1]); }
      while (lap ? order[0] === plan[plan.length - 1].type : order[0] !== 0);
      order.forEach((type) => plan.push({ type, seconds: low + rand() * (high - low) }));
    }
    let at = 0; plan.forEach((z) => { z.start = at; at += z.seconds; z.end = at; });
    return plan;
  }
  const newRun = (condition = 'A', rand = Math.random) => ({
    phase: 'ready', condition, plan: makePlan(rand), selected: 0, index: 0,
    elapsed: 0, travel: 0, damage: 0, mismatch: 0, speed: 0, wrong: [0, 0, 0, 0]
  });
  const terrainOf = (state) => DESIGN.terrains[state.plan[state.index].type];

  // KURAL — takılı lastik bu zemine uyuyor mu?
  function tireMatches(state) { return state.selected === terrainOf(state).requiredTire; }

  // GERİ BİLDİRİMİN GÜCÜ — A: uyumsuzluk başlar başlamaz tam · B: rampSeconds içinde yavaşça
  function intensityOf(state) {
    if (state.phase === 'ready' || tireMatches(state)) return 0;
    return state.condition === 'A' ? 1 : Math.min(1, state.mismatch / DESIGN.rampSeconds);
  }

  function advanceDrive(state, dt) {
    for (let left = dt; left > 1e-6 && state.phase === 'running'; left -= 1 / 120) {
      const h = Math.min(left, 1 / 120), force = intensityOf(state);
      if (!tireMatches(state)) { state.damage += h; state.mismatch += h; state.wrong[state.plan[state.index].type] += h; } // gizli durum burada birikir
      const target = 1 - (1 - terrainOf(state).slow) * force;
      state.speed += (target - state.speed) * Math.min(1, h * (state.elapsed < 1.5 ? 1.8 : 5));
      state.elapsed += h; state.travel += state.speed * h;
      if (state.damage >= DESIGN.breakdownSeconds) { state.phase = 'disabled'; state.speed = 0; }
      else if (state.travel >= state.plan[state.index].end) {
        if (state.index === state.plan.length - 1) state.phase = 'finished';
        else { state.index++; if (tireMatches(state)) state.mismatch = 0; }
      }
    }
  }
  function applyCommand(state, command, value) {
    if (command === 'reset') { Object.assign(state, newRun(state.condition)); return true; }
    if (command === 'drive' && (state.phase === 'ready' || state.phase === 'paused')) { if (state.phase === 'ready') state.selected = 0; state.phase = 'running'; return true; }
    if (command === 'pause' && state.phase === 'running') { state.phase = 'paused'; return true; }
    if (command === 'condition' && state.phase === 'ready') { state.condition = value; return true; }
    if (command === 'tire' && (state.phase === 'running' || state.phase === 'ready')) { state.selected = value; if (tireMatches(state)) state.mismatch = 0; return true; }
    return false;
  }

  // GERİ BİLDİRİM — gizli durumu sahnenin okuyacağı işaretlere çevirir. Buradaki iki sayıyı sıfırlarsan araba hiçbir şey söylemez.
  function getFrame(state) {
    const zone = state.plan[state.index], next = state.plan[state.index + 1], left = zone.end - state.travel;
    return {
      phase: state.phase, type: zone.type, selected: state.selected, travel: state.travel, speed: state.speed, damage: state.damage,
      intensity: intensityOf(state),                                                             // şu an yanlış mı? → su, toz, taş, kıvılcım
      stage: state.phase === 'disabled' ? 4 : DESIGN.damageStages.filter((s) => state.damage >= s).length, // toplam ne kadar yanlış? → çatlak
      ahead: state.phase === 'running' && next && left < DESIGN.warningSeconds ? next.type : -1,  // sırada ne var? → ikaz lambası
      progress: state.travel / state.plan[state.plan.length - 1].end, index: state.index
    };
  }
  root.COCKPIT = { DESIGN, newRun, tireMatches, intensityOf, advanceDrive, applyCommand, getFrame };
})(typeof window === 'undefined' ? globalThis : window);
