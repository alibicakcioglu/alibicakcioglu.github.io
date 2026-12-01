// HAVA DURUMU (Context): masaüstü, ziyaretçinin ekran dışındaki dünyasını gösterir.
// Girdi: "Konumumu kullan" düğmesi (tarayıcı izni) · Kural: izin varsa ziyaretçinin yeri, yoksa varsayılan şehir
// Durum: seçilen yer yalnızca bu tarayıcıda (localStorage) saklanır · Çıktı: sıcaklık, durum, 3 günlük tahmin
// Veri: Open-Meteo (anahtarsız, CC BY 4.0) · Yer adı: BigDataCloud (anahtarsız istemci uç noktası)

/* ===== SUNUM: HAVA DURUMU AYARLARI (HAVA_AYAR) ===== */
const HAVA_AYAR = {
  varsayilan: { lat: 38.42, lon: 27.14, ad: 'İzmir' },   // konum paylaşılmazsa gösterilen yer (Düzce: lat 40.84, lon 31.16)
  yenilemeDakika: 15,                                      // veri kaç dakikada bir yenilenir
  konumHassasiyeti: 2,                                     // koordinatlar kaç basamağa yuvarlanır (2 ≈ 1 km)
  konumZamanAsimi: 10000,                                  // konum isteği kaç ms bekler
};

