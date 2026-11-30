// ALİ EREN SİSTEM 2.0
// Ziyaretçi masaüstümü kendine göre düzenler (Agency); masaüstü bu düzeni hatırlar ve günün saatine göre değişir (Temporality).
// Girdi: tık / dokunma / klavye / sürükleme · Kural: aç, taşı, küçült, büyüt · Durum: localStorage'daki düzen + saat · Çıktı: pencereler, duvar kâğıdı, karşılama
// Kütüphane: Interact.js (sürükleme ve boyutlandırma)

/* ===== AYARLAR: canlı değişiklikte yalnız burayı düzenle ===== */
const CONFIG = {
  acilisSuresi: 320,         // pencere simgeden büyüyerek açılırken geçen süre (ms)
  ziplamaSayisi: 2,          // Dock'tan açılan simge kaç kez zıplar
  dockBuyutme: 1.7,          // fare Dock'un üstündeyken simgeler kaç katına büyür
  dockEtkiAlani: 130,        // büyütmenin etkilediği mesafe (px)
  dockTaban: 52,             // Dock simgelerinin normal boyu (px)
  enFazlaAcikPencere: 6,     // aynı anda en fazla kaç pencere açık olabilir
  izgara: 8,                 // masaüstü simgeleri bırakılınca bu ızgaraya oturur (px)
  tekTiklaAc: false,         // true: masaüstü simgeleri de tek tıkla açılır
  karsilamaGecikmesi: 500,   // karşılama penceresi sayfa açıldıktan kaç ms sonra gelir
  gunDilimleri: [            // saat → duvar kâğıdı (başlangıç saatleri)
    { ad: 'gece', baslangic: 0 }, { ad: 'sabah', baslangic: 6 }, { ad: 'öğle', baslangic: 11 },
    { ad: 'akşam', baslangic: 17 }, { ad: 'gece', baslangic: 21 },
  ],
  mobilGenislik: 700,        // bu genişliğin altında telefon düzeni
};

const PROJELER = [
  { id: 'the-guide', baslik: 'The Guide', etiket: 'Ödev 1 · Agency × Reciprocity', satir: 'Bir kurt seni ormandan çıkarmaya söz veriyor, ama kendi kapısı da var.', kapak: 'assets/img/kapak-the-guide.jpg', alt: 'Kızıl zemin üzerinde turuncu gözlü bir kurt', url: 'premise-remix/' },
  { id: 'cockpit', baslik: 'Cockpit Sequencer', etiket: 'Feedback', satir: 'Zemin değişirken doğru lastiği tak; camdaki çatlaklar hatalarını hatırlar.', kapak: 'assets/img/kapak-cockpit.jpg', alt: 'Krem yarış şeritli kırmızı bir hot rod', url: 'cockpit-feedback-remix/' },
  { id: 'arka-direge', baslik: 'Arka Direğe!', etiket: 'Temporality', satir: 'Korneri sen kullan, ikinci turda kendi ortana gol at.', kapak: 'assets/img/kapak-arka-direge.jpg', alt: 'Kale direğine doğru kıvrılan bir futbol topu', url: 'arka-direge/' },
  { id: 'cyber-flora', baslik: 'Cyber Flora', etiket: 'Dikkat ve aşırı yük', satir: 'Dikkatin bir devre kartını aşırı yükler; fazla bakarsan kilitlenir.', kapak: 'assets/img/kapak-cyber-flora.jpg', alt: 'Bir mikroçipten filizlenen iki yaprak', url: 'cyber-flora/' },
  { id: 'phone-selector', baslik: 'Phone Selector', etiket: 'İlk alıştırma', satir: 'Birkaç soruyla sana uygun telefonu öneren ilk etkileşimli sayfam.', kapak: null, alt: '', url: 'phone-selector/' },
];

