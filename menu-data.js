globalThis.OAMenu = [
  ["photos", "Öğrenci Fotoğraflarını Eşleştir", "ZIP yükle, gelmeyenleri seç ve liste sırasıyla fotoğrafları eşleştir", "IOK05001.aspx", "Fotoğraf İşlemleri"],
  ["dates", "Sınav Tarihleri", "Tarih seç ve sınıflara toplu kaydet", "IOK10002.aspx", "Not İşlemleri"],
  ["behavior", "Davranış Notları", "Öğrenci bazında davranış değerlendirmeleri", "IOK10005.aspx", "Not İşlemleri"],
  ["grades", "Hızlı Ders Notu Girişi", "Yazılı, proje ve ders etkinliği puanları", "IOK10007.aspx", "Not İşlemleri"],
  ["remarks", "Karne Bilgileri Öğretmen Görüşü", "Dönemlik görüşleri hazırla ve aktar", "IOK10014.aspx", "Not İşlemleri"],
  ["club", "Sosyal Kulüp Danışman Görüşü", "Karne görüşü ekranındaki kulüp danışman görüşleri", "IOK10014.aspx#oa-club", "Not İşlemleri"],
  ["development", "Gelişim Düzeyleri Girişi", "e-Okul gelişim düzeyleri ekranını aç", "IOK10016.aspx", "Not İşlemleri"],
  ["social", "Sosyal Duygusal Öğrenme Becerileri ve Göstergeleri", "Öğrenci seçimi ve güncel değerlendirme ekranı", "IOK10018.aspx", "Not İşlemleri"],

  ["class-list", "👥 Sınıf Listesi Al", "Seçilen sınıfların öğrenci listelerini Excel, Word veya PDF olarak hazırla", "#oa-class-list", "Sınıf İşlemleri"],

  ["library", "Sınıf Kitaplığı Oluşturma", "Rehberlik sınıfının kitaplığı", "IOK19001.aspx", "Okuduğu Kitaplar"],
  ["reading", "Öğrenci Kitap Bilgileri", "Okuma kayıtları ve geri alma", "IOK19002.aspx", "Okuduğu Kitaplar"],
  ["social-events", "Sosyal Etkinlik Girişi", "e-Okul sosyal etkinlik giriş ekranını aç", "IOK11012.aspx", "Sosyal Etkinlikler"]
];
globalThis.OAMenuIcons={photos:"📷",dates:"🗓️",behavior:"🌱",grades:"✏️",remarks:"💌",club:"🎈",development:"🌼",social:"💛","class-list":"👥",library:"📚",reading:"📖","social-events":"🎨"};

// Retain the selected opinion view through e-Okul form postbacks.
(()=>{if(window!==window.top)return;const key=sessionStorage.getItem('oa:open-menu')||sessionStorage.getItem('oa:active-menu');const item=OAMenu.find(m=>m[0]===key);if(!item)return;const [page,hash]=item[3].split('#');if(page&&hash&&!location.hash&&location.pathname.toLowerCase().endsWith(page.toLowerCase()))history.replaceState(history.state,'','#'+hash);})();
