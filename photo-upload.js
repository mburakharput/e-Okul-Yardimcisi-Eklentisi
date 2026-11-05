(()=>{'use strict';
function formData(doc){const form=doc.getElementById('Form1');if(!form)throw Error('e-Okul oturumu veya fotoğraf formu bulunamadı.');const body=new FormData();for(const field of form.querySelectorAll('input[name],select[name],textarea[name]')){if(field.disabled||['submit','button','image','reset'].includes(field.type)||['checkbox','radio'].includes(field.type)&&!field.checked)continue;if(field.type==='file'){body.append(field.name,new File([],'',{type:'application/octet-stream'}));}else body.append(field.name,field.value);}for(const key of ['hiddenKaydet','hdnPicture','hdnListe','__EVENTTARGET','__EVENTARGUMENT'])if(body.has(key))body.set(key,'');return body;}
function context(doc){return [doc.getElementById('ddlSinifiSubesi')?.value,doc.getElementById('ddlResimDurumlari')?.value,doc.querySelector('#OKLMenu1_ddlHizliOgretimYili,#OKLMenu1_ddlHizliOgretimYiliYeni')?.value].join('|');}
function assertStudent(doc,student){const number=doc.getElementById('txtOkulNo')?.value;const name=[doc.getElementById('txtAdi')?.value,doc.getElementById('txtSoyadi')?.value].join(' ').replace(/\s+/g,' ').trim();if(number!==student.number||name!==student.name)throw Error('Seçilen öğrenci önizlemeyle uyuşmuyor. İşlem durduruldu.');}
async function photoPixels(blob,serverImage=false){const image=await createImageBitmap(blob);if(!serverImage&&(image.width!==133||image.height!==171)){image.close();throw Error('Fotoğraf ölçüsü 133 × 171 değil.');}if(serverImage&&(image.width<32||image.height<32||image.width>4096||image.height>4096||Math.abs(image.width/image.height-133/171)>.12)){const width=image.width,height=image.height;image.close();throw Error('Sunucudan '+width+' × '+height+' görüntü döndü; hazırlanan vesikalıkla karşılaştırılamadı.');}const canvas=document.createElement('canvas');canvas.width=133;canvas.height=171;const ctx=canvas.getContext('2d');ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';ctx.drawImage(image,0,0,133,171);image.close();return ctx.getImageData(0,0,133,171).data;}
function rms(a,b){if(a.length!==b.length)throw Error('Fotoğraf boyutları eşit değil.');let sum=0,count=0;for(let i=0;i<a.length;i++)if(i%4!==3){sum+=(a[i]-b[i])**2;count++;}return Math.sqrt(sum/count);}

async function serverPixels(doc,endpoint){const source=doc.getElementById('imgResim')?.getAttribute('src');if(!source)throw Error('Kaydedilmiş fotoğraf bulunamadı.');if(!source.startsWith('data:')&&/\/images\//i.test(new URL(source,endpoint).pathname))throw Error('e-Okul öğrenci fotoğrafı yerine arayüz resmi döndürdü. Fotoğraf yüklemesi doğrulanamadı.');const safeSource=source.startsWith('data:')?'gömülü görüntü':new URL(source,endpoint).pathname;let actualBlob;if(/^data:image\/(?:jpeg|jpg|png);base64,/i.test(source)){const encoded=source.slice(source.indexOf(',')+1);if(encoded.length>3000000)throw Error('Fotoğraf doğrulama verisi çok büyük.');const decoded=atob(encoded);actualBlob=new Blob([Uint8Array.from(decoded,c=>c.charCodeAt(0))],{type:source.startsWith('data:image/png')?'image/png':'image/jpeg'});}else{const imageUrl=new URL(source,endpoint);if(imageUrl.origin!==endpoint.origin||imageUrl.protocol!=='https:')throw Error('Sunucunun fotoğraf adresi e-Okul alanı dışında.');imageUrl.searchParams.set('oa_verify',Date.now().toString());actualBlob=await OAPace.request(async()=>{const imageResponse=await fetch(imageUrl,{credentials:'same-origin',cache:'no-store',signal:AbortSignal.timeout(20000)});if(!imageResponse.ok)throw Error('Kaydedilmiş fotoğraf okunamadı.');return imageResponse.blob();});}let pixels;try{pixels=await photoPixels(actualBlob,true);}catch(error){throw Error(error.message+' Fotoğraf kaynağı: '+safeSource);}return pixels;}

// Only standalone server startup alerts are messages. Alerts inside timers,
// functions or conditions are page code, not proof that a warning occurred.
function startupAlerts(doc){const messages=[];for(const script of doc.querySelectorAll('script:not([src])')){const source=script.textContent.trim().replace(/^<!--\s*/,'');const match=source.match(/^(?:window\.)?alert\(\s*(["'])((?:\\.|(?!\1)[^\\])*)\1\s*\)\s*;?/);if(match)messages.push(match[2].replace(/\\n/g,' ').replace(/\\r/g,' ').replace(/\\(["'\\])/g,'$1'));}return messages;}

function nativeTransport(endpoint){
 const frame=document.createElement('iframe');frame.name='oa-photo-transport-'+crypto.randomUUID();frame.hidden=true;frame.setAttribute('aria-hidden','true');document.body.append(frame);
 let busy=false;
 function request(body){return new Promise((resolve,reject)=>{
  if(busy){reject(Error('Bir fotoğraf isteği zaten devam ediyor.'));return;}busy=true;let form;
  const finish=(error,doc)=>{clearTimeout(timer);frame.onload=null;form?.remove();busy=false;error?reject(error):resolve(doc);};
  const timer=setTimeout(()=>finish(Error('e-Okul yanıtı zamanında gelmedi. İşlem tekrar gönderilmedi.')),45000);
  frame.onload=()=>{try{
   const url=new URL(frame.contentWindow.location.href);if(url.href==='about:blank')return;
   if(url.origin!==endpoint.origin||url.pathname.toLowerCase()!==endpoint.pathname.toLowerCase())throw Error('e-Okul oturumu veya fotoğraf ekranı değişti.');
   finish(null,frame.contentDocument.cloneNode(true));
  }catch(error){finish(error);}};
  try{
   if(!body){frame.src=endpoint.href;return;}
   form=document.createElement('form');form.hidden=true;form.method='POST';form.enctype='multipart/form-data';form.action=endpoint.href;form.target=frame.name;
   for(const [name,value] of body){const input=document.createElement('input');input.name=name;
    if(value instanceof Blob){input.type='file';const transfer=new DataTransfer();transfer.items.add(value instanceof File?value:new File([value],'photo.jpg',{type:value.type}));input.files=transfer.files;}
    else{input.type='hidden';input.value=value;}form.append(input);
   }
   document.body.append(form);HTMLFormElement.prototype.submit.call(form);
  }catch(error){finish(error);}
 });}
 return {request,dispose(){frame.remove();}};
}
function validateResponse(doc,expected){
 if(!doc.getElementById('Form1')||!doc.getElementById('ddlSinifiSubesi'))throw Error('e-Okul oturumu veya fotoğraf formu bulunamadı.');
 if(expected&&context(doc)!==expected)throw Error('Sunucudaki sınıf veya dönem değişti.');
 const warning=[...doc.querySelectorAll('span,label,td,div')].find(el=>!el.children?.length&&/Dosyanın boyutu.*küçük olamaz|dosya.*büyük olamaz|fotoğraf.*yüklenemedi/i.test(el.textContent||''));
 if(warning)throw Error(warning.textContent.trim());
 const alerts=startupAlerts(doc).filter(message=>/hata|başarısız|geçersiz|yapılamadı|kaydedilemedi|bağlantınız kesildi|yeniden giriniz/i.test(message));if(alerts.length)throw Error(alerts.join(' '));
 return doc;
}
globalThis.OAPhotoUpload={context,rms,startupAlerts,nativeTransport,formData,async save(student,blob,expectedContext){
 const endpoint=new URL(location.href);endpoint.hash='';
 if(endpoint.origin!=='https://e-okul.meb.gov.tr'||!endpoint.pathname.toLowerCase().endsWith('/iok05001.aspx'))throw Error('Fotoğraf kayıt ekranını açın.');
 if(context(document)!==expectedContext)throw Error('Sınıf veya dönem değişti.');
 const rows=[...document.querySelectorAll('#dgListe tr')].filter(row=>row.cells.length>=6&&row.cells[4].textContent.trim()===student.number);
 if(rows.length!==1)throw Error('Öğrenci sınıf listesinde tekil olarak bulunamadı.');
 const identity=rows[0].querySelector('img[onclick]')?.getAttribute('onclick')?.match(/^FormSec\((\d{11})\);?$/)?.[1];if(!identity)throw Error('Öğrenci seçme bağlantısı tanınamadı.');
 blob=await OAPhotoJPEG.ensureMinimumSize(blob);const original=await photoPixels(blob);
 const transport=nativeTransport(endpoint);let recordSent=false,stage='Öğrenci seçimi';
 const request=(body,isSave=false)=>OAPace.request(async()=>{if(context(document)!==expectedContext)throw Error('Açık ekranın sınıfı veya dönemi değişti.');if(isSave)recordSent=true;return validateResponse(await transport.request(body),expectedContext);});
 const select=async doc=>{const body=formData(doc);for(const id of ['ddlSinifiSubesi','ddlResimDurumlari','OKLMenu1_ddlHizliOgretimYili']){const field=document.getElementById(id);if(field?.name)body.set(field.name,field.value);}body.set('hdnSecimKnt',identity);const selected=await request(body);assertStudent(selected,student);return selected;};
 try{
  let doc=await select(document);
  // If a previous attempt actually saved the photograph, verify it instead of
  // uploading it again. A missing/placeholder photo is not treated as success.
  try{const existing=await serverPixels(doc,endpoint);const error=rms(original,existing);if(error<=15)return {verified:true,error,alreadySaved:true};}catch{}
  stage='Fotoğraf önizlemesi';let body=formData(doc);body.set('flResimSec',new File([blob],student.number+'.jpg',{type:'image/jpeg'}));body.set('hdnPicture','1');doc=await request(body);assertStudent(doc,student);
  const preview=await serverPixels(doc,endpoint);if(rms(original,preview)>15)throw Error('e-Okul önizlemesi hazırlanan fotoğrafla eşleşmiyor; kayıt gönderilmedi.');
  stage='Fotoğraf kaydı';body=formData(doc);body.set('flResimSec',new File([blob],student.number+'.jpg',{type:'image/jpeg'}));body.set('hiddenKaydet','Kaydet');await request(body,true);
  stage='Kayıt sonrası sınıfı listeleme';const fresh=validateResponse(await OAPace.request(()=>transport.request(null)));
  const listBody=formData(fresh);
  for(const id of ['ddlSinifiSubesi','ddlResimDurumlari','OKLMenu1_ddlHizliOgretimYili']){const field=document.getElementById(id);if(field?.name)listBody.set(field.name,field.value);}
  listBody.set('hdnSecimKnt','');listBody.set('hdnListe','1');
  const listControl=fresh.getElementById('btnListele');if(listControl?.name)listBody.set(listControl.name,listControl.value);
  const listed=await request(listBody);
  const matches=[...listed.querySelectorAll('#dgListe tr')].filter(row=>row.cells.length>=6&&row.cells[4].textContent.trim()===student.number);
  if(matches.length!==1)throw Error('Kaydedilen öğrenci yeniden listelenen sınıfta bulunamadı.');
  stage='Kayıt sonrası öğrenci fotoğrafını okuma';doc=await select(listed);
  const actual=await serverPixels(doc,endpoint),error=rms(original,actual);if(error>15)throw Error('Kayıt sonrası fotoğraf eşleşmedi. e-Okul’dan kontrol edin.');
  return {verified:true,error};
 }catch(error){error.message=stage+': '+error.message;if(!recordSent)error.recordNotSent=true;throw error;}finally{transport.dispose();}
}};
})();