/* ---- Durum (Temporality: masaüstü düzeni ziyaretler arasında saklanır) ---- */
const ANAHTAR = 'aes-masaustu-v2';
const durum = Object.assign({ pencereler: {}, simgeler: {}, sonZiyaret: null, ziyaret: 0 }, JSON.parse(localStorage.getItem(ANAHTAR) || '{}'));
delete durum.pencereler.hosgeldin;
const oncekiZiyaret = durum.sonZiyaret;
durum.ziyaret += 1;
durum.sonZiyaret = Date.now();
let kayitZamanlayici;
const kaydet = () => { clearTimeout(kayitZamanlayici); kayitZamanlayici = setTimeout(() => localStorage.setItem(ANAHTAR, JSON.stringify(durum)), 150); };

const $ = (s, k = document) => k.querySelector(s);
const $$ = (s, k = document) => [...k.querySelectorAll(s)];
const masaustu = $('#masaustu'), canli = $('#canli'), dock = $('#dock-liste');
const mobil = () => matchMedia(`(max-width: ${CONFIG.mobilGenislik}px)`).matches;
const azHareket = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const duzMu = () => document.body.classList.contains('duz');
const pid = (p) => p.id.replace(/^w-/, '');
let enUstZ = 10, sonIsaretci = 'mouse';
addEventListener('pointerdown', (e) => { sonIsaretci = e.pointerType; }, true);

/* ---- Projeler: Finder ızgarası, Dock simgeleri ve proje pencereleri (her projenin kartı) ---- */
$('#proje-sayisi').textContent = PROJELER.length;
const postaOge = $('.posta-oge');
PROJELER.forEach((p) => {
  const kucuk = p.kapak ? `<img src="${p.kapak}" alt="" loading="lazy">` : '<span class="telefon-simge"></span>';
  $('#proje-izgara').insertAdjacentHTML('beforeend', `<li><button class="proje-oge" data-ac="proje-${p.id}">${kucuk}<span>${p.baslik}</span></button></li>`);
  const dockGorsel = p.kapak ? `<img src="${p.kapak}" alt="">` : '<span class="telefon-simge" style="display:grid;width:100%;height:100%;border-radius:22%"></span>';
  postaOge.insertAdjacentHTML('beforebegin', `<li data-dock="proje-${p.id}"><button data-ac="proje-${p.id}" aria-label="${p.baslik}">${dockGorsel}</button><span class="etiket">${p.baslik}</span></li>`);
  const buyuk = p.kapak ? `<figure class="kapak"><img src="${p.kapak}" alt="${p.alt}" loading="lazy"></figure>` : '<figure class="kapak"><span class="telefon-simge" style="width:100%;height:180px;border-radius:6px"></span></figure>';
  $('.pencereler').insertAdjacentHTML('beforeend', `
    <section class="pencere" id="w-proje-${p.id}" role="dialog" aria-labelledby="t-proje-${p.id}" hidden>
      <header class="baslik-cubugu"><div class="trafik"><button class="kapat" aria-label="Kapat"></button><button class="kucult" aria-label="Küçült"></button><button class="buyut" aria-label="Büyüt"></button></div><h2 id="t-proje-${p.id}">${p.baslik}</h2></header>
      <div class="icerik metin">
        ${buyuk}
        <h3>${p.baslik}</h3>
        <p class="ince">${p.etiket}</p>
        <p>${p.satir}</p>
        <p class="dugmeler"><button class="dugme varsayilan" data-komut="calistir" data-url="${p.url}">Çalıştır</button>
          <a class="dugme" href="${p.url}" target="_blank" rel="noopener">Yeni sekmede aç ↗</a></p>
      </div>
    </section>`);
});

