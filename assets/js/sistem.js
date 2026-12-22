// ALİ EREN SİSTEM 10.0
// Ziyaretçi masaüstümü kendine göre düzenler (Agency); masaüstü bu düzeni hatırlar ve günün saatine göre değişir (Temporality).
// Girdi: tık / dokunma / klavye / sürükleme · Kural: aç, taşı, küçült, Dock'u yeniden diz · Durum: localStorage'daki düzen + saat · Çıktı: pencereler, Dock, duvar kâğıdı, karşılama
// Kütüphane: Interact.js (sürükleme ve boyutlandırma)
//
// VS Code'da bul: Cmd+P yaz, sonra "%SUNUM" (Search for Text). Bu dosyadaki bölümler:
//   SUNUM: AYARLAR · SUNUM: PROJELER · SUNUM: KLASÖRLER · SUNUM: DURUM · SUNUM: DİL · SUNUM: PENCERELER
//   SUNUM: SÜRÜKLEME · SUNUM: DOCK BÜYÜTME · SUNUM: SAAT VE DUVAR KÂĞIDI · SUNUM: KARŞILAMA · SUNUM: MÜZİK

/* ===== SUNUM: AYARLAR (CONFIG). Canlı değişiklikte yalnız burayı düzenle ===== */
const CONFIG = {
  varsayilanDil: 'tr',       // dil düğmesine hiç basmamış ziyaretçi siteyi bu dilde görür: 'tr' ya da 'en'
  acilisSuresi: 320,         // pencere simgeden büyüyerek açılırken geçen süre (ms)
  genieSuresi: 620,          // sarı düğmeyle Dock'a küçülme (Genie) süresi (ms)
  genieAgirCekim: 4,         // Shift basılıyken Genie kaç kat yavaş oynar
  ziplamaSayisi: 2,          // Dock'tan açılan simge kaç kez zıplar
  dockBuyutme: 1.7,          // fare Dock'un üstündeyken simgeler kaç katına büyür
  dockEtkiAlani: 150,        // büyütmenin etkilediği mesafe (px)
  dockTaban: 56,             // Dock simgelerinin normal boyu (px)
  enFazlaAcikPencere: 6,     // aynı anda en fazla kaç pencere açık olabilir
  izgara: 8,                 // masaüstü simgeleri bırakılınca bu ızgaraya oturur (px)
  tekTiklaAc: false,         // true: simgeler ve klasördeki öğeler tek tıkla açılır
  karsilamaGecikmesi: 500,   // karşılama penceresi sayfa açıldıktan kaç ms sonra gelir
  gunDilimleri: [            // saat → duvar kâğıdı tonu (başlangıç saatleri)
    { ad: 'gece', baslangic: 0 }, { ad: 'sabah', baslangic: 6 }, { ad: 'öğle', baslangic: 11 },
    { ad: 'akşam', baslangic: 17 }, { ad: 'gece', baslangic: 21 },
  ],
  mobilGenislik: 700,        // bu genişliğin altında telefon düzeni
};

/* ===== SUNUM: PROJELER (Portfolio). Her proje: başlık, etiket, tek satır, kapak (büyük görsel), ikon (Dock ve klasördeki simge), adres. "En" ile biten alanlar İngilizce metin ===== */
const PROJELER = [
  { id: 'the-guide', baslik: 'The Guide', etiket: 'Ödev 1 · Agency × Reciprocity', etiketEn: 'Assignment 1 · Agency × Reciprocity',
    satir: 'Bir kurt seni ormandan çıkarmaya söz veriyor, ama kendi kapısı da var.', satirEn: 'A wolf promises to lead you out of the forest, but it has a door of its own.',
    kapak: 'assets/img/kapak/the-guide.webp', ikon: 'assets/img/simge/p-the-guide.webp', alt: 'Kızıl bir ormanda gözleri turuncu parlayan bir kurt, önünde bir kuzu ve yanan bir fener', altEn: 'A wolf with glowing orange eyes in a red forest, with a lamb and a lit lantern in front of it', url: 'premise-remix/',
    ekran: 'assets/img/ekran-the-guide.jpg', ekranAlt: 'Kurt üçüncü kapıyı gösterip “This one. Trust me.” diyor, kuzu aşağıda bekliyor', ekranAltEn: 'The wolf points at the third gate and says “This one. Trust me.” while the lamb waits below' },
  { id: 'wake-the-band', baslik: 'Wake the Band', etiket: 'In Class · Agency', etiketEn: 'In Class · Agency',
    satir: 'On iki müzisyen uyuyor. Hangi tuşun kimi uyandıracağına sen karar veriyorsun.', satirEn: 'Twelve musicians are asleep. You decide which key wakes whom.',
    kapak: 'assets/img/kapak/wake-the-band.webp', ikon: 'assets/img/simge/p-wake-the-band.webp', alt: 'Klavye tuşlarının üstünde uyuyan müzisyenler, Q tuşundaki çan şapkalı olan uyanmış', altEn: 'Musicians asleep on keyboard keys, with the one in the bell hat awake on the Q key', url: 'in-class-agency/',
    dersIci: true, kart: 'Agency · Wake the Band', ekran: 'in-class-agency/screenshot.jpg', ekranAlt: 'Oyuncunun seçtiği harflerle uyanan müzisyenler', ekranAltEn: 'Musicians woken by the letters the player chose' },
  { id: 'slow-light', baslik: 'Slow Light', etiket: 'In Class · Reciprocity', etiketEn: 'In Class · Reciprocity',
    satir: 'Altı baykuş fenerini izliyor. Nasıl gezdirdiğin senin sözün, sonra yaptıkları onların cevabı.', satirEn: 'Six owls watch your lantern. How you move it is what you say; what they do next is their answer.',
    kapak: 'assets/img/kapak/slow-light.webp', ikon: 'assets/img/simge/p-slow-light.webp', alt: 'Dolunayda bir dala konmuş üç baykuş, dalda asılı yanan bir fener', altEn: 'Three owls on a branch under a full moon, with a lit lantern hanging from it', url: 'in-class-reciprocity/',
    dersIci: true, kart: 'Reciprocity · Slow Light', ekran: 'in-class-reciprocity/screenshot.jpg', ekranAlt: 'Gece ormanında fenere konmuş bir baykuş ve onu izleyen beş baykuş', ekranAltEn: 'An owl on the lantern in a night forest, with five others watching' },
  { id: 'cockpit', baslik: 'Cockpit Sequencer', etiket: 'In Class · Feedback', etiketEn: 'In Class · Feedback',
    satir: 'Zemin değişirken doğru lastiği tak; camdaki çatlaklar hatalarını hatırlar.', satirEn: 'Fit the right tyre as the ground changes; the cracks in the windscreen remember your mistakes.',
    kapak: 'assets/img/kapak/cockpit.webp', ikon: 'assets/img/simge/p-cockpit.webp', alt: 'Kırmızı bir arabanın içinden çatlamış ön cam, gün batımında yol ve ışıklı göstergeler', altEn: 'A cracked windscreen seen from inside a red car, with a road at sunset and glowing gauges', url: 'in-class-feedback/',
    dersIci: true, kart: 'Feedback · Cockpit Sequencer', ekran: 'in-class-feedback/screenshot.jpg', ekranAlt: 'Kırmızı hot rod’un içinden gece yolu; yanlış lastik kıvılcım çıkarıyor', ekranAltEn: 'A night road from inside a red hot rod; the wrong tyre throws sparks' },
  { id: 'arka-direge', baslik: 'Arka Direğe!', etiket: 'In Class · Temporality', etiketEn: 'In Class · Temporality',
    satir: 'Korneri sen kullan, ikinci turda kendi ortana gol at.', satirEn: 'Take the corner kick yourself, then score from your own cross in the second round.',
    kapak: 'assets/img/kapak/arka-direge.webp', ikon: 'assets/img/simge/p-arka-direge.webp', alt: 'Yağmurlu bir gecede mavi iz bırakarak kale direğine giden bir futbol topu', altEn: 'A football leaving a blue trail on its way to the goalpost on a rainy night', url: 'in-class-temporality/',
    dersIci: true, kart: 'Temporality · Arka Direğe!', ekran: 'in-class-temporality/screenshot.jpg', ekranAlt: 'Forvet kendi ortasına koşuyor', ekranAltEn: 'The striker runs to his own cross' },
  { id: 'island-derby', baslik: 'Island Derby', etiket: 'In Class · Asset Based · Emergence', etiketEn: 'In Class · Asset Based · Emergence',
    satir: 'On ada sakini kendi kendine maç yapıyor. Sen sadece uydukları kuralı değiştiriyorsun.', satirEn: 'Ten islanders play football by themselves. You only change the rule they share.',
    kapak: 'assets/img/kapak/island-derby.webp', ikon: 'assets/img/simge/p-island-derby.webp', alt: 'Deniz fenerli bir adada kırmızı ve mavi formalı ada sakinleri maç yapıyor, kırmızı takımı çizgiler bağlıyor', altEn: 'Islanders in red and blue shirts play football on an island with a lighthouse, with lines connecting the red team', url: 'in-class-asset-based/',
    dersIci: true, kart: 'Asset Based · Island Derby', ekran: 'in-class-asset-based/screenshot.jpg', ekranAlt: 'Takım arkadaşlarını birleştiren çizgilerle ada maçı', ekranAltEn: 'The island match with lines between teammates' },
];
/* ===== SUNUM: KLASÖRLER (Gezgin). tur: klasor (içine girilir), proje / belge (pencere açar). ad: Türkçe, en: İngilizce ===== */
const projeOgesi = (p) => ({ tur: 'proje', hedef: 'proje-' + p.id, ad: p.baslik, kapak: p.kapak, ikon: p.ikon });
const KLASORLER = {
  kok: { ad: 'Ali Eren HD', simge: 's-disk', ogeler: [
    { tur: 'klasor', hedef: 'projelerim', ad: 'Projelerim', en: 'My Projects' },
    { tur: 'belge', hedef: 'hakkimda', ad: 'hakkimda.txt', en: 'about.txt' },
    { tur: 'belge', hedef: 'muzik', ad: 'Müzik', en: 'Music', simge: 's-cd' },
    { tur: 'belge', hedef: 'posta', ad: 'İletişim', en: 'Contact', simge: 's-posta' },
  ] },
  projelerim: { ad: 'Projelerim', en: 'My Projects', ust: 'kok', ogeler: [
    { tur: 'klasor', hedef: 'nmed3203', ad: 'NMED 3203 · Interactive Media Applications' },
    { tur: 'klasor', hedef: 'nmed3201', ad: 'NMED 3201 · İletişim Araştırma Yöntemleri', en: 'NMED 3201 · Communication Research Methods' },
  ] },
  nmed3203: { ad: 'NMED 3203', ust: 'projelerim', ogeler: [
    { tur: 'klasor', hedef: 'dersici', ad: 'NMED 3203 · In Class Assignments' },
    ...PROJELER.filter((p) => !p.dersIci).map(projeOgesi),
  ] },
  dersici: { ad: 'NMED 3203 · In Class Assignments', ust: 'nmed3203', ogeler: PROJELER.filter((p) => p.dersIci).map(projeOgesi) },
  nmed3201: { ad: 'NMED 3201', ust: 'projelerim', ogeler: [
    { tur: 'belge', hedef: 'research', ad: 'Research', kapak: 'assets/img/kapak/research.webp', ikon: 'assets/img/simge/p-research.webp' },
  ] },
};

