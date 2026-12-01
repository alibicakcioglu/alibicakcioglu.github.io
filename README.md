# Ali Eren Bıçakçıoğlu · Kişisel site

2001 dönemi masaüstü arayüzleri gibi gezilen kişisel portfolyo. NMED 3203 Interactive Media Applications, Assignment 2.

**Canlı:** https://alibicakcioglu.github.io/

## Etkileşim vaadi

> Masaüstüme hoş geldin: istediğini aç, istediğin yere koy. Gittiğinde masaüstün bıraktığın gibi kalır.

Ziyaretçi ilk saniyede bir masaüstüyle karşılaşır. Simgeleri açar, pencereleri sürükler, boyutlandırır. Siteden ayrılıp geri döndüğünde masaüstü onu bıraktığı gibi karşılar ve son ziyaretinin ne zaman olduğunu söyler.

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

- **Interact.js** (MIT): https://interactjs.io/
- **Yazı tipi:** Sistem yazı tipi (Lucida Grande, yoksa Verdana). Harici yazı tipi yüklenmiyor.
- **Proje kapakları:** ChatGPT ile üretildi, seçimi ve yönlendirmesi benim.
- **Görsel referans:** [512 Pixels, Aqua Screenshot Library: Mac OS X 10.0 Cheetah](https://512pixels.net/projects/aqua-screenshot-library/mac-os-x-10-0-cheetah/) (Stephen Hackett). Çizgili pencereler, jel düğmeler, araç çubuğu ve Dock bu ekran görüntülerine bakılarak CSS ve SVG ile yeniden çizildi. Hiçbir ekran görüntüsü, logo veya özgün simge sitede kullanılmadı.
- **Müzik:** Şarkı listesi Spotify'daki ["Türkçe 2000's Pop Harektli"](https://open.spotify.com/playlist/3hZrruP1GlOiAX4Ko94r85) çalma listesinden (Samet Ali Fidan ve sounderland). Şarkılar sitede barındırılmaz, YouTube IFrame Player API ile YouTube'dan (youtube-nocookie) çalınır. Gömülmeye izin vermeyen videolar atlanır, bulunamayanlar için YouTube araması açılır.

## AI notu

<!-- TASLAK: kendi cümlelerinle düzenle -->
- **Araçlar:**
  - Claude: kod, depo düzeni, prototipler.
  - ChatGPT: kapak ve konsept görselleri.
- **Reddettiğim ya da değiştirdiğim:** Claude'un önerdiği garaj konseptini ve 3B/2B prototipleri denedim. Kodla çizilen sahneler sanal ve kalitesiz göründüğü için reddettim. ChatGPT ile ürettiğim kovboy kurbağa ve bar konseptini de mantıksız bulup bıraktım. Claude'un ilk masaüstü sürümü 1-bit, çok eski bir görünümdeydi; onu da 2000'ler arayüzüne çevirttim. Eski denemeler `process/` klasöründe.