/* ---- Pencere yöneticisi ---- */
const VARSAYILAN = {
  hosgeldin: { w: 460, h: 250 }, hakkimda: { x: 60, y: 40, w: 440, h: 470 }, projeler: { x: 130, y: 60, w: 600, h: 400 },
  research: { x: 210, y: 36, w: 560, h: 520 }, posta: { x: 280, y: 120, w: 470, h: 270 }, cop: { x: 240, y: 140, w: 420, h: 260 },
  sistem: { w: 380, h: 420 },
};
let kademe = 0;
const masaustuBoyu = () => ({ W: masaustu.clientWidth || innerWidth, H: (masaustu.clientHeight || innerHeight - 24) - 80 });
function varsayilanKonum(id) {
  const v = VARSAYILAN[id] || { x: 190 + (kademe++ % 6) * 28, y: 40 + (kademe % 6) * 24, w: 560, h: 560 };
  const { W, H } = masaustuBoyu();
  if (v.x === undefined) return { x: (W - v.w) / 2, y: Math.max(20, (H - v.h) / 3), w: v.w, h: v.h };
  return { ...v };
}
function sinirla(k) {
  const { W, H } = masaustuBoyu();
  const w = Math.max(280, Math.min(k.w, W - 16)), h = Math.max(140, Math.min(k.h, H - 10));
  return { w, h, x: Math.max(0, Math.min(k.x, W - Math.min(w, 140))), y: Math.max(0, Math.min(k.y, H - 40)) };
}
const yerlestir = (p, k) => Object.assign(p.style, { left: k.x + 'px', top: k.y + 'px', width: k.w + 'px', height: k.h + 'px' });
const acikPencereler = () => $$('.pencere:not([hidden])');
const dockOge = (id) => $(`.dock li[data-dock="${id}"]`);

function oneGetir(p) {
  p.style.zIndex = ++enUstZ;
  $$('.pencere').forEach((x) => x.classList.toggle('pasif', x !== p));
  const d = durum.pencereler[pid(p)];
  if (d) { d.z = enUstZ; kaydet(); }
}
function dockGuncelle() {
  $$('.dock li[data-dock]').forEach((li) => {
    const p = $('#w-' + li.dataset.dock);
    li.classList.toggle('calisiyor', !!p && (!p.hidden || p.dataset.kucuk === '1'));
  });
}

// Simgeden büyüyerek açılma / Dock'a küçülme
function canlandir(p, a, ters, sonra) {
  if (azHareket() || mobil() || !a || CONFIG.acilisSuresi <= 0) return sonra && sonra();
  const b = p.getBoundingClientRect();
  const kucukHal = `translate(${a.left - b.left}px, ${a.top - b.top}px) scale(${a.width / b.width}, ${a.height / b.height})`;
  p.style.transformOrigin = '0 0';
  p.style.transition = 'none';
  p.style.transform = ters ? '' : kucukHal;
  p.style.opacity = ters ? '1' : '0.2';
  p.getBoundingClientRect();
  p.style.transition = `transform ${CONFIG.acilisSuresi}ms cubic-bezier(.2,.8,.2,1), opacity ${CONFIG.acilisSuresi}ms`;
  p.style.transform = ters ? kucukHal : '';
  p.style.opacity = ters ? '0.2' : '';
  setTimeout(() => { p.style.transition = ''; if (ters) { p.style.transform = ''; p.style.opacity = ''; } sonra && sonra(); }, CONFIG.acilisSuresi);
}
function zipla(id) {
  const li = dockOge(id);
  if (!li || azHareket()) return;
  li.style.setProperty('--zipla-sayisi', CONFIG.ziplamaSayisi);
  li.classList.remove('zipla'); void li.offsetWidth; li.classList.add('zipla');
  setTimeout(() => li.classList.remove('zipla'), 450 * CONFIG.ziplamaSayisi + 50);
}

