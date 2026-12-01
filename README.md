# Ali Eren Bıçakçıoğlu · Kişisel site

2001 dönemi masaüstü arayüzleri gibi gezilen kişisel portfolyo. NMED 3203 Interactive Media Applications, Assignment 2.

**Canlı:** https://alibicakcioglu.github.io/

## Etkileşim vaadi

> Masaüstüme hoş geldin: istediğini aç, istediğin yere koy. Gittiğinde masaüstün bıraktığın gibi kalır.

Ziyaretçi ilk saniyede bir masaüstüyle karşılaşır. Simgeleri açar, pencereleri sürükler, boyutlandırır. Siteden ayrılıp geri döndüğünde masaüstü onu bıraktığı gibi karşılar ve son ziyaretinin ne zaman olduğunu söyler.

## Masaüstünü kullanma

- Finder açılışta sütunları gösterir. Bir proje seçince önizlemeden çalıştırabilir veya masaüstü kısayolu oluşturabilirsin. Araç çubuğundan önceki simge görünümüne dönebilirsin.
- Bir dosyayı veya kısayolu Çöp Kutusu’na taşı. Kutuyu açıp **Geri yükle** ile özgün yerine al. Masaüstündeki **2000’ler Pop** diski çıkarılabilir; Müzik penceresinden yeniden takılabilir. Sürüklemeye alternatif olarak bağlam menüsü, Dosya menüsü, Delete veya ⌘Backspace kullanılabilir.
- Sarı düğme pencereyi Dock’un sağındaki küçük pencereler arasına indirir. Shift basılıyken Genie ağır çekimde oynar. Küçük pencereye tıklamak geri getirir. Hareket azaltma tercihinde geçiş anında tamamlanır.
- **Görünüm → Masaüstü Rengi** veya masaüstünde sağ tıklama, hazır tonları, özel rengi ve saatle değişen otomatik modu açar.
- **AI**, sınırlı bir genel portfolyo bilgisinden kısa yanıtlar ve ilgili pencereye bağlantı verir. Örnek sorulara dayalı yerel metin eşleştirmesi ilk açılışta hazırdır. İsteğe bağlı çok dilli MiniLM anlamsal araması, ilk kullanımda tarayıcıya model indirir. Sorular cihazda işlenir. AI’nın e-postaya erişimi yoktur.

### Gmail bağlantısı

`assets/js/posta.js` başındaki `POSTA_AYAR` herkese açık ayarları içerir. `iletisimAdresi` “Ali’ye yaz” bağlantısını belirler. Site içindeki gelen kutusu için `gelenKutuSahibi` ve bir **Web uygulaması** OAuth istemcisinin herkese açık `googleIstemciKimligi` değeri gerekir. Google Cloud’da Gmail API etkinleştirilir. İzin verilen JavaScript kaynağı `https://alibicakcioglu.github.io` olarak ayarlanır. Test modunda kutunun sahibi test kullanıcılarına eklenir. İstemci gizli anahtarı bu siteye konulmaz.

PIN yerel bir ön kilittir. Özel posta Google’ın hesap seçimi, salt okunur Gmail izni ve dönen profilin beklenen sahip adresiyle eşleşmesinden sonra alınır. Oturum bilgileri ve e-postalar tarayıcı depolamasına yazılmaz. Kilitlemek, pencereyi kapatmak veya sayfadan ayrılmak özel görünümü temizler. OAuth yapılandırılana kadar PIN sonrasında ayrı sekmede Gmail açılabilir.

## İlkeler

| İlke | Davranışta | Kodda (`assets/js/sistem.js`) |
| --- | --- | --- |
| **Agency** | Ziyaretçi klasörlerde dolaşıp neyi açacağını seçer; pencereleri, masaüstü simgelerini ve Dock'taki uygulamaları istediği yere taşır. | `pencereAc()`, `finderGit()`, Interact.js `draggable` / `resizable` blokları (pencere, simge, Dock) |
| **Temporality** | Masaüstü düzeni, Dock sırası ve Gezgin'in son açık klasörü ziyaretler arasında saklanır; geri dönüşte karşılama mesajı değişir. Duvar kâğıdı günün saatine göre değişir: sabah, öğle, akşam, gece. | `durum` ve `kaydet()` (localStorage), açılıştaki geri yükleme bloğu, `saatiGuncelle()`, `CONFIG.gunDilimleri` |

**Bağlantı:** Ziyaretçinin düzenlemesi (Agency) bir sonraki ziyaretin başlangıç noktası olur (Temporality).

Bütün kurallar ve sayılar dosyanın başındaki `CONFIG` nesnesinde:
- açılış süresi
- aynı anda açılabilecek pencere sayısı
- ızgara aralığı
- Dock büyütme oranı
- zıplama sayısı
- tek tıkla açma
- gün dilimleri

## Kütüphaneler