(() => {
  const kutu = $('#hava');
  if (!kutu) return;
  durum.hava = Object.assign({ konum: null, gizli: false, yer: null }, durum.hava || {});
  if (durum.hava.konum && durum.hava.konum.ad === 'Konumun') durum.hava.konum.ad = null;   // eski kayıtlardaki Türkçe yedek ad

  const KOD = {                                                     // WMO hava kodu → [Türkçe, English, simge]
    0: ['Açık', 'Clear', 'gunes'], 1: ['Çoğunlukla açık', 'Mostly clear', 'gunes'], 2: ['Parçalı bulutlu', 'Partly cloudy', 'parcali'], 3: ['Kapalı', 'Overcast', 'bulut'],
    45: ['Sisli', 'Fog', 'sis'], 48: ['Kırağılı sis', 'Freezing fog', 'sis'],
    51: ['Hafif çisenti', 'Light drizzle', 'yagmur'], 53: ['Çisenti', 'Drizzle', 'yagmur'], 55: ['Yoğun çisenti', 'Heavy drizzle', 'yagmur'], 56: ['Dondurucu çisenti', 'Freezing drizzle', 'yagmur'], 57: ['Dondurucu çisenti', 'Freezing drizzle', 'yagmur'],
    61: ['Hafif yağmur', 'Light rain', 'yagmur'], 63: ['Yağmurlu', 'Rain', 'yagmur'], 65: ['Kuvvetli yağmur', 'Heavy rain', 'yagmur'], 66: ['Dondurucu yağmur', 'Freezing rain', 'yagmur'], 67: ['Dondurucu yağmur', 'Freezing rain', 'yagmur'],
    71: ['Hafif kar', 'Light snow', 'kar'], 73: ['Karlı', 'Snow', 'kar'], 75: ['Yoğun kar', 'Heavy snow', 'kar'], 77: ['Kar taneleri', 'Snow grains', 'kar'],
    80: ['Sağanak', 'Showers', 'yagmur'], 81: ['Sağanak', 'Showers', 'yagmur'], 82: ['Şiddetli sağanak', 'Violent showers', 'yagmur'], 85: ['Kar sağanağı', 'Snow showers', 'kar'], 86: ['Kar sağanağı', 'Snow showers', 'kar'],
    95: ['Gök gürültülü fırtına', 'Thunderstorm', 'simsek'], 96: ['Dolulu fırtına', 'Thunderstorm with hail', 'simsek'], 99: ['Dolulu fırtına', 'Thunderstorm with hail', 'simsek'],
  };
  const kodBilgi = (k) => {                                         // → [açıklama (seçili dilde), simge]
    const [tr, en, simge] = KOD[k] || ['Bilinmiyor', 'Unknown', 'bulut'];
    return [dilSec(tr, en), simge];
  };
  const yuvarla = (x) => Number(x.toFixed(HAVA_AYAR.konumHassasiyeti));
  const yer = () => durum.hava.konum || HAVA_AYAR.varsayilan;
  const yerAdiYaz = () => { $('#hava-yer').textContent = yer().ad || dilSec('Konumun', 'Your location'); };
  let zamanlayici, sonVeri = null;

  function gorunurluk() {
    kutu.hidden = !!durum.hava.gizli;
    if (durum.hava.yer && !mobil()) Object.assign(kutu.style, { left: durum.hava.yer.x + 'px', top: durum.hava.yer.y + 'px' });
  }
  function dugmeYaz() {
    $('#hava-konum').textContent = durum.hava.konum ? dilSec('Konumu unut', 'Forget location') : dilSec('Konumumu kullan', 'Use my location');
  }

  function ciz(v) {                                                 // son alınan veriyi seçili dilde yazar
    const [aciklama, simge] = kodBilgi(v.current.weather_code);
    const gece = !v.current.is_day && simge === 'gunes';
    $('#hava-simge').setAttribute('href', '#h-' + (gece ? 'ay' : simge));
    $('#hava-derece').textContent = Math.round(v.current.temperature_2m);
    const hissedilen = Math.round(v.current.apparent_temperature), ruzgar = Math.round(v.current.wind_speed_10m);
    $('#hava-durum').textContent = dilSec(`${aciklama} · Hissedilen ${hissedilen}° · Rüzgâr ${ruzgar} km/s`, `${aciklama} · Feels like ${hissedilen}° · Wind ${ruzgar} km/h`);
    $('#hava-gunler').innerHTML = v.daily.time.slice(1, 4).map((gun, i) => {
      const [ad, s] = kodBilgi(v.daily.weather_code[i + 1]);
      const kisa = new Date(gun + 'T12:00').toLocaleDateString(dilSec('tr-TR', 'en-GB'), { weekday: 'short' });
      return `<li><strong>${kisa}</strong><svg role="img" aria-label="${ad}"><use href="#h-${s}"/></svg><small>${Math.round(v.daily.temperature_2m_max[i + 1])}° / ${Math.round(v.daily.temperature_2m_min[i + 1])}°</small></li>`;
    }).join('');
  }

  async function getir() {
    clearTimeout(zamanlayici);
    const { lat, lon } = yer();
    yerAdiYaz();
    if (!sonVeri) $('#hava-durum').textContent = dilSec('Yükleniyor…', 'Loading…');
    try {
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}`
        + '&current=temperature_2m,apparent_temperature,weather_code,is_day,wind_speed_10m'
        + '&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=4';
      sonVeri = await (await fetch(url, { credentials: 'omit', referrerPolicy: 'no-referrer' })).json();
      ciz(sonVeri);
    } catch {
      sonVeri = null;
      $('#hava-durum').textContent = dilSec('Hava durumu şu an alınamadı.', 'The weather is not available right now.');
    }
    zamanlayici = setTimeout(getir, HAVA_AYAR.yenilemeDakika * 60000);
  }

  async function yerAdi(lat, lon) {                                // bulunamazsa null: ekranda "Konumun / Your location" yazar
    try {
      const v = await (await fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=${aktifDil}`, { credentials: 'omit', referrerPolicy: 'no-referrer' })).json();
      return v.city || v.locality || v.principalSubdivision || null;
    } catch { return null; }
  }

  // Konum yalnızca ziyaretçi düğmeye basınca istenir
  $('#hava-konum').addEventListener('click', () => {
    if (durum.hava.konum) {                                           // "Konumu unut": varsayılana dön, koordinatları sil
      durum.hava.konum = null; sonVeri = null; kaydet(); dugmeYaz(); getir();
      canli.textContent = dilSec('Konum unutuldu. ' + HAVA_AYAR.varsayilan.ad + ' gösteriliyor.', 'Location forgotten. Showing ' + HAVA_AYAR.varsayilan.ad + '.');
      return;
    }
    if (!navigator.geolocation) { $('#hava-durum').textContent = dilSec('Bu tarayıcı konum paylaşamıyor.', 'This browser can’t share its location.'); return; }
    $('#hava-durum').textContent = dilSec('Konum izni bekleniyor…', 'Waiting for location permission…');
    navigator.geolocation.getCurrentPosition(async (p) => {
      const lat = yuvarla(p.coords.latitude), lon = yuvarla(p.coords.longitude);
      durum.hava.konum = { lat, lon, ad: await yerAdi(lat, lon) };
      sonVeri = null; kaydet(); dugmeYaz(); getir();
    }, (h) => {
      const v = HAVA_AYAR.varsayilan.ad;
      $('#hava-durum').textContent = h.code === 1
        ? dilSec(`Konum izni verilmedi. ${v} gösteriliyor.`, `Location permission was not given. Showing ${v}.`)
        : dilSec(`Konum alınamadı. ${v} gösteriliyor.`, `Location could not be found. Showing ${v}.`);
      setTimeout(getir, 2500);
    }, { timeout: HAVA_AYAR.konumZamanAsimi, maximumAge: 600000 });
  });

  // Gizle / göster (Görünüm → Hava Durumu)
  $('#hava-gizle').addEventListener('click', () => { durum.hava.gizli = true; kaydet(); gorunurluk(); });
  $('#hava-goster').addEventListener('click', () => {
    durum.hava.gizli = false; kaydet(); gorunurluk();
    if (typeof menuleriKapat === 'function') menuleriKapat();
    $('#hava-konum').focus();
  });

  // Masaüstünde başlığından sürüklenebilir, yeri hatırlanır
  if (window.interact) {
    interact('#hava').draggable({
      allowFrom: '.hava-ust', ignoreFrom: '.hava-gizle',
      listeners: {
        move(e) {
          if (mobil()) return;
          const x = (parseFloat(kutu.style.left) || kutu.offsetLeft) + e.dx, y = (parseFloat(kutu.style.top) || kutu.offsetTop) + e.dy;
          Object.assign(kutu.style, { left: Math.max(0, x) + 'px', top: Math.max(0, y) + 'px' });
        },
        end() { if (!mobil()) { durum.hava.yer = { x: parseFloat(kutu.style.left), y: parseFloat(kutu.style.top) }; kaydet(); } },
      },
    });
  }

  // Dil değişince: veriyi yeniden indirmeden yazıları yeni dilde çiz
  document.addEventListener('dil-degisti', () => {
    dugmeYaz();
    yerAdiYaz();
    if (sonVeri) ciz(sonVeri); else getir();
  });

  gorunurluk();
  dugmeYaz();
  getir();
})();