function pencereAc(id, kaynak, sessiz = false) {
  const p = $('#w-' + id);
  if (!p) return;
  if (duzMu()) { p.scrollIntoView({ behavior: 'smooth' }); return; }
  if (p.dataset.kucuk === '1') {                                  // Dock'tan geri getir
    delete p.dataset.kucuk; p.hidden = false; oneGetir(p);
    canlandir(p, (dockOge(id) || kaynak)?.getBoundingClientRect(), false);
    durum.pencereler[id] = { ...durum.pencereler[id], acik: true, kucuk: false }; kaydet(); dockGuncelle();
    return;
  }
  if (!p.hidden) { oneGetir(p); return; }
  if (id !== 'hosgeldin' && acikPencereler().filter((x) => x.id !== 'w-hosgeldin').length >= CONFIG.enFazlaAcikPencere) return bellekUyarisi();
  const k = sinirla((id !== 'hosgeldin' && durum.pencereler[id]) || varsayilanKonum(id));
  yerlestir(p, k);
  if (id !== 'hosgeldin') { durum.pencereler[id] = { ...k, acik: true, kucuk: false }; kaydet(); }
  p.hidden = false;
  oneGetir(p);
  dockGuncelle();
  if (sessiz) return;
  if (kaynak) { canlandir(p, kaynak.getBoundingClientRect(), false); if (kaynak.closest('.dock')) zipla(id); }
  p.querySelector('.kapat').focus({ preventScroll: true });
  canli.textContent = p.querySelector('h2').textContent + ' açıldı';
}
function pencereKapat(p) {
  p.hidden = true;
  delete p.dataset.kucuk;
  p.querySelector('.calisma')?.remove();                           // çalışan projeyi durdur
  const ic = p.querySelector('.icerik'); if (ic) ic.hidden = false;
  const d = durum.pencereler[pid(p)];
  if (d) { d.acik = false; d.kucuk = false; kaydet(); }
  dockGuncelle();
  canli.textContent = p.querySelector('h2').textContent + ' kapandı';
  const ust = acikPencereler().sort((a, b) => b.style.zIndex - a.style.zIndex)[0];
  if (ust) oneGetir(ust);
}
function pencereKucult(p) {
  if (mobil()) return pencereKapat(p);
  const hedef = (dockOge(pid(p)) || $('.dock'))?.getBoundingClientRect();
  canlandir(p, hedef, true, () => {
    p.hidden = true; p.dataset.kucuk = '1';
    const d = durum.pencereler[pid(p)]; if (d) { d.kucuk = true; kaydet(); }
    dockGuncelle();
  });
}
function pencereBuyut(p) {
  if (mobil()) return;
  const { W, H } = masaustuBoyu();
  if (p.dataset.onceki) { yerlestir(p, JSON.parse(p.dataset.onceki)); delete p.dataset.onceki; }
  else { p.dataset.onceki = JSON.stringify({ x: parseFloat(p.style.left), y: parseFloat(p.style.top), w: p.offsetWidth, h: p.offsetHeight }); yerlestir(p, { x: 8, y: 8, w: W - 16, h: H - 8 }); }
  konumuKaydet(p);
}
function bellekUyarisi() {
  $('#t-hosgeldin').textContent = 'Çok fazla pencere';
  $('#hosgeldin-metin').textContent = `Aynı anda en fazla ${CONFIG.enFazlaAcikPencere} pencere açılabilir.`;
  $('#hosgeldin-ipucu').textContent = 'Yenisini açmak için bir pencereyi kapat.';
  pencereAc('hosgeldin');
  oneGetir($('#w-hosgeldin'));
}

