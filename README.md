# Ali Eren Bıçakçıoğlu · Kişisel site

2000'lerin başındaki masaüstü arayüzleri gibi gezilen kişisel portfolyom. Görsel referans Mac OS X 10.0 Cheetah. NMED 3203 Interactive Media Applications, Assignment 2.

**Canlı:** https://alibicakcioglu.github.io/ · **English:** https://alibicakcioglu.github.io/?lang=en

## Etkileşim vaadi

> Masaüstüme hoş geldin: istediğini aç, istediğin yere koy. Gittiğinde masaüstün bıraktığın gibi kalır.

Ziyaretçi ilk saniyede bir masaüstüyle karşılaşır. Simgeleri açar, pencereleri sürükler ve boyutlandırır, Dock'u yeniden dizer. Siteden ayrılıp geri döndüğünde masaüstü onu bıraktığı gibi karşılar ve son ziyaretinin ne zaman olduğunu söyler.

## Altı bölüm nerede?

| Yönergedeki bölüm | Sitede | Kodda |
| --- | --- | --- |
| Header / Navigation | Üstte menü çubuğu (Dosya, Git, Görünüm, TR \| EN) ve altta Dock | `index.html` → `SUNUM: MENÜ ÇUBUĞU`, `SUNUM: DOCK` |
| Hero | Masaüstü ve karşılama penceresi | `SUNUM: KARŞILAMA` (`sistem.js` → `karsilamaYaz`) |
| About | `hakkimda.txt`: fotoğrafım, adım, bölümüm, memleketim, spor | `index.html` → `SUNUM: HAKKIMDA` |
| Portfolio | **Projelerim** klasörü → ders klasörleri → proje önizlemesi → Çalıştır | `sistem.js` → `SUNUM: PROJELER`, `SUNUM: KLASÖRLER` |
| Contact | **Mail** penceresi: e-posta, Instagram, GitHub | `posta.js` → `POSTA_AYAR`, `index.html` → `SUNUM: İLETİŞİM` |
| Footer | Sol altta telif, Krediler, Düz sayfa, Başa dön | `index.html` → `SUNUM: ALT BİLGİ` |

Wireframe ve prototip görselleri [`process/`](process/README.md) klasöründe.

## Masaüstünü kullanma

- **Gezgin** (Finder benzeri pencere) açılışta sütunları gösterir. Bir proje seçince önizlemeden çalıştırabilir ya da masaüstüne kısayol oluşturabilirsin. Araç çubuğundaki **Simgeler** düğmesi simge görünümüne geçirir. Klasördeki bir öğeyi masaüstüne sürüklemek de kısayol oluşturur.
- Bir dosyayı veya kısayolu **Çöp Kutusu**'na taşı. Kutuyu açıp **Geri yükle** ile eski yerine al. Masaüstündeki **2000'ler Pop** diski çıkarılabilir: diski sürüklerken Çöp Kutusu çıkar (⏏) simgesine döner. Müzik penceresinden disk yeniden takılır. Sürüklemeye alternatif olarak sağ tık menüsü, Dosya menüsü, Delete veya ⌘Backspace kullanılabilir.
- Sarı düğme pencereyi Dock'un sağındaki küçük pencereler arasına indirir (Genie). Shift basılıyken Genie ağır çekimde oynar. Küçük pencereye tıklamak onu geri getirir.
- **Saat kadranı:** Menü çubuğundaki saate tıklayınca açılır. Güneşi halkada çevirince duvar kâğıdı o saate gider, **Şimdiki saate dön** gerçek saate geri getirir.
- **Duvar kâğıdı** canlıdır: yavaşça akar, tıklanan yerde ve sürüklenen pencerenin arkasında halkalanır. Bir proje çalışırken durur.
- **Görünüm → Masaüstü Rengi** veya masaüstünde sağ tık hazır tonları, özel rengi ve saate göre değişen otomatik modu açar.
- **Müzik** penceresi Spotify'daki bir 2000'ler Türkçe pop listesini YouTube üzerinden çalar. YouTube şarkıdan önce reklam gösterirse video büyür, **Geç** düğmesi görünür olur.
- Sol üstteki **Hava Durumu** varsayılan olarak İzmir'i gösterir. **Konumumu kullan** düğmesine basan ziyaretçinin kendi yerini gösterir.
- **AI** penceresi Ali ve projeleri hakkındaki sorulara kısa yanıt verir, ilgili pencereyi açan bir bağlantı ekler. Sorular cihazdan çıkmaz.
- **Düz sayfa** (alt bilgi, Görünüm menüsü veya `?duz`) bütün içeriği etkileşimsiz, alt alta gösterir. Telefonda (700 px altı) simgeler ızgaraya dizilir, pencereler tam ekran açılır. Hareket azaltma tercihinde animasyonlar kapanır.

