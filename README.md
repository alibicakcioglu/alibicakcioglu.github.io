# Ali Eren Bıçakçıoğlu · Kişisel site

2000'lerin masaüstü arayüzü gibi gezilen kişisel portfolyo. NMED 3203 Interactive Media Applications, Assignment 2.

**Canlı:** https://alibicakcioglu.github.io/

## Etkileşim vaadi

> Masaüstüme hoş geldin: istediğini aç, istediğin yere koy. Gittiğinde masaüstün bıraktığın gibi kalır.

Ziyaretçi ilk saniyede bir masaüstüyle karşılaşır. Simgeleri açar, pencereleri sürükler, boyutlandırır. Siteden ayrılıp geri döndüğünde masaüstü onu bıraktığı gibi karşılar ve son ziyaretinin ne zaman olduğunu söyler.

## İlkeler

| İlke | Davranışta | Kodda (`assets/js/sistem.js`) |
| --- | --- | --- |
| **Agency** | Ziyaretçi neyi açacağını seçer, pencereleri ve simgeleri istediği yere taşır, boyutlandırır. | `pencereAc()`, `pencereKapat()`, Interact.js `draggable` / `resizable` blokları |
| **Temporality** | Masaüstü düzeni ziyaretler arasında saklanır, geri dönüşte karşılama mesajı değişir. Duvar kâğıdı günün saatine göre değişir: sabah, öğle, akşam, gece. | `durum` ve `kaydet()` (localStorage), açılıştaki geri yükleme bloğu, `saatiGuncelle()`, `CONFIG.gunDilimleri` |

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

| Proje | Adres | Dersteki yeri |
| --- | --- | --- |
| The Guide | https://alibicakcioglu.github.io/premise-remix/ | Assignment 1 · Agency × Reciprocity (ayrı depo) |
| Cockpit Sequencer | https://alibicakcioglu.github.io/cockpit-feedback-remix/ | Feedback remix (ayrı depo) |
| Arka Direğe! | https://alibicakcioglu.github.io/arka-direge/ | Temporality remix |
| Cyber Flora | https://alibicakcioglu.github.io/cyber-flora/ | Dikkat ve aşırı yük deneyi |
| Phone Selector | https://alibicakcioglu.github.io/phone-selector/ | İlk alıştırma |

Research penceresi NMED 3201 dersindeki anket çalışmamı özetler. Katılımcılara verdiğim söz gereği bulgular sitede yer almaz.

## Krediler

- **Interact.js** (MIT): https://interactjs.io/
- **Yazı tipi:** Sistem yazı tipi (Lucida Grande, yoksa Verdana). Harici yazı tipi yüklenmiyor.
- **Proje kapakları:** ChatGPT ile üretildi, seçimi ve yönlendirmesi benim.
- **Görsel dil:** 2000'lerin masaüstü arayüzlerinden esinlendi: parlak düğmeler, çizgili başlık çubukları, Dock. Simgeler, logo ve duvar kâğıtları bu site için CSS ve SVG ile çizildi. Herhangi bir şirketin logosu veya simgesi kullanılmadı.

## AI notu

<!-- TASLAK: kendi cümlelerinle düzenle -->
- **Araçlar:**
  - Claude: kod, depo düzeni, prototipler.
  - ChatGPT: kapak ve konsept görselleri.
- **Reddettiğim ya da değiştirdiğim:** Claude'un önerdiği garaj konseptini ve 3B/2B prototipleri denedim. Kodla çizilen sahneler sanal ve kalitesiz göründüğü için reddettim. ChatGPT ile ürettiğim kovboy kurbağa ve bar konseptini de mantıksız bulup bıraktım. Claude'un ilk masaüstü sürümü 1-bit, çok eski bir görünümdeydi; onu da 2000'ler arayüzüne çevirttim. Eski denemeler `process/` klasöründe.
