# Fotoğraf hazırlama — 2.10.2

ZIP yükleyin, fotoğrafı olmayan öğrencileri işaretleyin ve eşleştirin.
Her kartta orijinal fotoğraf ile otomatik hazırlanmış vesikalık birlikte görünür.
Tek yüz algılandığında gözler 62 piksel yüksekliğine, yüz yüksekliği yaklaşık 70 piksele hizalanır.
Beyaz fon yerel kişi ayrıştırma modeliyle hazırlanır. Yüzün doğal görünümü değiştirilmez.
Yakınlaştırma, yatay ve dikey konum ayarları kullanılabilir.
Öğrenci, yüz hizası ve beyaz fon doğru kutusunu işaretleyip JPEG indirin.
Son dosya 133 × 171 piksel JPEG'dir. Dosya adı okul numarasıdır.
Birden fazla yüz veya algılanamayan yüz durumunda otomatik hazırlama durur.

Fotoğraflar dışarı gönderilmez. Model ve çalışma dosyaları eklentide paketlidir.
Saç kenarları ve omuzlar son kontrolde incelenmelidir; otomatik beyaz fon her fotoğrafta kusursuz olmayabilir.

Bu sürümde e-Okul'a otomatik fotoğraf kaydetme henüz yoktur.
JavaScript sözdizimi kontrolleri ve önceki 7 eşleştirme kontrolü geçti.
Gerçek tarayıcıda yüz hizalama ve beyaz fon çıktısı henüz doğrulanmadı.

Modeller: Google MediaPipe Face Detector / Selfie Segmenter.
https://ai.google.dev/edge/mediapipe/solutions/vision/face_detector
https://ai.google.dev/edge/mediapipe/solutions/vision/image_segmenter
2.10.3: Göz çizgisi 78 piksele alındı; yüz yüksekliği yaklaşık 65 piksel. ZIP fotoğrafları, olmayan öğrenci seçimi, eşleştirmeler ve yapılan konum ayarları bu tarayıcıda sınıf/dönem bazında saklanır. Yenilemede onay kutuları yeniden kontrol gerektirir. Eksik veya fazla fotoğraf sayısı seçim sırasında gösterilir. Taslağı temizle düğmesiyle tarayıcı kaydı silinebilir. Gerçek yenileme ve kadraj davranışı henüz tarayıcıda doğrulanmadı.

2.10.4: Yüzün iç elips bölgesi arka plan karışımından korunur. Maske ara değerleri düzgün örneklenir; yumuşatma daha dar kenar bandına uygulanır. 8 yeni maske kontrolü geçti. ZIP alanı eklenti renkleriyle güncellendi. Önizlemeler bir öğrenci kartında 133 × 171 boyutta yan yana gösterilir. Gerçek fotoğraf çıktısı henüz bu sürümde tarayıcıda doğrulanmadı.

2.10.5: 515 numarasına özel başörtüsü/forma kadrajı. Yüz büyüklüğü aynı kalır; daha fazla forma göstermek için göz çizgisi 62 piksele alınır. Başörtüsünün model tarafından kişi sayılan iç kısmı yumuşatmadan korunur; saç/başörtü kenarları yine kontrol edilmelidir. Bu özel kadrajın gerçek çıktısı henüz tarayıcıda doğrulanmadı.

2.10.6: Önce orijinal fotoğraflar ve hazırlama ilerlemesi gösterilir. Tüm hazırlama işleri bitince Son kontrol önizlemesi açılır. Hazırlanamayan fotoğraflar gerekçeleriyle görünür. Önizleme kodunun sözdizimi doğrulandı; bu yeni aşamalı görünüm gerçek tarayıcıda henüz test edilmedi. Toplu e-Okul kaydetme bağlantısı tamamlanmadı.

2.11.0: Tüm sınıfı onayla ardından Onaylanan sınıf fotoğraflarını e-Okul’a kaydet. Öğrenci seçimi, sunucu önizlemesi ve kayıt sıralı yürür. Kaydedilen fotoğraf sunucudan yeniden okunup JPEG ile karşılaştırılır. Belirsiz sonuçta işlem durur; kontrol edilmeden tekrar gönderilmez. Gerçek e-Okul fotoğraf kaydı bu sürümde henüz uçtan uca test edilmedi.