/* ===== SUNUM: DURUM (Temporality). Masaüstü düzeni, dil ve tercihler localStorage'da saklanır ===== */
const ANAHTAR = 'aes-masaustu-v4';
const depo = {                                                       // tarayıcı deposu kapalıysa (gizli pencere, önizleme) site yine çalışır, yalnızca hatırlamaz
  oku(k) { try { return localStorage.getItem(k); } catch { return null; } },
  yaz(k, d) { try { localStorage.setItem(k, d); } catch { /* depo kapalı */ } },
  sil(k) { try { localStorage.removeItem(k); } catch { /* depo kapalı */ } },
};
function kayitliDurum() {                                             // önceki sürümden gelen ziyaretçinin düzeni korunur; yalnızca pencere ve simge ölçüleri yenilenir
  const v = depo.oku(ANAHTAR); if (v) return JSON.parse(v);
  const eski = JSON.parse(depo.oku('aes-masaustu-v3') || '{}'); delete eski.pencereler; delete eski.simgeler; if (eski.hava) delete eski.hava.yer; return eski;
}
const durum = Object.assign({ pencereler: {}, simgeler: {}, cop: [], cdTakili: true, finderGorunum: 'sutun', masaRengi: 'oto', dockSira: null, finderKonum: 'kok', klasorDuzen: {}, takmalar: [], muzik: { sira: null, ses: 70 }, sonZiyaret: null, ziyaret: 0, dil: null }, kayitliDurum());
const dilParametresi = new URLSearchParams(location.search).get('lang');   // ?lang=en ya da ?lang=tr bağlantısı dili seçer
if (dilParametresi === 'tr' || dilParametresi === 'en') durum.dil = dilParametresi;
if (durum.dil !== 'tr' && durum.dil !== 'en') durum.dil = null;             // null: ziyaretçi dil seçmedi, CONFIG.varsayilanDil geçerli
let aktifDil = durum.dil || (CONFIG.varsayilanDil === 'en' ? 'en' : 'tr');
delete durum.pencereler.hosgeldin;
const oncekiZiyaret = durum.sonZiyaret;
durum.ziyaret += 1;
durum.sonZiyaret = Date.now();
let kayitZamanlayici;
function kaydiYaz() {
  if (!kayitZamanlayici) return;
  clearTimeout(kayitZamanlayici);
  kayitZamanlayici = null;
  depo.yaz(ANAHTAR, JSON.stringify(durum));
}
const kaydet = () => { clearTimeout(kayitZamanlayici); kayitZamanlayici = setTimeout(kaydiYaz, 150); };
addEventListener('pagehide', kaydiYaz);

const $ = (s, k = document) => k.querySelector(s);
const $$ = (s, k = document) => [...k.querySelectorAll(s)];
const masaustu = $('#masaustu'), canli = $('#canli'), dock = $('#dock-liste');
const mobil = () => matchMedia(`(max-width: ${CONFIG.mobilGenislik}px)`).matches;
const azHareket = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const duzMu = () => document.body.classList.contains('duz');
const pid = (p) => p.id.replace(/^w-/, '');
masaustu.addEventListener('scroll', () => { masaustu.scrollLeft = 0; masaustu.scrollTop = 0; });   // masaüstü hiçbir zaman kaymaz
let enUstZ = 10, sonIsaretci = 'mouse';
addEventListener('pointerdown', (e) => { sonIsaretci = e.pointerType; }, true);

/* ===== SUNUM: DİL (TR / EN) =====
   HTML'de: data-en="İngilizce metin" (Türkçesi etiketin kendi içinde); data-en-aria-label, data-en-title, data-en-placeholder, data-en-alt;
   bağlantı içeren uzun metinlerde yan yana iki blok: data-dil="tr" ve data-dil="en". JS'de: dilSec('Türkçe metin', 'English text'). */
