# Kitaplık Yardımcısı 1.2.0 — 200 kitap

## Güncelleme

Yeni ZIP içindeki `eokul-eklentisi` dosyalarını mevcut eklenti klasörünün üzerine çıkarın. Chrome'da `chrome://extensions` sayfasında eklentinin yenile simgesine basın; e-Okul sekmesini de yenileyin. Panel başlığında **1.2.0** görünmelidir. Eklentiyi kaldırmayın; aynı klasör yolunu kullanın.

İlk kurulumda ZIP'i çıkarın, `chrome://extensions` sayfasında Geliştirici modunu açın, Paketlenmemiş öğe yükle ile `manifest.json` bulunan klasörü seçin.

## Dört hazır seçim

- **100 Temel Eser · 7–12:** e-Okul türü 100 Temel Eser.
- **100 Temel Eser · 12+:** e-Okul türü 100 Temel Eser.
- **Diğer kitaplar · 7–12:** e-Okul türü 7-12 Yaş.
- **Diğer kitaplar · 12+:** e-Okul türü 12 + Yaş.

Bir grup düğmesine basmak sadece yükleme listesini hazırlar; e-Okul'a kayıt göndermez. İsterseniz **İsteğe bağlı sınıf filtresi** bölümünden yalnızca 5, 6, 7 veya 8. sınıfı seçebilirsiniz. Başka grup seçildiğinde sınıf filtresi sıfırlanır. Seçilen kitap sayısı ve tahmini sayfa sayısı içeren kayıt sayısı panelde görünür.

7–12 grubu 5–6. sınıf, 12+ grubu 7–8. sınıf önerilerinden oluşur. Bu pratik ayrım öğrencinin yaşı ya da okuma becerisi için kesin ölçüt değildir. 100 Temel Eser'in sınıf dağılımı asistan önerisidir; ek 58 kitabın sınıfları öğretmen öneri listesinden alınmıştır. Öğretmen, metnin ve baskının öğrencisine uygunluğunu değerlendirir.

## Yükleme

1. e-Okul'da **Sınıf Kitaplığı Oluşturma** ekranını açın, sınıf/şubeyi seçip **Seç** düğmesine basın.
2. Eklentide dört gruptan birine basın. Yalnızca belirli sınıfın kitapları için sınıf filtresini seçin.
3. **Kitap listesi ve dosya** bölümünden yükleme listesini inceleyin. Giriş alanları boş olsun.
4. Sınıf onay kutusunu işaretleyin, **Bir kitabı dene** düğmesine basın. Bu işlem gerçek kayıt yapar.
5. Kayıt doğru sınıfta doğrulanınca **Kalanları yükle** ile devam edin.
6. Sonunda raporu indirin. Başka sınıfa geçerken yeni grup seçimi yapın.

Grup ve tür otomatik seçilir. Kayıt sonrasında boşalmaları normaldir; eklenti yeni kayıt için tekrar seçer. Kesme işaretleri, <, > ve ! karakterleri kitap adlarından kaldırılır; Türkçe harfler korunur. Seçili sınıf filtresiyle e-Okul'un görünen sınıfı farklıysa yükleme engellenir.

## Katalog içeriği

200 farklı yüklenebilir kayıt: kullanıcının 45 kitabı + tarihî 100 listeden 97 yeni kitap + 58 ek öneri. Ortak 3 kitap bir kez bulunur ve 100 Temel Eser grubuna alınır. İlk Excel'deki 5 belirsiz seri kaydı `ortaokul-200-kitap.json` dosyasındaki `bekleyen_seriler` alanında korunmuştur.

Kitaplar 5. sınıf: 72, 6. sınıf: 47, 7. sınıf: 44, 8. sınıf: 37 olarak gruplanmıştır. 23 kayıtta tahmini veya geçici örnek baskı sayfa sayısı vardır; bunlar panelde TAHMİNİ SAYFA olarak işaretlenir. Diğer sayılar kaynaklıdır; fiziksel baskıyla eşleşme garantisi vermez. Kaynakların bazıları öğretmen öneri listeleri veya baskı belirtmeyen ikincil tablolardır. Kaynaklar ve açıklamalar JSON ve HTML kataloğunda satır bazında bulunur.

`200-kitap-katalogu.html` dosyasını tarayıcıda açarak kitapları arayabilir, dört grup ve sınıfla filtreleyebilir, sayfa değerlerini düzeltebilir ve seçili listeyi JSON olarak indirebilirsiniz. Bu dosyayı eklentinin dosya alanından alabilirsiniz. HTML'de yapılan değişiklikler gömülü eklenti kataloğunu kendiliğinden değiştirmez.

