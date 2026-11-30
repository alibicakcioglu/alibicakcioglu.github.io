// ALİ EREN SİSTEM 1.0
// Ziyaretçi masaüstümü kendine göre düzenler (Agency); masaüstü bu düzeni hatırlar ve günün saatine göre değişir (Temporality).
// Girdi: çift tık / dokunma / klavye / sürükleme · Kural: aç, taşı, boyutlandır · Durum: localStorage'daki düzen + saat · Çıktı: pencereler, desen, karşılama
// Kütüphane: Interact.js (sürükleme ve boyutlandırma)

/* ===== AYARLAR: canlı değişiklikte yalnız burayı düzenle ===== */
const CONFIG = {
  acilisSuresi: 260,         // pencere açılırken "zoom" çerçevelerinin toplam süresi (ms)
  zoomAdim: 6,               // açılışta kaç çerçeve çizilir
  enFazlaAcikPencere: 6,     // aynı anda en fazla kaç pencere açık olabilir
  izgara: 8,                 // simgeler bırakıldığında bu kadar piksellik ızgaraya oturur
  tekTiklaAc: false,         // true olursa simgeler masaüstünde de tek tıkla açılır
  karsilamaGecikmesi: 450,   // karşılama penceresi sayfa açıldıktan kaç ms sonra gelir
  gunDilimleri: [            // saat → masaüstü deseni (başlangıç saatleri)
    { ad: 'gece', baslangic: 0 }, { ad: 'sabah', baslangic: 6 }, { ad: 'öğle', baslangic: 11 },
    { ad: 'akşam', baslangic: 17 }, { ad: 'gece', baslangic: 21 },
  ],
  ditherKontrast: 1.15,      // kapakların 1-bit çevriminde kontrast
  mobilGenislik: 700,        // bu genişliğin altında telefon düzeni
};

const PROJELER = [
  { id: 'the-guide', baslik: 'The Guide', etiket: 'Ödev 1 · Agency × Reciprocity', satir: 'Bir kurt seni ormandan çıkarmaya söz veriyor, ama kendi kapısı da var.', kapak: 'assets/img/kapak-the-guide.jpg', alt: 'Kızıl zemin üzerinde turuncu gözlü bir kurt', url: 'premise-remix/' },
  { id: 'cockpit', baslik: 'Cockpit Sequencer', etiket: 'Feedback', satir: 'Zemin değişirken doğru lastiği tak; camdaki çatlaklar hatalarını hatırlar.', kapak: 'assets/img/kapak-cockpit.jpg', alt: 'Krem yarış şeritli kırmızı bir hot rod', url: 'cockpit-feedback-remix/' },
  { id: 'arka-direge', baslik: 'Arka Direğe!', etiket: 'Temporality', satir: 'Korneri sen kullan, ikinci turda kendi ortana gol at.', kapak: 'assets/img/kapak-arka-direge.jpg', alt: 'Kale direğine doğru kıvrılan bir futbol topu', url: 'arka-direge/' },
  { id: 'cyber-flora', baslik: 'Cyber Flora', etiket: 'Dikkat ve aşırı yük', satir: 'Dikkatin bir devre kartını aşırı yükler; fazla bakarsan kilitlenir.', kapak: 'assets/img/kapak-cyber-flora.jpg', alt: 'Bir mikroçipten filizlenen iki yaprak', url: 'cyber-flora/' },
  { id: 'phone-selector', baslik: 'Phone Selector', etiket: 'İlk alıştırma', satir: 'Birkaç soruyla sana uygun telefonu öneren ilk etkileşimli sayfam.', kapak: null, alt: '', url: 'phone-selector/' },
];

const COP = [
  { gorsel: 'process/04-bar-sahnesi.jpg', baslik: 'Kovboy kurbağanın barı', not: 'Galeri duvarı ve tezgâhta oturan bir kurbağa. Kapakları sevdim, kurbağa fikri bana uymadı. Kapaklar bu siteye taşındı.' },
  { gorsel: 'process/05-kurbaga-karakteri.jpg', baslik: 'Kurbağa karakteri', not: 'Barın sahibi olacaktı. Karakter oturdu, konsept oturmadı.' },
];