## Dil: Türkçe / English

Sağ üstteki **TR | EN** düğmesi ya da karşılama penceresindeki **English** düğmesi bütün siteyi İngilizceye çevirir. Seçim tarayıcıda saklanır. `?lang=en` veya `?lang=tr` bağlantısı dili doğrudan seçer. Dil düğmesine hiç basmamış ziyaretçi siteyi `CONFIG.varsayilanDil` dilinde görür.

Metinler kodda yan yana durur, böylece ikisi de aranınca bulunur:

- **HTML'de** Türkçe metin etiketin içinde, İngilizcesi `data-en` niteliğinde: `<p data-en="I’m interested in sports.">Spora ilgi duyuyorum.</p>`. Ekran okuyucu ve görsel metinleri için `data-en-aria-label`, `data-en-alt`, `data-en-placeholder` kullanılır. Bağlantı içeren uzun metinlerde (Research, Bu sistem hakkında) `data-dil="tr"` ve `data-dil="en"` blokları alt alta durur.
- **JS'de** her metin `dilSec('Türkçe', 'English')` biçiminde yazılır.
- Dil değişince `dilUygula()` HTML'yi çevirir. Ardından gelen `dil-degisti` olayıyla her bölüm kendi yazılarını yeniden çizer.

## İlkeler

| İlke | Davranışta | Kodda |
| --- | --- | --- |
| **Agency** | Ziyaretçi klasörlerde dolaşıp neyi açacağını seçer. Pencereleri, masaüstü simgelerini, klasördeki öğeleri ve Dock'taki uygulamaları istediği yere taşır. | `sistem.js` → `SUNUM: SÜRÜKLEME` (Interact.js `draggable` / `resizable`), `pencereAc()`, `finderGit()` |
| **Temporality** | Masaüstü düzeni, Dock sırası, son açık klasör, çöp kutusu, son şarkı ve dil ziyaretler arasında saklanır. Geri dönüşte karşılama mesajı değişir. Duvar kâğıdının rengi ve ışığın yeri günün saatine göre değişir: sabah solda, öğlen tepede, akşam sağda, gece ay ışığı. Ziyaretçi saat kadranıyla günü kendisi de çevirebilir. | `sistem.js` → `SUNUM: DURUM` (`durum`, `kaydet()`, localStorage), `SUNUM: SAAT VE DUVAR KÂĞIDI`, `CONFIG.gunDilimleri` · `duvar.js` → `DUVAR`, `SUNUM: SAAT KADRANI` |
| **Context** (ek) | Hava durumu kutusu ziyaretçinin ekran dışındaki dünyasını masaüstüne getirir. | `hava.js` → `HAVA_AYAR` |

**Bağlantı:** Ziyaretçinin düzenlemesi (Agency) bir sonraki ziyaretin başlangıç noktası olur (Temporality).

## Kütüphaneler ve servisler

