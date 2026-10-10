(() => {
 'use strict';
 let view=location.hash==='#oa-club'?'club':'class';
 const clubGroups={participation:{label:'Etkin katılım',open:['Kulüp çalışmalarına gösterdiğin ilgi çok değerli.'],next:['Yeni fikirlerini paylaşarak katkını sürdürmeni diliyorum.']},cooperation:{label:'İş birliği ve sorumluluk',open:['Kulüp çalışmalarında birlikte üretmek gelişimini destekler.'],next:['Aldığın görevleri özenle tamamlamaya ve arkadaşlarınla iş birliği yapmaya devam et.']},develop:{label:'Katılımını geliştirmesi gereken',open:['Kulüp çalışmalarında kendini ifade etmek için yeni fırsatlar bulabilirsin.'],next:['Küçük görevler üstlenerek etkinliklere katılımını artırabilirsin.']}};
 const C={get groups(){return view==='club'?clubGroups:RemarksCore.groups;},validate:RemarksCore.validate,suggestions(key,max){if(view==='class')return RemarksCore.suggestions(key,max);const g=clubGroups[key];if(!g)throw Error('Kulüp görüş grubunu seçin.');return g.open.flatMap(a=>g.next.map(b=>a+' '+b)).filter(t=>max<0||t.length<=max);}},norm=s=>String(s||'').replace(/\s+/g,' ').trim().toLocaleLowerCase('tr-TR');
 function tableInfo(){
  const found=[];
  for(const table of document.querySelectorAll('table')){
   const rows=[...table.rows].filter(r=>r.closest('table')===table);
   const header=rows.find(r=>{const a=[...r.cells].map(c=>norm(c.textContent));return a.includes('öğrenci no')&&a.includes('birinci dönem')&&a.includes('ikinci dönem');});
   if(!header)continue;const labels=[...header.cells].map(c=>norm(c.textContent)),no=labels.indexOf('öğrenci no'),name=labels.findIndex(t=>['ad soyad','adı soyadı','ad soyadı'].includes(t)),terms=[labels.indexOf('birinci dönem'),labels.indexOf('ikinci dönem')];
   const pupils=rows.filter(r=>r!==header&&/^\d+$/.test(r.cells[no]?.textContent.trim()||'')).map(r=>({no:r.cells[no].textContent.trim(),name:r.cells[name]?.textContent.trim()||'',fields:terms.map(i=>{const a=r.cells[i]?.querySelectorAll('textarea');return a?.length===1?a[0]:null;})}));
   const marker=table.id+' '+pupils.flatMap(p=>p.fields.map(f=>f?.id||f?.name||'')).join(' ');const isClub=/kul[uü]p|club/i.test(marker)||(/sosyal kulüp danışman görüşü bilgileri/i.test(document.body.textContent)&&!document.querySelector('#dgNotListesi'));
   if(pupils.length && (view==='club'?isClub:!isClub))found.push({table,pupils:pupils.sort((a,b)=>Number(a.no)-Number(b.no)||a.name.localeCompare(b.name,'tr'))});
  }
  if(found.length>1)throw Error('Birden fazla görüş tablosu var; sınıf öğretmeni ekranını tek olarak açın.');
  const info=found[0];if(info&&new Set(info.pupils.map(p=>p.no)).size!==info.pupils.length)throw Error('Öğrenci numaraları tek olarak eşleşmiyor.');return info;
 }
 if(!norm(document.body.textContent).includes('karne öğretmen görüşü') && !tableInfo())return;
 const host=document.createElement('div');host.id='eokul-remarks';host.style.cssText='position:fixed;right:14px;bottom:14px;width:440px;max-width:95vw;z-index:2147483647';
 const root=host.attachShadow({mode:'closed'});globalThis.OAPanelRoot=root;
 root.innerHTML=`<style>:host{all:initial}*{box-sizing:border-box}section{background:white;color:#173047;font:14px/1.45 system-ui;border:1px solid #b9ccd9;border-radius:12px;box-shadow:0 6px 30px #17304733}header{background:#173d56;color:white;padding:12px;border-radius:12px 12px 0 0;display:flex;justify-content:space-between}main{padding:12px;max-height:78vh;overflow:auto}button,input,select,textarea{font:inherit}button{cursor:pointer;border:1px solid #bacbd8;border-radius:6px;background:#eef4f8;color:#173047;padding:7px;margin:3px}button:disabled{opacity:.45}select,textarea{width:100%;margin:4px 0}textarea{min-height:75px}label{display:block;margin:6px 0}#cards{max-height:290px;overflow:auto}.card{padding:9px 0;border-bottom:1px solid #d5e0e8}.old{white-space:pre-wrap;font-size:12px;color:#617581}.counter{font-size:12px}#status{padding:9px;background:#edf5f6;white-space:pre-wrap}.primary{background:#007b78;color:white}footer{text-align:right;padding:4px 12px 8px;color:#71808b;font-size:11px}</style><section><header>Karne Görüşü Yardımcısı <button id="fold">−</button></header><main><p>Görüş grubunu siz belirlersiniz. Önerileri kontrol edip düzenledikten sonra kaydedebilirsiniz.</p><label>Dönem <select id="term"><option value="0">Birinci dönem</option><option value="1">İkinci dönem</option></select></label><label>Yöntem <select id="method"><option value="auto">Hazır görüşlerden öner</option><option value="manual">Kendi metnimi kullan</option></select></label><label id="groupLabel">Seçili öğrenciler için görüş grubu <select id="group"><option value="">Her öğrencinin kendi grubunu kullan</option></select></label><label id="manualLabel" hidden>Görüş metniniz <textarea id="manual"></textarea></label><button id="everyone">Tümünü seç</button><button id="none">Seçimi kaldır</button><button id="generate">Seçilenlere görüş hazırla</button><div id="cards"></div><label><input id="overwrite" type="checkbox"> Seçtiğim öğrencilerin mevcut görüşleri değiştirilebilir.</label><label><input id="confirm" type="checkbox"> Dönemi, öğrencileri ve yazılacak görüşleri kontrol ettim.</label><button id="save" class="primary">Seçili görüşleri kaydet</button><button id="verify">Sayfayı yenileyip bekleyen kaydı kontrol et</button><button id="report">Ekran / işlem raporu indir</button><p id="status" role="status"></p><small>Ekrandaki mevcut görüşler hazırlık sırasında değişmez. Kayıt sonucu doğrulanamazsa otomatik tekrar yapılmaz.</small></main><footer>by MBH</footer></section>`;
 document.body.append(host);const ui=id=>root.getElementById(id),doc=crypto.randomUUID();let state={draft:{},pending:null,log:[]},busy=false,notice='',info,tail=Promise.resolve();
 const hiddenStyle=document.createElement('style');hiddenStyle.textContent='[hidden]{display:none!important}';root.append(hiddenStyle);
 const opt=(value,text)=>{const o=document.createElement('option');o.value=value;o.textContent=text;return o;};
 function groups(){ui('group').replaceChildren(opt('','Her öğrencinin kendi grubunu kullan'));for(const [key,g]of Object.entries(C.groups))ui('group').append(opt(key,g.label));}groups();
 const mode=document.createElement('select');mode.append(opt('class','Sınıf Öğretmeni Karne Görüşü'),opt('club','Sosyal Kulüp Danışman Görüşü'));mode.value=view;ui('term').parentElement.before(mode);mode.onchange=runMode;
 async function runMode(){if(busy||state.pending){mode.value=view;alert('Önce bekleyen kaydı kontrol edin.');return;}await persist();view=mode.value;location.hash=view==='club'?'oa-club':'oa-class';groups();state=(await rpc({kind:'read'})).state||{draft:{},pending:null,log:[]};if(!state.pending)state.context=context();draw();if(!state.pending)autoList();}
 const context=()=>JSON.stringify([view,location.pathname,[...document.querySelectorAll('select')].map(s=>[s.id||s.name,s.value]),(tableInfo()?.pupils||[]).map(p=>p.no)]);
 const key=p=>`${ui('term').value}:${p.no}`;
 const editable=e=>!!e&&!e.disabled&&!e.readOnly&&!!e.getClientRects().length;
 const rpc=async(message)=>{const r=await OAWebExt.runtime.sendMessage({...message,scope:view==='club'?'remarks-club':'remarks'});if(!r||r.error)throw Error(r?.error||'Eklenti bağlantısı kesildi.');return r;};
 const persist=()=>{const snapshot=structuredClone(state);tail=tail.catch(()=>{}).then(()=>rpc({kind:'write',state:snapshot}));return tail;};
 function status(){if(ui('gradeSuggestions'))ui('gradeSuggestions').hidden=view!=='class';if(ui('gradeRead'))ui('gradeRead').disabled=busy||!!state.pending;ui('status').textContent=notice;const locked=!!state.pending||busy;for(const id of ['term','method','group','manual','everyone','none','generate','overwrite','confirm','save'])ui(id).disabled=locked;ui('verify').disabled=!state.pending;for(const e of ui('cards').querySelectorAll('input,textarea,select'))e.disabled=locked||e.dataset.locked==='true';}
 function dirty(){ui('confirm').checked=false;notice='Önizleme değişti; kaydetmeden önce kontrol edip onaylayın.';void persist().catch(e=>{notice=e.message;status();});status();}
 function draw(){
  info=tableInfo();ui('cards').replaceChildren();
  if(!info){notice=view==='club'&&document.body.textContent.includes('atandığınız kulüp bulunmamaktadır')?'e-Okul’da danışmanı olduğunuz bir kulüp ataması görünmüyor. Atama yapıldığında kulüp öğrencileri otomatik listelenecek.':'Öğrenci listesi bekleniyor. Kulüp görüşleri için e-Okul’da atanmış kulübünüz bulunmalıdır.';status();return;}
  const t=Number(ui('term').value);
  for(const p of info.pupils){const field=p.fields[t],enabled=editable(field),d=state.draft[key(p)] ||= {selected:false,group:'',text:''};
   const card=document.createElement('div');card.className='card';const label=document.createElement('label'),check=document.createElement('input');check.type='checkbox';check.checked=d.selected;check.dataset.locked=String(!enabled);label.append(check,` ${p.no} · ${p.name}${enabled?'':' (alan kapalı)'}`);card.append(label);
   const old=document.createElement('div');old.className='old';old.textContent=`Mevcut: ${field?.value||'(boş)'}`;card.append(old);
   const group=document.createElement('select');group.append(opt('','Görüş grubunu seçin'));for(const [k,g]of Object.entries(C.groups))group.append(opt(k,g.label));group.value=d.group;group.dataset.locked=String(!enabled);card.append(group);
   const text=document.createElement('textarea');text.value=d.text;text.placeholder='Hazırlanan görüş burada görünecek; düzenleyebilirsiniz.';text.dataset.locked=String(!enabled);card.append(text);
   const counter=document.createElement('div');counter.className='counter';const updateCount=()=>counter.textContent=`${text.value.length} karakter${field?.maxLength>=0?' / '+field.maxLength:' · ekran sınırı belirtilmemiş'}`;updateCount();card.append(counter);const erase=document.createElement('button');erase.textContent='Kaydedilen görüşü sil';erase.type='button';erase.disabled=!enabled||busy||!!state.pending;erase.onclick=()=>void removeSaved([p]).catch(e=>{notice=e.message;status();});card.append(erase);
   const gradeHint=gradeHints.get(key(p));if(gradeHint){const hint=document.createElement('div');hint.className='old';hint.textContent=gradeHint;card.append(hint);}
   check.onchange=()=>{d.selected=check.checked;dirty();};group.onchange=()=>{d.group=group.value;d.manualGroup=true;dirty();};text.oninput=()=>{d.text=text.value;d.manualGroup=true;d.selected=true;check.checked=true;updateCount();dirty();};ui('cards').append(card);
  }status();
 }
 function saveButton(){
  const candidates=[...document.querySelectorAll('button,a,input[type=submit],input[type=button],input[type=image],[onclick]')].filter(e=>e.getClientRects().length&&!e.disabled&&e.getAttribute('aria-disabled')!=='true'&&(/\bAlanKontrolveKayit\s*\(/.test(e.getAttribute('onclick')||'') || [e.textContent,e.value,e.title,e.getAttribute('aria-label'),e.getAttribute('alt')].some(t=>norm(t)==='kaydet')));
  const unique=candidates.filter(e=>!candidates.some(other=>other!==e&&other.contains(e)));
  if(unique.length!==1)throw Error('Kaydet düğmesi tek olarak bulunamadı. Ekran raporunu indirip paylaşın.');return unique[0];
 }
 function snapshot(){return tableInfo().pupils.flatMap(p=>p.fields.flatMap((e,t)=>e?[{no:p.no,term:t,value:e.value}]:[]));}
 function selectAvailableTerm(){if(!info)return;const first=[0,1].find(t=>info.pupils.some(p=>editable(p.fields[t])));if(first!==undefined)ui('term').value=String(first);for(const o of ui('term').options)o.disabled=!info.pupils.some(p=>editable(p.fields[Number(o.value)]));}
 async function watch(){
  if(state.pending){await verify();return;}
  if(busy)return;const next=tableInfo();if(next?.table!==info?.table){
   const ctx=context();if(ctx!==state.context)state={draft:{},pending:null,log:state.log||[],context:ctx};info=next;selectAvailableTerm();ui('confirm').checked=false;ui('overwrite').checked=false;notice='Öğrencileri ve uygun görüş gruplarını seçin.';draw();await persist();
  }
 }
 async function verify(){
  const pending=state.pending;if(!pending)return;
  if(pending.doc===doc){if(Date.now()-pending.at>45000){notice='Kayıt sonucu henüz doğrulanamadı. Otomatik tekrar yapılmadı. Sayfayı yenileyip bekleyen kaydı kontrol et düğmesini kullanın.';status();}return;}
  if(context()!==pending.context){notice='Sınıf veya dönem değişti. Bekleyen kaydı kontrol etmek için önceki sınıfa dönün.';status();return;}
  const actual=snapshot();const mismatch=pending.expected.filter(w=>!actual.some(a=>a.no===w.no&&a.term===w.term&&a.value===w.value));
  if(mismatch.length){notice=`Kayıt doğrulanamadı: ${mismatch.length} alan beklenen metinle eşleşmiyor. Ekran / işlem raporunu paylaşın. Otomatik tekrar yapılmadı.`;status();return;}
  await globalThis.OAHistory?.({id:'remarks-'+pending.doc,kind:view==='club'?'Sosyal Kulüp Danışman Görüşü':'Karne Görüşü',classId:view==='class'?'5/D':document.querySelector('#ddlSosyalKulup')?.selectedOptions[0]?.textContent||'Kulüp',status:'Doğrulandı',note:pending.changes.length+' görüş '+(pending.changes.every(c=>c.after==='')?'silindi':'kaydedildi')});state.log.push({at:new Date().toISOString(),term:pending.term,count:pending.changes.length,status:'yeniden yüklenerek doğrulandı'});state.pending=null;await persist();notice=`${pending.changes.length} öğrencinin görüşü kaydedildi ve yeniden yüklenerek doğrulandı.`;draw();
 }
 const run=fn=>async()=>{try{await fn();}catch(e){notice=e.message;}status();};
 ui('method').onchange=()=>{ui('manualLabel').hidden=ui('method').value!=='manual';ui('groupLabel').hidden=ui('method').value==='manual';dirty();};
 ui('term').onchange=()=>{ui('overwrite').checked=false;ui('confirm').checked=false;draw();};
 ui('overwrite').onchange=()=>{ui('confirm').checked=false;};
 for(const [id,value]of [['everyone',true],['none',false]])ui(id).onclick=run(async()=>{for(const p of info?.pupils||[]){if(editable(p.fields[Number(ui('term').value)]))state.draft[key(p)].selected=value;}dirty();draw();});
 ui('generate').onclick=run(async()=>{
  if(state.pending)throw Error('Önce bekleyen kaydı kontrol edin.');if(!info)throw Error('Önce öğrencileri listeleyin.');const updates=[],used=new Map();
  for(const p of info.pupils){const d=state.draft[key(p)],field=p.fields[Number(ui('term').value)];if(!d?.selected||!editable(field))continue;
   let text,group=d.group;if(ui('method').value==='manual')text=C.validate(ui('manual').value,field.maxLength);else{group=ui('group').value||d.group;const available=C.suggestions(group,field.maxLength);if(!available.length)throw Error(`${p.no}: bu alanın karakter sınırına uyan öneri yok; kısa bir metin yazın.`);const unseen=available.filter(t=>!used.get(group)?.has(t)),pool=unseen.length?unseen:available;text=pool[Math.floor(Math.random()*pool.length)];if(!used.has(group))used.set(group,new Set());used.get(group).add(text);}updates.push({d,text,group});
  }
  if(!updates.length)throw Error('Görüş hazırlanacak öğrencileri seçin.');for(const {d,text,group}of updates){d.text=text;d.group=group;if(ui('group').value)d.manualGroup=true;}ui('confirm').checked=false;await persist();notice=`${updates.length} öğrenci için görüş hazır. Metinleri ve dönemi kontrol edip onaylayın.`;draw();
 });
 ui('save').onclick=run(async()=>{
  if(state.pending||busy)throw Error('Bekleyen işlem var.');if(!ui('confirm').checked)throw Error('Önce görüşleri kontrol edip onaylayın.');if(context()!==state.context)throw Error('Sınıf veya dönem değişti. Sayfayı yenileyip listeyi yeniden hazırlayın.');
  const current=tableInfo(),t=Number(ui('term').value),changes=[];
  for(const p of current.pupils){const d=state.draft[key(p)];if(!d?.selected)continue;const field=p.fields[t];if(!editable(field))throw Error(`${p.no}: bu dönem alanı düzenlenemiyor.`);const text=C.validate(d.text,field.maxLength);if(text===field.value)continue;if(field.value.trim()&&!ui('overwrite').checked)throw Error(`${p.no}: mevcut görüş var. Değiştirmek istiyorsanız mevcut görüş iznini işaretleyin.`);changes.push({no:p.no,term:t,before:field.value,after:text});}
  if(!changes.length)throw Error('Kaydedilecek yeni görüş yok.');const save=saveButton(),before=snapshot(),expected=before.map(r=>({...r,value:changes.find(c=>c.no===r.no&&c.term===r.term)?.after??r.value}));
  busy=true;status();state.pending={doc,at:Date.now(),context:context(),term:t,changes,expected};await persist();
  if(context()!==state.pending.context || snapshot().some(r=>!before.some(b=>b.no===r.no&&b.term===r.term&&b.value===r.value))){state.pending=null;await persist();busy=false;throw Error('Kayıt öncesinde ekran değişti. Yeniden kontrol edin.');}
  const setter=Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,'value').set;
  for(const c of changes){const field=current.pupils.find(p=>p.no===c.no).fields[t];setter.call(field,c.after);field.dispatchEvent(new Event('input',{bubbles:true}));field.dispatchEvent(new Event('change',{bubbles:true}));}
  notice='Görüşler gönderiliyor; sayfa geri geldiğinde kayıtlar doğrulanacak.';status();save.click();busy=false;
 });
 async function removeSaved(pupils){
  if(busy||state.pending)throw Error('Önce bekleyen işlemi kontrol edin.');const t=Number(ui('term').value),current=tableInfo();if(!current||context()!==state.context)throw Error('Öğrenci listesi değişti. Yeniden açın.');
  const changes=pupils.filter(p=>editable(p.fields[t])&&p.fields[t].value.trim()).map(p=>({no:p.no,term:t,before:p.fields[t].value,after:''}));if(!changes.length)throw Error('Silinecek kayıtlı görüş bulunamadı.');
  if(!confirm((view==='club'?'Sosyal Kulüp Danışman':'Karne')+' görüşleri: '+(t+1)+'. dönem, '+changes.length+' öğrenci.\n'+changes.map(c=>c.no+' · '+current.pupils.find(p=>p.no===c.no).name).join('\n')+'\nKayıtlı görüşler e-Okul’dan silinsin mi?'))return;
  const save=saveButton(),before=snapshot(),expected=before.map(r=>({...r,value:changes.some(c=>c.no===r.no&&c.term===r.term)?'':r.value}));busy=true;status();
  try{state.pending={doc,at:Date.now(),context:context(),term:t,changes,expected};await persist();if(context()!==state.pending.context||JSON.stringify(snapshot())!==JSON.stringify(before)){state.pending=null;await persist();throw Error('Ekran değişti; silme başlamadı.');}
  const setter=Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,'value').set;for(const c of changes){const f=current.pupils.find(p=>p.no===c.no).fields[t];setter.call(f,'');f.dispatchEvent(new Event('input',{bubbles:true}));f.dispatchEvent(new Event('change',{bubbles:true}));delete state.draft[t+':'+c.no];}await persist();notice='Silme gönderiliyor; yeniden yüklenen kayıtlar kontrol edilecek.';status();save.click();}finally{busy=false;status();}
 }
 const eraseSelected=document.createElement('button');eraseSelected.textContent='Seçilenlerin kayıtlı görüşlerini sil';eraseSelected.onclick=run(async()=>removeSaved((info?.pupils||[]).filter(p=>state.draft[key(p)]?.selected)));const eraseAll=document.createElement('button');eraseAll.textContent='Bu dönemdeki tüm kayıtlı görüşleri sil';eraseAll.onclick=run(async()=>removeSaved(info?.pupils||[]));ui('save').after(eraseSelected,eraseAll);
 function autoList(){
  const loaded=tableInfo();const cls=document.querySelector('#ddlSinifiSubesi');if(view==='class'){if(!cls)return;const target=[...cls.options].find(o=>/5\.\s*Sınıf\s*\/\s*D\s*Şubesi/i.test(o.textContent));if(!target)return;if(cls.value===target.value&&loaded)return;cls.value=target.value;}
  const button=document.querySelector(view==='club'?'#btnListeleKulup':'#btnListele');if(!button||button.disabled)return;if(view==='club'){const club=document.querySelector('#ddlSosyalKulup');if(!club)return;const choices=[...club.options].filter(o=>o.value&&o.value!=='-1'&&o.value!=='0');if(choices.length===1)club.value=choices[0].value;if(!club.value||club.value==='-1'||club.value==='0')return;if(loaded)return;}
  const k='oa:auto-remarks:'+view+':'+location.pathname;try{const last=Number(sessionStorage.getItem(k));if(Date.now()-last<3000)return;sessionStorage.setItem(k,String(Date.now()));}catch{return;}button.click();
 }
 ui('verify').onclick=run(async()=>{if(state.pending){await persist();location.reload();}});
 ui('fold').onclick=()=>{root.querySelector('main').hidden=!root.querySelector('main').hidden;};
 ui('report').onclick=()=>{
  const describe=e=>({tag:e.tagName.toLowerCase(),id:e.id,name:e.name||null,type:e.type||null,maxLength:e.maxLength??null,disabled:!!e.disabled,readOnly:!!e.readOnly,functions:[...(e.getAttribute('onclick')||'').matchAll(/([A-Za-z_$][\w$]*)\s*\(/g)].map(m=>m[1])});
  const data={version:1,kind:'remarks',path:location.pathname,status:notice,table:info?{id:info.table.id,rowCount:info.pupils.length,fields:info.pupils.slice(0,2).map(p=>p.fields.map(e=>e?describe(e):null))}:null,controls:[...document.querySelectorAll('button,input[type=submit],input[type=button],a[onclick],[onclick],select')].filter(e=>e.getClientRects().length).map(describe),pending:state.pending?{term:state.pending.term,count:state.pending.changes.length,ageMs:Date.now()-state.pending.at}:null,log:state.log};
  const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'})),a=document.createElement('a');a.href=url;a.download='eokul-karne-ekran-raporu.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
 };
 const importLabel=document.createElement('label');importLabel.textContent='Öğretmen Asistanı görüş listesini aç';const importFile=document.createElement('input');importFile.type='file';importFile.accept='.json,application/json';importLabel.append(importFile);ui('cards').before(importLabel);
 importFile.onchange=run(async()=>{
  const file=importFile.files?.[0];importFile.value='';if(!file)return;if(busy||state.pending)throw Error('Önce bekleyen işlemi kontrol edin.');if(file.size>250000)throw Error('Görüş listesi çok büyük.');
  if(view==='club')throw Error('Bu dosya sınıf öğretmeni görüşlerine aittir; kulüp görüşleri ayrı hazırlanır.');const packet=JSON.parse(await file.text());if(!packet||packet.version!==1||packet.source!=='ogretmen-asistani'||packet.kind!=='report-remarks'||!/^\d{1,2}-[a-z]$/.test(packet.class_id)||![1,2].includes(packet.term)||!/^\d{4}[–-]\d{4}$/.test(packet.year)||!Array.isArray(packet.records)||!packet.records.length||packet.records.length>300)throw Error('Geçerli bir karne görüşü listesi seçin.');
  const chosen=[...document.querySelectorAll('select')].map(s=>s.selectedOptions[0]?.textContent||'');const classes=chosen.map(t=>t.match(/(\d+)\.\s*Sınıf\s*\/\s*([A-ZÇĞİÖŞÜ])\s*Şubesi/i)).filter(Boolean);if(classes.length!==1||classes[0][1]+'-'+classes[0][2].toLocaleLowerCase('tr-TR')!==packet.class_id)throw Error('Liste ve e-Okul sınıfı uyuşmuyor.');
  const years=chosen.map(t=>t.match(/(\d{4})-(\d{4})\s+(II|I)\.\s*Dönem/)).filter(Boolean);if(years.length!==1||years[0][1]+years[0][2]!==packet.year.replace(/\D/g,'')||Number(years[0][3]==='II'?2:1)!==packet.term)throw Error('Öğretim yılı veya dönem uyuşmuyor.');
  const current=tableInfo();if(!current)throw Error('Önce öğrencileri listeleyin.');const t=packet.term-1,updates=[],seen=new Set();
  for(const row of packet.records){if(!row||!/^\d+$/.test(String(row.student_no))||typeof row.text!=='string'||row.text.length>2000)throw Error('Öğrenci numarası veya görüş geçersiz.');const no=String(row.student_no).replace(/^0+(?=\d)/,'');if(seen.has(no))throw Error('Yinelenen öğrenci numarası.');seen.add(no);const pupil=current.pupils.find(p=>p.no.replace(/^0+(?=\d)/,'')===no);if(!pupil||!editable(pupil.fields[t]))throw Error(no+': öğrenci veya açık dönem alanı bulunamadı.');updates.push({pupil,text:C.validate(row.text,pupil.fields[t].maxLength)});}
  if(Object.values(state.draft).some(d=>d.text)&&!confirm('Paneldeki mevcut taslak seçimler değiştirilecek. Gönderilen görüş listesi açılsın mı?'))return;
  ui('term').value=String(t);for(const d of Object.values(state.draft))d.selected=false;for(const u of updates)state.draft[`${t}:${u.pupil.no}`]={selected:true,group:'',text:u.text};state.context=context();ui('overwrite').checked=false;ui('confirm').checked=false;await persist();notice=`${updates.length} görüş taslağı açıldı. Metinleri kontrol edip onaylayın. e-Okul kayıtları henüz değiştirilmedi.`;draw();
 });


 const gradeHints=new Map();let gradeAbort=null;
 const gradePanel=document.createElement('details');gradePanel.id='gradeSuggestions';
 gradePanel.innerHTML=`<summary>✨ Notlara göre görüş grubu öner</summary><p>Tüm derslerin yazılı ve ders içi katılım notlarını ayrı değerlendirir. Boş notlar sıfır sayılmaz. Bu hesap resmî ağırlıklı dönem ortalaması değildir.</p><div id="gradeBands"></div><label><input id="gradeCompare" type="checkbox" checked> Yazılı ve katılım arasındaki farkı da değerlendir</label><label>Güçlü not eşiği <input id="gradeHigh" type="number" min="1" max="100" value="75"></label><label>Destek eşiği <input id="gradeLow" type="number" min="0" max="99" value="60"></label><label><input id="gradeKeep" type="checkbox" checked> Elle seçtiğim grupları ve metinleri koru</label><button id="gradeRead" type="button">Notları oku ve grupları öner</button><button id="gradeStop" type="button" disabled>Durdur</button><p>Öneriler öğrenci kartlarına gelir. Grubu değiştirebilir, görüşleri hazırlayıp kontrol ettikten sonra kaydedebilirsiniz. Notlar yalnız bu sayfada değerlendirilir.</p>`;
 ui('groupLabel').before(gradePanel);
 let gradeConfig=RemarksGrades.settings();
 function renderGradeBands(){ui('gradeBands').replaceChildren();for(let i=0;i<5;i++){const row=document.createElement('label');row.append(`${i?gradeConfig.bounds[i-1]:0} – `);if(i<4){const bound=document.createElement('input');bound.type='number';bound.min='1';bound.max='99';bound.value=gradeConfig.bounds[i];bound.dataset.bound=String(i);bound.style.width='65px';row.append(bound);}else row.append('100');row.append(i<4?' altındaki puanlar':' dahil');const select=document.createElement('select');select.dataset.band=String(i);for(const [k,g] of Object.entries(RemarksCore.groups))if(!['conduct','participation','examSupport'].includes(k))select.append(opt(k,g.label));select.value=gradeConfig.groups[i];row.append(select);ui('gradeBands').append(row);}}
 renderGradeBands();
 function gradeSettings(){return RemarksGrades.settings({bounds:[...ui('gradeBands').querySelectorAll('[data-bound]')].map(e=>Number(e.value)),groups:[...ui('gradeBands').querySelectorAll('[data-band]')].map(e=>e.value),compare:ui('gradeCompare').checked,high:Number(ui('gradeHigh').value),low:Number(ui('gradeLow').value)});}
 gradePanel.addEventListener('change',()=>{try{gradeConfig=gradeSettings();void OAWebExt.storage.local.set({'oa:remarks-grade-settings':gradeConfig});}catch(e){notice=e.message;status();}});
 ui('gradeStop').onclick=()=>gradeAbort?.abort();
 ui('gradeRead').onclick=run(async()=>{
  if(view!=='class'||busy||state.pending)throw Error('Önce sınıf öğretmeni görüş ekranını ve öğrenci listesini açın.');
  if(!info)throw Error('Önce öğrencileri listeleyin.');const config=gradeSettings(),ctx=context(),term=Number(ui('term').value)+1;
  const cls=document.querySelector('#ddlSinifiSubesi'),year=document.querySelector('select[id*=ddlHizliOgretimYili]');
  if(!cls||!year)throw Error('Sınıf veya öğretim yılı okunamadı.');
  const pupils=[...info.pupils];gradeAbort=new AbortController();busy=true;ui('gradeRead').disabled=true;ui('gradeStop').disabled=false;
  for(const e of gradePanel.querySelectorAll('input,select'))e.disabled=true;
  let assigned=0,missing=0,kept=0,processed=0;
  try{
   notice='Öğrencilerin yetkili not defteri bağlantıları okunuyor…';status();
   const records=await RemarksGradesReader.list(cls.selectedOptions[0].textContent,year.selectedOptions[0].textContent,gradeAbort.signal);
   for(const p of pupils){
    if(gradeAbort.signal.aborted)throw new DOMException('Durduruldu','AbortError');if(context()!==ctx)throw Error('Sınıf veya dönem değişti; okuma durduruldu.');
    const d=state.draft[key(p)];if(!editable(p.fields[term-1])){processed++;continue;}
    if(ui('gradeKeep').checked&&(d.manualGroup||d.text||d.group&&!d.autoGroup)){kept++;processed++;continue;}
    notice=`Notlar okunuyor: ${processed+1} / ${pupils.length} · Önerilen: ${assigned}`;status();
    const matches=records.filter(r=>r.no===p.no&&norm(r.name)===norm(p.name));
    if(matches.length!==1){missing++;gradeHints.set(key(p),'Not defteri tek olarak eşleşmedi; grubu elle seçin.');processed++;continue;}
    try{
     const courses=await RemarksGradesReader.read(matches[0],term,gradeAbort.signal);if(context()!==ctx)throw Error('Sınıf veya dönem değişti; okuma durduruldu.');
     const suggestion=RemarksGrades.suggest(courses,config);
     const format=n=>n===null?'eksik':n.toFixed(1);
     gradeHints.set(key(p),`Yazılı: ${format(suggestion.written)} · Katılım: ${format(suggestion.participation)} · Öneri puanı: ${format(suggestion.combined)}. ${suggestion.reason}`);
     if(suggestion.group){d.group=suggestion.group;d.autoGroup=true;d.manualGroup=false;assigned++;}else{if(d.autoGroup){d.group='';d.autoGroup=false;}missing++;}
    }catch(e){if(e.name==='AbortError'||/oturum|Sınıf veya dönem/.test(e.message))throw e;missing++;gradeHints.set(key(p),'Notlar okunamadı; grubu elle seçin.');}
    processed++;
   }
   notice=`${assigned} öğrenciye grup önerildi. ${kept} elle seçilmiş taslak korundu. ${missing} öğrenci için not eksik veya okunamadı; grubu elle seçebilirsiniz.`;
  }catch(e){notice=e.name==='AbortError'?`Okuma durduruldu. ${assigned} grup önerisi hazır.`:e.message;}
  finally{busy=false;gradeAbort=null;ui('gradeRead').disabled=false;ui('gradeStop').disabled=true;for(const e of gradePanel.querySelectorAll('input,select'))e.disabled=false;ui('confirm').checked=false;await persist();draw();}
 });
 void OAWebExt.storage.local.get('oa:remarks-grade-settings').then(result=>{if(result['oa:remarks-grade-settings']){gradeConfig=RemarksGrades.settings(result['oa:remarks-grade-settings']);renderGradeBands();ui('gradeCompare').checked=gradeConfig.compare;ui('gradeHigh').value=gradeConfig.high;ui('gradeLow').value=gradeConfig.low;}}).catch(()=>{});

 (async()=>{try{const saved=(await rpc({kind:'read'})).state;if(saved)state=saved;const ctx=context();if(state.context!==ctx&&!state.pending)state={draft:{},pending:null,log:state.log||[],context:ctx};info=tableInfo();selectAvailableTerm();notice='Öğrencileri ve uygun görüş gruplarını seçin.';draw();await verify();if(!state.pending)autoList();setInterval(()=>void watch().catch(e=>{notice=e.message;status();}),1500);}catch(e){notice=e.message;status();}})();
})();