/* ---- Durum (Temporality: masaüstü düzeni ziyaretler arasında saklanır) ---- */
const ANAHTAR = 'aes-masaustu-v1';
const durum = Object.assign({ pencereler: {}, simgeler: {}, sonZiyaret: null, ziyaret: 0 }, JSON.parse(localStorage.getItem(ANAHTAR) || '{}'));
delete durum.pencereler.hosgeldin;
const oncekiZiyaret = durum.sonZiyaret;
durum.ziyaret += 1;
durum.sonZiyaret = Date.now();
let kayitZamanlayici;
const kaydet = () => { clearTimeout(kayitZamanlayici); kayitZamanlayici = setTimeout(() => localStorage.setItem(ANAHTAR, JSON.stringify(durum)), 150); };

const masaustu = document.getElementById('masaustu');
const canli = document.getElementById('canli');
const mobil = () => matchMedia(`(max-width: ${CONFIG.mobilGenislik}px)`).matches;
const azHareket = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const duzMu = () => document.body.classList.contains('duz');
let enUstZ = 10, sonIsaretci = 'mouse';
addEventListener('pointerdown', (e) => { sonIsaretci = e.pointerType; }, true);

/* ---- Proje pencereleri ve ızgara (her projenin kartı: başlık, bir satır, görsel, bağlantı) ---- */
const telefonSimgesi = '<svg viewBox="0 0 120 80" role="img" aria-label="Telefon simgesi"><rect width="120" height="80" fill="var(--kagit)"/><rect x="44" y="8" width="32" height="64" rx="5" fill="none" stroke="var(--murekkep)" stroke-width="3"/><rect x="50" y="16" width="20" height="40" fill="var(--murekkep)"/><circle cx="60" cy="64" r="3" fill="var(--murekkep)"/></svg>';
const izgara = document.getElementById('proje-izgara');
const pencereler = document.querySelector('.pencereler');
document.getElementById('proje-sayisi').textContent = PROJELER.length;
PROJELER.forEach((p) => {
  const gorsel = p.kapak ? `<canvas class="dither" data-kaynak="${p.kapak}" data-genislik="160" role="img" aria-label="${p.alt}"></canvas>` : telefonSimgesi;
  izgara.insertAdjacentHTML('beforeend', `<li><button class="proje-oge" data-ac="proje-${p.id}">${gorsel}<span>${p.baslik}</span></button></li>`);
  const buyukGorsel = p.kapak ? `<figure class="kapak"><canvas class="dither" data-kaynak="${p.kapak}" data-genislik="360" role="img" aria-label="${p.alt}"></canvas></figure>` : `<figure class="kapak">${telefonSimgesi}</figure>`;
  pencereler.insertAdjacentHTML('beforeend', `
    <section class="pencere" id="w-proje-${p.id}" role="dialog" aria-labelledby="t-proje-${p.id}" hidden>
      <header class="baslik-cubugu"><button class="kapat" aria-label="Kapat"></button><h2 id="t-proje-${p.id}">${p.baslik}</h2></header>
      <div class="icerik metin">
        ${buyukGorsel}
        <p><small>${p.etiket}</small></p>
        <p>${p.satir}</p>
        <p class="dugmeler"><button class="dugme varsayilan" data-komut="calistir" data-url="${p.url}">Çalıştır</button>
          <a class="dugme" href="${p.url}" target="_blank" rel="noopener">Yeni sekmede aç ↗</a></p>
      </div>
    </section>`);
});
const copListe = document.getElementById('cop-liste');
COP.forEach((c) => copListe.insertAdjacentHTML('beforeend', `<li><img src="${c.gorsel}" alt="${c.baslik}" loading="lazy"><h3>${c.baslik}</h3><p>${c.not}</p></li>`));

