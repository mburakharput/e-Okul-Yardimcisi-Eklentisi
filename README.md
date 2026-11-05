# Öğretmen Asistanı e-Okul Yardımcısı

## Paneli açma

Geliştirme sürümünü denemek için kaynak klasörünü Edge veya Chrome'un uzantılar ekranından yükleyin. Eski ZIP paketleri önceki sürümleri içerir.

e-Okul'da oturum açın ve işlem yapacağınız sekmeyi seçin. Araç çubuğundaki eklenti simgesine, ardından **Bu ekranda paneli aç / devam et** düğmesine basın. Menü kısayolları ilgili e-Okul ekranına yönlendirir. Yeni belge açıldığında, örneğin e-Okul listeleme veya kayıt sonrası sayfayı yeniden yüklediğinde, paneli tekrar açın. Toplu işlemler yeni belgeye geçince bekler. Devam etmeden önce e-Okul'daki son işlem sonucunu kontrol edin.

Eklenti yalnızca seçili e-Okul sekmesine geçici erişim ister. Öğretmen Asistanı web uygulamasının doğrudan e-Okul bağlantısı kaldırıldı. Panelde mevcut olan yerel dosya içe ve dışa aktarma seçeneklerini kullanabilirsiniz.

## Geçici veriler

İlk panel açılışında eski eklenti işlem kuyrukları ve eklentinin e-Okul kökeninde tuttuğu eski fotoğraf taslakları temizlenir. Açık bir eski sekme fotoğraf veritabanını kilitliyorsa sekmeyi kapatıp yeniden deneyin. Fotoğraf taslakları artık panel belleğinde tutulur. Yeni işlem kuyrukları tarayıcı oturumuyla sınırlıdır. Kuyruklar son yazmadan 30 dakika sonra veya seçilen bekleme aralığı daha uzunsa o aralık artı 10 dakika sonunda kullanılamaz. Süresi dolan kuyruklar sonraki panel açılışında silinir. Eklenti ayarları ve kullanıcıya gösterilen işlem geçmişi korunur.

## İşlem hızı ve yerel not dosyası

Toplu işlemlerde hedef süre **5, 10, 15, 30, 45 veya 60 dakika** olarak seçilebilir. Bekleme ardışık öğrenci, kitap veya sınıf adımlarına dağıtılır. Tek adımlı işlemler hemen yapılır. e-Okul yanıt süresi, belge değişiminden sonra panelin tekrar açılması ve oturum kapanması toplam süreyi etkiler. Eklenti beklerken oturumu canlı tutmak için istek göndermez. Oturum kapanırsa yeniden giriş yapıp son adımın sonucunu kontrol edin.

Not ekranında sınıfı, dönemi, dersi ve kullanılacak sütunları seçip listeyi açın. Panelde **Yerel Excel veya JSON dosyasından not doldur** alanını açın. **Excel not dosyasını indir** ile oluşturduğunuz .xlsx dosyasında Bilgiler sayfasını ve sütun başlıklarını koruyun. Notları Notlar sayfasında düzenleyip dosyayı tekrar seçin. JSON için **Ekran verisini JSON olarak indir** biçimini kullanın. Dosyadaki `grades` listesinin her satırında okul numarası `no` ve not türlerine göre `values` bulunur. Örneğin `"values": {"written1": "85"}` ilk yazılı notunu belirtir. Boş notlar mevcut alanı değiştirmez. Önizlemeyi onaylayınca alanlar öğrenci öğrenci doldurulur. Tamamlandığında alanları kontrol edip e-Okul’un **Kaydet** düğmesine kendiniz basın.

Fotoğraf aktarımı, sınıf listesi, görüş için not okuma ve kulüp yetkisi kontrolünde aynı belge içindeki eklenti istekleri sırayla yürütülür. Yanıtlar arasında 3–7 saniyelik ek bekleme uygulanır. e-Okul’un kendi sayfa gezinmesi ve manuel kayıt düğmeleri bu sıranın dışındadır.

Fotoğraf yüklemede doğrulanan kayıttan sonra sıradaki öğrenciye geçiş için varsayılan bekleme 5–10 saniyedir. Notlara göre karne görüşü önerisinde öğrenci adımları arasında 15–30 saniye beklenir. Bu iki işlemde hedef dakika da seçilebilir. Hedef süre daha uzun bir adım aralığı gerektirirse uzun olan uygulanır.

Eklentinin başlattığı belge geçişlerinde menü için 3, okuma taraması için 4, öğrenci kitap işlemleri için 5, tarih ve sınıf kitaplığı işlemleri için 6 saniyelik alt sınır uygulanır. İş türü değişirse iki geçişin daha uzun sınırı kullanılır. Bekleme yeni belgeye geçildiğinde aynı sekmede hatırlanır. Elle gezinme ve e-Okul’un kendi yönlendirmeleri bu sınırın dışındadır.

Öğrenci kitap işlemlerinde **Yerel dosyadan öğrenci–kitap listesi** menüsü ilk sayfasında **Okul No** ve **Kitap Adı** sütunları olan .xlsx dosyalarını ve önceki okuma JSON biçimini açar.