/* ---- Sürükleme ve boyutlandırma (Interact.js): Agency ---- */
if (window.interact) {
  interact('.pencere').draggable({
    allowFrom: '.baslik-cubugu', ignoreFrom: '.trafik',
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
    edges: { right: true, bottom: true }, margin: 12,
    modifiers: [interact.modifiers.restrictSize({ min: { width: 280, height: 140 } })],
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
        Object.assign(s.style, { left: x + 'px', top: y + 'px' });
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
  durum.pencereler[id] = { x: parseFloat(p.style.left), y: parseFloat(p.style.top), w: p.offsetWidth, h: p.offsetHeight, acik: !p.hidden, kucuk: false, z: +p.style.zIndex };
  kaydet();
}

/* ---- Masaüstü simgeleri: varsayılan yerleri sağ üst, kaydedilmişse oradan ---- */
function simgeleriDiz() {
  const { W, H } = masaustuBoyu();
  $$('.simge').forEach((s, i) => {
    const k = durum.simgeler[s.dataset.simge] || { x: W - 112, y: 14 + i * 100 };
    s.style.left = Math.min(Math.max(0, k.x), W - 96) + 'px';
    s.style.top = Math.min(Math.max(0, k.y), H - 60) + 'px';
  });
}

/* ---- Dock büyütme ---- */
dock.addEventListener('mousemove', (e) => {
  if (mobil() || azHareket()) return;
  $$('li[data-dock] > button', dock).forEach((b) => {
    const r = b.getBoundingClientRect(), d = Math.abs(e.clientX - (r.left + r.width / 2));
    const oran = d < CONFIG.dockEtkiAlani ? Math.cos((d / CONFIG.dockEtkiAlani) * Math.PI / 2) : 0;
    b.style.setProperty('--boy', CONFIG.dockTaban * (1 + (CONFIG.dockBuyutme - 1) * oran) + 'px');
  });
});
dock.addEventListener('mouseleave', () => $$('li[data-dock] > button', dock).forEach((b) => b.style.removeProperty('--boy')));

/* ---- Tıklamalar, menüler, klavye ---- */
document.addEventListener('click', (e) => {
  const simge = e.target.closest('.simge');
  if (simge) {
    if (simge.dataset.surukleniyor) return;
    $$('.simge').forEach((x) => x.classList.toggle('secili', x === simge));
    if (CONFIG.tekTiklaAc || e.detail === 0 || sonIsaretci !== 'mouse' || mobil()) pencereAc(simge.dataset.ac, simge);
    return;
  }
  const trafik = e.target.closest('.trafik button');
  if (trafik) {
    const p = trafik.closest('.pencere');
    if (trafik.classList.contains('kapat')) pencereKapat(p);
    else if (trafik.classList.contains('kucult')) pencereKucult(p);
    else pencereBuyut(p);
    return;
  }
  const menuBaslik = e.target.closest('.menu-baslik');
  if (menuBaslik) return menuAcKapa(menuBaslik);
  const ac = e.target.closest('[data-ac]');
  if (ac) { menuleriKapat(); pencereAc(ac.dataset.ac, ac); return; }
  const komut = e.target.closest('[data-komut]');
  if (komut) { menuleriKapat(); return komutCalistir(komut.dataset.komut, komut); }
  if (!e.target.closest('.menu')) menuleriKapat();
  if (e.target === masaustu) $$('.simge.secili').forEach((x) => x.classList.remove('secili'));
});
document.addEventListener('dblclick', (e) => {
  const simge = e.target.closest('.simge');
  if (simge && !simge.dataset.surukleniyor) pencereAc(simge.dataset.ac, simge);
  const baslik = e.target.closest('.baslik-cubugu');
  if (baslik && !e.target.closest('.trafik')) pencereKucult(baslik.closest('.pencere'));  // başlığa çift tık: Dock'a küçült
});
document.addEventListener('pointerdown', (e) => { const p = e.target.closest('.pencere'); if (p) oneGetir(p); });

function menuAcKapa(b) {
  const acik = b.getAttribute('aria-expanded') === 'true';
  menuleriKapat();
  if (!acik) { b.setAttribute('aria-expanded', 'true'); const l = b.nextElementSibling; l.hidden = false; l.querySelector('button').focus(); }
}
function menuleriKapat() {
  $$('.menu-baslik[aria-expanded="true"]').forEach((b) => { b.setAttribute('aria-expanded', 'false'); b.nextElementSibling.hidden = true; });
}
function komutCalistir(ad, el) {
  if (ad === 'kapat-bu') return pencereKapat(el.closest('.pencere'));
  if (ad === 'hepsini-kapat') return acikPencereler().forEach(pencereKapat);
  if (ad === 'sifirla') { localStorage.removeItem(ANAHTAR); location.reload(); return; }
  if (ad === 'duz') return duzSayfa(true);
  if (ad === 'calistir') {
    const p = el.closest('.pencere');
    if (mobil()) { location.href = el.dataset.url; return; }
    if (p.querySelector('.calisma')) return;
    p.insertAdjacentHTML('beforeend', `<div class="calisma"><iframe src="${el.dataset.url}" title="${p.querySelector('h2').textContent}" allow="fullscreen; autoplay"></iframe></div>`);
    p.querySelector('.icerik').hidden = true;
    const { W, H } = masaustuBoyu();
    yerlestir(p, sinirla({ x: parseFloat(p.style.left), y: 8, w: Math.min(1000, W - 40), h: H - 10 }));
    konumuKaydet(p);
  }
}
function duzSayfa(acik) { document.body.classList.toggle('duz', acik); window.scrollTo(0, 0); }
$('.atla').addEventListener('click', () => duzSayfa(true));
addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  if ($('.menu-baslik[aria-expanded="true"]')) return menuleriKapat();
  const ust = acikPencereler().sort((a, b) => b.style.zIndex - a.style.zIndex)[0];
  if (ust && !duzMu()) pencereKapat(ust);
});

