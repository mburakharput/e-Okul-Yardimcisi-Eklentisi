(()=>{'use strict';if(!document.querySelector('#Ogrenci_listesi1_dgListe')||!document.querySelector('#ddlSinifiSubesi'))return;
 const doc=crypto.randomUUID(),scope='sync-read';let progressing=false;
 const rpc=async m=>{const r=await OAWebExt.runtime.sendMessage({...m,scope});if(r?.error)throw Error(r.error);return r;},persist=state=>{active=!!state?.active;return rpc({kind:'write',state});};
 const context=()=>JSON.stringify([location.pathname,document.querySelector('#ddlSinifiSubesi').value,document.querySelector('#OKLMenu1_ddlHizliOgretimYili,#OKLMenu1_ddlHizliOgretimYiliYeni')?.value]);
 const roster=()=>Array.from(document.querySelectorAll('#Ogrenci_listesi1_dgListe tr')).flatMap(r=>{const button=r.querySelector('input[type=image]');return button&&/^\d+$/.test(r.cells[1]?.textContent.trim()||'')?[{no:r.cells[1].textContent.trim(),name:r.cells[2]?.textContent.trim()||'',button}]:[];});
 function selectedNo(){const found=[];for(const e of document.querySelectorAll('td,th,label')){if(e.closest('#Ogrenci_listesi1_dgListe')||!/^okul no\s*:?$/i.test(e.textContent.trim()))continue;const r=e.closest('tr');if(!r)continue;const cells=Array.from(r.cells),i=cells.indexOf(e.closest('td,th'));for(const c of cells.slice(i+1))if(/^\d+$/.test(c.textContent.trim()))found.push(c.textContent.trim());}const values=Array.from(new Set(found));return values.length===1?values[0]:null;}
 const box=document.createElement('section');box.style.cssText='position:fixed;right:14px;bottom:14px;background:#fff;border:1px solid #a5b4fc;border-radius:10px;padding:12px;z-index:2147483501;max-width:350px;color:#173047;font:13px Arial';const status=document.createElement('p');status.textContent='Öğretmen Asistanı · Okuma kayıtlarını geri al';box.append(status);const start=document.createElement('button');start.textContent='Tüm sınıfın okuma kayıtlarını topla';box.append(start);const stop=document.createElement('button');stop.textContent='Durdur';box.append(stop);if(globalThis.OAPanelRoot){box.style.cssText='border-top:1px solid #b9ccd9;padding:12px 0;margin-top:10px';globalThis.OAPanelRoot.querySelector('main').append(box);}else document.body.append(box);
 const pace=OAPace.selector();start.before(pace.label);
 let active=false,stopped=false;
 const advance=OAActiveTask(step,()=>active&&!stopped,2000);
 async function step(){if(progressing||stopped)return;progressing=true;try{const state=(await rpc({kind:'read'})).state;active=!!state?.active;if(!active){if(state?.done)status.textContent=state.records.length+' öğrencinin okuma kaydı toplandı. JSON dosyasını bu panelden indirebilirsiniz.';return;}if(Date.now()>(state.pace?.endsAt||state.deadline))throw Error("Tarama süresi doldu.");if(state.context!==context())throw Error('Sınıf veya dönem değişti; tarama durduruldu.');status.textContent=state.index+' / '+state.queue.length+' öğrenci okundu. Not veya kitap kaydı değiştirilmiyor.';const target=state.queue[state.index];if(!target){state.active=false;state.done=true;await persist(state);status.textContent=state.records.length+' öğrenci toplandı. Uygulamada ekranı yeniden bulup al.';return;}if(state.pending){if(selectedNo()!==target.no){if(state.pending.doc===doc&&Date.now()-state.pending.at<15000)return;throw Error('Beklenen öğrencinin ekranı açılamadı. Otomatik tekrar yapılmadı.');}const table=document.querySelector('#dgListe');if(!table)throw Error('Kitap listesi bulunamadı.');const books=Array.from(table.rows).filter(r=>r.querySelector('input[type=checkbox]')?.checked).map(r=>r.cells[3]?.textContent.trim()).filter(Boolean);state.records.push({no:target.no,name:target.name,books});state.index++;state.pending=null;await persist(state);if(state.index>=state.queue.length){state.active=false;state.done=true;await persist(state);status.textContent=state.records.length+' öğrenci toplandı. Uygulamada ekranı yeniden bulup al.';return;}}
 if(stopped)return;const wait=OAPace.remaining(state.pace);if(wait){status.textContent+=' · Sıradaki öğrenci için bekleniyor.';return wait;}
 const next=state.queue[state.index],pupil=roster().find(p=>p.no===next.no);if(!pupil)throw Error('Öğrenci listesi değişti.');const navigation=OAPace.claimNavigation('reading');if(navigation)return navigation;OAPace.mark(state.pace);state.pending={doc,at:Date.now()};await persist(state);if(!stopped){OAPace.recordNavigation('reading');pupil.button.click();}
 }catch(e){active=false;const state=(await rpc({kind:'read'})).state;if(state){state.active=false;state.error=e.message;await persist(state);}status.textContent=e.message;}finally{progressing=false;}}
 start.onclick=async()=>{try{if(progressing||(await rpc({kind:'read'})).state?.active)throw Error('Tarama zaten sürüyor.');const current=(await OAWebExt.runtime.sendMessage({kind:'read',scope:'students'})).state;if(current?.active||current?.pending)throw Error('Önce öğrenci kitap aktarımını durdurup bekleyen işlemi kontrol edin.');const people=roster();if(!people.length||new Set(people.map(p=>p.no)).size!==people.length)throw Error('Öğrenci listesi geçersiz.');if(!confirm('Öğrenci ekranları sırayla açılıp okuma işaretleri yalnızca okunacak. Bu sırada e-Okul ekranını elle değiştirmeyin. Başlatılsın mı?'))return;stopped=false;await persist({active:true,pace:OAPace.schedule(pace.minutes(),people.length),deadline:Date.now()+1200000,done:false,context:context(),queue:people.map(({no,name})=>({no,name})),records:[],index:0,pending:null});await advance();}catch(e){status.textContent=e.message;}};
 const download=document.createElement('button');
 download.type='button';
 download.textContent='Toplanan okuma kayıtlarını indir';
 download.onclick=async()=>{
  try{
   const {state}=await rpc({kind:'read'});
   if(!state?.done||state.context!==context())throw Error('Bu sınıf için tamamlanmış tarama bulunamadı.');
   const url=URL.createObjectURL(new Blob([JSON.stringify(state.records)],{type:'application/json'}));
   const link=document.createElement('a');
   link.href=url;link.download='eokul-okuma-kayitlari.json';link.click();
   setTimeout(()=>URL.revokeObjectURL(url),1000);
  }catch(error){status.textContent=error.message;}
 };
 stop.after(download);
 stop.onclick=async()=>{stopped=true;advance.cancelPending();const state=(await rpc({kind:'read'})).state;if(state){state.active=false;await persist(state);}status.textContent='Tarama durduruldu. Toplanan kayıtlar korunuyor.';};
 void advance();
})();

