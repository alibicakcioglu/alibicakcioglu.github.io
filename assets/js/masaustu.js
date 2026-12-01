// Finder, diskler ve masaüstü tercihleri. Kalıcı veriler mevcut "durum" nesnesinde tutulur.
// VS Code'da bul: SUNUM: GEZGİN SÜTUNLARI · SUNUM: ÇÖP KUTUSU VE CD · SUNUM: GENIE · SUNUM: MASAÜSTÜ RENGİ
let finderSecim = null;
/* ===== SUNUM: MASAÜSTÜ RENGİ (hazır renkler: Türkçe ad, İngilizce ad, renk kodu) ===== */
const RENKLER = [
  { ad: 'Mavi', en: 'Blue', renk: '#386ac0' },
  { ad: 'Mor', en: 'Purple', renk: '#7454a5' },
  { ad: 'Pembe', en: 'Pink', renk: '#b85180' },
  { ad: 'Turuncu', en: 'Orange', renk: '#c47437' },
  { ad: 'Antrasit', en: 'Anthracite', renk: '#48505c' },
];
const renkAdi = (renk) => adi(RENKLER.find((r) => r.renk === renk)) || renk;
function dugme(yazi, islev, stil = '') {
  const b = document.createElement('button');
  b.type = 'button';
  b.textContent = yazi;
  b.className = stil;
  b.addEventListener('click', islev);
  return b;
}
function copteMi(kaynak, hedef) {
  return durum.cop.some((o) => o.kaynak === kaynak && o.hedef === hedef);
}
function gorunenOgeler(konum) {
  return KLASORLER[konum].ogeler.filter((o) => !copteMi(konum, o.hedef));
}
/* ===== SUNUM: GEZGİN SÜTUNLARI (sütun görünümü ve önizleme) ===== */
function finderSutunlariniCiz() {
  const alan = $('#finder-sutunlar');
  const sutunModu = durum.finderGorunum !== 'simge';
  alan.hidden = !sutunModu;
  $('#finder-izgara').hidden = sutunModu;
  $('#sutun-modu').setAttribute('aria-pressed', String(sutunModu));
  $('#simge-modu').setAttribute('aria-pressed', String(!sutunModu));
  if (!sutunModu) return;
  const yol = [];
  for (let id = durum.finderKonum; id; id = KLASORLER[id].ust) yol.unshift(id);
  const odak = alan.contains(document.activeElement);
  alan.replaceChildren();
  yol.forEach((id, i) => {
    const sutun = document.createElement('div');
    sutun.className = 'finder-sutun';
    sutun.setAttribute('aria-label', adi(KLASORLER[id]));
    const sonraki = yol[i + 1];
    gorunenOgeler(id).forEach((o) => {
      const secili = (sonraki || (id === durum.finderKonum && finderSecim)) === o.hedef;
      const b = dugme('', () => {
        if (o.tur === 'klasor') { finderSecim = null; finderGit(o.hedef); }
        else { finderSecim = o.hedef; finderGit(id); }
        const aktif = [...alan.querySelectorAll('[data-secili="true"]')].pop();
        aktif?.focus({preventScroll:true});
        alan.scrollLeft = alan.scrollWidth;
      }, 'finder-satir');
      b.dataset.secili = String(secili);
      b.dataset.oge = o.hedef;
      b.dataset.konum = id;
      b.innerHTML = ogeGorseli(o);
      b.append(document.createTextNode(adi(o)));
      if (o.tur === 'klasor') b.classList.add('klasor-satiri');
      b.draggable = true;
      b.addEventListener('dragstart', (e) => {
        e.dataTransfer.setData('application/x-ae-dosya', id + '/' + o.hedef);
        e.dataTransfer.effectAllowed = 'copyMove';
      });
      sutun.append(b);
    });
    alan.append(sutun);
  });
  const o = gorunenOgeler(durum.finderKonum).find((x) => x.hedef === finderSecim);
  if (o && o.tur !== 'klasor') {
    const kutu = document.createElement('div');
    kutu.className = 'finder-onizleme';
    const proje = PROJELER.find((p) => 'proje-' + p.id === o.hedef);
    kutu.innerHTML = ogeGorseli(o);
    const isim = document.createElement('strong');
    isim.textContent = adi(o);
    kutu.append(isim);
    if (proje) {
      const aciklama = document.createElement('p');
      aciklama.textContent = dilSec(proje.satir, proje.satirEn);
      kutu.append(aciklama);
    }
    kutu.append(dugme(proje ? dilSec('Çalıştır', 'Run') : dilSec('Aç', 'Open'), (e) => {
      pencereAc(o.hedef, e.currentTarget);
      const p = $('#w-' + o.hedef);
      if (proje && p && !p.hidden) p.querySelector('[data-komut="calistir"]').click();
    }, 'dugme varsayilan'));
    kutu.append(dugme(dilSec('Kısayol oluştur', 'Make shortcut'), () => takmaEkle(o, 24, 92), 'metin-dugme'));
    kutu.append(dugme(dilSec('Çöpe taşı', 'Move to Trash'), () => dosyayiAt(durum.finderKonum, o.hedef), 'metin-dugme'));
    alan.append(kutu);
  }
  if (odak && !alan.contains(document.activeElement)) alan.querySelector('.finder-satir')?.focus({preventScroll:true});
  alan.scrollLeft = alan.scrollWidth;
}
/* ===== SUNUM: ÇÖP KUTUSU VE CD (çöpe at, geri yükle, CD'yi çıkar / tak) ===== */
function dosyayiAt(konum, hedef) {
  const o = KLASORLER[konum]?.ogeler.find((x) => x.hedef === hedef);
  if (!o || o.tur === 'klasor' || copteMi(konum, hedef)) return;
  durum.cop.push({kaynak:konum, hedef, ad:o.ad});
  finderSecim = null;
  dosyaDurumunuYenile();
}
function masaOgesiniAt(b) {
  const hedef = b.dataset.simge;
  if (hedef === 'cd') return cdDegistir(false);
  if (hedef === 'disk' || copteMi('masa', hedef)) return simgeleriDiz();
  durum.cop.push({kaynak:'masa', hedef, ad:b.querySelector('span').textContent});
  dosyaDurumunuYenile();
}
function dosyaDurumunuYenile() {
  takmalariCiz();
  copCiz();
  finderGit(durum.finderKonum, true);
  kaydet();
}
function cdDegistir(takili) {
  durum.cdTakili = takili;
  if (!takili) muzikDurdur();
  dosyaDurumunuYenile();
  canli.textContent = takili ? dilSec('Müzik CD’si masaüstünde.', 'The music CD is on the desktop.') : dilSec('CD çıkarıldı. Müzik arşivin korunuyor.', 'CD ejected. Your music archive is kept.');
}
function copSurukleme(b, uzerinde) {
  const li = dockOge('cop');
  const cd = b?.dataset.simge === 'cd';
  $('use', li).setAttribute('href', cd ? '#s-eject' : durum.cop.length ? '#s-cop-dolu' : '#s-cop');
  $('.etiket', li).textContent = cd ? dilSec('Çıkar', 'Eject') : dilSec('Çöp Kutusu', 'Trash');
  li.classList.toggle('birak', uzerinde);
}
function copOgeAdi(oge) {                                             // çöpteki öğenin adı seçili dilde
  if (oge.kaynak !== 'masa') return adi(ogeBul(oge.hedef)) || oge.ad;
  if (oge.hedef.startsWith('takma-')) return adi(ogeBul(oge.hedef.slice(6))) || oge.ad;
  return $(`.simge[data-simge="${oge.hedef}"] span`)?.textContent || oge.ad;
}
function copCiz() {
  $$('.simge').forEach((b) => {b.hidden = b.dataset.simge === 'cd' ? !durum.cdTakili : copteMi('masa', b.dataset.simge);});
  $('#cd-islem').textContent = durum.cdTakili ? dilSec('CD’yi çıkar', 'Eject CD') : dilSec('CD’yi masaüstüne tak', 'Put the CD back on the desktop');
  copSurukleme(null, false);
  const alan = $('#cop-liste');
  alan.replaceChildren();
  if (!durum.cop.length) {
    const p = document.createElement('p');
    p.textContent = dilSec('Çöp Kutusu boş.', 'The Trash is empty.');
    alan.append(p);
  }
  for (const oge of durum.cop) {
    const satir = document.createElement('div');
    satir.className = 'cop-satir';
    const ad = document.createElement('strong');
    ad.textContent = copOgeAdi(oge);
    const konum = document.createElement('small');
    konum.textContent = oge.kaynak === 'masa' ? dilSec('Masaüstü', 'Desktop') : adi(KLASORLER[oge.kaynak]);
    const bilgi = document.createElement('span');
    bilgi.append(ad, konum);
    satir.append(bilgi, dugme(dilSec('Geri yükle', 'Put back'), () => {
      durum.cop = durum.cop.filter((x) => x !== oge);
      dosyaDurumunuYenile();
      canli.textContent = dilSec(copOgeAdi(oge) + ' eski yerine geri yüklendi.', copOgeAdi(oge) + ' was put back where it was.');
    }, 'dugme'));
    alan.append(satir);
  }
  const n = durum.cop.length;
  $('#w-cop .durum-cubugu').textContent = dilSec(n + ' öğe', n + (n === 1 ? ' item' : ' items'));
}
/* ===== SUNUM: GENIE (Dock'taki küçük pencereler ve küçülme efekti) ===== */
function kucukPencereSimgesi(id) { return dock.querySelector('[data-kucuk-id="' + id + '"]'); }
function kucukPencereEtiketi(li, p) {
  const ad = p.querySelector('h2').textContent.trim();
  li.querySelector('button').setAttribute('aria-label', dilSec(ad + ' penceresini geri getir', 'Bring back the ' + ad + ' window'));
  li.querySelector('.etiket').textContent = ad;
}
function kucukPencereEtiketleri() {
  $$('[data-kucuk-id]', dock).forEach((li) => { const p = $('#w-' + li.dataset.kucukId); if (p) kucukPencereEtiketi(li, p); });
}
function kucukPencereEkle(p) {
  const id = pid(p);
  let li = kucukPencereSimgesi(id);
  if (li) return li;
  li = document.createElement('li');
  li.dataset.kucukId = id;
  li.className = 'kucuk-pencere';
  const ad = p.querySelector('h2').textContent.trim();
  const b = document.createElement('button');
  b.dataset.ac = id;
  const img = p.querySelector('.kapak img') || dockOge(id)?.querySelector('svg, img') || p.querySelector('h2 svg');
  if (img) b.append(img.cloneNode(true)); else b.textContent = ad.slice(0,2);
  const etiket = document.createElement('span');
  etiket.className = 'etiket';
  li.append(b, etiket);
  kucukPencereEtiketi(li, p);
  dock.insertBefore(li, dockOge('cop'));
  return li;
}
function kucukPencereleriCiz() {
  $$('.pencere[data-kucuk="1"]').forEach(kucukPencereEkle);
  $$('[data-kucuk-id]', dock).forEach((li) => {
    const p = $('#w-' + li.dataset.kucukId);
    if (!p?.dataset.kucuk && !p?.dataset.genie) li.remove();
  });
}
// The lower edge narrows toward the Dock before the top edge follows it.
function genieOynat(p, hedef, kucult, yavas, bitir) {
  if (!hedef || !p.animate || mobil() || azHareket() || CONFIG.genieSuresi <= 0) { bitir?.(); return; }
  const b = p.getBoundingClientRect();
  const dx = hedef.left + hedef.width / 2 - (b.left + b.width / 2);
  const dy = hedef.top + hedef.height / 2 - (b.top + b.height / 2);
  // Move the mouth of the funnel toward the destination; intermediate points
  // bend its sides so a window at either edge flows toward the actual Dock tile.
  const yon = Math.max(-1, Math.min(1, dx / Math.max(1,b.width/2)));
  function huni(ust, bel, ayak, sapma) {
    const points = [[0,ust,0],[.22,ust*.97,0],[.46,bel,.22],[.68,bel*.72,.58],[.86,ayak*1.25,.87],[1,ayak,1]];
    const edge = (row,side) => {
      const [y,half,bend] = row;
      const center = 50 + yon*sapma*bend;
      return (center+half*side).toFixed(2)+'% '+(y*100).toFixed(1)+'%';
    };
    return 'polygon('+[...points.map((row)=>edge(row,-1)), ...points.slice().reverse().map((row)=>edge(row,1))].join(',')+')';
  }
  const cerceveler = [
    {offset:0, transform:'none', clipPath:'polygon(0 0,0 22%,0 46%,0 68%,0 86%,0 100%,100% 100%,100% 86%,100% 68%,100% 46%,100% 22%,100% 0)'},
    {offset:.35, transform:'translate('+dx*.15+'px,'+dy*.28+'px) scale(.86,.96)', clipPath:huni(50,42,14,33)},
    {offset:.72, transform:'translate('+dx*.71+'px,'+dy*.76+'px) scale(.4,.42)', clipPath:huni(49,26,8,35)},
    {offset:1, transform:'translate('+dx+'px,'+dy+'px) scale('+hedef.width/b.width+','+hedef.height/b.height+')', clipPath:huni(43,22,9,8)}
  ];
  p.dataset.genie = '1';
  p.style.transformOrigin = 'center';
  const a = p.animate(cerceveler, {duration:CONFIG.genieSuresi*(yavas?CONFIG.genieAgirCekim:1),direction:kucult?'normal':'reverse',easing:'ease-in-out'});
  a.id = 'genie';
  a.onfinish = () => { delete p.dataset.genie; bitir?.(); kucukPencereleriCiz(); };
  a.oncancel = () => { delete p.dataset.genie; kucukPencereleriCiz(); };
}
function renkOrneginiGuncelle() {
  const stil = getComputedStyle(masaustu);
  $('#renk-ozel').value = durum.masaRengi === 'oto' ? stil.getPropertyValue('--saat-rengi').trim() : durum.masaRengi;
  $('#renk-ornek').style.backgroundImage = stil.backgroundImage;
}
function renkUygula(renk) {
  if (renk !== 'oto' && !/^#[0-9a-f]{6}$/i.test(renk)) renk = 'oto';
  durum.masaRengi = renk;
  const oto = renk === 'oto';
  masaustu.classList.toggle('ozel-renk', !oto);
  masaustu.style.setProperty('--duvar-renk', oto ? '#386ac0' : renk);
  $$('#renk-paleti button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.renk === renk)));
  $('#renk-oto').setAttribute('aria-pressed', String(oto));
  $('#renk-durum').textContent = oto ? dilSec('Otomatik · Günün saatine göre değişir.', 'Automatic · Changes with the time of day.') : dilSec('Seçili renk · ', 'Selected color · ') + renkAdi(renk);
  renkOrneginiGuncelle();
  kaydet();
}
function masaustuKur() {
  if ('ResizeObserver' in window) {
    new ResizeObserver(() => {
      document.documentElement.style.setProperty('--mobil-dock-yuksekligi', dock.offsetHeight + 'px');
    }).observe(dock);
  }
  $('#sutun-modu').onclick = () => { durum.finderGorunum='sutun'; finderGit(durum.finderKonum,true); };
  $('#simge-modu').onclick = () => { durum.finderGorunum='simge'; finderGit(durum.finderKonum,true); };
  $('#dosya-cop').onclick = () => {
    const secili = $('.pencere:not([hidden]):not(.pasif) .dosya.secili');
    const masaSecim = $('.simge.secili:not([hidden])');
    if (secili) dosyayiAt(durum.finderKonum,secili.dataset.hedef);
    else if (!$('#w-finder').hidden && !$('#w-finder').classList.contains('pasif') && finderSecim) dosyayiAt(durum.finderKonum,finderSecim);
    else if (masaSecim) masaOgesiniAt(masaSecim);
    else canli.textContent=dilSec('Önce bir dosya veya masaüstü kısayolu seç.', 'Select a file or a desktop shortcut first.');
    menuleriKapat();
  };
  $('#cd-islem').onclick = () => cdDegistir(!durum.cdTakili);
  copCiz();
  RENKLER.forEach((r) => {
    const b = dugme(adi(r), () => renkUygula(r.renk));
    b.dataset.renk = r.renk; b.style.setProperty('--secim', r.renk); $('#renk-paleti').append(b);
  });
  $('#renk-ozel').oninput = (e) => renkUygula(e.target.value);
  $('#renk-oto').onclick = () => renkUygula('oto');
  renkUygula(durum.masaRengi);
  const menu = $('#masa-menu'), islem = $('#masa-menu-eylem');
  function menuyuKapat() {menu.hidden = true;}
  document.addEventListener('contextmenu', (e) => {
    const b = e.target.closest('.simge, .dosya, .finder-satir');
    if (duzMu() || (!b && e.target !== masaustu && !e.target.matches('.simgeler'))) return;
    if (b?.dataset.simge === 'disk' || b?.dataset.tur === 'klasor' || (b?.dataset.oge && KLASORLER[b.dataset.oge])) return;
    e.preventDefault(); menu.hidden = false;
    islem.textContent = !b ? dilSec('Masaüstü Rengi…', 'Desktop Color…') : b.dataset.simge === 'cd' ? dilSec('CD’yi çıkar', 'Eject CD') : dilSec('Çöpe taşı', 'Move to Trash');
    islem.onclick = () => {
      menuyuKapat();
      if (!b) pencereAc('renk');
      else if (b.classList.contains('simge')) masaOgesiniAt(b);
      else dosyayiAt(b.dataset.konum || durum.finderKonum,b.dataset.oge || b.dataset.hedef);
    };
    const r = b?.getBoundingClientRect();
    menu.style.left = Math.max(0,Math.min(e.clientX || r?.left || 0, innerWidth-menu.offsetWidth))+'px';
    menu.style.top = Math.max(0,Math.min(e.clientY || r?.bottom || 25,innerHeight-menu.offsetHeight))+'px';
    islem.focus();
  });
  document.addEventListener('pointerdown',(e) => {if (!menu.contains(e.target)) menuyuKapat();});
  document.addEventListener('keydown',(e) => {
    if (!menu.hidden && e.key==='Escape') {e.preventDefault(); e.stopPropagation(); menuyuKapat();return;}
    const b=e.target.closest('.simge, .dosya, .finder-satir');
    if (b && (e.key==='Delete' || (e.metaKey && e.key==='Backspace'))) {
      e.preventDefault();
      if (b.classList.contains('simge')) masaOgesiniAt(b);
      else dosyayiAt(b.dataset.konum || durum.finderKonum,b.dataset.oge || b.dataset.hedef);
    }
  },true);
  function veri(e) {return Array.from(e.dataTransfer.types).includes('application/x-ae-dosya');}
  [masaustu, dockOge('cop')].forEach((alan) => {
    alan.addEventListener('dragover', (e) => {if(veri(e)) e.preventDefault();});
    alan.addEventListener('drop', (e) => {
      if (!veri(e)) return;
      e.preventDefault();
      const [konum, hedef] = e.dataTransfer.getData('application/x-ae-dosya').split('/');
      const oge = KLASORLER[konum]?.ogeler.find((o) => o.hedef === hedef);
      if (!oge) return;
      if (alan === dockOge('cop')) dosyayiAt(konum,hedef);
      else if (!e.target.closest('.pencere')) takmaEkle(oge,e.clientX-46,e.clientY-masaustu.getBoundingClientRect().top-30);
    });
  });
}