100 Temel Eser listesi tarihî listedir: Selçuk Ortaokulunun yayımladığı 100 maddelik sürüm esas alınmıştır. MEB, bu uygulamayı 2018/17 genelgesiyle kaldırmıştır. Güncel resmî öneri veya resmî sınıf/yaş gruplaması olarak sunulmaz. Seçme hikâye/masal antolojilerinin içerikleri baskılara göre değişir.

## Kendi dosyanız

JSON: `kitaplar` dizisindeki her kayıtta `kitap_adi`, `sayfa_sayisi`, tercihen `kitap_turu` ve `sinif` bulunur. Tür seçenekleri: `100 Temel Eser`, `7-12 Yaş`, `12 + Yaş`. Tür belirtilmezse 7-12 Yaş kullanılır.

CSV başlıkları: `Kitap Adı,Sayfa Sayısı,Kitap Türü,Sınıf`. Son iki sütun isteğe bağlıdır. UTF-8, virgül/noktalı virgül ayracı desteklenir. XLSX doğrudan okunmaz; Excel'den UTF-8 CSV kaydedin. Dosyadan alınan liste doğrudan yükleme kuyruğuna geçer; dört hazır grup düğmesi gömülü kataloğa geri döner.

## Kayıt güvenilirliği ve durdurma

Görünen e-Okul tablosunda aynı adlı kitap varsa tekrar eklenmez; sayfa sayısı farklı olsa bile atlanır. Başka sayfalardaki satırlar görülemediğinde mükerrer kontrolü bunları kapsamaz. Kayıt, aynı adlı ve sayfa sayılı satırın listede görünmesi ve giriş alanlarının temizlenmesiyle doğrulanır.

**Durdur**, gönderilmiş kaydı geri almaz. Belirsiz sonuç 45 saniye içinde doğrulanamazsa otomatik tekrar gönderilmez. e-Okul listesini kontrol edin. **Belirsiz kaydı kontrol ettim, atla** yeniden göndermeden ilerler ve raporda belirsiz/elle kontrol olarak kalır. Sonradan elle kaydedilen kayıt, alanlar boş ve aynı sınıf açıksa otomatik tanınabilir.

Yükleme veya belirsiz kayıt varken grup/sınıf filtreleri değiştirilemez. Yeni grup seçildiğinde önceki ilerleme raporun `onceki_islemler` bölümüne taşınır. Önceki sürümden kalan kuyruk katalog güncellendi diye kendiliğinden genişlemez; yeni kataloğu kullanmak için grup seçin. Sekmeyi kapatmadan raporu indirin: sekme kapanınca o sekmenin yerel ilerlemesi silinir. Başka sekmeye aktarılmaz.

Bu sürüm **sınıf kitaplığı ekler**. Öğrencilerin okuduğu kitap kayıtlarını topluca işaretleme özelliği henüz dahil değildir; o ekranın alanları ve kayıt akışı görüldükten sonra eklenecektir.

## Veri ve test

Yalnızca https://e-okul.meb.gov.tr/ üzerinde çalışır. Parola istemez/saklamaz; kitap listesi ve ilerleme Chrome'da yerel tutulur, harici sunucuya gönderilmez.

Yerel tarayıcı testleri: dört grubun 200 kitabı tekrar olmadan kapsaması, sınıf filtreleme, farklı türlerin seçimi, kayıt sonrası seçimlerin temizlenmesi, yenileme sonrası doğrulama, mükerrer atlama, belirsiz sonuçta tekrar göndermeme ve sınıf uyuşmazlığında durma. 1.2.0 sürümünün canlı e-Okul testi henüz yapılmamıştır.

## 1.2.1 öğrenci ekran raporu
Öğrenci Kitap Bilgileri ekranında bir öğrenciyi açınca Ekran raporu indir düğmesi görünür. Rapor alan kimliklerini ve tablo yapısını içerir; öğrenci adları, form değerleri, gizli alanlar ve işlem parametreleri alınmaz. Bu sürüm öğrenci okuma kaydı yapmaz; iki toplu kayıt yönteminin uyarlanması için hazırlıktır.


## 1.3.0 — Öğrenci okuma kayıtları
Öğrenci Kitap Bilgileri ekranında sınıfı seçip Seç düğmesine basın, ardından bir öğrenciyi açın. Sağ altta Öğrenci Okuma Yardımcısı görünür.

