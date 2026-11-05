(() => {
 'use strict';
 const $=id=>document.getElementById(id), norm=BookCore.norm;
 if (!$('Ogrenci_listesi1_dgListe') || !$('ddlSinifiSubesi')) return;
 const docId=crypto.randomUUID();
 const roster=()=>[...$('Ogrenci_listesi1_dgListe').rows].flatMap(r=>{
   const button=r.querySelector('input[type=image]');
   return button && r.cells.length>=3 ? [{no:r.cells[1].textContent.trim(),name:r.cells[2].textContent.trim(),button}] : [];
 });
 const books=()=>[...($('dgListe')?.rows || [])].flatMap(r=>{
   const box=r.querySelector('input[type=checkbox]');
   return box && r.cells.length>=5 ? [{title:r.cells[3].textContent.trim(),box}] : [];
 });
 function selectedNo(){
   const values=[];
   for(const e of document.querySelectorAll('td,th,label')){
     if(e.closest('#Ogrenci_listesi1_dgListe') || !/^okul no\s*:?$/i.test(e.textContent.trim())) continue;
     const row=e.closest('tr'); if(!row) continue;
     const cells=[...row.cells], index=cells.indexOf(e.closest('td,th'));
     for(const cell of cells.slice(index+1)) { const t=cell.textContent.trim();if(/^\d+$/.test(t)) values.push(t); }
   }
   return [...new Set(values)].length===1 ? values[0] : null;
 }
 const context=()=>JSON.stringify([location.pathname,$('ddlSinifiSubesi').value,$('OKLMenu1_ddlHizliOgretimYili')?.value,roster().map(r=>r.no)]);
 const saveButton=()=>{
   const all=[...document.querySelectorAll('[onclick]')].filter(e=>/\bAlanKontrolveKayit\s*\(/.test(e.getAttribute('onclick')) && e.getClientRects().length && !e.disabled);
   if(all.length!==1) throw Error('Kaydet düğmesi tek olarak bulunamadı.'); return all[0];
 };
 const host=document.createElement('div');host.id='eokul-students';host.style.cssText='position:fixed;right:14px;bottom:14px;width:370px;max-width:94vw;z-index:2147483647';
 const root=host.attachShadow({mode:'closed'});globalThis.OAPanelRoot=root;
 root.innerHTML=`<style>:host{all:initial}*{box-sizing:border-box}section{font:14px/1.5 system-ui;color:#173047;background:white;border:1px solid #b9ccd9;border-radius:12px;box-shadow:0 6px 30px #17304733}header{padding:12px;background:#173d56;color:white;border-radius:12px 12px 0 0;display:flex;justify-content:space-between}main{padding:12px;max-height:70vh;overflow:auto}button,select,textarea{font:inherit}button{cursor:pointer;padding:8px;border:1px solid #bacbd8;border-radius:6px;background:#eef4f8;color:#173047;margin:3px}button:disabled{opacity:.4}select,textarea{width:100%}textarea{height:95px}#people{max-height:130px;overflow:auto}label{display:block;margin:5px 0}#status{background:#edf5f6;padding:8px;white-space:pre-wrap}details{margin:10px 0}ol{max-height:100px;overflow:auto;padding-left:22px}</style><section><header>Öğrenci Okuma Yardımcısı <button id="fold">−</button></header><main><p>Seçili sınıfın öğrencilerine okudukları kitapları ekler.</p><details open><summary>Kitap seç → öğrencileri seç</summary><select id="book"></select><button id="everyone">Tüm öğrencileri seç</button><button id="none">Seçimi temizle</button><div id="people"></div><button id="prepare">Seçtiklerimi listeye al</button></details><details>
  <summary>Yerel dosyadan öğrenci–kitap listesi</summary>
  <p>Excel dosyasının ilk sayfasında Okul No ve Kitap Adı sütunları olmalı. Eski okuma JSON dosyaları da açılabilir.</p>
  <input id="assistantFile" type="file" accept=".xlsx,.json">
  <button id="assistantImport">Dosyadan listeyi hazırla</button>
</details><details><summary>Excel’den öğrenci–kitap listesi yapıştır</summary><p>İki sütunu kopyalayın: <b>Okul No</b> ve <b>Kitap Adı</b>. Her satıra bir kitap. Aynı öğrenci birden fazla satırda olabilir.</p><textarea id="mapping" placeholder="Okul No&#9;Kitap Adı"></textarea><button id="import">Listeyi hazırla</button></details><p id="status"></p><ol id="preview"></ol><label><input type="checkbox" id="confirm"> Sınıfı ve listedeki öğrenci–kitap eşleşmelerini kontrol ettim.</label><button id="one">Bir öğrenciyi dene</button><button id="all">Kalanları kaydet</button><button id="stop">Durdur</button><button id="report">İşlem raporu indir</button><p><small>Liste dışındaki işaretler korunur. Belirsiz kayıt yeniden gönderilmez. Çalışırken bu sayfada elle değişiklik yapmayın.</small></p></main></section>`;
 document.body.append(host);const ui=id=>root.getElementById(id);
 const hiddenStyle=document.createElement('style');hiddenStyle.textContent='[hidden]{display:none!important}';root.append(hiddenStyle);
 const manualPanel=root.querySelector('main > details');
const assistantPanel=manualPanel.nextElementSibling;
const excelPanel=assistantPanel.nextElementSibling;
 const methodLabel=document.createElement('label');methodLabel.innerHTML='Liste hazırlama yöntemi <select id="method"><option value="random">Rastgele kitap önerisi</option><option value="manual">Elle kitap seç</option><option value="excel">Excel listesini yapıştır</option></select>';manualPanel.before(methodLabel);
 const peoplePanel=document.createElement('details');peoplePanel.open=true;peoplePanel.innerHTML='<summary>Öğrencileri işaretle (isteğe bağlı)</summary>';for(const id of ['everyone','none','people'])peoplePanel.append(ui(id));manualPanel.after(peoplePanel);
 const credit=document.createElement('footer');credit.textContent='by MBH';credit.style.cssText='text-align:right;padding:4px 12px 8px;color:#71808b;font:11px system-ui';root.querySelector('section').append(credit);
 const operations=document.createElement('div');
 operations.innerHTML=`<label>İşlem <select id="operation"><option value="add">Okunan kitap ekle</option><option value="remove">Okundu işaretlerini sil</option></select></label><div id="removePanel" hidden><p>Yalnızca önizlemedeki öğrenci–kitap işaretleri kaldırılır. Kitaplar sınıf kitaplığından silinmez.</p><label>Silme listesi kimler için? <select id="removeScope"><option value="current">Açık öğrenci</option><option value="selected">Aşağıda işaretlediğim öğrenciler</option><option value="all">Son ekleme listesindeki tüm öğrenciler</option></select></label><button id="lastAdded">Son ekleme listesini getir</button><label>Önceki işlem raporundan liste al <input id="removeFile" type="file" accept=".json"></label><p><small>İstersen aşağıdan bir kitap ve öğrencileri seçerek veya Excel eşleşmelerini yapıştırarak da silme listesi hazırlayabilirsin. Eski raporlardaki kitaplar önceden işaretli kayıtlar içerebilir; önizlemeyi kontrol et.</small></p></div>`;
 root.querySelector('main').prepend(operations);
 ui('operation').append(new Option('Tüm okuma kayıtlarını temizle','clear'));
 const clearPanel=document.createElement('div');clearPanel.id='clearPanel';clearPanel.hidden=true;clearPanel.innerHTML='<p><b>Seçilen öğrencilerin tüm kitap okuma işaretleri kaldırılacak.</b> Elle veya başka araçla girilmiş kayıtlar da dahildir. Sınıf kitaplığındaki kitaplar kalır.</p><label>Kimler temizlensin? <select id="clearScope"><option value="all">Sınıftaki tüm öğrenciler</option><option value="current">Yalnızca açık öğrenci</option><option value="selected">Aşağıda işaretlediğim öğrenciler</option></select></label>';operations.append(clearPanel);
 const randomPanel=document.createElement('details');randomPanel.open=true;
 randomPanel.innerHTML=`<summary>Rastgele kitap önerisi</summary><label>Öğrenci başına kitap sayısı <input id="amount" type="number" min="1" max="200" step="1" value="10" style="width:70px"></label><label>Kimler için? <select id="scope"><option value="current">Açık öğrenci (yoksa ilk öğrenci)</option><option value="selected">İşaretlediğim öğrenciler</option><option value="all" selected>Sınıftaki tüm öğrenciler</option></select></label><button id="suggest" type="button">Önerileri hazırla</button><p><small>Sınıf kitaplığından tekrarsız seçilir. Mevcut işaretler korunur; seçilen sayı toplam için alt sınırdır. Kaydetmeden önce öğrencinin gerçekten okuduğu kitapları kontrol edin. Önizlemede istemediklerinizi kaldırabilirsiniz.</small></p>`;
 root.querySelector('main > details').before(randomPanel);
 const reloadBooks=document.createElement('button');reloadBooks.id='loadBooks';reloadBooks.textContent='Kitapları getir';randomPanel.before(reloadBooks);
 const autoHint=document.createElement('p');autoHint.textContent='Tüm sınıf seçiliyken öğrenci işaretlemeniz gerekmez. Önerileri hazırlayıp onaylayın; başlattığınızda öğrenciler sırayla açılır, kayıtları kontrol edilir ve sonraki öğrenciye geçilir.';randomPanel.append(autoHint);
 ui('one').before(ui('all'));ui('all').style.cssText='background:#007b78;color:white;font-weight:bold';
 const reconcile=document.createElement('button');reconcile.id='reconcile';reconcile.textContent='Bekleyen kaydı kontrol et';ui('stop').after(reconcile);
 let state={queue:[],index:0,active:false,pending:null,tested:false,log:[]},busy=false,notice='Bir öğrenciyi açın; kitap ve öğrenci seçin.',stopped=false;
 const rpc=async(kind)=>{const r=await OAWebExt.runtime.sendMessage({kind,scope:'students',state});if(!r || r.error)throw Error(r?.error || 'Eklenti bağlantısı kesildi.');return r;};
 const persist=()=>rpc('write');
 const READING_BRIDGE='ogretmen-asistani:eokul-reading:v1';
 let readingInitialized=false,bridgeImporting=false;
 function readingClass(){
  const text=$('ddlSinifiSubesi').selectedOptions[0]?.textContent.normalize('NFKC').toLocaleUpperCase('tr-TR').trim() || '';
  const m=text.match(/^(1[0-2]|[1-9])\s*(?:\.?\s*SINIF\s*)?[-/]\s*([A-ZÇĞİÖŞÜ])(?:\s*ŞUBESİ)?$/u);
  if(!m)throw Error('Öğrenci kitap ekranındaki sınıf/şube güvenle okunamadı.');
  return `${Number(m[1])}/${m[2]}`;
 }
 async function readingReceive(m){
  if(!readingInitialized)throw Error('Öğrenci okuma motoru hazırlanıyor. Yeniden kontrol edin.');
  if(m.action==='probe'){
   let classKey=null,error='';try{classKey=readingClass();if(!roster().length||!books().length)throw Error('Öğrenci ve kitap listesi henüz hazır değil. e-Okul panelinde Kitapları getir seçeneğini kullanın.');}catch(e){error=e.message;}
   return {bridge:READING_BRIDGE,ok:true,classKey,context:context(),nonce:docId,progress:state.index,total:state.queue.length,
    ready:!error&&!busy&&!bridgeImporting&&!state.active&&!state.pending,error:error||(state.active||state.pending?'Devam eden veya belirsiz öğrenci işlemi var.':'')};
  }
  if(m.action!=='prepare')throw Error('Öğrenci köprüsü yalnızca liste hazırlayabilir.');
  if(m.nonce!==docId||m.context!==context())throw Error('Kontrolden sonra e-Okul ekranı değişti. Yeniden kontrol edin.');
  const p=m.packet;
  if(p?.kind!=='student-reading'||p.source!=='ogretmen-asistani'||p.version!==1||!Array.isArray(p.records)||!p.records.length||p.records.length>1000)
   throw Error('Geçersiz öğrenci okuma paketi.');
  const key=p.class_id.normalize('NFKC').toLocaleUpperCase('tr-TR').replace('-','/');
  if(key!==m.expectedClass||key!==readingClass())throw Error('Paket ve e-Okul sınıf/şubesi eşleşmiyor.');
  const rows=p.records.map(r=>{const no=String(r.okul_no??'').trim(),title=String(r.kitap_adi??'').trim();
   if(!/^\d+$/.test(no)||!title||title.length>300)throw Error('Okul numarası veya kitap adı geçersiz.');return [no,title];});
  const fingerprint=JSON.stringify(rows);
  if(state.assistant?.requestId===m.requestId){if(state.assistant.fingerprint!==fingerprint)throw Error('Teslim kimliği farklı kayıtlarla kullanılamaz.');return {bridge:READING_BRIDGE,ok:true,count:rows.length,classKey:key,duplicate:true};}
  if(busy||bridgeImporting||state.active||state.pending)throw Error('Devam eden veya belirsiz kayıt var; liste alınmadı.');
  if(state.index||state.log.length||state.assistant)throw Error('Önceki öğrenci listesi korunuyor. Önce raporu alıp e-Okul panelinden yeni liste hazırlayın.');
  busy=true;bridgeImporting=true;const previous=state,operation=ui('operation').value;
  try{
   ui('operation').value='add';
   await prepare(rows); // Uses the existing school-number and unique-book matching engine.
   state.assistant={requestId:m.requestId,fingerprint,classKey:key};
   state.proposal={mode:'ogretmen-asistani',classId:p.class_id,createdAt:p.created_at};
   notice=`${key}: ${rows.length} öğrenci–kitap kaydı alındı. Kayıt başlamadı; eşleşmeleri onaylayıp bir öğrenciyi deneyin.`;
   await persist();ui('confirm').checked=false;root.querySelector('main').hidden=false;render();
   return {bridge:READING_BRIDGE,ok:true,count:rows.length,classKey:key};
  }catch(e){state=previous;ui('operation').value=operation;try{await persist();}catch{}throw e;}
  finally{busy=false;bridgeImporting=false;}
 }

 function render(){
  const clearing=state.action==='clear',removing=state.action==='remove'||clearing;ui('operation').value=clearing?'clear':removing?'remove':'add';ui('removePanel').hidden=!removing||clearing;ui('clearPanel').hidden=!clearing;randomPanel.hidden=removing;
  if(clearing)ui('clearScope').value=state.clearScope||'all';
  if(removing && ui('method').value==='random')ui('method').value='manual';
  ui('method').querySelector('[value=random]').disabled=removing;
  randomPanel.hidden=removing || ui('method').value!=='random';
manualPanel.hidden=ui('method').value!=='manual';
assistantPanel.hidden=false;
assistantPanel.open=true;
excelPanel.hidden=ui('method').value!=='excel';
excelPanel.open=true;
  methodLabel.hidden=clearing;if(clearing){manualPanel.hidden=true;excelPanel.hidden=true;}
  peoplePanel.hidden=removing?ui('removeScope').value!=='selected' && ui('method').value!=='manual':ui('method').value==='random'?ui('scope').value!=='selected':ui('method').value!=='manual';
  if(clearing)peoplePanel.hidden=ui('clearScope').value!=='selected';
  ui('suggest').textContent=ui('scope').value==='all'?'Tüm sınıf için önerileri hazırla':'Seçilen kapsam için önerileri hazırla';
  ui('one').textContent=removing?'Yalnızca bir öğrencide sil':'Yalnızca bir öğrenciyi dene (isteğe bağlı)';ui('all').textContent=removing?'Listedeki tüm işaretleri sil':'Otomatik sırayla işle / devam et';
  if(clearing)ui('all').textContent='Tüm kayıtlı kitapları temizle / devam et';
  ui('confirm').parentElement.lastChild.textContent=removing?' Listedeki öğrenci–kitap işaretlerinin silinmesini onaylıyorum.':' Sınıfı ve listedeki öğrenci–kitap eşleşmelerini kontrol ettim.';
  if(clearing)ui('confirm').parentElement.lastChild.textContent=' Listedeki öğrencilerin elle eklenenler dahil TÜM kitap okuma kayıtlarının kaldırılmasını onaylıyorum.';
  ui('status').textContent=notice+`\n${state.index} / ${state.queue.length} öğrenci işlendi.`+(state.queue.length?`\nHazır liste: ${state.proposal?.mode==='random'?'Rastgele':'Elle / rapordan'} · ${state.queue.reduce((n,q)=>n+q.books.length,0)} öğrenci–kitap eşleşmesi.`:'');
  ui('preview').replaceChildren(...state.queue.map((q,index)=>{const li=document.createElement('li');li.append(`${q.no}: `);for(const title of q.books){const label=document.createElement('label'),c=document.createElement('input');c.type='checkbox';c.checked=true;c.disabled=state.active || !!state.pending || index<state.index;c.onchange=async()=>{q.books=q.books.filter(t=>t!==title);state.queue=state.queue.filter((r,i)=>i<state.index || r.books.length);ui('confirm').checked=false;try{await persist();}catch(e){notice=e.message;}render();};label.append(c,title);li.append(label);}return li;}));
  if(clearing){ui('status').textContent=notice+`\n${state.index} / ${state.queue.length} öğrenci işlendi. Her öğrencinin tüm mevcut kitap işaretleri kontrol edilir.`;ui('preview').replaceChildren(...state.queue.map(q=>{const li=document.createElement('li');li.textContent=`${q.no}: tüm kitap okuma kayıtları`;return li;}));}
  for(const id of ['prepare','import','everyone','none','book','mapping','amount','scope','suggest','loadBooks','operation','removeScope','lastAdded','removeFile','method'])ui(id).disabled=state.active || !!state.pending;
  ui('clearScope').disabled=state.active || !!state.pending;
  ui('one').disabled=state.active || !!state.pending || state.index>=state.queue.length;
  ui('all').disabled=ui('one').disabled;
  ui('stop').disabled=!state.active;
  ui('reconcile').disabled=state.active || !state.pending;
 }
 function options(){
  ui('book').replaceChildren(...books().map(b=>{const o=document.createElement('option');o.textContent=b.title;o.value=b.title;return o;}));
  ui('people').replaceChildren(...roster().map(r=>{const l=document.createElement('label'),c=document.createElement('input');c.type='checkbox';c.value=r.no;l.append(c,` ${r.no} · ${r.name}`);return l;}));
 }
 async function loadBooks(force=false){
  if(state.active || state.pending)return;
  if(books().length){notice=`${books().length} kitap hazır. Kitap seçebilir veya rastgele öneri hazırlayabilirsiniz.`;options();return;}
  if(!force){notice="Kitap listesini açmak için Kitapları getir düğmesini kullanın.";return;}
  const first=roster()[0];if(!first){notice='Önce sınıfı seçip e-Okul’daki Seç düğmesine basın.';return;}
  const ctx=context();
  if(!(await OAPace.waitNavigation('studentBooks'))||context()!==ctx||!first.button.isConnected)return;
  state.catalogLoad=ctx;await persist();notice='Kitapları almak için ilk öğrenci açılıyor…';render();OAPace.recordNavigation('studentBooks');first.button.click();
 }
 function prepare(rows){
  if(state.active || state.pending)throw Error('Önce devam eden kaydı sonuçlandırın.');
  const map=new Map(), available=books(), students=roster();
  for(const [no,title] of rows){
   if(students.filter(s=>s.no===no).length!==1)throw Error(`${no}: öğrenci bu sınıfta tek olarak bulunamadı.`);
   const matches=available.filter(b=>norm(b.title)===norm(title));
   if(matches.length!==1)throw Error(`${title}: kitap listesinde tek olarak bulunamadı.`);
   if(!map.has(no))map.set(no,new Set());map.get(no).add(matches[0].title);
  }
  if(!map.size)throw Error('En az bir öğrenci ve kitap seçin.');
  const history=archived();
  state={action:ui('operation').value,history,queue:[...map].map(([no,b])=>({no,books:[...b]})),index:0,active:false,pending:null,tested:false,log:[],context:context()};
  ui('confirm').checked=false;notice=state.action==='remove'?'Silme listesi hazır. İşaretleri kaldırmadan önce önizlemeyi kontrol edip silmeyi onaylayın.':'Liste hazır. Önce bir öğrenciyi deneyin.';return persist();
 }
 function archived(){return [...(state.history || []),...(state.log.length?[{action:state.action || 'add',context:state.context,log:state.log}]:[])];}
 async function pause(message){state.active=false;notice=message;await persist();render();}
 const pace=OAPace.selector();
 ui('all').before(pace.label);
 const tick=OAActiveTask(step,()=>state.active,1200);
 async function step(){
  if(busy || !state.active)return;busy=true;
  try{
   if(state.assistant&&readingClass()!==state.assistant.classKey)throw Error('Kaynak sınıfla e-Okul sınıfı eşleşmiyor.');
   if(context()!==state.context)throw Error('Sınıf, dönem veya öğrenci listesi değişti. İşlem durdu.');
   if(stopped)return;
   const q=state.queue[state.index];if(!q)return await pause('Liste tamamlandı.');
   const row=roster().filter(r=>r.no===q.no);if(row.length!==1)throw Error('Öğrenci bulunamadı.');
   let p=state.pending;
   if(p && Date.now()-p.at>45000)throw Error('Ekran yanıtı doğrulanamadı. Kaydı elle kontrol edin; otomatik tekrar yapılmadı.');
   if(!p){if(state.pace&&Date.now()>state.pace.endsAt)throw Error('İşlem süresi doldu.');const wait=OAPace.remaining(state.pace);if(wait){notice='Sıradaki öğrenci için bekleniyor.';render();return wait;}const navigation=OAPace.claimNavigation('studentBooks');if(navigation)return navigation;OAPace.mark(state.pace);state.pending={phase:'select',doc:docId,at:Date.now()};await persist();if(!stopped){OAPace.recordNavigation('studentBooks');row[0].button.click();}return;}
   if(p.doc===docId)return;
   if(p.phase==='saved'){
    const navigation=OAPace.claimNavigation('studentBooks');if(navigation)return navigation;
    state.pending={...p,phase:'verify',doc:docId,at:Date.now()};await persist();if(!stopped){OAPace.recordNavigation('studentBooks');row[0].button.click();}return;
   }
   if(selectedNo()!==q.no)throw Error('Açılan öğrencinin okul numarası doğrulanamadı. Kayıt yapılmadı.');
   const list=books(),clearing=state.action==='clear';
   if(clearing){const table=$('dgListe');if(!table)throw Error('Kitap tablosu bulunamadı; tam temizleme doğrulanamıyor.');if([...table.querySelectorAll('a,[onclick]')].some(e=>/Page\$|Page%24/i.test((e.getAttribute('href')||'')+(e.getAttribute('onclick')||''))))throw Error('Kitap listesi sayfalı; bütün kayıtlar görünmediği için temizleme durdu.');if(list.some(b=>b.box.checked&&b.box.disabled))throw Error('İşaretli fakat kapalı bir kitap kutusu var; tam temizleme durdu.');if(p.phase==='select')q.books=list.filter(b=>b.box.checked).map(b=>b.title);}
   const targets=clearing?list:q.books.map(title=>{const found=list.filter(b=>norm(b.title)===norm(title));if(found.length!==1 || found[0].box.disabled)throw Error(`${title}: kitap kutusu bulunamadı veya kullanılamıyor.`);return found[0];});
   const desired=!['remove','clear'].includes(state.action),targetNames=new Set(targets.map(b=>norm(b.title)));
   if(p.phase==='verify'){
    const keep=desired?p.before:p.before.filter(t=>!targetNames.has(t));
    if(!targets.every(b=>b.box.checked===desired) || !keep.every(t=>list.some(b=>norm(b.title)===t && b.box.checked)))throw Error('Kayıt yeniden açıldığında tüm işaretler doğrulanamadı. Kontrol için durdu.');
   }else if(p.phase==='select'){
    if(!targets.every(b=>b.box.checked===desired)){
     const save=saveButton();const before=list.filter(b=>b.box.checked).map(b=>norm(b.title));
     const navigation=OAPace.claimNavigation('studentBooks');if(navigation)return navigation;
     state.pending={phase:'saved',doc:docId,at:Date.now(),before};await persist();
     if(stopped)return;
     if(context()!==state.context||(state.assistant&&readingClass()!==state.assistant.classKey))throw Error('Kayıt öncesinde sınıf değişti; kayıt gönderilmedi.');
     for(const b of targets)b.box.checked=desired;
     OAPace.recordNavigation('studentBooks');save.click();return;
    }
   }else throw Error('Bilinmeyen işlem durumu.');
   state.log.push({okul_no:q.no,kitaplar:q.books,islem:desired?'add':'remove',degisen_kitaplar:p.phase==='verify'?q.books.filter(t=>desired?!p.before.includes(norm(t)):p.before.includes(norm(t))):[],durum:p.phase==='verify'?(desired?'yeniden açılarak doğrulandı':'silme yeniden açılarak doğrulandı'):(desired?'zaten işaretli':'zaten işaretsiz')});state.index++;state.pending=null;state.tested=true;
   if(state.single || state.index===state.queue.length)state.active=false;
   notice=state.active?'Sıradaki öğrenciye geçiliyor.':'Kayıt kontrolü tamamlandı.';await persist();render();
  }catch(e){await pause(e.message);}finally{busy=false;}
 }
 const run=fn=>async()=>{if(bridgeImporting)return;try{await fn();}catch(e){notice=e.message;}render();if(/^(Liste hazır|Silme listesi hazır|Öneriler hazır)/.test(notice))ui('status').scrollIntoView({block:'start'});};
 ui('method').onchange=()=>{ui('confirm').checked=false;render();};
 ui('scope').onchange=()=>{ui('confirm').checked=false;render();};
 ui('removeScope').onchange=()=>{ui('confirm').checked=false;render();};
 ui('amount').onchange=()=>{ui('confirm').checked=false;render();};
 ui('operation').onchange=run(async()=>{
  if(state.active || state.pending)throw Error('Devam eden işlem varken işlem türü değiştirilemez.');
  state={action:ui('operation').value,history:archived(),queue:[],index:0,active:false,pending:null,tested:false,log:[],context:context()};ui('confirm').checked=false;if(state.action==='clear'){await prepareClear();return;}notice=state.action==='remove'?'Silinecek kitapları ve öğrencileri seçin veya son ekleme listesini getirin.':'Eklenecek kitapları hazırlayın.';await persist();
 });
 async function prepareClear(){
  if(state.active||state.pending)throw Error('Önce devam eden işlemi sonuçlandırın.');
  const scope=ui('clearScope').value,selected=[...ui('people').querySelectorAll('input:checked')].map(c=>c.value),rows=roster();
  const target=scope==='all'?rows:rows.filter(r=>scope==='current'?r.no===selectedNo():selected.includes(r.no));
  if([...$('Ogrenci_listesi1_dgListe').querySelectorAll('a,[onclick]')].some(e=>/Page\$|Page%24/i.test((e.getAttribute('href')||'')+(e.getAttribute('onclick')||''))))throw Error('Öğrenci listesi sayfalı; bütün sınıf görünmeden toplu temizleme başlatılamaz.');
  state={action:'clear',clearScope:scope,history:archived(),queue:target.map(r=>({no:r.no,books:[]})),index:0,active:false,pending:null,tested:false,log:[],context:context()};ui('confirm').checked=false;notice=target.length?`${target.length} öğrencinin TÜM kitap okuma kayıtları temizlenecek. Kontrol edip temizleme onayını işaretleyin.`:'Temizlenecek öğrencileri işaretleyin veya açık bir öğrenci seçin.';await persist();
 }
 ui('clearScope').onchange=run(prepareClear);
 ui('people').addEventListener('change',run(async()=>{if(state.action==='clear'&&ui('clearScope').value==='selected')await prepareClear();}));
 async function removalFrom(source){
  if(state.action!=='remove')throw Error('Önce silme işlemini seçin.');
  if(!source || source.context!==context() || ['remove','clear'].includes(source.action) || !Array.isArray(source.log))throw Error('Bu sınıfa ve döneme ait bir ekleme raporu seçin.');
  const scope=ui('removeScope').value, selected=scope==='current'?[selectedNo()]:[...ui('people').querySelectorAll('input:checked')].map(c=>c.value);
  const rows=[];for(const entry of source.log){
   if(entry.islem==='remove' || (scope!=='all' && !selected.includes(entry.okul_no)))continue;
   const titles=Array.isArray(entry.degisen_kitaplar)?entry.degisen_kitaplar:entry.kitaplar;
   if(!Array.isArray(titles))throw Error('Rapor kitap listesi geçersiz.');
   for(const title of titles){if(typeof title!=='string')throw Error('Rapor kitap adı geçersiz.');rows.push([entry.okul_no,title]);}
  }
  if(!rows.length)throw Error('Bu seçim için eklenmiş kitap bulunamadı. Öğrenci seçimini veya raporu kontrol edin.');
  await prepare(rows);
 }
 ui('lastAdded').onclick=run(async()=>{const source=archived().reverse().find(s=>!['remove','clear'].includes(s.action) && s.context===context());if(!source)throw Error('Bu sekmede ekleme geçmişi yok. Önceki işlem raporunu seçebilir veya elle eşleşme hazırlayabilirsiniz.');await removalFrom(source);});
 ui('removeFile').onchange=run(async()=>{const file=ui('removeFile').files[0];if(!file)return;if(file.size>5000000)throw Error('Rapor dosyası çok büyük.');await removalFrom(JSON.parse(await file.text()));ui('removeFile').value='';});
 ui('loadBooks').onclick=run(()=>loadBooks(true));
 ui('suggest').onclick=run(async()=>{
  if(state.action==='remove')throw Error('Silme için kitapları elle veya ekleme raporundan seçin.');
  const count=Number(ui('amount').value),available=books().filter(b=>!b.box.disabled);
  if(!Number.isInteger(count) || count<1 || count>200)throw Error('Kitap sayısını 1–200 arasında tam sayı olarak girin.');
  if(available.length<count)throw Error(`Sınıf kitaplığında ${available.length} kullanılabilir kitap var. Sayıyı azaltın veya önce sınıf kitaplığına kitap ekleyin.`);
  if(new Set(available.map(b=>norm(b.title))).size!==available.length)throw Error('Aynı adla birden fazla kitap var. Önce sınıf kitaplığını kontrol edin.');
  const selected=[...ui('people').querySelectorAll('input:checked')].map(c=>c.value);
  const target=ui('scope').value==='all'?roster().map(r=>r.no):ui('scope').value==='selected'?selected:[selectedNo() || roster()[0]?.no];
  const rows=[];for(const no of target){const pool=available.slice();for(let i=pool.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]];}for(const b of pool.slice(0,count))rows.push([no,b.title]);}
  await prepare(rows);state.proposal={mode:'random',count,scope:ui('scope').value};notice='Öneriler hazır; henüz kayıt yapılmadı. Okunmamış kitapları önizlemeden kaldırın, kalanları kontrol edip onaylayın.';await persist();
 });
 ui('prepare').onclick=run(()=>prepare([...ui('people').querySelectorAll('input:checked')].map(c=>[c.value,ui('book').value])));
 ui('import').onclick=run(()=>{const rows=ui('mapping').value.trim().split(/\r?\n/).filter(x=>x.trim()).map(x=>x.split('\t').map(v=>v.trim()));if(norm(rows[0]?.[0])==='okul no')rows.shift();if(rows.some(r=>r.length!==2))throw Error('Excel’den tam iki sütun kopyalayın: Okul No ve Kitap Adı.');return prepare(rows);});
 ui('assistantImport').onclick=run(async()=>{
  const file=ui('assistantFile').files[0];
  if(!file)throw Error('Önce Excel veya JSON dosyasını seçin.');
  if(file.size>5000000)throw Error('Dosya çok büyük.');

  if(/\.xlsx$/i.test(file.name)){
   const workbook=XLSX.read(await file.arrayBuffer(),{type:'array'});
   const sheet=workbook.Sheets[workbook.SheetNames[0]];
   if(!sheet)throw Error('Excel sayfası bulunamadı.');
   const [header,...rows]=XLSX.utils.sheet_to_json(sheet,{header:1,defval:'',blankrows:false,raw:false});
   if(norm(header?.[0])!=='okul no'||norm(header?.[1])!=='kitap adı'||header.slice(2).some(Boolean)){
    throw Error('İlk satırda Okul No ve Kitap Adı başlıkları olmalı.');
   }
   if(rows.some(row=>row.slice(2).some(Boolean)))throw Error('Excel dosyasında yalnızca iki sütun olmalı.');
   return prepare(rows.map(([no,title])=>[String(no??'').trim(),String(title??'').trim()]));
  }
  const data=JSON.parse(await file.text());

  if(
    !data ||
    data.source!=='ogretmen-asistani' ||
    data.kind!=='student-reading' ||
    !Array.isArray(data.records)
  ){
    throw Error('Bu JSON dosyasında geçerli öğrenci okuma kayıtları bulunamadı.');
  }

  if(!data.records.length){
    throw Error('JSON paketinde aktarılacak okuma kaydı yok.');
  }

  const rows=data.records.map(record=>{
    const no=String(record.okul_no ?? '').trim();
    const title=String(record.kitap_adi ?? '').trim();

    if(!no || !title){
      throw Error('JSON paketinde okul numarası veya kitap adı eksik bir kayıt var.');
    }

    return [no,title];
  });

  await prepare(rows);
  state.proposal={
    mode:'ogretmen-asistani',
    classId:data.class_id || null,
    createdAt:data.created_at || null
  };
  notice=`Yerel dosya hazır: ${rows.length} öğrenci–kitap kaydı. Önizlemeyi kontrol edip onaylayın.`;
  await persist();
});
 for(const [id,checked]of [['everyone',true],['none',false]])ui(id).onclick=run(async()=>{ui('people').querySelectorAll('input').forEach(c=>c.checked=checked);if(state.action==='clear'&&ui('clearScope').value==='selected')await prepareClear();});
 for(const [id,single]of [['one',true],['all',false]])ui(id).onclick=run(async()=>{if(bridgeImporting||busy||state.active)return;if(state.assistant&&!single&&!state.tested)throw Error('Önce bir öğrenciyi deneyip sonucu kontrol edin.');if(state.assistant&&readingClass()!==state.assistant.classKey)throw Error('Kaynak sınıfla e-Okul sınıfı eşleşmiyor.');if(!ui('confirm').checked)throw Error('Önce eşleşmeleri kontrol edip onay kutusunu işaretleyin.');if(context()!==state.context)throw Error('Sınıf değişti; listeyi yeniden hazırlayın.');if(state.pending)throw Error('Belirsiz kayıt var; işlem raporunu kontrol edin.');stopped=false;state.single=single;state.pace=OAPace.schedule(pace.minutes(),single?1:Math.max(1,state.queue.length-state.index));state.active=true;notice='Öğrenci açılıyor…';await persist();await tick();});
 ui('stop').onclick=run(async()=>{stopped=true;tick.cancelPending();await pause('Durduruldu. Gönderilmiş kayıt geri alınmaz.');});
 ui('reconcile').onclick=run(async()=>{
  if(context()!==state.context)throw Error('Önce işlemin başladığı sınıfa dönün.');
  if(!state.pending || state.active)return;
  if(state.pending.phase==='select'){
   state.pending=null;notice='Henüz kayıt gönderilmemişti. Bir öğrenciyi dene ile devam edebilirsiniz.';await persist();return;
  }
  state.pending={...state.pending,phase:'saved',doc:'manual-reconcile',at:Date.now()};
  stopped=false;state.active=true;state.single=true;state.pace=null;notice='Kayıt göndermeden öğrenci yeniden açılıp kontrol ediliyor.';await persist();await tick();
 });
 ui('fold').onclick=()=>{const main=root.querySelector('main');main.hidden=!main.hidden;};
 ui('report').onclick=()=>{const url=URL.createObjectURL(new Blob([JSON.stringify(state,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='eokul-ogrenci-islem-raporu.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};
 document.addEventListener('change',e=>{if(e.isTrusted && state.active){stopped=true;void pause('Ekranda elle değişiklik yapıldığı için durdu.');}},true);
 (async()=>{try{const saved=(await rpc('read')).state;if(saved)state=saved;if(state.active && state.pending && Date.now()-state.pending.at>45000){state.active=false;notice='Bekleyen işlem zaman aşımına uğradı. Raporu kontrol edin.';await persist();}options();await loadBooks();readingInitialized=true;render();await tick();}catch(e){notice=e.message;render();}})();
})();