/* ---- 1-bit kapaklar: Atkinson dither (eski Mac ekranlarının yöntemi) ---- */
function atkinson(ctx, w, h) {
  const resim = ctx.getImageData(0, 0, w, h), d = resim.data, g = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) {
    const l = (0.299 * d[i * 4] + 0.587 * d[i * 4 + 1] + 0.114 * d[i * 4 + 2]) / 255;
    g[i] = Math.min(1, Math.max(0, (l - 0.5) * CONFIG.ditherKontrast + 0.5));
  }
  const komsular = [[1, 0], [2, 0], [-1, 1], [0, 1], [1, 1], [0, 2]];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x, eski = g[i], yeni = eski < 0.5 ? 0 : 1, hata = (eski - yeni) / 8;
    g[i] = yeni;
    for (const [dx, dy] of komsular) { const xx = x + dx, yy = y + dy; if (xx >= 0 && xx < w && yy < h) g[yy * w + xx] += hata; }
  }
  for (let i = 0; i < w * h; i++) {
    const c = g[i] >= 0.5 ? [247, 245, 239] : [21, 21, 21];
    d[i * 4] = c[0]; d[i * 4 + 1] = c[1]; d[i * 4 + 2] = c[2]; d[i * 4 + 3] = 255;
  }
  ctx.putImageData(resim, 0, 0);
}
function ditherle(canvas) {
  if (canvas.dataset.hazir) return;
  canvas.dataset.hazir = '1';
  const img = new Image();
  img.onload = () => {
    const w = +canvas.dataset.genislik, h = Math.round(w * img.height / img.width);
    canvas.width = w; canvas.height = h;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(img, 0, 0, w, h);
    atkinson(ctx, w, h);
  };
  img.src = canvas.dataset.kaynak;
}

/* ---- Pencere yöneticisi ---- */
const VARSAYILAN = {
  hosgeldin: { w: 440, h: 300 }, hakkimda: { x: 40, y: 30, w: 430, h: 470 }, projeler: { x: 110, y: 50, w: 560, h: 420 },
  research: { x: 190, y: 36, w: 540, h: 500 }, posta: { x: 260, y: 110, w: 460, h: 280 }, cop: { x: 150, y: 70, w: 520, h: 460 },
  sistem: { x: 220, y: 90, w: 460, h: 330 },
};
let kademe = 0;
const masaustuBoyu = () => ({ W: masaustu.clientWidth || innerWidth, H: masaustu.clientHeight || innerHeight - 30 });
function varsayilanKonum(id) {
  const v = VARSAYILAN[id] || { x: 180 + (kademe++ % 6) * 26, y: 40 + (kademe % 6) * 22, w: 520, h: 520 };
  const { W, H } = masaustuBoyu();
  if (v.x === undefined) return { x: (W - v.w) / 2, y: Math.max(20, (H - v.h) / 3), w: v.w, h: v.h };
  return { ...v };
}
function sinirla(k) {
  const { W, H } = masaustuBoyu();
  const w = Math.max(260, Math.min(k.w, W - 16)), h = Math.max(140, Math.min(k.h, H - 16));
  return { w, h, x: Math.min(Math.max(0, k.x), W - Math.min(w, 120)), y: Math.min(Math.max(0, k.y), H - 40) };
}
function yerlestir(p, k) { Object.assign(p.style, { left: k.x + 'px', top: k.y + 'px', width: k.w + 'px', height: k.h + 'px' }); }
const acikPencereler = () => [...document.querySelectorAll('.pencere:not([hidden])')];

function oneGetir(p) {
  p.style.zIndex = ++enUstZ;
  document.querySelectorAll('.pencere').forEach((x) => x.classList.toggle('pasif', x !== p));
  if (durum.pencereler[pid(p)] && pid(p) !== 'hosgeldin') { durum.pencereler[pid(p)].z = enUstZ; kaydet(); }
}
const pid = (p) => p.id.replace(/^w-/, '');

