# Project note · Ali Eren Bıçakçıoğlu

## 1. Promise

Site ilk saniyede bir masaüstü olarak açılıyor: "İstediğini aç, istediğin yere koy; gittiğinde masaüstün bıraktığın gibi kalır." Ziyaretçi bu vaadi karşılama penceresinden ve ilk sürüklemesinden anlıyor. Geri döndüğünde pencereler aynı yerde duruyor, karşılama penceresi de son ziyaretinin ne zaman olduğunu söylüyor. Dock'a küçültülen pencere, çöpe atılan dosya ve çıkarılan CD de bu düzenin parçası olarak saklanıyor.

## 2. Premises and theory

Agency: Ziyaretçi klasörlerde neyi açacağını seçiyor; pencereleri, simgeleri ve Dock'u istediği yere taşıyor. Temporality: Bu düzen tarayıcıda saklanıyor, duvar kâğıdı da günün saatine göre değişiyor; ziyaretçi menüdeki saat kadranıyla günü kendisi de çevirebiliyor. İkisi birbirine bağlı: Bugünkü düzenleme bir sonraki ziyaretin başlangıcı oluyor. Hava durumu kutusu ise Context olarak ziyaretçinin dışarıdaki dünyasını masaüstüne ekliyor.

Shneiderman (1983) doğrudan manipülasyonu, nesnelerin sürekli göründüğü ve hemen geri alınabilen fiziksel eylemlerle değiştirildiği arayüz olarak tanımlıyor. Bu yüzden komut yerine her şeyi sürüklenebilir yaptım, Çöp Kutusu'na da "Geri yükle" ekledim. Sınırı: Düzen ziyaretçinin ama içerik benim; ziyaretçi neyin orada olacağını seçemiyor.

Hallnäs ve Redström (2001) yavaş teknolojiyi, hızla tüketilmek yerine zamanla anlaşılan ve düşünmeye alan açan tasarım olarak anlatıyor. Saatle yavaşça değişen duvar kâğıdı ve ziyaretler boyunca biriken masaüstü bu fikirden geliyor. Sınırı: Kayıt cihaza bağlı; başka cihazdan gelen ziyaretçi her şeye sıfırdan başlıyor.

## 3. Libraries and decisions

Interaction Atlas'ta "Anlatı & Arayüz" kümesinden başladım ve Interact.js'i seçtim, çünkü sürükleme, boyutlandırma ve dokunmayı tek katmanda veriyor. Sortable.js yalnızca liste sıraladığı için serbest bir masaüstüne yetmedi. Savunacağım karar, Research bulgularını yayınlamamak: Katılımcılara sonuçların yalnızca ders raporunda kullanılacağını söylemiştim. Garaj ve kurbağa konseptlerini de bıraktım, çünkü kodla çizilen sahneler sanal göründü.

## 4. What testing taught me

Siteyi daha önce görmemiş birine denettim, bir hata çıkmadı. Hataları ise siteyi bir ziyaretçi gibi gezen yapay zekâ incelemesi buldu: ekrandan taşan proje penceresi, boş kalan sosyal medya bağlantısı, pencerelerin üstüne binen alt bilgi gibi altı sorun. Öğrendiğim şey şu: İlk kez gelen biri kolay yolda kalıyor; kenar durumları ancak bilerek zorlayınca ortaya çıkıyor.

## References

- Shneiderman, B. (1983). Direct manipulation: A step beyond programming languages. *Computer*, 16(8), 57–69. https://doi.org/10.1109/MC.1983.1654471
- Hallnäs, L., & Redström, J. (2001). Slow technology: Designing for reflection. *Personal and Ubiquitous Computing*, 5(3), 201–212. https://doi.org/10.1007/PL00000019