const dilSec = (tr, en) => (aktifDil === 'en' ? en : tr);
const adi = (o) => (o ? dilSec(o.ad, o.en || o.ad) : '');           // klasör ve dosya adının o anki dildeki hali
const DIL_NITELIKLERI = ['aria-label', 'title', 'placeholder', 'alt'];
function dilUygula(haberVer = true) {
  const en = aktifDil === 'en';
  document.documentElement.lang = aktifDil;
  $$('[data-en]').forEach((el) => {
    if (el.dataset.tr === undefined) el.dataset.tr = el.textContent;     // Türkçe metin ilk seferde saklanır
    el.textContent = en ? el.dataset.en : el.dataset.tr;
  });
  DIL_NITELIKLERI.forEach((ad) => $$(`[data-en-${ad}]`).forEach((el) => {
    if (!el.hasAttribute('data-tr-' + ad)) el.setAttribute('data-tr-' + ad, el.getAttribute(ad) || '');
    el.setAttribute(ad, el.getAttribute((en ? 'data-en-' : 'data-tr-') + ad));
  }));
  $$('[data-dil]').forEach((el) => { el.hidden = el.dataset.dil !== aktifDil; });
  $$('.trafik .kapat').forEach((b) => b.setAttribute('aria-label', dilSec('Kapat', 'Close')));
  $$('.trafik .kucult').forEach((b) => b.setAttribute('aria-label', dilSec('Küçült', 'Minimize')));
  $$('.trafik .buyut').forEach((b) => b.setAttribute('aria-label', dilSec('Büyüt', 'Zoom')));
  if (haberVer) document.dispatchEvent(new Event('dil-degisti'));    // her bölüm kendi yazılarını yeni dilde yeniden çizer
}
function dilDegistir() {
  aktifDil = aktifDil === 'en' ? 'tr' : 'en';
  durum.dil = aktifDil;                                               // ziyaretçinin seçimi saklanır
  kaydet();
  dilUygula();
  canli.textContent = dilSec('Dil Türkçe oldu.', 'Language set to English.');
}

/* ---- Proje pencereleri ve Dock simgeleri (her projenin kartı: başlık, bir satır, görsel, bağlantı) ---- */
const trafik = '<div class="trafik"><button class="kapat" aria-label="Kapat"></button><button class="kucult" aria-label="Küçült"></button><button class="buyut" aria-label="Büyüt"></button></div>';
PROJELER.forEach((p) => {
  $('.posta-oge').insertAdjacentHTML('beforebegin', `<li data-dock="proje-${p.id}"><button data-ac="proje-${p.id}" aria-label="${p.baslik}"><img src="${p.ikon}" alt="" draggable="false"></button><span class="etiket">${p.baslik}</span></li>`);
  $('.pencereler').insertAdjacentHTML('beforeend', `
    <section class="pencere proje" id="w-proje-${p.id}" role="dialog" tabindex="-1" aria-labelledby="t-proje-${p.id}" data-uygulama="${p.baslik}" hidden>
      <header class="baslik-cubugu">${trafik}<h2 id="t-proje-${p.id}"><img class="vekil" src="${p.ikon}" alt="">${p.baslik}</h2></header>
      <div class="icerik metin">
        <figure class="kapak"><img src="${p.kapak}" alt="${p.alt}" data-en-alt="${p.altEn}" loading="lazy" draggable="false"></figure>
        <div class="proje-alt">
          <img class="proje-simge" src="${p.ikon}" alt="" draggable="false">
          <div><h3>${p.kart || p.baslik}</h3>
          <p class="ince" data-en="NMED 3203 · ${p.etiketEn}">NMED 3203 · ${p.etiket}</p></div>
          <p class="proje-satir" data-en="${p.satirEn}">${p.satir}</p>
          <p class="dugmeler"><button class="dugme varsayilan" data-komut="calistir" data-url="${p.url}" data-en="Run">Çalıştır</button>
            <a class="dugme" href="${p.url}" target="_blank" rel="noopener" data-en="Open in new tab ↗">Yeni sekmede aç ↗</a></p>
          ${p.ekran ? `<figure class="proje-kare"><img src="${p.ekran}" alt="${p.ekranAlt}" data-en-alt="${p.ekranAltEn}" loading="lazy" draggable="false"><figcaption data-en="A frame from the running project.">Çalışan projeden bir kare.</figcaption></figure>` : ''}
        </div>
      </div>
    </section>`);
});
dilUygula(false);   // açılışta kayıtlı dili HTML'ye uygula

/* ---- Gezgin: klasörler arasında dolaşma ---- */
const gecmis = [];
function finderGit(konum, geriDon = false) {
  if (!KLASORLER[konum]) konum = 'kok';
  const k = KLASORLER[konum];
  const ogeler = gorunenOgeler(konum);
  if (!geriDon && durum.finderKonum && durum.finderKonum !== konum) gecmis.push(durum.finderKonum);
  durum.finderKonum = konum;
  kaydet();
  $('#finder-baslik').textContent = adi(k);
  $('#t-finder use').setAttribute('href', '#' + (k.simge || 's-klasor'));
  $('#finder-durum').textContent = dilSec(`${ogeler.length} öğe`, `${ogeler.length} ${ogeler.length === 1 ? 'item' : 'items'}`);
  $('[data-komut="geri"]').disabled = !gecmis.length && !k.ust;
  // Simgeler klasörün içinde serbestçe durur: kaydedilmiş yer yoksa ızgaraya dizilir
  const izgara = $('#finder-izgara'), sutun = Math.max(1, Math.floor(((izgara.clientWidth || 540) - 10) / 118));
  const duzen = durum.klasorDuzen[konum] || {};
  izgara.innerHTML = ogeler.map((o, i) => {
    const yer = duzen[o.hedef] || { x: 6 + (i % sutun) * 118, y: 4 + Math.floor(i / sutun) * 104 };
    return `<li style="left:${yer.x}px;top:${yer.y}px">${dosyaHTML(o)}</li>`;
  }).join('');
  finderSutunlariniCiz();
}
const ogeGorseli = (o) => o.ikon ? `<img src="${o.ikon}" alt="" draggable="false">` : `<svg aria-hidden="true"><use href="#${o.simge || (o.tur === 'klasor' ? 's-klasor' : 's-belge')}"/></svg>`;
const dosyaHTML = (o) => `<button class="dosya" data-tur="${o.tur}" data-hedef="${o.hedef}" data-ad="${adi(o)}"${o.ikon ? ` data-ikon="${o.ikon}"` : ''}${o.simge ? ` data-simgeid="${o.simge}"` : ''}>${ogeGorseli(o)}<span>${adi(o)}</span></button>`;
const ogeBul = (hedef) => Object.values(KLASORLER).flatMap((k) => k.ogeler).find((o) => o.hedef === hedef);
function dosyaAc(b) {
  if (b.dataset.tur === 'klasor') finderGit(b.dataset.hedef);
  else pencereAc(b.dataset.hedef, b);
}

/* ===== SUNUM: PENCERELER (pencere yöneticisi: aç, kapat, küçült, büyüt). VARSAYILAN: ilk açılıştaki yer ve boyut (px) ===== */
const VARSAYILAN = {
  hosgeldin: { w: 540, h: 256 }, finder: { x: 292, y: 34, w: 900, h: 520 }, hakkimda: { x: 330, y: 96, w: 590, h: 340 },
  research: { x: 380, y: 30, w: 640, h: 640 }, muzik: { x: 310, y: 60, w: 860, h: 540 }, posta: { x: 420, y: 120, w: 600, h: 400 },
  ai: { x: 400, y: 60, w: 540, h: 560 }, renk: { x: 460, y: 90, w: 470, h: 420 }, cop: { x: 440, y: 150, w: 480, h: 320 }, sistem: { w: 540, h: 500 },
};
let kademe = 0;
const masaustuBoyu = () => ({ W: masaustu.clientWidth || innerWidth, H: (masaustu.clientHeight || innerHeight - 26) - 90 });   // 26: menü çubuğu, 90: Dock
const olcuHazir = () => masaustu.clientWidth > 0 && masaustu.clientHeight > 0;   // arka planda açılan sekmede ölçü 0 olabilir: o zaman boyut kaydedilmez
function varsayilanKonum(id) {
  const v = VARSAYILAN[id] || { x: 350 + (kademe++ % 6) * 30, y: 14 + (kademe % 6) * 14, w: 600, h: 768 };
  const { W, H } = masaustuBoyu();
  if (v.x === undefined) return { x: (W - v.w) / 2, y: Math.max(20, (H - v.h) / 3), w: v.w, h: v.h };
  return { ...v };
}
function sinirla(k) {
  const { W, H } = masaustuBoyu();
  const w = Math.min(Math.max(300, k.w), Math.max(1, W - 16));
  const h = Math.min(Math.max(150, k.h), Math.max(1, H - 10));
  return { w, h, x: Math.max(0, Math.min(k.x, W - w)), y: Math.max(0, Math.min(k.y, H - h)) };
}
const yerlestir = (p, k) => Object.assign(p.style, { left: k.x + 'px', top: k.y + 'px', width: k.w + 'px', height: k.h + 'px' });
function pencereOlcusu(p) {
  return { x: parseFloat(p.style.left) || 0, y: parseFloat(p.style.top) || 0,
    w: p.offsetWidth || parseFloat(p.style.width), h: p.offsetHeight || parseFloat(p.style.height) };
}
const acikPencereler = () => $$('.pencere:not([hidden])');
const dockOge = (id) => $(`.dock li[data-dock="${id}"]`);
$$('.pencere').forEach((p) => { p.tabIndex = -1; });                   // açılan pencere odağı kendisi alır