Yöntem 1: Kitabı seçin, gerçekten okuyan öğrencileri işaretleyin ve Seçtiklerimi listeye al düğmesine basın. Tüm öğrencileri seç seçeneği de vardır.
Yöntem 2: Excel'de Okul No ve Kitap Adı sütunlarını kopyalayıp Excel’den öğrenci–kitap listesi yapıştır alanına yapıştırın. Başlık satırı isteğe bağlıdır. Her satır bir eşleşmedir. Aynı öğrencinin birden fazla kitabı tek kayıt işleminde birleştirilir. XLSX dosyası doğrudan yüklenmez; Excel'den iki sütun kopyalanır.

Hazırlanan eşleşmeleri ve sınıfı kontrol edip onay kutusunu işaretleyin. Bir öğrenciyi dene düğmesiyle başlayın. Öğrenci yeniden açılarak işaretler doğrulanınca Kalanları kaydet kullanılabilir. Önceden işaretli kitaplar kaldırılmaz. Kitap adları sınıf kitaplığında tek olarak eşleşmelidir; bulunamayan veya birden fazla eşleşen adlarda durur.

Durdur gönderilmiş işlemi geri alamaz. Bekleyen kaydı kontrol et düğmesi belirsiz kaydı tekrar göndermeden öğrenciyi yeniden açıp kontrol eder. Eksik işaretler varsa elle kontrol edip kaydedin, sonra aynı düğmeyle yeniden doğrulatın. Sınıfı/dönemi değiştirmek işlemi durdurur. İşlem raporu okul numarası ve kitap eşleşmelerini içerir; öğrenci adları ve TC kimlik numaraları kaydedilmez. Sekme kapatılınca işlem günlüğü temizlenir.

Bu sürüm yerel deneme ekranlarında test edildi; gerçek e-Okul öğrenci kaydı henüz doğrulanmadı. Tam sayfa yenilenmesi beklenir; ekran farklı davranırsa 45 saniye sonra durur. İlk gerçek denemede bir öğrencinin gerçekten okuduğu kitapla ilerleyin ve sonucu kontrol edin.

## 1.4.0 — Otomatik kitap listesi ve sayıya göre öneriler
Öğrenci Kitap Bilgileri ekranında sınıfı seçip e-Okul’daki Seç düğmesine basın. Kitap listesi henüz açık değilse eklenti ilk öğrenciyi bir kez otomatik açar. Bu işlem okuma kaydı yapmaz. Sınıf kitaplığı boşsa önce sınıf kitaplığına kitap ekleyin. Gerekirse Kitapları getir düğmesiyle yeniden deneyin.

Rastgele kitap önerisi bölümünde 1–200 arasında kitap sayısını belirleyin. Açık öğrenci, işaretlediğiniz öğrenciler veya tüm sınıf için Önerileri hazırla düğmesine basın. Her öğrenci için sınıf kitaplığından ayrı, tekrarsız bir seçim hazırlanır. Aynı kitap farklı öğrencilere önerilebilir. Katalogdaki henüz sınıfa eklenmemiş kitaplar kullanılmaz. Kitap sayısı yetersizse işlem başlamaz.

Öneri hazırlama kayıt yapmaz. Önizlemedeki öğrenci–kitap eşleşmelerini kontrol edin; öğrencinin okumadığı kitapların işaretlerini kaldırın. Değişiklik onay kutusunu sıfırlar. Onayladıktan sonra Bir öğrenciyi dene ve ardından Kalanları kaydet kullanılabilir. Mevcut kayıtlar korunur. Seçtiğiniz sayı yeni eklenecek kitap adedi değildir: mevcut kitaplarla örtüşebilir, toplam işaretli kitap sayısına alt sınır oluşturur. Önizlemeden kitap kaldırırsanız bu sınır düşer.

Manuel seçim ve Excel’den kopyala-yapıştır yöntemleri de kullanılabilir. Otomatik liste açma, boş listede döngüyü önleme, öneri sayısı, tekrarları önleme, önizlemeden kaldırma ve mevcut kayıt doğrulama davranışları yerel tarayıcı testleriyle kontrol edilmiştir. Gerçek e-Okul ekranında ilk denemeyi tek öğrenciyle yapın.

## 1.5.0 — Silme, yöntem seçimi ve by MBH
Liste hazırlama yöntemi artık açıkça seçilir: Rastgele kitap önerisi, Elle kitap seç veya Excel listesini yapıştır. Rastgele yönteminde manuel tek-kitap düğmesi gizlenir. Hazır listede öğrenci sayısı ve toplam öğrenci–kitap eşleşmesi görünür. Örneğin 35 öğrenci × 10 kitap, önizlemeden çıkarılanlar yoksa 350 eşleşmedir.