- **Interact.js** 1.10.27 (MIT): pencere, simge, klasör öğesi, Dock ve hava kutusu sürükleme; pencere boyutlandırma.
  - **Atlas'ta başladığım küme:** Anlatı & Arayüz.
  - **Seçme nedeni:** Sürükleme, boyutlandırma ve dokunmatik jestleri tek bir olay katmanında veriyor. Boyut sınırı (`restrictSize`) hazır geliyor.
  - **Düşünüp kullanmadığım:** Sortable.js. Yalnızca listeleri sıralıyor, serbest konumlu bir masaüstü için yetmiyor.
  - **Önceki prototiplerde denenip elenenler:** Three.js (3B garaj) ve p5.js (2B garaj). Kodla çizilen sahneler istediğim havayı vermedi.
- **WebGL** (kütüphanesiz): canlı duvar kâğıdı tek bir gölgelendiriciyle `duvar.js` içinde çizilir. WebGL yoksa CSS geçişli duvar kâğıdı görünür.
- **YouTube IFrame Player API:** Müzik penceresindeki şarkılar youtube-nocookie üzerinden çalar.
- **Open-Meteo** ve **BigDataCloud:** hava durumu ve yer adı. İkisi de anahtarsız.
- **Transformers.js** ve çok dilli **MiniLM** (isteğe bağlı): AI penceresinde düğmeyle açılan anlamsal arama. İlk kullanımda yaklaşık 118 MB indirir.

## Canlı sunum: VS Code'da her şeyi bulma

1. VS Code'da **File → Open Folder** ile bu klasörü (`alibicakcioglu.github.io`) aç. Klasör açık değilse arama bir şey bulmaz.
2. Alt çubuktaki **Go Live** ile siteyi aç. Kaydettiğin her değişiklikte sayfa kendiliğinden yenilenir.
3. **Cmd+P** bas, `%` yazıp aradığın kelimeyi ekle (Search for Text). Ya da **Cmd+Shift+F** ile bütün dosyalarda ara.

Önemli her yerin başında `SUNUM:` etiketi var. `%SUNUM` yazınca hepsi listelenir. Eski ödev klasörleri (`arka-direge/`, `cyber-flora/`, `phone-selector/`) `.vscode/settings.json` ile aramanın dışında tutuldu.

| Aradığın | Yaz | Dosya |
| --- | --- | --- |
| Bütün sunum noktaları | `%SUNUM` | hepsi |
| Canlı değişiklik ayarları | `%CONFIG` | `assets/js/sistem.js` |
| Dock büyütme | `%dockBuyutme` | `assets/js/sistem.js` |
| Aynı anda açık pencere sınırı | `%enFazlaAcikPencere` | `assets/js/sistem.js` |
| Genie hızı ve ağır çekim | `%genieSuresi`, `%genieAgirCekim` | `assets/js/sistem.js` |
| Duvar kâğıdı saatleri / renkleri | `%gunDilimleri` / `%DUVAR KÂĞIDI RENKLERİ` | `sistem.js` / `sistem.css` |
| Duvar kâğıdının akışı ve halkaları | `%DUVAR KÂĞIDI AYARLARI` | `assets/js/duvar.js` |
| Saat kadranı | `%SAAT KADRANI` | `duvar.js`, `index.html`, `sistem.css` |
| Proje kartının görünümü | `%PROJE KARTI` | `assets/css/sistem.css` |
| İlk açılış dili | `%varsayilanDil` | `assets/js/sistem.js` |
| Projeler (başlık, açıklama, adres) | `%PROJELER` | `assets/js/sistem.js` |
| Klasörler | `%KLASORLER` | `assets/js/sistem.js` |
| Hakkımda | `%SUNUM: HAKKIMDA` | `index.html`, `sistem.css` |
| E-posta adresi | `%POSTA_AYAR` | `assets/js/posta.js` |
| Instagram, GitHub | `%instagram` | `index.html` |
| Hava durumu şehri | `%HAVA_AYAR` | `assets/js/hava.js` |
| AI soruları ve yanıtları | `%SUNUM: AI` | `assets/js/ai.js` |
| Dil sistemi | `%dilSec` / `%data-en` | JS / HTML |
| Masaüstü renkleri | `%RENKLER` | `assets/js/masaustu.js` |
| Şarkı listesi | `%SARKILAR` | `assets/js/sarkilar.js` |
| Ekranda gördüğün herhangi bir yazı | yazının kendisi, ör. `%Spora ilgi` | `index.html` ya da ilgili `.js` |