function pencereAc(id, kaynak, sessiz = false) {
  const p = document.getElementById('w-' + id);
  if (!p) return;
  if (duzMu()) { p.scrollIntoView({ behavior: 'smooth' }); return; }
  if (!p.hidden) { oneGetir(p); p.querySelector('.kapat').focus(); return; }
  if (acikPencereler().filter((x) => x.id !== 'w-hosgeldin').length >= CONFIG.enFazlaAcikPencere) { bellekUyarisi(); return; }
  const k = sinirla((id !== 'hosgeldin' && durum.pencereler[id]) || varsayilanKonum(id));
  yerlestir(p, k);
  if (id !== 'hosgeldin') { durum.pencereler[id] = { ...k, acik: true }; kaydet(); }
  const goster = () => {
    p.hidden = false;
    p.querySelectorAll('canvas.dither').forEach(ditherle);
    oneGetir(p);
    if (!sessiz) { p.querySelector('.kapat').focus({ preventScroll: true }); canli.textContent = p.querySelector('h2').textContent + ' açıldı'; }
  };
  if (sessiz || !kaynak) return goster();
  const r = masaustu.getBoundingClientRect();
  zoomCiz(kaynak.getBoundingClientRect(), { left: r.left + k.x, top: r.top + k.y, width: k.w, height: k.h }, goster);
}
function pencereKapat(p) {
  p.hidden = true;
  p.querySelector('.calisma')?.remove();                         // çalışan projeyi durdur
  const d = durum.pencereler[pid(p)];
  if (d) { d.acik = false; kaydet(); }
  canli.textContent = p.querySelector('h2').textContent + ' kapandı';
  const ust = acikPencereler().sort((a, b) => b.style.zIndex - a.style.zIndex)[0];
  if (ust) oneGetir(ust);
}
function bellekUyarisi() {
  const p = document.getElementById('w-hosgeldin');
  document.getElementById('t-hosgeldin').textContent = 'Bellek yetersiz';
  document.getElementById('hosgeldin-metin').textContent = `Aynı anda en fazla ${CONFIG.enFazlaAcikPencere} pencere açılabilir.`;
  document.getElementById('hosgeldin-ipucu').textContent = 'Yenisini açmak için bir pencereyi kapat.';
  pencereAc('hosgeldin');
  oneGetir(p);
}

// Açılış animasyonu: simgeden pencereye büyüyen noktalı çerçeveler
function zoomCiz(a, b, sonra) {
  if (azHareket() || mobil() || CONFIG.acilisSuresi <= 0) return sonra();
  const katman = document.getElementById('zoom-katmani'), n = CONFIG.zoomAdim, adimSure = CONFIG.acilisSuresi / n;
  const ara = (u, v, t) => u + (v - u) * t;
  for (let i = 1; i <= n; i++) {
    setTimeout(() => {
      const t = i / n, kutu = document.createElement('div');
      kutu.className = 'zoom-kutu';
      Object.assign(kutu.style, { left: ara(a.left, b.left, t) + 'px', top: ara(a.top, b.top, t) + 'px', width: ara(a.width, b.width, t) + 'px', height: ara(a.height, b.height, t) + 'px' });
      katman.appendChild(kutu);
      setTimeout(() => kutu.remove(), adimSure * 2);
    }, adimSure * (i - 1));
  }
  setTimeout(sonra, CONFIG.acilisSuresi);
}

