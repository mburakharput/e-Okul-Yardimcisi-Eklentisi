if(!window.name.startsWith('oa-photo-transport-')){
(()=>{'use strict';
 // Personal guidance class, confirmed by the teacher. Only library/reading list screens.
 const code=location.pathname.match(/\/IOK(\d+)\.aspx$/i)?.[1];
 if(code==='05001'){
  const cls=document.getElementById('ddlSinifiSubesi'),filter=document.getElementById('ddlResimDurumlari'),list=document.getElementById('btnListele');if(!cls||!filter||!list||list.disabled)return;
  const target=[...cls.options].find(o=>/5\.\s*Sınıf\s*\/\s*D\s*Şubesi/i.test(o.textContent)),all=[...filter.options].find(o=>o.textContent.trim()==='Tümü');if(!target||!all)return;
  const key='oa:guidance-auto:'+location.pathname;
  if(sessionStorage.getItem(key)==='photos-ready')return;
  const loaded=document.querySelectorAll('#dgListe tr').length>1;
  if(cls.value===target.value&&filter.value===all.value&&loaded){sessionStorage.setItem(key,'photos-ready');return;}
  sessionStorage.setItem(key,'photos-ready');cls.value=target.value;filter.value=all.value;list.click();return;
 }
 const heading=document.querySelector('#SayfaBaslik,#sayfabaslik')?.textContent||'';
 if(!['19001','19002'].includes(code)&&!(/Sınıf Kitaplığı Oluşturma|Öğrenci Kitap Bilgileri/i.test(heading)))return;
 const cls=document.querySelector('#ddlSinifiSubesi');if(!cls)return;
 const target=Array.from(cls.options).find(o=>/5\.\s*Sınıf\s*\/\s*D\s*Şubesi/i.test(o.textContent));if(!target)return;
 const loaded=!!document.querySelector('#Ogrenci_listesi1_dgListe,#txtSayfaSayisi,#txtAciklama');if(cls.value===target.value&&loaded)return;
 const buttons=Array.from(document.querySelectorAll('input[type=submit],button')).filter(b=>(b.value||b.textContent).trim()==='Seç'&&!b.disabled);if(buttons.length!==1)return;
 const year=document.querySelector('#OKLMenu1_ddlHizliOgretimYili,#OKLMenu1_ddlHizliOgretimYiliYeni')?.value||'';
 const key='oa:guidance-auto:'+location.pathname+':'+year;try{const last=JSON.parse(sessionStorage.getItem(key)||'null');if(last&&last.path===location.href&&Date.now()-last.at<3000)return;sessionStorage.setItem(key,JSON.stringify({at:Date.now(),path:location.href}));}catch{return;}
 cls.value=target.value;buttons[0].click();
})();
}
