(function(root){
 'use strict';
 const pools={
 'BİLİM':[
 ['Suda Yüzen ve Batan Nesneler Deneyi','Deney','Sınıfta su dolu bir kapta uygun nesnelerin yüzme ve batmasını gözlemleme; tahminleri sonuçlarla karşılaştırma.'],
 ['Okul Bahçesindeki Bitkileri Gözlemleme','Bilimsel Gözlem','Okul bahçesinde bulunan bitkilerin yaprak ve gövde özelliklerini gözlemleme; çizim ve gözlem notlarını paylaşma.'],
 ['Sınıfın Kâğıt Tüketimini Azaltma Çözüm Atölyesi','Problem Çözme','Sınıfta kullanılan kâğıtları inceleme; tek taraflı kâğıtların yeniden kullanılması için ortak çözüm önerileri hazırlama.'],
 ['Kâğıt Üzerinde Labirent Kodlama Çalışması','Kodlama','Kâğıttaki labirenti yön komutlarıyla çözme; komut dizilerini arkadaşlarıyla deneyip düzeltme.'],
 ['Okulda Işık ve Elektrik Kullanımı Araştırması','Bilimsel Araştırma','Okuldaki aydınlatma kullanımını gözlemleme; ışık ve elektrik tasarrufu hakkında kaynak araştırıp bulguları sunma.']],
 'DOĞA - ÇEVRE - TOPLUM':[
 ['Sınıfta Atık Kâğıt Toplama ve Ayrıştırma','Geri Dönüşüm','Sınıftaki temiz atık kâğıtları ayrı bir kutuda toplama; geri dönüşüm için uygun malzemeleri ayırt etme.'],
 ['Okul Bahçesinde Fidan Dikimi ve Bakım Çalışması','Ağaç Dikimi','Uygun alanda, gerekli izinlerle fidan dikme ve bakım planı hazırlama.'],
 ['Okul Lavaboları İçin Su Tasarrufu Afişi Hazırlama','Su Tasarrufu','Okul lavabolarında uygulanabilecek su tasarrufu önerilerini afişlere dönüştürme; izin verilen noktalarda sergileme.'],
 ['Okul Bahçesinde Çöp Toplama ve Çevre Temizliği','Çevre Temizliği','Öğretmen gözetiminde okul bahçesindeki uygun ve güvenli atıkları toplama; atık türleri üzerine konuşma.'],
 ['Sınıf Işıkları İçin Enerji Tasarrufu Etiketi Hazırlama','Enerji Tasarrufu','Sınıf ışıklarının gereksiz kullanımını önleyen kısa hatırlatma etiketleri hazırlama; izin verilen yerlere yerleştirme.']],
 'KÜLTÜR DÜNYAMIZ':[
 ['Okunan Hikâyenin Kahramanlarını Tartışma Çemberi','Okuma Çemberleri','Okunan bir hikâyenin kahramanlarını ve davranışlarını küçük gruplarda tartışma; kitaptan örneklerle düşünce paylaşma.'],
 ['Okul Kütüphanesinde Öğrenci Şiir Dinletisi','Şiir Dinletileri','Seçilen şiirleri sesli okumaya hazırlanma; okul kütüphanesinde arkadaşlarına dinleti sunma.'],
 ['Yaşadığımız Şehrin Kültürel Mirası Panosunu Hazırlama','Pano Hazırlama Çalışmaları','Yaşanılan şehrin tarihî yerlerini ve kültürel özelliklerini araştırma; görsel ve kısa metinlerle okul panosu hazırlama.'],
 ['Kitap mı Film mi? Sınıf İçi Münazara','Münazaralar','Kitap okuma ve film izleme üzerine sınıfta iki görüş oluşturma; söz sırasıyla gerekçeleri paylaşma.'],
 ['Kütüphane Saatinde Geleneksel Masal Anlatma','Masal Anlatımları','Kütüphane saatinde seçilen geleneksel masalları kendi sözleriyle anlatma; masalların mesajlarını konuşma.']],
 'SANAT':[
 ['Okulumu Çiziyorum Temalı Resim Çalışması','Resim','Okulun sevilen bir bölümünü veya okul yaşamından bir anı resmetme; resimleri sınıfta paylaşma.'],
 ['Sınıfta Akran Dayanışması Konulu Drama Çalışması','Drama','Arkadaşına yardım etme ve dayanışma üzerine sınıfta kısa canlandırmalar hazırlama; çözüm yollarını tartışma.'],
 ['Kâğıttan Hayvan Figürleri Origami Atölyesi','Origami','Kâğıt katlama yoluyla hayvan figürleri oluşturma; adımları arkadaşlarına anlatma.'],
 ['Okul Korosuyla Çocuk Şarkıları Çalışması','Koro','Yaşa uygun çocuk şarkılarını okul korosunda birlikte çalışma; ritim ve birlikte söyleme becerilerini geliştirme.'],
 ['Okulda Bir Gün Konulu Kısa Hikâye Yazma','Hikâye Yazma','Okulda geçen hayalî bir günü başlangıç, gelişme ve sonuç bölümleriyle kısa hikâyeye dönüştürme.']],
 'SPOR':[
 ['Teneffüs Satranç Buluşması','Satranç','Uygun teneffüste satranç taşlarının hareketlerini tekrar etme ve kısa dostluk karşılaşmaları yapma.'],
 ['Okul Bahçesinde Voleybol Pas Çalışması','Voleybol','Öğretmen gözetiminde uygun okul alanında voleybolda temel pas çalışmaları yapma.'],
 ['Okul Sahasında Basketbol Pas ve Şut Çalışması','Basketbol','Uygun okul sahasında yaşa uygun basketbol pas ve şut çalışmaları yapma; eşli görevlerde iş birliği geliştirme.'],
 ['Okulda Masa Tenisi Dostluk Karşılaşmaları','Masa Tenisi','Okulda uygun masa ve ekipman varsa kısa masa tenisi dostluk karşılaşmaları düzenleme.'],
 ['Sınıfta Mangala Kuralları ve Strateji Atölyesi','Mangala Oyunu','Sınıfta mangala kurallarını uygulama; eşli oyunlardan sonra kullanılan stratejileri paylaşma.']]
 };
 const templates=Object.entries(pools).flatMap(([area,list])=>list.map(([title,category,description],i)=>({id:area+':'+i,area,title,category,description})));
 const norm=v=>String(v||'').replace(/\s+/g,' ').trim().toLocaleLowerCase('tr-TR');
 function option(select,label){return Array.from(select?.options||[]).find(o=>norm(o.textContent)===norm(label)&&!o.disabled);}
 function date(value){if(!/^\d{4}-\d{2}-\d{2}$/.test(value))throw Error('Başlama ve bitiş tarihlerini girin.');const d=new Date(value+'T12:00:00Z');if(!Number.isFinite(d.getTime())||d.toISOString().slice(0,10)!==value)throw Error('Tarih geçersiz.');return value.slice(8)+'/'+value.slice(5,7)+'/'+value.slice(0,4);}
 function validate(title,start,end){if(!String(title).trim()||String(title).trim().length>100)throw Error('Etkinlik adı 1–100 karakter olmalı.');date(start);date(end);if(end<start)throw Error('Bitiş tarihi başlama tarihinden önce olamaz.');return {title:String(title).trim(),start:date(start),end:date(end)};}
 function recommended(club){const n=norm(club);if(/bilim|fen|teknoloji|bilişim|matematik/.test(n))return 'BİLİM';if(/çevre|doğa|kızılay|yeşilay|sağlık|afet/.test(n))return 'DOĞA - ÇEVRE - TOPLUM';if(/spor|satranç|izcilik/.test(n))return 'SPOR';if(/resim|müzik|sanat|tiyatro/.test(n))return 'SANAT';if(/kitap|kütüphane|edebiyat|kültür|tarih|gezi/.test(n))return 'KÜLTÜR DÜNYAMIZ';return null;}
 function classes(select){return Array.from(select?.options||[]).filter(o=>o.value&&!['-1','-2','0'].includes(o.value)&&!o.disabled).flatMap(o=>{const m=String(o.textContent).match(/(\d+)\.\s*Sınıf\s*\/\s*([A-ZÇĞİÖŞÜ])\s*Şubesi/i);return m?[{value:o.value,label:m[1]+'/'+m[2].toLocaleUpperCase('tr-TR')}]:[];});}
 const api={templates,norm,option,date,validate,recommended,classes};root.OASocialEvents=api;if(typeof module!=='undefined')module.exports=api;
})(globalThis);