/* ---- Sürükleme ve boyutlandırma (Interact.js) — Agency ---- */
if (window.interact) {
  interact('.pencere').draggable({
    allowFrom: '.baslik-cubugu', ignoreFrom: '.kapat',
    listeners: {
      start(e) { oneGetir(e.target); },
      move(e) {
        if (mobil() || duzMu()) return;
        const p = e.target;
        p.style.left = (parseFloat(p.style.left) + e.dx) + 'px';
        p.style.top = Math.max(0, parseFloat(p.style.top) + e.dy) + 'px';
      },
      end(e) { konumuKaydet(e.target); },
    },
  }).resizable({
    edges: { right: true, bottom: true }, margin: 14,
    modifiers: [interact.modifiers.restrictSize({ min: { width: 260, height: 140 } })],
    listeners: {
      move(e) {
        if (mobil() || duzMu() || e.target.classList.contains('uyari')) return;
        Object.assign(e.target.style, { width: e.rect.width + 'px', height: e.rect.height + 'px' });
      },
      end(e) { konumuKaydet(e.target); },
    },
  });
  interact('.simge').draggable({
    listeners: {
      start(e) { e.target.dataset.surukleniyor = '1'; },
      move(e) {
        if (mobil() || duzMu()) return;
        const s = e.target;
        s.style.left = (parseFloat(s.style.left) + e.dx) + 'px';
        s.style.top = (parseFloat(s.style.top) + e.dy) + 'px';
      },
      end(e) {
        const s = e.target, q = CONFIG.izgara;
        const x = Math.round(parseFloat(s.style.left) / q) * q, y = Math.round(parseFloat(s.style.top) / q) * q;
        s.style.left = x + 'px'; s.style.top = y + 'px';
        durum.simgeler[s.dataset.simge] = { x, y };
        kaydet();
        setTimeout(() => delete s.dataset.surukleniyor, 50);
      },
    },
  });
}
function konumuKaydet(p) {
  const id = pid(p);
  if (id === 'hosgeldin' || mobil()) return;
  durum.pencereler[id] = { x: parseFloat(p.style.left), y: parseFloat(p.style.top), w: p.offsetWidth, h: p.offsetHeight, acik: !p.hidden, z: +p.style.zIndex };
  kaydet();
}

/* ---- Simgeler: varsayılan yerleri sağ sütun, kaydedilmişse oradan ---- */
function simgeleriDiz() {
  const { W, H } = masaustuBoyu();
  document.querySelectorAll('.simge').forEach((s, i) => {
    const kayit = durum.simgeler[s.dataset.simge];
    const v = s.classList.contains('cop') ? { x: W - 120, y: H - 110 } : { x: W - 120, y: 14 + i * 96 };
    const k = kayit || v;
    s.style.left = Math.min(Math.max(0, k.x), W - 104) + 'px';
    s.style.top = Math.min(Math.max(0, k.y), H - 90) + 'px';
  });
}

/* ---- Tıklamalar, menüler, klavye ---- */
document.addEventListener('click', (e) => {
  const simge = e.target.closest('.simge');
  if (simge) {
    if (simge.dataset.surukleniyor) return;
    const ac = CONFIG.tekTiklaAc || e.detail === 0 || sonIsaretci !== 'mouse' || mobil();
    document.querySelectorAll('.simge').forEach((x) => x.classList.toggle('secili', x === simge));
    if (ac) pencereAc(simge.dataset.ac, simge);
    return;
  }
  const kapat = e.target.closest('.kapat');
  if (kapat) return pencereKapat(kapat.closest('.pencere'));
  const menuBaslik = e.target.closest('.menu-baslik');
  if (menuBaslik) return menuAcKapa(menuBaslik);
  const ac = e.target.closest('[data-ac]');
  if (ac) { menuleriKapat(); pencereAc(ac.dataset.ac, ac); return; }
  const komut = e.target.closest('[data-komut]');
  if (komut) { menuleriKapat(); return komutCalistir(komut.dataset.komut, komut); }
  const pencere = e.target.closest('.pencere');
  if (pencere) oneGetir(pencere);
  if (!e.target.closest('.menu')) menuleriKapat();
  if (e.target === masaustu) document.querySelectorAll('.simge.secili').forEach((x) => x.classList.remove('secili'));
});
document.addEventListener('dblclick', (e) => {
  const simge = e.target.closest('.simge');
  if (simge && !simge.dataset.surukleniyor) pencereAc(simge.dataset.ac, simge);
});
document.addEventListener('pointerdown', (e) => { const p = e.target.closest('.pencere'); if (p) oneGetir(p); });

function menuAcKapa(b) {
  const acik = b.getAttribute('aria-expanded') === 'true';
  menuleriKapat();
  if (!acik) { b.setAttribute('aria-expanded', 'true'); const l = b.nextElementSibling; l.hidden = false; l.querySelector('button').focus(); }
}
function menuleriKapat() {
  document.querySelectorAll('.menu-baslik[aria-expanded="true"]').forEach((b) => { b.setAttribute('aria-expanded', 'false'); b.nextElementSibling.hidden = true; });
}

