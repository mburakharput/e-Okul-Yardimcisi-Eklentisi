importScripts('runtime-compat.js');
// Each tab/frame has its own journal. Reloads preserve it; tabs cannot drive each other.
OAWebExt.runtime.onMessage.addListener((message, sender, reply) => {
  if (!sender.tab || !/^https:\/\/e-okul\.meb\.gov\.tr\//.test(sender.url || "")) return;
  const key = `journal:${sender.tab.id}:${sender.frameId}${['students','remarks','remarks-club','sync-read','sync-dates','grade-check','library-delete'].includes(message.scope) ? ':' + message.scope : ''}`;
  if (message.kind === "read") {
    OAWebExt.storage.local.get(key).then(data => reply({state: data[key] || null})).catch(e => reply({error: e.message}));
  } else if (message.kind === "write") {
    OAWebExt.storage.local.set({[key]: message.state}).then(() => reply({ok: true})).catch(e => reply({error: e.message}));
  } else return;
  return true;
});
OAWebExt.tabs.onRemoved.addListener(async tabId => {
  const data = await OAWebExt.storage.local.get(null);
  const keys = Object.keys(data).filter(key => key.startsWith(`journal:${tabId}:`));
  if (keys.length) await OAWebExt.storage.local.remove(keys);
});

// The external bridge only prepares a queue; it never starts the save engine.
const BRIDGE = 'ogretmen-asistani:eokul:v1';
const EOKUL = 'https://e-okul.meb.gov.tr/';
const ALLOWED_ORIGINS = new Set(['http://localhost:3000', 'http://127.0.0.1:3000', 'https://ogretmen-asistani-ochre.vercel.app']);
function sourceClass(sender) {
  if (sender.id) throw Error('Başka eklentilerden köprü isteği kabul edilmez.');
  const url = new URL(sender.url || '');
  if (!ALLOWED_ORIGINS.has(url.origin) || (sender.origin && sender.origin !== url.origin))
    throw Error('Yalnızca localhost:3000 Öğretmen Asistanı sayfasına izin verilir.');
  if (/^\/e-okul\/?$/.test(url.pathname)) return {id: '5-d', key: '5/D'}; // Personal guidance center: fixed to the user-confirmed class.
  const match = url.pathname.match(/^\/siniflarim\/([^/]+)\/kitaplar\/eokul\/?$/);
  if (!match) throw Error('İstek sınıfın e-Okul aktarım sayfasından gelmeli.');
  const id = decodeURIComponent(match[1]);
  if (!/^(?:[1-9]|1[0-2])[-/][A-ZÇĞİÖŞÜ]$/iu.test(id))
    throw Error('Kaynak sınıf kimliği 5-b gibi sınıf/şube içermeli. Eşleştirme belirlenemedi.');
  return {id, key: id.normalize('NFKC').toLocaleUpperCase('tr-TR').replace('-', '/')};
}
async function bridgeFrames() {
  const tabs = await OAWebExt.tabs.query({url: EOKUL + '*'});
  const entries = await Promise.all(tabs.map(async tab => {
    const frames = await OAWebExt.webNavigation.getAllFrames({tabId: tab.id});
    return Promise.all((frames || []).filter(f => f.url.startsWith(EOKUL)).map(async frame => {
      try {
        const result = await OAWebExt.tabs.sendMessage(tab.id, {bridge: BRIDGE, action: 'probe'}, {frameId: frame.frameId});
        if (result?.bridge !== BRIDGE) return null;
        return {...result, tabId: tab.id, frameId: frame.frameId};
      } catch { return null; } // Login, non-book screens and old content scripts have no bridge.
    }));
  }));
  return {tabCount: tabs.length, candidates: entries.flat().filter(Boolean)};
}
async function externalBridge(message, sender) {
  const source = sourceClass(sender);
  if (!message || message.bridge !== BRIDGE || !['check', 'prepare', 'status'].includes(message.action))
    throw Error('Geçersiz köprü isteği.');
  if (message.action === 'check') {
    const found = await bridgeFrames();
    return {ok: true, bridge: BRIDGE, version: OAWebExt.runtime.getManifest().version,
      sourceClass: source.key, ...found,
      candidates: found.candidates.map(c => ({...c, matches: c.classKey === source.key}))};
  }
  if (message.action === 'status') {
    const t = message.target;
    if (!t || !Number.isInteger(t.tabId) || t.tabId < 0 || !Number.isInteger(t.frameId) || t.frameId < 0 ||
        typeof message.requestId !== 'string' || !/^[a-zA-Z0-9-]{16,80}$/.test(message.requestId))
      throw Error('Takip edilecek teslim bilgisi geçersiz.');
    const tab = await OAWebExt.tabs.get(t.tabId);
    if (!tab.url?.startsWith(EOKUL)) throw Error('Takip edilen e-Okul sekmesi kapandı veya değişti.');
    const key = `journal:${t.tabId}:${t.frameId}`;
    const journal = (await OAWebExt.storage.local.get(key))[key];
    if (!journal?.assistant || journal.assistant.requestId !== message.requestId ||
        journal.assistant.sourceId !== source.id || journal.assistant.classKey !== source.key)
      throw Error('Bu sınıfa ve teslim isteğine ait işlem bulunamadı. Liste değişmiş olabilir.');
    const log = journal.log || [];
    const added = log.filter(r => r.sonuc === 'Kaydı listede doğrulandı').length;
    const skipped = log.filter(r => r.sonuc === 'Aynı ad listede mevcut; atlandı').length;
    const reviewed = log.filter(r => r.sonuc === 'Belirsiz sonuç; kullanıcı kontrol ederek atladı').length;
    const phase = journal.pending ? (journal.active ? 'verifying' : 'needs-review') :
      journal.index >= journal.books.length ? (reviewed ? 'completed-with-review' : 'completed') :
      journal.active ? 'running' : journal.index || journal.mode ? 'paused' : 'ready';
    return {bridge: BRIDGE, ok: true, status: {requestId: message.requestId, classKey: source.key,
      phase, processed: journal.index, total: journal.books.length, added, skipped, reviewed,
      remaining: Math.max(0, journal.books.length - journal.index), pending: journal.pending?.book?.kitap_adi || null,
      message: journal.statusMessage || '', updatedAt: journal.beat || null,
      recent: log.slice(-10).map(r => ({title: r.kitap_adi, result: r.sonuc, time: r.zaman}))}};
  }
  const packet = message.packet, target = message.target;
  if (!packet || packet.version !== 1 || packet.source !== 'ogretmen-asistani' ||
      packet.kind !== 'class-library' || packet.class_id !== source.id ||
      !Array.isArray(packet.books) || packet.books.length < 1 || packet.books.length > 1000 ||
      JSON.stringify(packet).length > 2000000)
    throw Error('Geçerli ve bu sınıfa ait bir sınıf kitaplığı paketi gerekli.');
  if (!target || !Number.isInteger(target.tabId) || target.tabId < 0 ||
      !Number.isInteger(target.frameId) || target.frameId < 0 ||
      typeof target.nonce !== 'string' || typeof target.context !== 'string' ||
      typeof message.requestId !== 'string' || !/^[a-zA-Z0-9-]{16,80}$/.test(message.requestId))
    throw Error('Önce bağlantıyı kontrol edip hedef kitaplık ekranını seçin.');
  const tab = await OAWebExt.tabs.get(target.tabId);
  const frame = await OAWebExt.webNavigation.getFrame({tabId: target.tabId, frameId: target.frameId});
  if (!tab.url?.startsWith(EOKUL) || !frame?.url?.startsWith(EOKUL))
    throw Error('Hedef e-Okul ekranı kapandı veya değişti. Yeniden kontrol edin.');
  const result = await OAWebExt.tabs.sendMessage(target.tabId, {
    bridge: BRIDGE, action: 'prepare', packet, expectedClass: source.key,
    nonce: target.nonce, context: target.context, requestId: message.requestId
  }, {frameId: target.frameId});
  if (result?.bridge !== BRIDGE || !result.ok) throw Error(result?.error || 'Paket teslimi doğrulanamadı.');
  return result;
}
OAWebExt.runtime.onMessageExternal?.addListener((message, sender, reply) => {
  (message?.bridge === 'ogretmen-asistani:eokul-sync:v1' ? syncExternal : message?.bridge === 'ogretmen-asistani:eokul-activity:v1' ? activityExternal : message?.bridge === 'ogretmen-asistani:eokul-reading:v1' ? readingExternal : externalBridge)(message, sender).then(reply).catch(error => reply({ok: false, bridge: BRIDGE, error: error.message}));
  return true;
});
async function readingExternal(message,sender){
 const source=sourceClass(sender), protocol='ogretmen-asistani:eokul-reading:v1';
 if(!['check','prepare'].includes(message.action))throw Error('Geçersiz öğrenci köprüsü isteği.');
 if(message.action==='check'){
  const tabs=await OAWebExt.tabs.query({url:EOKUL+'*'}),candidates=[];
  for(const tab of tabs){
   const frames=await OAWebExt.webNavigation.getAllFrames({tabId:tab.id});
   for(const frame of frames||[]){if(!frame.url.startsWith(EOKUL))continue;
    try{const result=await OAWebExt.tabs.sendMessage(tab.id,{bridge:protocol,action:'probe'},{frameId:frame.frameId});
     if(result?.bridge===protocol)candidates.push({...result,tabId:tab.id,frameId:frame.frameId,matches:result.classKey===source.key});
    }catch{}
   }
  }
  return {bridge:protocol,ok:true,version:OAWebExt.runtime.getManifest().version,sourceClass:source.key,tabCount:tabs.length,candidates};
 }
 const packet=message.packet,t=message.target;
 if(!packet||packet.version!==1||packet.source!=='ogretmen-asistani'||packet.kind!=='student-reading'||packet.class_id!==source.id||
  !Array.isArray(packet.records)||!packet.records.length||packet.records.length>1000||JSON.stringify(packet).length>2000000)
  throw Error('Bu sınıfa ait geçerli öğrenci okuma paketi gerekli.');
 if(!t||!Number.isInteger(t.tabId)||t.tabId<0||!Number.isInteger(t.frameId)||t.frameId<0||typeof t.nonce!=='string'||typeof t.context!=='string'||
  typeof message.requestId!=='string'||!/^[a-zA-Z0-9-]{16,80}$/.test(message.requestId))throw Error('Önce öğrenci kitap ekranı bağlantısını kontrol edin.');
 const tab=await OAWebExt.tabs.get(t.tabId),frame=await OAWebExt.webNavigation.getFrame({tabId:t.tabId,frameId:t.frameId});
 if(!tab.url?.startsWith(EOKUL)||!frame?.url?.startsWith(EOKUL))throw Error('Hedef e-Okul ekranı değişti veya kapandı.');
 const result=await OAWebExt.tabs.sendMessage(t.tabId,{bridge:protocol,action:'prepare',packet,expectedClass:source.key,
  context:t.context,nonce:t.nonce,requestId:message.requestId},{frameId:t.frameId});
 if(result?.bridge!==protocol||!result.ok)throw Error(result?.error||'Öğrenci listesi teslim edilemedi.');return result;
}

importScripts('activity-core.js', 'activity-background.js');


importScripts('sync-core.js', 'sync-background.js');



OAWebExt.runtime.onMessage.addListener((message,sender,reply)=>{if(message?.kind!=='app-relay')return false;try{const url=new URL(sender.url||'');if(sender.id!==OAWebExt.runtime.id||!sender.tab||sender.frameId!==0||!ALLOWED_ORIGINS.has(url.origin)||new URL(sender.tab.url).origin!==url.origin)throw Error('Uygulama bağlantısı doğrulanamadı.');const m=message.payload;if(!m||JSON.stringify(m).length>2200000)throw Error('İstek geçersiz.');const route=m.bridge==='ogretmen-asistani:eokul-sync:v1'?syncExternal:m.bridge==='ogretmen-asistani:eokul-activity:v1'?activityExternal:m.bridge==='ogretmen-asistani:eokul-reading:v1'?readingExternal:m.bridge===BRIDGE?externalBridge:null;if(!route)throw Error('Köprü tanınamadı.');route(m,{url:sender.tab.url,origin:url.origin}).then(reply).catch(e=>reply({ok:false,error:e.message}));return true;}catch(e){reply({ok:false,error:e.message});return false;}});

let historyTail=Promise.resolve();OAWebExt.runtime.onMessage.addListener((message,sender,reply)=>{if(!['history-add','history-get'].includes(message?.kind))return false;if(sender.id!==OAWebExt.runtime.id||!sender.tab||!sender.url?.startsWith(EOKUL)){reply({ok:false,error:'Geçmiş kaynağı doğrulanamadı.'});return false;}const task=async()=>{const data=await OAWebExt.storage.local.get('oa-history-v1');let records=Array.isArray(data['oa-history-v1'])?data['oa-history-v1']:[];if(message.kind==='history-get')return {ok:true,records};const r=message.record;if(!r||typeof r.id!=='string'||r.id.length>100||typeof r.classId!=='string'||typeof r.kind!=='string'||typeof r.status!=='string'||JSON.stringify(r).length>100000)throw Error('Geçmiş kaydı geçersiz.');const record={...r,at:new Date().toISOString()};records=records.filter(item=>item.id!==r.id);records.push(record);await OAWebExt.storage.local.set({'oa-history-v1':records.slice(-200)});return {ok:true};};historyTail=historyTail.catch(()=>{}).then(task);historyTail.then(reply).catch(e=>reply({ok:false,error:e.message}));return true;});


// A single bulk approval authorizes only the current verified library queue item.
OAWebExt.runtime.onMessage.addListener((message, sender, reply) => {
  if (message.kind !== 'library-delete-approved') return;
  if (!sender.tab || !/^https:\/\/e-okul\.meb\.gov\.tr\/IlkOgretim\/OKL\/IOK19001\.aspx$/i.test(sender.url || '')) {
    reply({error:'Kitaplık ekranı doğrulanamadı.'}); return;
  }
  (async()=>{
    const key=`journal:${sender.tab.id}:${sender.frameId}:library-delete`;
    const q=(await OAWebExt.storage.local.get(key))[key],item=q?.items?.[q.index];
    if(!q?.active || !q.bulkApproved || q.phase!=='deleting' || !item || item.id!==message.id || Date.now()-q.started>1800000)
      throw Error('Toplu silme onayı geçerli değil.');
    const results=await OAWebExt.scripting.executeScript({target:{tabId:sender.tab.id,frameIds:[sender.frameId]},world:'MAIN',func:(expected)=>{
      const cls=document.querySelector('#ddlSinifiSubesi'),year=document.querySelector('#OKLMenu1_ddlHizliOgretimYili,#OKLMenu1_ddlHizliOgretimYiliYeni');
      const img=document.getElementById('Img'+expected.id),row=img?.closest('tr');
      const selected=[...(document.querySelector('#dgListe')?.rows||[])].filter(r=>r.style.color.toLowerCase()==='blue'&&r.style.fontWeight==='bold');
      const remove=document.querySelector('#IOMToolbarActive1_silme_b img');
      if((window.__oaLibraryCancelAt||0)>=expected.started || cls?.value!==expected.classValue || year?.value!==expected.year || selected.length!==1 || selected[0]!==row ||
         document.querySelector('#txtAciklama')?.value.trim()!==expected.title || document.querySelector('#txtSayfaSayisi')?.value.trim()!==expected.pages ||
         !remove?.getClientRects().length || !/KayitSil/.test(remove.getAttribute('onclick')||''))
        throw Error('Silinecek kitap tekrar doğrulanamadı.');
      // Acknowledge injection BEFORE the form postback destroys the caller's document.
      // The journal stays 'deleting' until a later document verifies the missing row.
      window.__oaLibraryDeleteTimer=setTimeout(()=>{
        window.__oaLibraryDeleteTimer=null;
        const current=document.getElementById('Img'+expected.id)?.closest('tr');
        if((window.__oaLibraryCancelAt||0)>=expected.started || current!==row || row.style.color.toLowerCase()!=='blue' || row.style.fontWeight!=='bold' ||
           cls.value!==expected.classValue || year.value!==expected.year ||
           document.querySelector('#txtAciklama')?.value.trim()!==expected.title ||
           document.querySelector('#txtSayfaSayisi')?.value.trim()!==expected.pages)return;
        const original=window.confirm;let confirmations=0;
        window.confirm=function(text){if(confirmations++===0)return true;return original.call(window,text);};
        try{remove.click();}finally{window.confirm=original;}
      },250);
      return {sent:true};
    },args:[{...item,classValue:q.classValue,year:q.year,started:q.started}]});
    if(!results?.[0]?.result?.sent)throw Error('Silme çağrısı doğrulanamadı.');
    reply({ok:true});
  })().catch(e=>reply({error:e.message}));
  return true;
});

OAWebExt.runtime.onMessage.addListener((message,sender,reply)=>{
 if(message.kind!=='library-delete-cancel')return;
 if(!sender.tab || !/^https:\/\/e-okul\.meb\.gov\.tr\/IlkOgretim\/OKL\/IOK19001\.aspx$/i.test(sender.url||''))return;
 (async()=>{
  const key=`journal:${sender.tab.id}:${sender.frameId}:library-delete`;
  const q=(await OAWebExt.storage.local.get(key))[key];
  if(q){q.active=false;q.error='Kullanıcı durdurdu.';await OAWebExt.storage.local.set({[key]:q});}
  await OAWebExt.scripting.executeScript({target:{tabId:sender.tab.id,frameIds:[sender.frameId]},world:'MAIN',func:()=>{window.__oaLibraryCancelAt=Date.now();if(window.__oaLibraryDeleteTimer!=null){clearTimeout(window.__oaLibraryDeleteTimer);window.__oaLibraryDeleteTimer=null;}}});
  reply({ok:true});
 })().catch(e=>reply({error:e.message}));return true;
});
