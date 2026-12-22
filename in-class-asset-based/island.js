// Island Derby · ADA VE KADRO — IMA Lab'ın varlık tarifleri alınıp değiştirildi ve birleştirildi.
// Kaynak tarifler engine.js içindeki KUTUPHANE'de. Credit: Interactive Media Applications lab., Mert Seven, PhD.
(function () {
  const LIB = window.KUTUPHANE, copy = (o) => JSON.parse(JSON.stringify(o));
  const all = LIB.karakterler, find = (id) => all.find((c) => c.id === id), place = (id) => LIB.mekanlar.find((p) => p.id === id);

  // 1) KADRO — ada sakinleri futbolcu olur: gövde forma desenine boyanır, eldeki eşya bırakılır, atkı takılır. Kafa, şapka ve huy aynı kalır.
  // Her satır: tarif, ad, hız /100, şut isabeti /100 (kalecide kurtarış oranı). İlk sıradaki kaleci.
  const TEAMS = [
    { name: 'RED', color: 'hot', cast: [['char.bear', 'Bear', 55, 78], ['char.fox', 'Fox', 91, 74], ['char.baker', 'Baker', 62, 82], ['char.clown', 'Clown', 78, 69], ['char.bee', 'Bee', 94, 58]] },
    { name: 'BLUE', color: 'cool', cast: [['char.snowman', 'Snowman', 48, 80], ['char.frog', 'Frog', 88, 66], ['char.captain', 'Captain', 64, 85], ['char.robot', 'Box Bot', 70, 90], ['char.owl.snow', 'Snowy Owl', 83, 72]] }
  ];
  function jersey(id, team, keeper) {
    const c = copy(find(id)); c.id = 'derby.' + id; c.scale = 1;
    c.parts.body.paint = { pattern: keeper ? 'checker' : 'bars', colors: ['paper', team.color], repeat: [1, 1] };
    c.parts.neck = { height: 0.05, paint: { color: team.color } };
    delete c.parts.held;
    if (c.parts.arms && c.parts.arms.type === 'pegs') c.parts.arms = { type: 'pegs', paint: { color: team.color } };
    c.parts.extras = (c.parts.extras || []).filter((e) => e.type === 'tail').concat({ type: 'scarf', paint: { color: team.color } });
    all.push(c); return c.id;
  }
  TEAMS.forEach((t) => { t.squad = t.cast.map(([id], i) => jersey(id, t, i === 0)); t.ratings = t.cast.map(([, name, speed, shot]) => ({ name, speed, shot })); });

  // 2) ADA — üç mekândan parçalar tek adada: fener (Lighthouse), şemsiye ve şezlong (Beach), bayraklar ve lambalar (Town Square)
  const box = (size, at, color, extra) => Object.assign({ type: 'box', size, at, paint: { color }, shadow: false }, extra);
  const G = 0.17, X = 2.3, Z = 1.2, line = (w, d, x, z) => box([w, 0.012, d], [x, G, z], 'paper');
  const goal = (s) => ({ type: 'group', at: [s * X, G, 0], parts: [
    { type: 'cyl', r: 0.03, h: 0.5, at: [0, 0.25, -0.42], paint: { color: 'paper' } }, { type: 'cyl', r: 0.03, h: 0.5, at: [0, 0.25, 0.42], paint: { color: 'paper' } },
    { type: 'cyl', r: 0.03, h: 0.9, at: [0, 0.5, 0], rot: [Math.PI / 2, 0, 0], paint: { color: 'paper' } },
    { type: 'box', size: [0.02, 0.48, 0.84], at: [s * 0.26, 0.24, 0], paint: { pattern: 'checker', colors: ['paper', 'mid'], repeat: [1, 1] } },
    { type: 'box', size: [0.26, 0.02, 0.84], at: [s * 0.13, 0.01, 0], paint: { color: 'mid' }, shadow: false } ] });
  const flag = (x, z) => ({ type: 'group', at: [x, G, z], parts: [{ type: 'cyl', r: 0.012, h: 0.36, at: [0, 0.18, 0], paint: { color: 'ink' } }, { type: 'box', size: [0.13, 0.09, 0.01], at: [0.07, 0.31, 0], paint: { color: 'warm' }, anim: { swing: 0.35, speed: 4 } }] });
  const square = copy(place('place.square')).parts, beach = copy(place('place.beach')).parts;
  const lighthouse = copy(place('place.lighthouse')).parts.filter((p) => p.type !== 'char');
  const lamps = square.filter((p) => p.type === 'group' && JSON.stringify(p).includes('"emit"'));       // iki sokak lambası → ışıklandırma direği
  const bunting = square.filter((p) => (p.type === 'row' && p.count === 9) || (p.type === 'cyl' && p.r < 0.01)); // bayrak ipi
  const umbrella = beach.find((p) => p.type === 'group' && JSON.stringify(p).includes('"cone"')), chair = beach.filter((p) => p.type === 'group')[1];
  lamps.forEach((l, i) => { l.at = [i ? 1.5 : -1.5, 0.1, -1.62]; });
  const fan = (id, x, z, turn) => ({ type: 'char', id, at: [x, 0.12, z], rot: [0, turn, 0], scale: 0.5 });

  const parts = [
    { type: 'cyl', r: 4.0, h: 0.03, at: [0, 0.015, 0], scale: [1.02, 1, 0.68], paint: { pattern: 'waves', colors: ['cool', 'paper'], repeat: [5, 5] }, shadow: false },
    { type: 'cyl', r: 3.45, h: 0.12, at: [0, 0.06, 0], scale: [1, 1, 0.66], paint: { pattern: 'dots', colors: ['paper', 'warm'], repeat: [7, 7] }, shadow: false },
    box([2 * X + 0.3, 0.06, 2 * Z + 0.3], [0, 0.13, 0], 'green'),
    line(2 * X, 0.03, 0, Z), line(2 * X, 0.03, 0, -Z), line(0.03, 2 * Z, 0, 0), line(0.03, 2 * Z, X, 0), line(0.03, 2 * Z, -X, 0),
    { type: 'torus', r: 0.42, tube: 0.014, at: [0, G, 0], rot: [Math.PI / 2, 0, 0], paint: { color: 'paper' } },
    ...[1, -1].flatMap((s) => [line(0.03, 1.3, s * (X - 0.7), 0), line(0.7, 0.03, s * (X - 0.35), 0.65), line(0.7, 0.03, s * (X - 0.35), -0.65)]),
    goal(1), goal(-1), flag(X, Z), flag(-X, Z), flag(X, -Z), flag(-X, -Z),
    { type: 'group', at: [-2.35, 0.1, -1.62], scale: 0.36, parts: lighthouse },
    { type: 'group', at: [2.75, 0.05, -1.05], scale: 0.62, parts: [umbrella, chair] },
    ...lamps, { type: 'group', at: [0, 0.1, -0.32], parts: bunting },
    fan('char.keeper', -0.95, -1.62, 0), fan('char.crowned', -0.55, -1.6, 0.1), fan('char.moon', -0.15, -1.62, 0), fan('char.mushroom', 0.25, -1.58, 0), fan('char.yarncat', 0.62, -1.62, -0.1), fan('char.librarian', 1.0, -1.6, -0.1)
  ];
  LIB.mekanlar = LIB.mekanlar.filter((p) => p.place !== '07').concat({ id: 'place.derby', version: 1, kind: 'place', place: '07', name: 'Derby Island', premise: 'Emergence', promise: 'Design conditions, not outcomes.', footprint: 3.5, height: 2, parts });
  window.DERBY_TEAMS = TEAMS;
})();