function komutCalistir(ad, el) {
  if (ad === 'kapat-bu') return pencereKapat(el.closest('.pencere'));
  if (ad === 'hepsini-kapat') return acikPencereler().forEach(pencereKapat);
  if (ad === 'sifirla') { localStorage.removeItem(ANAHTAR); location.reload(); return; }
  if (ad === 'duz') return duzSayfa(true);
  if (ad === 'calistir') {
    const p = el.closest('.pencere');
    if (mobil()) { location.href = el.dataset.url; return; }
    if (!p.querySelector('.calisma')) {
      p.insertAdjacentHTML('beforeend', `<div class="calisma"><iframe src="${el.dataset.url}" title="${p.querySelector('h2').textContent}" allow="fullscreen; autoplay"></iframe></div>`);
      p.querySelector('.icerik').hidden = true;
      const r = masaustu.getBoundingClientRect();
      const k = sinirla({ x: parseFloat(p.style.left), y: 10, w: Math.min(980, r.width - 40), h: r.height - 30 });
      yerlestir(p, k);
      konumuKaydet(p);
    }
  }
}

function duzSayfa(acik) {
  document.body.classList.toggle('duz', acik);
  document.querySelectorAll('canvas.dither').forEach(ditherle);
  window.scrollTo(0, 0);
}
document.querySelector('.atla').addEventListener('click', () => duzSayfa(true));

addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  if (document.querySelector('.menu-baslik[aria-expanded="true"]')) return menuleriKapat();
  const ust = acikPencereler().sort((a, b) => b.style.zIndex - a.style.zIndex)[0];
  if (ust && !duzMu()) pencereKapat(ust);
});

/* ---- Saat ve gün dilimi (Temporality) ---- */
function saatiGuncelle() {
  const simdi = new Date(), saat = simdi.getHours();
  const dilim = [...CONFIG.gunDilimleri].reverse().find((d) => saat >= d.baslangic).ad;
  masaustu.dataset.dilim = dilim;
  document.getElementById('gun-dilimi').textContent = dilim[0].toUpperCase() + dilim.slice(1) + ' ·';
  document.getElementById('saat').textContent = simdi.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
}
saatiGuncelle();
setInterval(saatiGuncelle, 20000);

/* ---- Açılış: düzeni geri yükle, karşıla ---- */
function ne_kadarOnce(ms) {
  const dk = Math.round(ms / 60000);
  if (dk < 1) return 'az önce';
  if (dk < 60) return `${dk} dakika önce`;
  const sa = Math.round(dk / 60);
  if (sa < 24) return `${sa} saat önce`;
  return `${Math.round(sa / 24)} gün önce`;
}
simgeleriDiz();
addEventListener('resize', simgeleriDiz);
if (new URLSearchParams(location.search).has('duz')) duzSayfa(true);

const geriYuklenecek = Object.entries(durum.pencereler).filter(([id, k]) => k.acik && id !== 'hosgeldin').sort((a, b) => (a[1].z || 0) - (b[1].z || 0));
geriYuklenecek.forEach(([id]) => pencereAc(id, null, true));
if (oncekiZiyaret) {
  document.getElementById('hosgeldin-metin').textContent = 'Tekrar hoş geldin.';
  document.getElementById('hosgeldin-ipucu').textContent = `Son ziyaretin ${ne_kadarOnce(Date.now() - oncekiZiyaret)}ydi. Bu ${durum.ziyaret}. gelişin. `
    + (geriYuklenecek.length ? `Masaüstünü bıraktığın gibi korudum: ${geriYuklenecek.length} pencere açık.` : 'Masaüstün bıraktığın gibi duruyor.');
}
kaydet();
if (!duzMu()) setTimeout(() => pencereAc('hosgeldin'), CONFIG.karsilamaGecikmesi);