/* ---- Saat ve duvar kâğıdı (Temporality) ---- */
function saatiGuncelle() {
  const simdi = new Date(), saat = simdi.getHours();
  const dilim = [...CONFIG.gunDilimleri].reverse().find((d) => saat >= d.baslangic).ad;
  masaustu.dataset.dilim = dilim;
  $('#gun-dilimi').textContent = dilim[0].toLocaleUpperCase('tr-TR') + dilim.slice(1) + ' ·';
  $('#saat').textContent = simdi.toLocaleDateString('tr-TR', { weekday: 'short' }) + ' ' + simdi.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
}
saatiGuncelle();
setInterval(saatiGuncelle, 20000);

/* ---- Açılış: düzeni geri yükle, karşıla ---- */
function neKadarOnce(ms) {
  const dk = Math.round(ms / 60000);
  if (dk < 1) return 'az önce';
  if (dk < 60) return `${dk} dakika önce`;
  const sa = Math.round(dk / 60);
  if (sa < 24) return `${sa} saat önce`;
  return `${Math.round(sa / 24)} gün önce`;
}
simgeleriDiz();
addEventListener('resize', () => {                                 // ekran değişince pencereler ve simgeler görünür alanda kalsın
  simgeleriDiz();
  if (!mobil()) acikPencereler().forEach((p) => yerlestir(p, sinirla({ x: parseFloat(p.style.left) || 0, y: parseFloat(p.style.top) || 0, w: p.offsetWidth, h: p.offsetHeight })));
});
if (new URLSearchParams(location.search).has('duz')) duzSayfa(true);

const geriYuklenecek = Object.entries(durum.pencereler).filter(([, k]) => k.acik).sort((a, b) => (a[1].z || 0) - (b[1].z || 0));
geriYuklenecek.forEach(([id, k]) => {
  pencereAc(id, null, true);
  if (k.kucuk) { const p = $('#w-' + id); if (p) { p.hidden = true; p.dataset.kucuk = '1'; } }
});
dockGuncelle();
if (oncekiZiyaret) {
  $('#hosgeldin-metin').textContent = 'Tekrar hoş geldin.';
  $('#hosgeldin-ipucu').textContent = `Son ziyaretin ${neKadarOnce(Date.now() - oncekiZiyaret)}ydi. Bu ${durum.ziyaret}. gelişin. `
    + (geriYuklenecek.length ? `Masaüstünü bıraktığın gibi korudum: ${geriYuklenecek.length} pencere seni bekliyor.` : 'Masaüstün bıraktığın gibi duruyor.');
}
kaydet();
// Ekran boyutu hazır olunca karşıla (arka planda açılan sekmede boyut 0 olabilir)
function karsila() {
  if (duzMu()) return;
  if (!masaustu.clientWidth || !masaustu.clientHeight) return setTimeout(karsila, 300);
  simgeleriDiz();
  pencereAc('hosgeldin');
}
setTimeout(karsila, CONFIG.karsilamaGecikmesi);
