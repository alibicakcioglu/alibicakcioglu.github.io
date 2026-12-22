// Slow Light · KURALLAR — görüntü ve ses yok. Süreler saniye, hız metre/saniye.
// Reciprocity: her hareketine bir karşılık gelir; o karşılık senin sonraki hareketini değiştirir.
(function (root) {
  const DESIGN = {
    stillBelow: 0.045,    // bundan yavaş: fener duruyor
    slowBelow: 0.62,      // bundan yavaş: "yavaş ışık"
    rushAbove: 2.4,       // bundan hızlı: acele
    slowSeconds: 1.2,     // bu kadar yavaş gezdirirsen ilk baykuş merak eder
    followSeconds: 1.3,   // sonra her biri bu arayla onu izler
    vouch: 1.7,           // fenerinde bir baykuş varken diğerleri bu kadar kat çabuk ikna olur
    waitSeconds: 1.3,     // biri yakındayken bu kadar durursan fenerine konar
    memorySeconds: 1.4,   // HAFIZA: hatırladıkları her korku, yaklaşmaya bu kadar saniye ekler
    memoryMax: 3,         // en çok bu kadar korkuyu hatırlarlar
    awaySeconds: 3.2,     // kaçınca karanlıkta kaldıkları süre
    calmSeconds: 12,      // korkudan sonra bu kadar sakin kalırsan gevşerler, ama hatırlamaya devam ederler
    walkSeconds: 2.6,     // yavaş olmayan yürüyüşe bu kadar dayanırlar, sonra uzaklaşırlar
    boredSeconds: 6,      // hiçbir şey yapmazsan sıkılırlar
    callSeconds: 4.5,     // sıkıldıktan bu kadar sonra biri sana seslenir: söz sırası onlarda
    visitSeconds: 16,     // konan baykuş en çok bu kadar kalır, sonra sıra başkasına geçer
    flightSeconds: 1.7,   // daldan dala uçuş
    names: ['Snow', 'Rust', 'Ash', 'Moss', 'Dusk', 'Pip'] // cesaret sırası: ilk isim ilk karşılık verir
  };
  const D = DESIGN;

  // RUH HALİ → YER. Baykuşun nerede durduğu, sana ne dediğidir.
  const PLACE = { watching: 'far', bored: 'far', wary: 'far', curious: 'near', visiting: 'lantern', away: 'gone' };

  const newTalk = () => ({
    phase: 'ready', time: 0, gesture: 'still',
    slowFor: 0, stillFor: 0, walkFor: 0,          // şu anki jestin ne kadar sürdü
    memory: 0, scares: 0, visits: 0,              // önceki konuşmadan kalanlar
    guest: -1, order: D.names.map((_, i) => i),
    owls: D.names.map((name) => ({ name, mood: 'watching', since: 9 })),
    turns: [], events: []
  });

  // JEST — fenerin hızı ne söylüyor?
  const gestureOf = (speed) => speed < D.stillBelow ? 'still' : speed < D.slowBelow ? 'slow' : speed < D.rushAbove ? 'walk' : 'rush';

  // HAFIZA — aynı yavaş ışık, daha önce onları korkuttuysan daha geç karşılık bulur
  const slowNeeded = (state) => D.slowSeconds + D.memorySeconds * state.memory;

  const change = (state, i, mood) => { state.owls[i].mood = mood; state.owls[i].since = 0; };
  const first = (state, ...moods) => state.order.find((i) => moods.includes(state.owls[i].mood));
  function turn(state, you, they, i = -1) { // konuşmanın bir sırası: sen → onlar
    state.turns.push({ you, they, owl: i, at: state.time, memory: state.memory }); state.events.push({ you, they, owl: i });
  }

  function step(state, speed, dt) {
    if (state.phase === 'closed') state.owls.forEach((o) => { o.since += dt; });
    if (state.phase !== 'open') return;
    const g = state.gesture = gestureOf(speed); state.time += dt; state.owls.forEach((o) => { o.since += dt; });
    state.stillFor = g === 'still' ? state.stillFor + dt : 0;
    state.walkFor = g === 'walk' ? state.walkFor + dt : Math.max(0, state.walkFor - dt);

    // 1 · ACELE → hepsi kaçar ve bunu hatırlar
    if (g === 'rush') { if (state.owls.some((o) => o.mood !== 'away')) scare(state); return; }

    // 2 · YAVAŞ IŞIK → MERAK: önce en cesuru, sonra diğerleri birer birer
    if (g === 'slow') {
      state.slowFor += dt * (state.guest >= 0 ? D.vouch : 1);
      if (state.slowFor >= slowNeeded(state)) {
        const i = first(state, 'watching', 'bored', 'wary');
        if (i !== undefined) { const lead = !state.owls.some((o) => o.mood === 'curious' || o.mood === 'visiting'); change(state, i, 'curious'); turn(state, lead ? 'slow' : '', lead ? 'curious' : 'follow', i); }
        state.slowFor -= D.followSeconds;
      }
    } else if (g === 'walk' || state.stillFor > 1) state.slowFor = Math.max(0, state.slowFor - dt * 1.5);

    // 3 · BEKLEMEK → yakındaki en meraklısı fenerine konar. Güven bir kademe onarılır.
    const near = state.order.find((i) => state.owls[i].mood === 'curious' && state.owls[i].since > D.flightSeconds);
    if (state.guest < 0 && near !== undefined && state.stillFor > D.waitSeconds) {
      state.guest = near; state.visits++; state.memory = Math.max(0, state.memory - 1); change(state, near, 'visiting'); turn(state, 'still', 'visiting', near);
    }

    // 4 · YÜRÜYÜŞ → ne korkarlar ne yaklaşırlar: yakındakiler tek tek geri döner
    if (state.walkFor > D.walkSeconds) {
      state.walkFor = 0; const i = state.guest >= 0 ? state.guest : [...state.order].reverse().find((k) => state.owls[k].mood === 'curious');
      if (i !== undefined) leave(state, i, 'walk');
    }
    if (state.guest >= 0 && state.owls[state.guest].since > D.visitSeconds) leave(state, state.guest, '');

    // 5 · HİÇBİR ŞEY → sıkılırlar; sonra biri sana seslenir. Sen sussan da konuşma bitmez.
    if (state.guest < 0 && near === undefined && state.stillFor > D.boredSeconds) {
      const awake = first(state, 'watching');
      if (awake !== undefined && !state.owls.some((o) => o.mood === 'bored')) { state.owls.forEach((o, i) => { if (o.mood === 'watching') change(state, i, 'bored'); }); turn(state, 'nothing', 'bored'); }
      const caller = first(state, 'bored');
      if (caller !== undefined && state.owls[caller].since > D.callSeconds) { state.stillFor = 0; state.owls.forEach((o, i) => { if (o.mood === 'bored') change(state, i, 'watching'); }); turn(state, '', 'call', caller); }
    } else if (g !== 'still') state.owls.forEach((o, i) => { if (o.mood === 'bored') change(state, i, 'watching'); });

    // 6 · Kaçanlar bir süre sonra döner: uzağa ve temkinli
    let back = 0; state.owls.forEach((o, i) => { if (o.mood === 'away' && o.since > D.awaySeconds + i * 0.45) { change(state, i, 'wary'); back++; } });
    if (back && state.owls.filter((o) => o.mood === 'wary').length === back) turn(state, '', 'back');
    const wary = state.owls.filter((o) => o.mood === 'wary');
    if (wary.length && wary.every((o) => o.since > D.calmSeconds)) { state.stillFor = 0; state.owls.forEach((o, i) => { if (o.mood === 'wary') change(state, i, 'watching'); }); turn(state, '', 'calm'); }
  }

  function scare(state) {
    state.scares++; state.memory = Math.min(D.memoryMax, state.memory + 1); state.slowFor = state.walkFor = 0; state.guest = -1;
    state.owls.forEach((o, i) => { if (o.mood !== 'away') change(state, i, 'away'); }); turn(state, 'rush', 'away');
  }
  function leave(state, i, why) {
    if (state.guest === i) state.guest = -1; state.stillFor = 0; change(state, i, why === 'walk' ? 'watching' : 'curious');
    state.order = state.order.filter((k) => k !== i).concat(i); turn(state, why, 'leave', i);
  }

  // GÖZ KIRPMAK — fener bir an söner. Sana güvenenler geri kırpar, temkinliler yalnızca bakar.
  function blink(state) {
    if (state.phase !== 'open') return [];
    const who = state.order.filter((i) => ['watching', 'curious', 'visiting', 'bored'].includes(state.owls[i].mood));
    state.owls.forEach((o, i) => { if (o.mood === 'bored') change(state, i, 'watching'); }); state.stillFor = 0;
    turn(state, 'blink', who.length ? 'blink' : state.owls.some((o) => o.mood === 'wary') ? 'stare' : 'nobody'); state.events[state.events.length - 1].who = who;
    return who;
  }

  // İYİ GECELER — konuşmayı ziyaretçi bitirir
  function goodNight(state) {
    if (state.phase !== 'open') return; state.guest = -1; state.owls.forEach((o, i) => { if (o.mood === 'visiting') change(state, i, 'curious'); });
    turn(state, 'night', state.owls.every((o) => o.mood === 'away' || o.mood === 'wary') ? 'silence' : 'night'); state.phase = 'closed';
  }
  function open(state) { if (state.phase === 'ready') state.phase = 'open'; }

  root.SLOWLIGHT = { DESIGN, PLACE, newTalk, gestureOf, slowNeeded, step, blink, goodNight, open };
})(typeof window === 'undefined' ? globalThis : window);