let ondekiPencere = null;
function aktifUygulamaYaz() {                                         // menü çubuğu öndeki uygulamanın adını gösterir
  const p = ondekiPencere && !ondekiPencere.hidden ? ondekiPencere : null;
  $('#aktif-uygulama').textContent = p ? dilSec(p.dataset.uygulama, p.dataset.uygulamaEn || p.dataset.uygulama) : dilSec('Gezgin', 'Navigator');
}
function oneGetir(p) {
  p.style.zIndex = ++enUstZ;
  $$('.pencere').forEach((x) => x.classList.toggle('pasif', x !== p));
  ondekiPencere = p;
  aktifUygulamaYaz();
  const d = durum.pencereler[pid(p)];
  if (d) { d.z = enUstZ; kaydet(); }
}
function dockGuncelle() {
  kucukPencereleriCiz();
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

function pencereAc(hedef, kaynak, sessiz = false) {
  let id = hedef;
  if (hedef.startsWith('finder:')) { id = 'finder'; finderGit(hedef.split(':')[1]); }
  const p = $('#w-' + id);
  if (!p) return;
  if (p.dataset.genie) {
    if (p.dataset.kuculuyor) p.dataset.geriAc = '1';
    return;
  }
  if (duzMu()) { p.scrollIntoView({ behavior: 'smooth' }); return; }
  if (p.dataset.kucuk === '1') {                                  // Dock'tan geri getir
    const hedefKutu = (kucukPencereSimgesi(id) || dockOge(id) || kaynak)?.getBoundingClientRect();
    delete p.dataset.kucuk; p.hidden = false;
    if (!mobil()) yerlestir(p, sinirla(pencereOlcusu(p)));
    oneGetir(p);
    genieOynat(p, hedefKutu, false, false);
    durum.pencereler[id] = { ...durum.pencereler[id], acik: true, kucuk: false }; kaydet(); dockGuncelle();
    return;
  }
  if (!p.hidden) { oneGetir(p); return; }
  if (id !== 'hosgeldin' && acikPencereler().filter((x) => x.id !== 'w-hosgeldin').length >= CONFIG.enFazlaAcikPencere) return bellekUyarisi();
  let kayit = id !== 'hosgeldin' && durum.pencereler[id];
  const proje = id.startsWith('proje-');
  // Older releases stored the game's expanded rectangle as the card's size.
  if (proje && kayit && !kayit.kart && kayit.y === 8 && kayit.w > 640) kayit = null;
  if (kayit && !(kayit.w >= 300 && kayit.h >= 150)) kayit = null;     // bozuk (çok küçük) kayıt varsa varsayılan boyutu kullan
  const k = sinirla(kayit || varsayilanKonum(id));
  yerlestir(p, k);
  if (id !== 'hosgeldin') {
    durum.pencereler[id] = olcuHazir() ? { ...k, ...(proje ? {kart:true} : {}), acik: true, kucuk: false } : { ...(durum.pencereler[id] || {}), acik: true, kucuk: false };
    kaydet();
  }
  p.hidden = false;
  if (id === 'finder') { const s = $('#finder-sutunlar'); s.scrollLeft = s.scrollWidth; }   // en içteki klasör görünsün
  oneGetir(p);
  dockGuncelle();
  if (sessiz) return;
  if (kaynak) { canlandir(p, kaynak.getBoundingClientRect(), false); if (kaynak.closest('.dock')) zipla(kaynak.closest('li').dataset.dock); }
  p.focus({ preventScroll: true });
  canli.textContent = dilSec(p.querySelector('h2').textContent + ' açıldı', p.querySelector('h2').textContent + ' opened');
}
function pencereKapat(p) {
  genieIptal(p);
  if (p.id === 'w-posta') document.dispatchEvent(new Event('posta-kilitle'));
  p.hidden = true;
  delete p.dataset.kuculuyor;
  delete p.dataset.geriAc;
  delete p.dataset.onceki;
  delete p.dataset.kucuk;
  p.querySelector('.calisma')?.remove();                           // çalışan projeyi durdur
  if (p.id === 'w-muzik') muzikDurdur();
  const ic = p.querySelector('.icerik'); if (ic) ic.hidden = false;
  const d = durum.pencereler[pid(p)];
  if (d) { d.acik = false; d.kucuk = false; kaydet(); }
  dockGuncelle();
  canli.textContent = dilSec(p.querySelector('h2').textContent + ' kapandı', p.querySelector('h2').textContent + ' closed');
  const ust = acikPencereler().sort((a, b) => b.style.zIndex - a.style.zIndex)[0];
  if (ust) oneGetir(ust); else { ondekiPencere = null; aktifUygulamaYaz(); }
}
function pencereKucult(p, yavas = false) {
  if (p.dataset.genie || p.hidden || duzMu()) return;
  const id = pid(p);
  p.dataset.kuculuyor = '1';
  const hedef = kucukPencereEkle(p).getBoundingClientRect();
  genieOynat(p, hedef, true, yavas, () => {
    delete p.dataset.kuculuyor;
    p.hidden = true;
    p.dataset.kucuk = '1';
    const d = durum.pencereler[id];
    if (d) { d.kucuk = true; kaydet(); }
    dockGuncelle();
    if (p.dataset.geriAc) {
      delete p.dataset.geriAc;
      pencereAc(id);
      return;
    }
    const ust = acikPencereler().sort((a, b) => b.style.zIndex - a.style.zIndex)[0];
    if (ust) oneGetir(ust); else { ondekiPencere = null; aktifUygulamaYaz(); }
    kucukPencereSimgesi(id)?.querySelector('button')?.focus({preventScroll:true});
  });
}
function pencereBuyut(p) {
  if (mobil()) return;
  const { W, H } = masaustuBoyu();
  if (p.dataset.onceki) { yerlestir(p, JSON.parse(p.dataset.onceki)); delete p.dataset.onceki; }
  else { p.dataset.onceki = JSON.stringify({ x: parseFloat(p.style.left), y: parseFloat(p.style.top), w: p.offsetWidth, h: p.offsetHeight }); yerlestir(p, { x: 8, y: 8, w: W - 16, h: H - 8 }); }
  konumuKaydet(p);
}
let karsilamaTuru = 'yeni';                                          // karşılama penceresi: 'yeni' ziyaretçi, 'tekrar' gelen, 'bellek' uyarısı
function bellekUyarisi() {
  karsilamaTuru = 'bellek';
  karsilamaYaz();
  pencereAc('hosgeldin');
  oneGetir($('#w-hosgeldin'));
}

/* ===== SUNUM: SÜRÜKLEME (Interact.js, Agency). Pencereler, masaüstü simgeleri ve Dock ===== */
let sonDalga = 0;
function dalgalandir(p, e) {                                          // sürüklenen pencere duvar kâğıdındaki suyu dalgalandırır
  if (typeof duvar === 'undefined' || performance.now() - sonDalga < 150 || Math.abs(e.dx) + Math.abs(e.dy) < 2) return;
  sonDalga = performance.now(); const r = p.getBoundingClientRect(); duvar.halka(r.left + r.width / 2 - e.dx * 9, r.top + r.height / 2 - e.dy * 9, .55);
}
if (window.interact) {
  interact('.pencere').draggable({
    allowFrom: '.baslik-cubugu', ignoreFrom: '.trafik, .arac-ac',
    listeners: {
      start(e) { oneGetir(e.target); },
      move(e) {
        if (mobil() || duzMu()) return;
        const p = e.target;
        dalgalandir(p, e);
        p.style.left = (parseFloat(p.style.left) + e.dx) + 'px';
        p.style.top = Math.max(0, parseFloat(p.style.top) + e.dy) + 'px';
      },
      end(e) { konumuKaydet(e.target); },
    },
  }).resizable({
    edges: { right: true, bottom: true }, margin: 12,
    modifiers: [interact.modifiers.restrictSize({ min: { width: 300, height: 150 } })],
    listeners: {
      move(e) {
        if (mobil() || duzMu() || e.target.classList.contains('uyari')) return;
        Object.assign(e.target.style, { width: e.rect.width + 'px', height: e.rect.height + 'px' });
      },
      end(e) { konumuKaydet(e.target); },
    },
  });
  // Masaüstü simgeleri: istenen yere taşınır, ızgaraya oturur
  interact('.simge').draggable({
    listeners: {
      start(e) { e.target.dataset.surukleniyor = '1'; copSurukleme(e.target, false); },
      move(e) {
        if (mobil() || duzMu()) return;
        const s = e.target;
        copSurukleme(s, copUstundeMi(e.clientX, e.clientY));
        s.style.left = (parseFloat(s.style.left) + e.dx) + 'px';
        s.style.top = (parseFloat(s.style.top) + e.dy) + 'px';
      },
      end(e) {
        const s = e.target, q = CONFIG.izgara;
        copSurukleme(null, false);
        if (copUstundeMi(e.clientX, e.clientY)) {
          setTimeout(() => delete s.dataset.surukleniyor, 50);
          masaOgesiniAt(s);
          return;
        }
        const x = Math.round(parseFloat(s.style.left) / q) * q, y = Math.round(parseFloat(s.style.top) / q) * q;
        Object.assign(s.style, { left: x + 'px', top: y + 'px' });
        durum.simgeler[s.dataset.simge] = { x, y };
        kaydet();
        setTimeout(() => delete s.dataset.surukleniyor, 50);
      },
    },
  });
  // Dock: uygulamalar sürüklenerek yeniden sıralanır (Çöp Kutusu yerinde kalır)
  interact('.dock li[data-dock]:not(.sabit)').draggable({
    lockAxis: 'x',
    listeners: {
      start(e) {
        if (mobil()) return;
        e.target.classList.add('surukleniyor');
        e.target.dataset.dx = 0;
      },
      move(e) {
        if (mobil()) return;
        const li = e.target, dx = +li.dataset.dx + e.dx;
        li.dataset.dx = dx;
        li.style.transform = `translateX(${dx}px)`;
      },
      end(e) {
        const li = e.target;
        if (!li.classList.contains('surukleniyor')) return;
        const merkez = li.getBoundingClientRect().left + li.offsetWidth / 2;
        li.style.transform = ''; li.classList.remove('surukleniyor');
        const digerleri = $$('li[data-dock]:not(.sabit)', dock).filter((x) => x !== li);
        const sonraki = digerleri.find((x) => merkez < x.getBoundingClientRect().left + x.offsetWidth / 2);
        dock.insertBefore(li, sonraki || $('.ayrac', dock));
        durum.dockSira = $$('li[data-dock]:not(.sabit)', dock).map((x) => x.dataset.dock);
        kaydet();
        li.dataset.surukleniyor = '1';
        setTimeout(() => delete li.dataset.surukleniyor, 50);
      },
    },
  });
}
function konumuKaydet(p) {
  const id = pid(p);
  if (id === 'hosgeldin' || mobil() || !olcuHazir()) return;
  const konum = sinirla(pencereOlcusu(p));
  yerlestir(p, konum);
  // The live iframe keeps its own rectangle in the DOM. Reopening a closed
  // project (or reloading the page) must restore the saved card rectangle.
  if (p.querySelector('.calisma')) return;
  Object.assign(durum.pencereler[id] ||= {}, konum,
    {acik: !p.hidden, kucuk: p.dataset.kucuk === '1', z: +p.style.zIndex});
  kaydet();
}

/* ---- Masaüstü simgeleri ve Dock sırası: kaydedilmişse oradan ---- */
function simgeleriDiz() {
  const { W, H } = masaustuBoyu();
  $$('.simge').forEach((s, i) => {
    const k = durum.simgeler[s.dataset.simge] || { x: W - 122, y: 16 + i * 108 };
    s.style.left = Math.min(Math.max(0, k.x), W - 104) + 'px';
    s.style.top = Math.min(Math.max(0, k.y), H - 60) + 'px';
  });
}
if (Array.isArray(durum.dockSira)) durum.dockSira.forEach((id) => { const li = dockOge(id); if (li) dock.insertBefore(li, $('.ayrac', dock)); });

/* ===== SUNUM: DOCK BÜYÜTME (CONFIG.dockBuyutme, dockEtkiAlani, dockTaban) ===== */
const dockBoy = new Map();                                           // düğme → şu anki boy
let dockFare = null, dockIste = 0;
function dockCanlandir() {
  dockIste = 0; let suruyor = false;
  $$('li[data-dock] > button', dock).forEach((b) => {
    const r = b.parentElement.getBoundingClientRect(), d = dockFare === null ? Infinity : Math.abs(dockFare - (r.left + r.width / 2));
    const oran = d < CONFIG.dockEtkiAlani ? Math.cos((d / CONFIG.dockEtkiAlani) * Math.PI / 2) ** 1.4 : 0;
    const hedef = CONFIG.dockTaban * (1 + (CONFIG.dockBuyutme - 1) * oran), simdi = dockBoy.get(b) || CONFIG.dockTaban, yeni = simdi + (hedef - simdi) * .32;
    if (Math.abs(hedef - yeni) > .15) { dockBoy.set(b, yeni); b.style.setProperty('--boy', yeni.toFixed(2) + 'px'); suruyor = true; }
    else if (dockFare === null) { dockBoy.delete(b); b.style.removeProperty('--boy'); } else { dockBoy.set(b, hedef); b.style.setProperty('--boy', hedef.toFixed(2) + 'px'); }
  });
  if (suruyor || dockFare !== null) dockIste = requestAnimationFrame(dockCanlandir);
}
dock.addEventListener('mousemove', (e) => {
  if (mobil() || azHareket() || $('.dock li.surukleniyor')) return;
  dockFare = e.clientX; if (!dockIste) dockIste = requestAnimationFrame(dockCanlandir);
});
dock.addEventListener('mouseleave', () => { dockFare = null; if (!dockIste) dockIste = requestAnimationFrame(dockCanlandir); });

/* ---- Tıklamalar, menüler, klavye ---- */
const acmaliMi = (e) => CONFIG.tekTiklaAc || e.detail === 0 || sonIsaretci !== 'mouse' || mobil();
document.addEventListener('click', (e) => {
  const simge = e.target.closest('.simge');
  if (simge) {
    if (simge.dataset.surukleniyor) return;
    $$('.simge').forEach((x) => x.classList.toggle('secili', x === simge));
    if (acmaliMi(e)) pencereAc(simge.dataset.ac, simge);
    return;
  }
  const dosya = e.target.closest('.dosya');
  if (dosya) {
    if (dosya.dataset.surukleniyor) return;
    $$('.dosya').forEach((x) => x.classList.toggle('secili', x === dosya));
    if (acmaliMi(e)) dosyaAc(dosya);
    return;
  }
  const trafikDugme = e.target.closest('.trafik button');
  if (trafikDugme) {
    const p = trafikDugme.closest('.pencere');
    if (trafikDugme.classList.contains('kapat')) pencereKapat(p);
    else if (trafikDugme.classList.contains('kucult')) pencereKucult(p, e.shiftKey);
    else pencereBuyut(p);
    return;
  }
  const dockLi = e.target.closest('.dock li');
  if (dockLi && dockLi.dataset.surukleniyor) return;
  const menuBaslik = e.target.closest('.menu-baslik');
  if (menuBaslik) return menuAcKapa(menuBaslik);
  const git = e.target.closest('[data-git]');
  if (git) return finderGit(git.dataset.git);
  const ac = e.target.closest('[data-ac]');
  if (ac) { menuleriKapat(); pencereAc(ac.dataset.ac, ac); return; }
  const komut = e.target.closest('[data-komut]');
  if (komut) { menuleriKapat(); return komutCalistir(komut.dataset.komut, komut); }
  if (!e.target.closest('.menu')) menuleriKapat();
  if (e.target === masaustu) $$('.simge.secili').forEach((x) => x.classList.remove('secili'));
});
document.addEventListener('dblclick', (e) => {
  const simge = e.target.closest('.simge');
  if (simge && !simge.dataset.surukleniyor) return pencereAc(simge.dataset.ac, simge);
  const dosya = e.target.closest('.dosya');
  if (dosya) return dosyaAc(dosya);
  const baslik = e.target.closest('.baslik-cubugu');
  if (baslik && !e.target.closest('.trafik, .arac-ac')) pencereKucult(baslik.closest('.pencere'), e.shiftKey);   // başlığa çift tık: Dock'a küçült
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
  if (ad === 'dil') return dilDegistir();                            // TR / EN düğmesi
  if (ad === 'kapat-bu') return pencereKapat(el.closest('.pencere'));
  if (ad === 'hepsini-kapat') return acikPencereler().forEach(pencereKapat);
  if (ad === 'sifirla') {                                             // her şeyi ilk hâline döndür (dil dahil)
    clearTimeout(kayitZamanlayici); kayitZamanlayici = null;
    depo.sil(ANAHTAR); depo.sil('aes-masaustu-v3');
    location.reload();
    return;
  }
  if (ad === 'duz') return duzSayfa(true);
  if (ad === 'arac-cubugu') return el.closest('.pencere').classList.toggle('arac-gizli');
  if (ad === 'geri') {
    const k = KLASORLER[durum.finderKonum];
    return finderGit(gecmis.pop() || (k && k.ust) || 'kok', true);
  }
  if (ad === 'calistir') {
    const p = el.closest('.pencere');
    if (mobil() || duzMu()) { location.href = el.dataset.url; return; }   // telefonda ve düz sayfada proje kendi sayfasında açılır
    if (p.querySelector('.calisma')) return;
    konumuKaydet(p);
    delete p.dataset.onceki;
    p.insertAdjacentHTML('beforeend', `<div class="calisma"><iframe src="${el.dataset.url}" title="${p.querySelector('h2').textContent}" allow="fullscreen; autoplay"></iframe></div>`);
    p.querySelector('.icerik').hidden = true;
    const { W, H } = masaustuBoyu();
    const w = Math.min(1000, W - 40);
    yerlestir(p, sinirla({ x: (W - w) / 2, y: 8, w, h: H - 18 }));
  }
}
function duzSayfa(acik) { if (acik) document.dispatchEvent(new Event('posta-kilitle')); document.body.classList.toggle('duz', acik); window.scrollTo(0, 0); }
$('.atla').addEventListener('click', () => duzSayfa(true));
addEventListener('keydown', (e) => {
  if (e.defaultPrevented || e.key !== 'Escape') return;
  if ($('.menu-baslik[aria-expanded="true"]')) return menuleriKapat();
  const ust = acikPencereler().sort((a, b) => b.style.zIndex - a.style.zIndex)[0];
  if (ust && !duzMu()) pencereKapat(ust);
});

/* ===== SUNUM: SAAT VE DUVAR KÂĞIDI (Temporality). Ton CONFIG.gunDilimleri'ne göre, renkler sistem.css'te ===== */
function saatiGuncelle() {
  const simdi = new Date(), saat = typeof duvar === 'undefined' ? simdi.getHours() : duvar.saat();   // kadran çevriliyorsa kadranın saati
  const dilim = [...CONFIG.gunDilimleri].reverse().find((d) => saat >= d.baslangic).ad;
  if (masaustu.dataset.dilim !== dilim) {
    masaustu.dataset.dilim = dilim;
    if (durum.masaRengi === 'oto') renkOrneginiGuncelle();
  }
  const yerel = dilSec('tr-TR', 'en-GB');
  $('#saat').innerHTML = `<span class="gun">${simdi.toLocaleDateString(yerel, { weekday: 'short' })} </span>${simdi.toLocaleTimeString(yerel, { hour: '2-digit', minute: '2-digit' })}`;
}
saatiGuncelle();
setInterval(saatiGuncelle, 20000);

/* ===== SUNUM: KARŞILAMA (açılışta düzeni geri yükle, karşılama penceresini yaz) ===== */
function neKadarOnce(ms) {
  const dk = Math.round(ms / 60000);
  if (dk < 1) return dilSec('az önce', 'just now');
  if (dk < 60) return dilSec(`${dk} dakika önce`, `${dk} minute${dk === 1 ? '' : 's'} ago`);
  const sa = Math.round(dk / 60);
  if (sa < 24) return dilSec(`${sa} saat önce`, `${sa} hour${sa === 1 ? '' : 's'} ago`);
  const gun = Math.round(sa / 24);
  return dilSec(`${gun} gün önce`, `${gun} day${gun === 1 ? '' : 's'} ago`);
}
function siraSayisiEn(n) {                                            // 1st, 2nd, 3rd, 4th…
  const son = n % 100;
  if (son >= 11 && son <= 13) return n + 'th';
  return n + ({ 1: 'st', 2: 'nd', 3: 'rd' }[n % 10] || 'th');
}
function karsilamaYaz() {
  const baslik = $('#t-hosgeldin'), metin = $('#hosgeldin-metin'), ipucu = $('#hosgeldin-ipucu');
  if (karsilamaTuru === 'bellek') {
    baslik.textContent = dilSec('Çok fazla pencere', 'Too many windows');
    metin.textContent = dilSec(`Aynı anda en fazla ${CONFIG.enFazlaAcikPencere} pencere açılabilir.`, `You can have at most ${CONFIG.enFazlaAcikPencere} windows open at once.`);
    ipucu.textContent = dilSec('Yenisini açmak için bir pencereyi kapat.', 'Close a window to open a new one.');
    return;
  }
  baslik.textContent = dilSec('Hoş geldin', 'Welcome');
  if (karsilamaTuru === 'tekrar') {
    const once = neKadarOnce(Date.now() - oncekiZiyaret), n = geriYuklenecek.length;
    metin.textContent = dilSec('Tekrar hoş geldin.', 'Welcome back.');
    ipucu.textContent = dilSec(
      `Son ziyaretin ${once}ydi. Bu ${durum.ziyaret}. gelişin. ` + (n ? `Masaüstünü ve Dock'u bıraktığın gibi korudum: ${n} pencere seni bekliyor.` : 'Masaüstün ve Dock bıraktığın gibi duruyor.'),
      `Your last visit was ${once}. This is your ${siraSayisiEn(durum.ziyaret)} visit. ` + (n ? `I kept the desktop and the Dock as you left them: ${n} window${n === 1 ? ' is' : 's are'} waiting for you.` : 'Your desktop and Dock are just as you left them.'));
    return;
  }
  metin.textContent = dilSec('Burası benim masaüstüm.', 'This is my desktop.');
  ipucu.innerHTML = dilSec(
    '<span class="ipucu-masa">Bir simgeye çift tıkla ya da Dock’tan bir uygulama aç. Pencereleri ve Dock’taki simgeleri istediğin gibi diz.</span><span class="ipucu-telefon">Bir simgeye dokun. Projelerimi Dock’taki Projelerim klasöründen açabilirsin.</span> Ayrıldığında masaüstün olduğu gibi kalacak, döndüğünde onu bıraktığın gibi bulacaksın.',
    '<span class="ipucu-masa">Double-click an icon or open an app from the Dock. Arrange the windows and the Dock icons however you like.</span><span class="ipucu-telefon">Tap an icon. You can open my projects from the My Projects folder in the Dock.</span> When you leave, your desktop stays as it is, and you will find it the way you left it when you come back.');
}
finderGit(durum.finderKonum || 'kok', true);
simgeleriDiz();
addEventListener('resize', () => {                                 // ekran değişince pencereler ve simgeler görünür alanda kalsın
  simgeleriDiz();
  if (!mobil() && !duzMu() && olcuHazir()) acikPencereler().forEach((p) => {
    const kayit = durum.pencereler[pid(p)];                         // arka planda açılan sekme görünür olunca kayıtlı boyuta dön
    yerlestir(p, sinirla(kayit && kayit.w >= 300 && kayit.h >= 150 && !p.querySelector('.calisma') ? kayit : pencereOlcusu(p)));
  });
});
$('#w-proje-' + PROJELER.find((p) => p.dersIci).id).insertAdjacentHTML('beforebegin', '<h2 class="duz-baslik">NMED 3203 · In Class Assignments</h2>');
if (new URLSearchParams(location.search).has('duz')) duzSayfa(true);

const geriYuklenecek = Object.entries(durum.pencereler).filter(([, k]) => k.acik).sort((a, b) => (a[1].z || 0) - (b[1].z || 0));
geriYuklenecek.forEach(([id, k]) => {
  pencereAc(id, null, true);
  if (k.kucuk) {
    const p = $('#w-' + id);
    if (p) { p.hidden = true; p.dataset.kucuk = '1'; durum.pencereler[id].kucuk = true; }
  }
});
dockGuncelle();
if (karsilamaTuru !== 'bellek') karsilamaTuru = oncekiZiyaret ? 'tekrar' : 'yeni';
karsilamaYaz();
aktifUygulamaYaz();
kaydet();

// Ekran boyutu hazır olunca karşıla (arka planda açılan sekmede boyut 0 olabilir)
function karsila() {
  if (duzMu()) return;
  if (!masaustu.clientWidth || !masaustu.clientHeight) return setTimeout(karsila, 300);
  simgeleriDiz();
  if (new URLSearchParams(location.search).has('in-class')) return pencereAc('finder:dersici');   // ?in-class: ders içi ödev klasörünü doğrudan açar
  pencereAc('hosgeldin');
}
setTimeout(karsila, CONFIG.karsilamaGecikmesi);


/* ---- Klasördeki öğeleri sürükleme: klasör içinde taşı, masaüstüne bırakınca kısayol oluştur (Agency) ---- */
const copUstundeMi = (x, y) => { const r = dockOge('cop')?.getBoundingClientRect(); return r && x >= r.left - 6 && x <= r.right + 6 && y >= r.top - 10 && y <= r.bottom + 10; };
function takmaEkle(o, x, y) {
  durum.cop = durum.cop.filter((r) => !(r.kaynak === 'masa' && r.hedef === 'takma-' + o.hedef));
  if (!durum.takmalar.find((t) => t.hedef === o.hedef)) durum.takmalar.push({ hedef: o.hedef, tur: o.tur, ad: o.ad, kapak: o.kapak || null, simge: o.simge || null });
  durum.simgeler['takma-' + o.hedef] = { x, y };
  takmalariCiz();
  copCiz();
  kaydet();
}
function takmalariCiz() {
  $$('.simge.takma').forEach((x) => x.remove());
  durum.takmalar.filter((t) => !copteMi('masa', 'takma-' + t.hedef)).forEach((t) => {
    const ac = t.tur === 'klasor' ? 'finder:' + t.hedef : t.hedef;
    const ad = adi(ogeBul(t.hedef)) || t.ad;                          // kısayolun adı seçili dilde
    $('.simgeler').insertAdjacentHTML('beforeend', `<button class="simge takma" data-ac="${ac}" data-simge="takma-${t.hedef}" data-hedef="${t.hedef}" data-takma="1" role="listitem" title="${ad} ${dilSec('(kısayol)', '(shortcut)')}">${ogeGorseli(ogeBul(t.hedef) || t)}<span>${ad}</span></button>`);
  });
  simgeleriDiz();
}
if (window.interact) {
  let hayalet = null, baslangic = null;
  interact('.dosya').draggable({
    listeners: {
      start(e) {
        if (mobil()) return;
        const b = e.target, r = b.getBoundingClientRect();
        b.dataset.surukleniyor = '1'; b.classList.add('tasiniyor');
        baslangic = { x: r.left, y: r.top, dx: 0, dy: 0 };
        hayalet = document.createElement('div');
        hayalet.className = 'hayalet';
        hayalet.innerHTML = b.innerHTML;
        Object.assign(hayalet.style, { left: r.left + 'px', top: r.top + 'px' });
        document.body.appendChild(hayalet);
      },
      move(e) {
        if (!hayalet) return;
        baslangic.dx += e.dx; baslangic.dy += e.dy;
        hayalet.style.transform = `translate(${baslangic.dx}px, ${baslangic.dy}px)`;
        dockOge('cop')?.classList.toggle('birak', copUstundeMi(e.clientX, e.clientY));
      },
      end(e) {
        const b = e.target;
        b.classList.remove('tasiniyor');
        setTimeout(() => delete b.dataset.surukleniyor, 50);
        if (!hayalet) return;
        hayalet.remove(); hayalet = null;
        dockOge('cop')?.classList.remove('birak');
        const x = e.clientX, y = e.clientY, altindaki = document.elementFromPoint(x, y);
        const izgara = $('#finder-izgara'), ir = izgara.getBoundingClientRect();
        const o = ogeBul(b.dataset.hedef);
        if (o && copUstundeMi(x, y)) {
          dosyayiAt(durum.finderKonum, o.hedef);
          return;
        }
        if (altindaki && altindaki.closest('#w-finder .icerik')) {                 // aynı klasörün içinde yeni yer
          const yeni = { x: Math.max(0, Math.round(baslangic.x + baslangic.dx - ir.left)), y: Math.max(0, Math.round(baslangic.y + baslangic.dy - ir.top)) };
          (durum.klasorDuzen[durum.finderKonum] ||= {})[b.dataset.hedef] = yeni;
          Object.assign(b.parentElement.style, { left: yeni.x + 'px', top: yeni.y + 'px' });
          kaydet();
        } else if (altindaki && (altindaki === masaustu || altindaki.closest('.simgeler')) && o) {   // masaüstüne bırakıldı: kısayol
          const mr = masaustu.getBoundingClientRect();
          takmaEkle(o, Math.round(x - mr.left - 46), Math.round(y - mr.top - 30));
          canli.textContent = dilSec(adi(o) + ' için masaüstünde kısayol oluşturuldu', 'Shortcut to ' + adi(o) + ' created on the desktop');
        }
      },
    },
  });
}
takmalariCiz();
masaustuKur();

/* ===== SUNUM: MÜZİK (2000'ler Türkçe pop, YouTube üzerinden çalar; şarkı listesi sarkilar.js'te) ===== */
const MUZIK = { liste: window.SARKILAR || [], sira: durum.muzik?.sira ?? null, oynatici: null, caliyor: false, lcdYenile: null, hal: null, istek: 0, hata: 0 };
const sureYaz = (sn) => { sn = Math.max(0, Math.floor(sn || 0)); return Math.floor(sn / 60) + ':' + String(sn % 60).padStart(2, '0'); };
function muzikListele(filtre = '') {
  const f = filtre.toLocaleLowerCase('tr-TR');
  $('#muzik-satirlar').innerHTML = MUZIK.liste.map((s, i) => ({ s, i }))
    .filter(({ s }) => !f || (s.ad + ' ' + s.sanatci).toLocaleLowerCase('tr-TR').includes(f))
    .map(({ s, i }) => `<tr data-i="${i}" class="${i === MUZIK.sira ? 'secili caliyor' : ''}${s.yt ? '' : ' bulunamadi'}"><td class="no">${i + 1}</td><td><button class="sarki-dugme" data-i="${i}">${s.ad}</button></td><td>${s.sanatci}</td></tr>`).join('');
  muzikDurumYaz();
}
function muzikDurumYaz() {
  const n = MUZIK.liste.length, calan = MUZIK.liste.filter((s) => s.yt).length;
  $('#muzik-durum').textContent = dilSec(`${n} şarkı · ${calan} tanesi burada çalar`, `${n} songs · ${calan} play here`);
}
function lcdYaz(ad, sanatci) { $('#lcd-ad').textContent = ad; $('#lcd-sanatci').textContent = sanatci; }
function lcdGoster(yaz) { MUZIK.lcdYenile = yaz; yaz(); }             // dil değişince ekrandaki yazı yeniden yazılır
const MUZIK_HALI = {                                                 // şarkı başlamadan önce ekranda ne yazar
  reklam: ['Önce reklam var, “Geç”e bas', 'Ad first, press “Skip”'],
  bekliyor: ['Başlatmak için videoya bas', 'Press the video to start'],
};
function muzikHali(hal) {                                            // reklam sürerken video büyür, "Geç" düğmesi görünür
  if (MUZIK.hal === hal) return;
  MUZIK.hal = hal; $('#w-muzik').classList.toggle('reklamda', hal === 'reklam'); MUZIK.lcdYenile?.();
}
function youtubeYukle(sonra) {
  if (window.YT && window.YT.Player) return sonra();
  const onceki = window.onYouTubeIframeAPIReady;
  window.onYouTubeIframeAPIReady = () => { onceki && onceki(); sonra(); };
  if (!$('script[src*="youtube.com/iframe_api"]')) { const sc = document.createElement('script'); sc.src = 'https://www.youtube.com/iframe_api'; document.head.appendChild(sc); }
}
function sarkiCal(i) {
  const s = MUZIK.liste[i];
  if (!s) return;
  MUZIK.sira = i; durum.muzik.sira = i; kaydet();
  $$('#muzik-satirlar tr').forEach((tr) => { const bu = +tr.dataset.i === i; tr.classList.toggle('secili', bu); tr.classList.toggle('caliyor', bu); });
  MUZIK.istek = Date.now(); muzikHali(null);
  lcdGoster(() => lcdYaz(s.ad, MUZIK.hal ? dilSec(...MUZIK_HALI[MUZIK.hal]) : s.sanatci));
  if (!s.yt) {
    $('#muzik-video').innerHTML = `<a href="https://www.youtube.com/results?search_query=${encodeURIComponent(s.sanatci + ' ' + s.ad)}" target="_blank" rel="noopener" style="color:#9cf">${dilSec('YouTube’da ara ↗', 'Search on YouTube ↗')}</a>`;
    MUZIK.oynatici = null;
    return;
  }
  youtubeYukle(() => {
    if (MUZIK.oynatici && MUZIK.oynatici.loadVideoById) return MUZIK.oynatici.loadVideoById(s.yt);
    $('#muzik-video').innerHTML = '<div id="muzik-yt"></div>';
    MUZIK.oynatici = new YT.Player('muzik-yt', {
      host: 'https://www.youtube-nocookie.com', videoId: s.yt, width: 236, height: 200,
      playerVars: { autoplay: 1, playsinline: 1, rel: 0 },
      events: {
        onReady: (e) => e.target.setVolume(+$('#muzik-ses').value),
        onStateChange: (e) => { MUZIK.caliyor = e.data === 1; $('[data-muzik="oynat"]').textContent = MUZIK.caliyor ? '❚❚' : '▶'; if (MUZIK.caliyor) { MUZIK.hata = 0; muzikHali(null); } if (e.data === 0) sonrakiSarki(1); },
        onError: (e) => {
          const ad = MUZIK.liste[MUZIK.sira]?.ad || s.ad; muzikHali(null);
          if (e.data === 153 || ++MUZIK.hata > 4) return lcdGoster(() => lcdYaz(ad, dilSec('YouTube burada açılmıyor. Müzik sitenin kendi adresinde çalar.', 'YouTube does not open here. Music plays on the site’s own address.')));   // 153: sayfa bir önizlemenin ya da dosyanın içinde
          lcdGoster(() => lcdYaz(ad, dilSec('Bu video burada oynatılamıyor, sıradakine geçiliyor…', 'This video can’t play here, skipping to the next one…'))); setTimeout(() => sonrakiSarki(1), 1800);
        },
      },
    });
  });
}
function sonrakiSarki(yon) {
  const n = MUZIK.liste.length;
  let i = MUZIK.sira ?? -1;
  for (let k = 0; k < n; k++) { i = (i + yon + n) % n; if (MUZIK.liste[i].yt) return sarkiCal(i); }
}
function muzikDurdur() { try { MUZIK.oynatici?.stopVideo?.(); } catch (_) {} MUZIK.caliyor = false; $('[data-muzik="oynat"]').textContent = '▶'; }
document.addEventListener('click', (e) => {
  const d = e.target.closest('[data-muzik]');
  if (d) {
    const ne = d.dataset.muzik;
    if (ne === 'onceki') return sonrakiSarki(-1);
    if (ne === 'sonraki') return sonrakiSarki(1);
    if (MUZIK.oynatici?.getPlayerState) return MUZIK.caliyor ? MUZIK.oynatici.pauseVideo() : MUZIK.oynatici.playVideo();
    return MUZIK.sira != null ? sarkiCal(MUZIK.sira) : sonrakiSarki(1);
  }
  const satir = e.target.closest('#muzik-satirlar tr');
  if (satir) {
    $$('#muzik-satirlar tr').forEach((tr) => tr.classList.toggle('secili', tr === satir));
    if (acmaliMi(e)) sarkiCal(+satir.dataset.i);
  }
});
document.addEventListener('dblclick', (e) => { const satir = e.target.closest('#muzik-satirlar tr'); if (satir) sarkiCal(+satir.dataset.i); });
$('#muzik-ara').addEventListener('input', (e) => muzikListele(e.target.value));
$('#muzik-ses').value = durum.muzik.ses ?? 70;
$('#muzik-ses').addEventListener('input', (e) => { durum.muzik.ses = +e.target.value; kaydet(); MUZIK.oynatici?.setVolume?.(+e.target.value); });
setInterval(() => {
  const o = MUZIK.oynatici;
  if (!o || !o.getCurrentTime) return;
  let gecen = o.getCurrentTime() || 0; const toplam = o.getDuration() || 0;
  if (o.getPlayerState?.() === -1) { muzikHali(gecen > .3 ? 'reklam' : Date.now() - MUZIK.istek > 5000 ? 'bekliyor' : MUZIK.hal); gecen = 0; }   // -1: şarkı daha başlamadı; süre yine de ilerliyorsa reklam oynuyor
  $('#lcd-gecen').textContent = sureYaz(gecen);
  $('#lcd-kalan').textContent = '-' + sureYaz(toplam - gecen);
  $('#lcd-cubuk').style.width = toplam ? (gecen / toplam * 100) + '%' : '0';
}, 500);
muzikListele();
if (MUZIK.sira != null && MUZIK.liste[MUZIK.sira]) lcdGoster(() => lcdYaz(MUZIK.liste[MUZIK.sira].ad, dilSec('Kaldığın şarkı · ▶ ile devam et', 'Where you left off · press ▶ to continue')));
else lcdGoster(() => lcdYaz(dilSec('Bir şarkı seç', 'Pick a song'), dilSec('2000’ler Türkçe pop', '2000s Turkish pop')));

/* ---- Dil değişince JS'in yazdığı metinleri yeniden çiz (HTML'deki data-en metinlerini dilUygula değiştirir) ---- */
document.addEventListener('dil-degisti', () => {
  finderGit(durum.finderKonum, true);
  takmalariCiz();
  copCiz();
  dockGuncelle();
  kucukPencereEtiketleri();
  renkUygula(durum.masaRengi);
  $$('#renk-paleti button').forEach((b) => { b.textContent = renkAdi(b.dataset.renk); });
  saatiGuncelle();
  karsilamaYaz();
  aktifUygulamaYaz();
  muzikDurumYaz();
  MUZIK.lcdYenile?.();
  const ytBag = $('#muzik-video > a');
  if (ytBag) ytBag.textContent = dilSec('YouTube’da ara ↗', 'Search on YouTube ↗');
});
