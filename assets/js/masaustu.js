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
    kutu.innerHTML = o.kapak ? `<img src="${o.kapak}" alt="" draggable="false">` : ogeGorseli(o);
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
// Genie: pencere yatay şeritlere bölünür. Önce alt kenar Dock'a uzanıp bir huni oluşturur, sonra bütün şeritler o huninin içinden akar.
const genieIptal = (p) => p.genieDurdur?.();
function genieKopyasi(p) {                                            // pencerenin hafif bir kopyası: çalışan proje ve video yerine düz görsel, yalnızca görünen satırlar
  const k = p.cloneNode(true), asil = $$('*', p), kopya = $$('*', k);
  k.removeAttribute('hidden');
  asil.forEach((a, i) => {
    const c = kopya[i];
    if (/auto|scroll/.test(getComputedStyle(a).overflow)) c.style.overflow = 'hidden';   // kaydırılan alan ayrı katman olmasın, şeritlerin arasında çizgi görünür
    if (a.tagName === 'CANVAS') { const g = document.createElement('img'); g.id = a.id; try { g.src = a.toDataURL(); } catch { /* boş kalsın */ } c.replaceWith(g); }
    if (a.tagName === 'IFRAME') { const g = document.createElement('div'), kapak = p.querySelector('.kapak img'); g.style.cssText = 'width:100%;height:100%;background:#0b1428 center/cover' + (kapak && a.closest('.calisma') ? ` url("${kapak.currentSrc || kapak.src}")` : ''); c.replaceWith(g); }
  });
  const liste = $('.muzik-liste', p);
  if (liste) { const ust = liste.getBoundingClientRect(), satir = $$('tbody tr', p); $$('tbody tr', k).forEach((tr, i) => { const r = satir[i].getBoundingClientRect(); if (r.bottom < ust.top + 24 || r.top > ust.bottom) tr.remove(); }); }
  return k;
}
function genieOynat(p, hedef, kucult, yavas, bitir) {
  if (!hedef || document.hidden || mobil() || azHareket() || CONFIG.genieSuresi <= 0) { bitir?.(); return; }
  const b = p.getBoundingClientRect(), dilim = Math.max(12, Math.ceil(b.height / 36)), N = Math.ceil(b.height / dilim);
  const kayan = $$('*', p).map((e, i) => (e.scrollTop || e.scrollLeft ? [i, e.scrollTop, e.scrollLeft] : null)).filter((x) => x && !p.querySelector('.muzik-liste'));
  const sahne = document.createElement('div'), ana = genieKopyasi(p), seritler = [];
  sahne.className = 'genie-sahne'; sahne.setAttribute('aria-hidden', 'true');
  for (let i = 0; i < N; i++) {
    const s = document.createElement('div'), k = i ? ana.cloneNode(true) : ana;
    s.style.cssText = `width:${b.width}px;height:${dilim + 2}px`;
    k.style.cssText = `left:0;top:${-i * dilim}px;width:${b.width}px;height:${b.height}px;visibility:visible`;
    s.append(k); sahne.append(s); seritler.push(s);
  }
  document.body.append(sahne);
  if (kayan.length) seritler.forEach((s) => { const e = $$('*', s.firstChild); kayan.forEach(([i, y, x]) => { if (e[i]) { e[i].scrollTop = y; e[i].scrollLeft = x; } }); });
  p.dataset.genie = '1'; p.style.visibility = 'hidden';
  const hx = hedef.left + hedef.width / 2, hy = hedef.top + 4, hw = hedef.width * .82, hh = hedef.height * .72, mx = b.left + b.width / 2;
  const yum = (t) => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); }, kar = (x, y, k) => x + (y - x) * k;
  function ciz(t) {                                                   // t: 0 = pencere, 1 = Dock'taki küçük hâli
    const uzan = yum(t / .46), ak = yum((t - .26) / .74), ust = kar(b.top, hy, ak), alt = kar(b.bottom, hy + hh, uzan), boy = Math.max(1, hy - b.top);
    const kenar = (y) => { const s = yum((y - b.top) / boy) * uzan, m = kar(mx, hx, s), y2 = kar(b.width, hw, s) / 2; return [m - y2, m + y2]; };
    let y0 = ust, [l0, r0] = kenar(y0);
    for (let i = 0; i < N; i++) {                                      // her şerit kendi yamuğuna tam oturur (matrix3d), kenarlar basamaksız kıvrılır
      const y1 = kar(ust, alt, (i + 1) * dilim / b.height), [l1, r1] = kenar(y1), g = ((r0 - l0) / (r1 - l1) - 1) / dilim, k = 1 + g * dilim;
      seritler[i].style.transform = `matrix3d(${(r0 - l0) / b.width},0,0,0,${(l1 * k - l0) / dilim},${(y1 * k - y0) / dilim},0,${g},0,0,1,0,${l0},${y0},0,1)`;
      y0 = y1; l0 = l1; r0 = r1;
    }
    sahne.style.opacity = t > .94 ? (1 - t) / .06 : 1;
  }
  const sure = CONFIG.genieSuresi * (yavas ? CONFIG.genieAgirCekim : 1); let bas = 0, iste = 0;
  const topla = () => { cancelAnimationFrame(iste); sahne.remove(); p.style.visibility = ''; delete p.dataset.genie; delete p.genieDurdur; };
  p.genieDurdur = () => { topla(); kucukPencereleriCiz(); };
  function kare(z) {
    bas ||= z; const t = Math.min(1, (z - bas) / sure); ciz(kucult ? t : 1 - t);
    if (t < 1) { iste = requestAnimationFrame(kare); return; }
    topla(); if (kucult && typeof duvar !== 'undefined') duvar.halka(hx, hy, .7);   // Dock'a düşen pencere duvar kâğıdını dalgalandırır
    bitir?.(); kucukPencereleriCiz();
  }
  ciz(kucult ? 0 : 1); iste = requestAnimationFrame(kare);
}
function renkOrneginiGuncelle() {
  const stil = getComputedStyle(masaustu);
  $('#renk-ozel').value = durum.masaRengi === 'oto' ? stil.getPropertyValue('--saat-rengi').trim() : durum.masaRengi;
  $('#renk-ornek').style.backgroundImage = stil.backgroundImage;       // canlı duvar kâğıdı açıksa örnek duvar.js'ten canlı çizilir
  if (typeof duvar !== 'undefined') duvar.renkYenile();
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