### Canlı değişiklik örnekleri

Çoğu `assets/js/sistem.js` başındaki `CONFIG` nesnesinde (duvar kâğıdı `duvar.js`, hava durumu `hava.js` başında):

| Değiştir | Ne olur |
| --- | --- |
| `dockBuyutme: 1.7` → `2.4` | Fare Dock'un üstündeyken simgeler çok daha büyür. |
| `DUVAR.akisHizi: 1` → `4` | Duvar kâğıdı dört kat hızlı akar. |
| `DUVAR.halkaGucu: 1` → `3` | Tıklanan yerdeki halkalar çok daha güçlü olur. |
| `enFazlaAcikPencere: 6` → `2` | Üçüncü pencere açılmaz, "Çok fazla pencere" uyarısı çıkar. |
| `genieAgirCekim: 4` → `10` | Shift ile küçültünce Genie çok yavaşlar. |
| `ziplamaSayisi: 2` → `5` | Dock'tan açılan simge beş kez zıplar. |
| `tekTiklaAc: false` → `true` | Simgeler çift değil tek tıkla açılır. |
| `gunDilimleri` saatleri | Başlangıç saatini şu anki saate çekince duvar kâğıdının tonu değişir. |
| `HAVA_AYAR.varsayilan` → `{ lat: 40.84, lon: 31.16, ad: 'Düzce' }` | Hava kutusu İzmir yerine Düzce'yi gösterir. |
| `varsayilanDil: 'tr'` → `'en'` | Dil düğmesine basmamış ziyaretçi siteyi İngilizce görür. Daha önce düğmeye bastıysan önce **AE → Masaüstünü sıfırla**. |

## Projeler

Masaüstündeki **Projelerim** klasöründe ders ders duruyor. Ders içi ödevlerin klasörü doğrudan https://alibicakcioglu.github.io/?in-class adresinde açılır.

| Klasör | Proje | Adres |
| --- | --- | --- |
| NMED 3203 | The Guide (Assignment 1 · Agency × Reciprocity) | https://alibicakcioglu.github.io/premise-remix/ |
| NMED 3203 · In Class Assignments | Wake the Band (Agency) | https://alibicakcioglu.github.io/in-class-agency/ |
| NMED 3203 · In Class Assignments | Slow Light (Reciprocity) | https://alibicakcioglu.github.io/in-class-reciprocity/ |
| NMED 3203 · In Class Assignments | Cockpit Sequencer (Feedback) | https://alibicakcioglu.github.io/in-class-feedback/ |
| NMED 3203 · In Class Assignments | Arka Direğe! (Temporality) | https://alibicakcioglu.github.io/in-class-temporality/ |
| NMED 3203 · In Class Assignments | Island Derby (Asset Based · Emergence) | https://alibicakcioglu.github.io/in-class-asset-based/ |
| NMED 3201 | Research: X'te son dakika haberlerinin güvenilirliği | Sitede, Research belgesi |

Research, NMED 3201 dersindeki anket çalışmamı özetler. Katılımcılara verdiğim söz gereği bulgular sitede yer almaz.

## Dosya yapısı

```
index.html              bütün pencereler ve metinler (Türkçe metin + data-en İngilizcesi)
assets/css/sistem.css   Aqua görünümü, menü, pencereler, Dock, telefon ve düz sayfa
assets/css/masaustu.css Gezgin sütunları, çöp kutusu, renk, AI, Mail, hava durumu
assets/js/sistem.js     CONFIG, projeler, klasörler, durum, dil, pencereler, sürükleme, saat, karşılama, müzik
assets/js/masaustu.js   Gezgin sütunları, çöp kutusu ve CD, Genie, masaüstü rengi
assets/js/duvar.js      canlı duvar kâğıdı (WebGL) ve saat kadranı
assets/js/hava.js       hava durumu kutusu
assets/js/ai.js         AI soru-cevap kartları (ai-model.js: isteğe bağlı anlamsal arama)
assets/js/posta.js      Mail penceresi ve iletişim ayarları
assets/js/sarkilar.js   şarkı listesi
assets/img/             fotoğrafım, simgeler (simge/) ve proje kapakları (kapak/)
process/                wireframe, prototipler ve açıklamaları
```