Onaydan sonra Tüm listeyi işle / devam et düğmesi bütün listeyi sırayla uygular. Yalnızca bir öğrenciyi dene seçeneği isteğe bağlıdır ve tek öğrenciden sonra durur. Her öğrencinin kendi listesi sayfa yenilenmelerinde korunur.

Silmek için İşlem menüsünden Okundu işaretlerini sil seçin. Açık öğrenci, işaretlediğiniz öğrenciler veya son ekleme listesindeki tüm öğrenciler kapsamını seçip Son ekleme listesini getir düğmesine basın. Alternatif olarak Önceki işlem raporundan liste al alanına eokul-ogrenci-islem-raporu.json dosyanızı yükleyin. Manuel kitap–öğrenci seçimi ve Excel eşleşmeleri de silme listesi hazırlayabilir. Önizlemeyi kontrol edin, silme onayını işaretleyin ve Listedeki tüm işaretleri sil düğmesine basın. Sınıf kitaplığındaki kitaplar silinmez.

Bu sürümde oluşturulan ekleme raporları gerçekten yeni işaretlenen kitapları ayırır; son eklemeleri geri alırken önceden işaretli kitaplar kapsam dışında kalır. Eski raporlarda bu ayrım yoktur: raporda yazan kitaplar silme önizlemesine gelir. İşleme başlamadan önce silmek istemediğiniz kitapları önizlemeden çıkarın. Sınıf ve dönem eşleşmeyen raporlar reddedilir. Sekme kapanınca yerel işlem geçmişi temizlenir; daha sonra kullanmak için işlem raporunu indirin.

Kitaplık paneli, öğrenci paneli ve eklenti açılır penceresinin sağ altında küçük by MBH ibaresi vardır.

Yerel tarayıcı testlerinde her öğrenciye 10 ayrı kitaplık listenin otomatik uygulanması, toplu silme, diğer işaretlerin korunması, eski rapor içe aktarma, kalıcı olmayan silmede durma ve tekrar göndermeden kontrol etme doğrulanmıştır. Yeni silme akışı gerçek e-Okul ekranında henüz denenmemiştir.

## 1.6.0 — Tüm sınıf varsayılanı
Rastgele kitap önerisinde Sınıftaki tüm öğrenciler artık varsayılandır; öğrenci sayısı kadar seçim yapmanız gerekmez. Bu kapsamda öğrenci işaretleme alanı gizlenir. Kitap sayısı başlangıçta 10'dur.

Sınıfı seçin, Tüm sınıf için önerileri hazırla düğmesine basın, önizlemeyi kontrol edip onay kutusunu işaretleyin. Yeşil Otomatik sırayla işle / devam et düğmesine bastığınızda eklenti ilk öğrenciyi açar, o öğrenci için hazırlanan kitapları işaretler, kaydeder, yeniden açarak doğrular ve sonraki öğrenciye kendisi geçer. Tüm liste bitene veya bir hata oluşana kadar devam eder. Yalnızca bir öğrenciyi dene düğmesi isteğe bağlıdır; bu düğme tek öğrenciden sonra durur.

Örneğin 35 öğrenciye 10'ar kitap hazırladığınızda, önizlemeden çıkarılan kitap yoksa 35 öğrenci ve 350 eşleşme görünmelidir. Açık öğrenci kapsamını özellikle seçerseniz sadece o öğrenci için işlem yapılır.

## 2.0.0 — Karne Görüşü Yardımcısı
Karne Bilgileri Öğretmen Görüşü ekranında sınıfı seçip Öğrencileri Listele düğmesine basın. Eklenti tablo başlıklarından öğrenci numarasını ve iki dönem alanını eşleştirir. Panelde düzenlenebilir dönem seçilir; kapalı dönem alanları kullanılamaz. Sağ alttaki by MBH ibaresi bu panelde de vardır.

