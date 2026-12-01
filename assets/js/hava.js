// HAVA DURUMU (Context): masaüstü, ziyaretçinin ekran dışındaki dünyasını gösterir.
// Girdi: "Konumumu kullan" düğmesi (tarayıcı izni) · Kural: izin varsa ziyaretçinin yeri, yoksa varsayılan şehir
// Durum: seçilen yer yalnızca bu tarayıcıda (localStorage) saklanır · Çıktı: sıcaklık, durum, 3 günlük tahmin
// Veri: Open-Meteo (anahtarsız, CC BY 4.0) · Yer adı: BigDataCloud (anahtarsız istemci uç noktası)

/* ===== AYARLAR ===== */
const HAVA_AYAR = {
  varsayilan: { lat: 38.42, lon: 27.14, ad: 'İzmir' },   // konum paylaşılmazsa gösterilen yer
  yenilemeDakika: 15,                                      // veri kaç dakikada bir yenilenir
  konumHassasiyeti: 2,                                     // koordinatlar kaç basamağa yuvarlanır (2 ≈ 1 km)
  konumZamanAsimi: 10000,                                  // konum isteği kaç ms bekler
};

(() => {
  const kutu = $('#hava');
  if (!kutu) return;
  durum.hava = Object.assign({ konum: null, gizli: false, yer: null }, durum.hava || {});

  const KOD = {                                                     // WMO hava kodu → [açıklama, simge]
    0: ['Açık', 'gunes'], 1: ['Çoğunlukla açık', 'gunes'], 2: ['Parçalı bulutlu', 'parcali'], 3: ['Kapalı', 'bulut'],
    45: ['Sisli', 'sis'], 48: ['Kırağılı sis', 'sis'],
    51: ['Hafif çisenti', 'yagmur'], 53: ['Çisenti', 'yagmur'], 55: ['Yoğun çisenti', 'yagmur'], 56: ['Dondurucu çisenti', 'yagmur'], 57: ['Dondurucu çisenti', 'yagmur'],
    61: ['Hafif yağmur', 'yagmur'], 63: ['Yağmurlu', 'yagmur'], 65: ['Kuvvetli yağmur', 'yagmur'], 66: ['Dondurucu yağmur', 'yagmur'], 67: ['Dondurucu yağmur', 'yagmur'],
    71: ['Hafif kar', 'kar'], 73: ['Karlı', 'kar'], 75: ['Yoğun kar', 'kar'], 77: ['Kar taneleri', 'kar'],
    80: ['Sağanak', 'yagmur'], 81: ['Sağanak', 'yagmur'], 82: ['Şiddetli sağanak', 'yagmur'], 85: ['Kar sağanağı', 'kar'], 86: ['Kar sağanağı', 'kar'],
    95: ['Gök gürültülü fırtına', 'simsek'], 96: ['Dolulu fırtına', 'simsek'], 99: ['Dolulu fırtına', 'simsek'],
  };
  const kodBilgi = (k) => KOD[k] || ['Bilinmiyor', 'bulut'];
  const yuvarla = (x) => Number(x.toFixed(HAVA_AYAR.konumHassasiyeti));
  const yer = () => durum.hava.konum || HAVA_AYAR.varsayilan;
  let zamanlayici;

  function gorunurluk() {
    kutu.hidden = !!durum.hava.gizli;
    if (durum.hava.yer && !mobil()) Object.assign(kutu.style, { left: durum.hava.yer.x + 'px', top: durum.hava.yer.y + 'px' });
  }
  function dugmeYaz() {
    $('#hava-konum').textContent = durum.hava.konum ? 'Konumu unut' : 'Konumumu kullan';
  }

  async function getir() {
    clearTimeout(zamanlayici);
    const { lat, lon } = yer();
    $('#hava-yer').textContent = yer().ad || 'Konumun';
    try {
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}`
        + '&current=temperature_2m,apparent_temperature,weather_code,is_day,wind_speed_10m'
        + '&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=4';
      const v = await (await fetch(url, { credentials: 'omit', referrerPolicy: 'no-referrer' })).json();
      const [aciklama, simge] = kodBilgi(v.current.weather_code);
      const gece = !v.current.is_day && simge === 'gunes';
      $('#hava-simge').setAttribute('href', '#h-' + (gece ? 'ay' : simge));
      $('#hava-derece').textContent = Math.round(v.current.temperature_2m);
      $('#hava-durum').textContent = `${aciklama} · Hissedilen ${Math.round(v.current.apparent_temperature)}° · Rüzgâr ${Math.round(v.current.wind_speed_10m)} km/s`;
      $('#hava-gunler').innerHTML = v.daily.time.slice(1, 4).map((gun, i) => {
        const [ad, s] = kodBilgi(v.daily.weather_code[i + 1]);
        const kisa = new Date(gun + 'T12:00').toLocaleDateString('tr-TR', { weekday: 'short' });
        return `<li><strong>${kisa}</strong><svg role="img" aria-label="${ad}"><use href="#h-${s}"/></svg><small>${Math.round(v.daily.temperature_2m_max[i + 1])}° / ${Math.round(v.daily.temperature_2m_min[i + 1])}°</small></li>`;
      }).join('');
    } catch {
      $('#hava-durum').textContent = 'Hava durumu şu an alınamadı.';
    }
    zamanlayici = setTimeout(getir, HAVA_AYAR.yenilemeDakika * 60000);
  }

  async function yerAdi(lat, lon) {
    try {
      const v = await (await fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=tr`, { credentials: 'omit', referrerPolicy: 'no-referrer' })).json();
      return v.city || v.locality || v.principalSubdivision || 'Konumun';
    } catch { return 'Konumun'; }
  }

  // Konum yalnızca ziyaretçi düğmeye basınca istenir
  $('#hava-konum').addEventListener('click', () => {
    if (durum.hava.konum) {                                           // "Konumu unut": varsayılana dön, koordinatları sil
      durum.hava.konum = null; kaydet(); dugmeYaz(); getir();
      canli.textContent = 'Konum unutuldu. ' + HAVA_AYAR.varsayilan.ad + ' gösteriliyor.';
      return;
    }
    if (!navigator.geolocation) { $('#hava-durum').textContent = 'Bu tarayıcı konum paylaşamıyor.'; return; }
    $('#hava-durum').textContent = 'Konum izni bekleniyor…';
    navigator.geolocation.getCurrentPosition(async (p) => {
      const lat = yuvarla(p.coords.latitude), lon = yuvarla(p.coords.longitude);
      durum.hava.konum = { lat, lon, ad: await yerAdi(lat, lon) };
      kaydet(); dugmeYaz(); getir();
    }, (h) => {
      $('#hava-durum').textContent = h.code === 1 ? `Konum izni verilmedi. ${HAVA_AYAR.varsayilan.ad} gösteriliyor.` : `Konum alınamadı. ${HAVA_AYAR.varsayilan.ad} gösteriliyor.`;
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

  gorunurluk();
  dugmeYaz();
  getir();
})();