`arka-direge/`, `cyber-flora/` ve `phone-selector/` eski ödevlerimdir. Kendi README'leri var.

## Gizlilik

- Site çerez ve analiz aracı kullanmaz. Masaüstü düzeni ve dil seçimi yalnızca ziyaretçinin tarayıcısında (localStorage) durur. **AE → Masaüstünü sıfırla** hepsini siler.
- Konum yalnızca **Konumumu kullan** düğmesine basılınca istenir. Yaklaşık 1 km'ye yuvarlanır, yalnızca tarayıcıda saklanır. **Konumu unut** bu kaydı siler.
- Research bulguları yayınlanmaz.
- Mail'deki dört haneli kod yalnızca bir ön kilittir, kodda görünür. Site içi gelen kutusu için ayrıca Google girişi ve sahip hesabı denetimi gerekir.

### Gmail bağlantısı (isteğe bağlı)

`assets/js/posta.js` başındaki `POSTA_AYAR` herkese açık ayarları içerir. `iletisimAdresi` "Ali'ye yaz" bölümündeki adresi belirler. Site içindeki gelen kutusu için bir **Web uygulaması** OAuth istemcisinin herkese açık `googleIstemciKimligi` değeri gerekir. Bunun için Google Cloud'da Gmail API etkinleştirilir. İzin verilen JavaScript kaynağı `https://alibicakcioglu.github.io` olarak ayarlanır. Test modunda kutunun sahibi test kullanıcılarına eklenir. İstemci gizli anahtarı bu siteye konulmaz. Kimlik boş kaldıkça kilit açılınca Gmail ayrı sekmede açılır. Oturum bilgileri ve e-postalar tarayıcı depolamasına yazılmaz.

## Krediler