- **Interact.js** 1.10.27 (MIT): sürükleme ve boyutlandırma.
  - **Atlas'ta başladığım küme:** Anlatı & Arayüz.
  - **Seçme nedeni:** Sürükleme, boyutlandırma ve çok parmaklı jestleri tek bir olay katmanında veriyor. Sınırlandırma (`restrictSize`) hazır geliyor.
  - **Düşünüp kullanmadığım:** Sortable.js. Sadece listeleri sıralıyor, serbest konumlu bir masaüstü için yetmiyor.
  - **Önceki prototiplerde denenip elenenler:** Three.js (3B garaj) ve p5.js (2B garaj). Kodla çizilen sahneler istediğim el yapımı havayı vermedi.

## Projeler

Masaüstündeki **Projelerim** klasöründe ders ders duruyor.

| Klasör | Proje | Adres |
| --- | --- | --- |
| NMED 3203 | The Guide (Assignment 1 · Agency × Reciprocity) | https://alibicakcioglu.github.io/premise-remix/ |
| NMED 3203 | Cockpit Sequencer (Feedback) | https://alibicakcioglu.github.io/cockpit-feedback-remix/ |
| NMED 3203 | Arka Direğe! (Temporality) | https://alibicakcioglu.github.io/arka-direge/ |
| NMED 3203 | Cyber Flora | https://alibicakcioglu.github.io/cyber-flora/ |
| NMED 3201 | Research: X'te son dakika haberlerinin güvenilirliği | Sitede, Research belgesi |

Research, NMED 3201 dersindeki anket çalışmamı özetler. Katılımcılara verdiğim söz gereği bulgular sitede yer almaz.

## Krediler

- **Hava durumu:** Veri [Open-Meteo](https://open-meteo.com/) (CC BY 4.0), yer adı [BigDataCloud](https://www.bigdatacloud.com/) istemci uç noktası. Konum yalnızca ziyaretçi "Konumumu kullan" düğmesine basınca istenir, yaklaşık 1 km'ye yuvarlanır ve yalnızca ziyaretçinin tarayıcısında saklanır. "Konumu unut" bu kaydı siler. Ziyaretçinin dünyasını masaüstüne getirdiği için Context ilkesine örnek.
- **Interact.js** (MIT): https://interactjs.io/
- **AI:** [Transformers.js](https://huggingface.co/docs/transformers.js/) ve [çok dilli MiniLM](https://huggingface.co/Xenova/paraphrase-multilingual-MiniLM-L12-v2).
- **Mail:** [Google Identity Services](https://developers.google.com/identity/oauth2/web/guides/use-token-model) ve [Gmail API](https://developers.google.com/workspace/gmail/api/guides).
- **Yazı tipi:** Sistem yazı tipi (Lucida Grande, yoksa Verdana). Harici yazı tipi yüklenmiyor.
- **Proje kapakları:** ChatGPT ile üretildi, seçimi ve yönlendirmesi benim.
- **Görsel referans:** [512 Pixels, Aqua Screenshot Library: Mac OS X 10.0 Cheetah](https://512pixels.net/projects/aqua-screenshot-library/mac-os-x-10-0-cheetah/) (Stephen Hackett). Çizgili pencereler, jel düğmeler, araç çubuğu ve Dock bu ekran görüntülerine bakılarak CSS ve SVG ile yeniden çizildi. Hiçbir ekran görüntüsü, logo veya özgün simge sitede kullanılmadı.
- **Müzik:** Şarkı listesi Spotify'daki ["Türkçe 2000's Pop Harektli"](https://open.spotify.com/playlist/3hZrruP1GlOiAX4Ko94r85) çalma listesinden (Samet Ali Fidan ve sounderland). Şarkılar sitede barındırılmaz, YouTube IFrame Player API ile YouTube'dan (youtube-nocookie) çalınır. Gömülmeye izin vermeyen videolar atlanır, bulunamayanlar için YouTube araması açılır.

## AI notu

<!-- TASLAK: kendi cümlelerinle düzenle -->
- **Araçlar:**
  - Claude: kod, depo düzeni, prototipler.
  - ChatGPT / Codex: kapak ve konsept görselleri; Finder sütunları, Genie, disk ve çöp kutusu işlemleri, renk tercihleri, AI ve Mail geliştirmesi.
- **Reddettiğim ya da değiştirdiğim:** Claude'un önerdiği garaj konseptini ve 3B/2B prototipleri denedim. Kodla çizilen sahneler sanal ve kalitesiz göründüğü için reddettim. ChatGPT ile ürettiğim kovboy kurbağa ve bar konseptini de mantıksız bulup bıraktım. Claude'un ilk masaüstü sürümü 1-bit, çok eski bir görünümdeydi; onu da 2000'ler arayüzüne çevirttim. Eski denemeler `process/` klasöründe.