1. Tek öğrenci veya Tümünü seç ile öğrencileri işaretleyin.
2. Hazır görüşlerden öner yönteminde toplu bir görüş grubu seçin ya da Her öğrencinin kendi grubunu kullan seçeneğiyle her öğrenciye ayrı grup atayın.
3. Gruplar: Başarısı yüksek; Gelişimi dengeli; Akademik desteğe ihtiyaç duyan; Başarılı olup davranışlarını geliştirmesi gereken; Potansiyelini çalışmalarına daha fazla yansıtması gereken. Öğrenci gruplarını öğretmen belirler; eklenti notlardan veya adlardan sınıflandırma yapmaz.
4. Seçilenlere görüş hazırla düğmesi yalnızca panelde önizleme oluşturur. Her grupta 36 farklı metin birleşimi vardır; bir hazırlamada uygun seçenekler bitene kadar aynı grubun metinleri tekrar edilmez. Alanın açıkça belirtilen karakter sınırına uygun öneriler kullanılır.
5. Kendi metnimi kullan yönteminde metninizi yazıp seçili öğrencilere uygulayabilirsiniz. Her öğrencinin önizleme metni ayrıca düzenlenebilir. Ekran karakter sınırı bildirmiyorsa sayaç bunu belirtir; sunucunun ek sınırları olabilir.
6. Mevcut görüşler görünür; değiştirmek için ilgili izin kutusunu ayrıca işaretleyin. Öğrencileri, dönemi ve metinleri kontrol edip onaylayın; Seçili görüşleri kaydet düğmesine basın.

Bu ekran bütün öğrencilerin alanlarını aynı formda gösterdiği için eklenti seçili öğrencilerin alanlarını doldurur ve e-Okul’un Kaydet düğmesine bir kez basar. Diğer öğrencilerin ve diğer dönemin alanlarını değiştirmez. Tam sayfa yeniden yüklendiğinde beklenen metinleri ve korunacak alanları karşılaştırır. Yalnızca kutuya metin yazılmasını başarı saymaz. Sayfa yenilenmezse veya kayıt doğrulanamazsa otomatik tekrar yapmaz; Sayfayı yenileyip bekleyen kaydı kontrol et düğmesini kullanabilirsiniz.

Ekran / işlem raporu indir düğmesi alan kimliklerini, karakter sınırlarını, işlem sayılarını ve durumu içerir; öğrenci adları, öğrenci numaraları ve görüş metinleri rapora eklenmez. İşlem sürerken metinler ve eşleştirme bilgileri eklentinin yerel sekme günlüğünde bulunur; sekme kapatılınca temizlenir. Harici bir servise görüş gönderilmez.

Sürüm gerçek ekran görüntüsündeki başlıklara göre hazırlanmış ve yerel deneme ekranında doğrulanmıştır. Gerçek e-Okul’da ilk kaydı tek öğrenciyle deneyin. Panel alanları veya Kaydet düğmesini bulamazsa Ekran / işlem raporu indir dosyasını paylaşın. Bu sürüm sosyal kulüp danışman görüşü için ayrıca uyarlanmamıştır; sınıf öğretmeni görüşü ekranını kullanın.

## 2.1.0 — Tüm okuma kayıtlarını temizle
Öğrenci Kitap Bilgileri ekranında sınıfı ve dönemi kontrol edin. İşlem menüsünden Tüm okuma kayıtlarını temizle seçin. Varsayılan kapsam sınıftaki tüm öğrencilerdir; yalnızca açık öğrenciyi veya işaretlediğiniz öğrencileri de seçebilirsiniz.

Liste öğrenci numaralarıyla hazır gelir; kitap seçmeniz veya eski rapor yüklemeniz gerekmez. Temizleme onayını işaretleyip Tüm kayıtlı kitapları temizle / devam et düğmesine basın. Eklenti öğrencileri sırayla açar, o öğrencinin kitap tablosundaki tüm işaretleri kaldırır, kaydeder ve öğrenciyi yeniden açıp tüm kutuların boş olduğunu doğrular. Önceden elle veya başka araçla işaretlenen kitaplar da dahildir. İşareti olmayan öğrenciye gereksiz kayıt gönderilmez.

Temizleme seçili sınıf/dönem ekranındaki öğrenci okuma kayıtlarını kapsar. Sınıf kitaplığının kitaplarını silmez. Diğer sınıflara/dönemlere geçmez. Öğrenci veya kitap listesi sayfalıysa ya da işaretli bir kutu kapalıysa tam temizleme doğrulanamayacağı için durur. Durdur düğmesi tamamlanan temizlemeyi geri almaz. Belirsiz işlem otomatik tekrar gönderilmez.

Yerel deneme ekranında geçmiş işlem raporunda bulunmayan eski kayıtlarla tek öğrenci ve tüm sınıf temizliği, diğer öğrencilerin tekli işlemde korunması, boş öğrencinin atlanması ve kitap listesinin yerinde kalması kontrol edildi. Karne görüşü yardımcısı ve önceki kitap özellikleri bu pakete dahildir.