- **Görsel referans:** [512 Pixels, Aqua Screenshot Library: Mac OS X 10.0 Cheetah](https://512pixels.net/projects/aqua-screenshot-library/mac-os-x-10-0-cheetah/) (Stephen Hackett). Çizgili pencereler, jel düğmeler, araç çubuğu ve Dock bu ekran görüntülerine bakılarak CSS ile yeniden çizildi, simgeler Blender'da 3B modellendi. Sitede hiçbir ekran görüntüsü, logo veya özgün simge kullanılmadı.
- **Interact.js** (MIT): https://interactjs.io/
- **Müzik:** Şarkı listesi Spotify'daki ["Türkçe 2000's Pop Harektli"](https://open.spotify.com/playlist/3hZrruP1GlOiAX4Ko94r85) çalma listesinden (Samet Ali Fidan ve sounderland). Şarkılar sitede barındırılmaz, YouTube IFrame Player API ile YouTube'dan (youtube-nocookie) çalınır. Gömülmeye izin vermeyen videolar atlanır, bulunamayanlar için YouTube araması açılır.
- **Hava durumu:** Veri [Open-Meteo](https://open-meteo.com/) (CC BY 4.0), yer adı [BigDataCloud](https://www.bigdatacloud.com/) istemci uç noktası.
- **AI:** [Transformers.js](https://huggingface.co/docs/transformers.js/) ve [çok dilli MiniLM](https://huggingface.co/Xenova/paraphrase-multilingual-MiniLM-L12-v2).
- **Mail:** [Google Identity Services](https://developers.google.com/identity/oauth2/web/guides/use-token-model) ve [Gmail API](https://developers.google.com/workspace/gmail/api/guides).
- **Yazı tipi:** Sistem yazı tipi (Lucida Grande, yoksa Verdana). Harici yazı tipi yüklenmiyor.
- **Fotoğraf:** Hakkımda penceresindeki portre benim.
- **Simgeler ve proje kapakları:** 22 Aralık'ta Claude, Blender'da kodla 3B modelledi (Cycles ile çizildi). Hazır model veya fotoğraf kullanılmadı. Wake the Band ve Island Derby kapaklarındaki karakterler, bu projelerdeki ders varlıklarına (Interactive Media Applications lab., Mert Seven) bakılarak modellendi. Önceki kapakları ChatGPT ile üretmiştim.

## AI notu

**Kullandığım araçlar**

- **Claude (Claude Code):**
  - Sitenin kodunun büyük kısmını yazdı: masaüstü sistemi, pencere yöneticisi, Dock, Gezgin, müzik çalar, hava durumu ve TR/EN dil sistemi.
  - Benim tarifime göre wireframe'i çizdi.
  - Bu README'yi ve süreç notlarını sohbet geçmişimizden yazdı.
  - İlk prototipleri (3B ve 2B garaj) yaptı.
  - Konuşmaları ChatGPT'ye aktarabilmem için proje brifini hazırladı.
  - 22 Aralık'ta isteğim üzerine sitenin görünümünü yeniledi: simgeleri ve yedi kapağı Blender'da modelledi, canlı duvar kâğıdını, saat kadranını, Genie'nin yeni hâlini ve yeni pencere, düğme ve Dock görünümünü yazdı.
- **ChatGPT / Codex:**
  - Gezgin'in sütun görünümünü, Genie efektini, Çöp Kutusu ve CD çıkarmayı, masaüstü rengini, AI soru-cevap penceresini ve kilitli Mail'i geliştirdi.
  - İlk proje kapaklarını (22 Aralık'ta yenilendi) ve konsept görsellerini (bar, kurbağa) üretti.
  - Claude bu değişiklikleri birleştirmeden önce bir ziyaretçi gibi test etti. Bulduğu altı sorunu ChatGPT düzeltti.
- **Hakkımda metni:** Bilgiler benim (adım, bölümüm, memleketim, spora ilgim). Metni kısa tutmasını isteyip Claude'a yazdırdım.
- **PROJECT-NOTE.md:** Claude, kararlarımdan ve sohbetimizden yazdı.

**Benim kararlarım, reddettiklerim ve değiştirdiklerim**

- Hocanın örneklerini kopyalamak yerine kendi stilimde bir site istedim. Pinterest'ten beğendiğim örnekleri referans olarak verdim.
- Claude'un önerdiği garaj konseptini ve 3B/2B prototipleri denedim. Kodla çizilen sahneler sanal ve kalitesiz göründü, yazılar okunmadı. Reddettim.
- ChatGPT ile ürettiğim kovboy kurbağa ve bar konseptini mantıksız bulup bıraktım.
- Claude'un ilk masaüstü sürümü 1-bit, çok eski bir görünümdeydi. Onu 2000'ler arayüzüne çevirttim. Referans olarak Mac OS X 10.0 Cheetah'ı ben seçtim.
- Şunları ben istedim:
  - Projelerim klasörü ve ders klasörleri, Research'ün de bu klasörün içinde olması
  - Phone Selector'ın çıkarılması
  - Her şeyin serbestçe sürüklenebilmesi
  - 2000'ler Türkçe pop çalma listesi
  - Konuma göre hava durumu
  - Türkçe/İngilizce dil seçeneği
  - Kodda her şeyin aranınca bulunabilmesi
- Research bulgularını katılımcılara verdiğim söz yüzünden yayınlamadım.
- Yayındaki sitenin fikrini beğeniyordum ama görsel kalitesini ve mekaniğini zayıf buldum. Masaüstü fikri kalsın, görünüm ve proje kapakları yenilensin diye ben istedim.
- Siteyi daha önce görmemiş birine denettim.

Eski denemeler [`process/`](process/README.md) klasöründe.
