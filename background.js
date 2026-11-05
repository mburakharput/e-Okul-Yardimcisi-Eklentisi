importScripts('runtime-compat.js');
// Journals survive postbacks in the current browser session only.
const EOKUL = 'https://e-okul.meb.gov.tr/';
const JOURNAL_TTL = 30 * 60 * 1000;
const journalKey = /^journal:\d+:\d+(?::(?:students|remarks|remarks-club|sync-read|sync-dates|grade-check|library-delete))?$/;
let journalTail = Promise.resolve();
function changeJournals(task) {
  const next = journalTail.then(task);
  journalTail = next.catch(() => {});
  return next;
}
function cleanTemporaryData() {
  return changeJournals(async () => {
    const marker = 'oa-legacy-journal-cleanup-v1';
    if (!(await OAWebExt.storage.local.get(marker))[marker]) {
      const legacy = await OAWebExt.storage.local.get(null);
      const oldKeys = Object.keys(legacy).filter(key => journalKey.test(key));
      if (oldKeys.length) await OAWebExt.storage.local.remove(oldKeys);
      await OAWebExt.storage.local.set({[marker]: true});
    }
    const current = await OAWebExt.storage.session.get(null);
    const expired = Object.keys(current).filter(key => journalKey.test(key) && current[key]?.expiresAt <= Date.now());
    if (expired.length) await OAWebExt.storage.session.remove(expired);
  });
}
OAWebExt.runtime.onMessage.addListener((message, sender, reply) => {
  if (message?.kind !== 'clean-temporary-data' || sender.url !== OAWebExt.runtime.getURL('popup.html')) return false;
  cleanTemporaryData().then(() => reply({ok: true}), () => reply({ok: false}));
  return true;
});
async function readJournal(key) {
  const entry = (await OAWebExt.storage.session.get(key))[key];
  return entry?.expiresAt > Date.now() ? entry.state : null;
}
function writeJournal(key, state) {
  return changeJournals(() => state == null ? OAWebExt.storage.session.remove(key) :
    OAWebExt.storage.session.set({[key]: {state, expiresAt: Date.now() + Math.max(JOURNAL_TTL, Math.min(state.pace?.gap || 0, 3600000) + 600000)}}));
}
OAWebExt.runtime.onMessage.addListener((message, sender, reply) => {
  if (!message || sender.id !== OAWebExt.runtime.id || !sender.tab || !/^https:\/\/e-okul\.meb\.gov\.tr\//.test(sender.url || "")) return;
  const key = `journal:${sender.tab.id}:${sender.frameId}${['students','remarks','remarks-club','sync-read','sync-dates','grade-check','library-delete'].includes(message.scope) ? ':' + message.scope : ''}`;
  if (message.kind === "read") {
    readJournal(key).then(state => reply({state})).catch(e => reply({error: e.message}));
  } else if (message.kind === "write") {
    writeJournal(key, message.state).then(() => reply({ok: true})).catch(e => reply({error: e.message}));
  } else return;
  return true;
});
let historyTail=Promise.resolve();OAWebExt.runtime.onMessage.addListener((message,sender,reply)=>{if(!['history-add','history-get'].includes(message?.kind))return false;if(sender.id!==OAWebExt.runtime.id||!sender.tab||!sender.url?.startsWith(EOKUL)){reply({ok:false,error:'Geçmiş kaynağı doğrulanamadı.'});return false;}const task=async()=>{const data=await OAWebExt.storage.local.get('oa-history-v1');let records=Array.isArray(data['oa-history-v1'])?data['oa-history-v1']:[];if(message.kind==='history-get')return {ok:true,records};const r=message.record;if(!r||typeof r.id!=='string'||r.id.length>100||typeof r.classId!=='string'||typeof r.kind!=='string'||typeof r.status!=='string'||JSON.stringify(r).length>100000)throw Error('Geçmiş kaydı geçersiz.');const record={...r,at:new Date().toISOString()};records=records.filter(item=>item.id!==r.id);records.push(record);await OAWebExt.storage.local.set({'oa-history-v1':records.slice(-200)});return {ok:true};};historyTail=historyTail.catch(()=>{}).then(task);historyTail.then(reply).catch(e=>reply({ok:false,error:e.message}));return true;});


// A single bulk approval authorizes only the current verified library queue item.
OAWebExt.runtime.onMessage.addListener((message, sender, reply) => {
  if (message?.kind !== 'library-delete-approved') return;
  if (!sender.tab || !/^https:\/\/e-okul\.meb\.gov\.tr\/IlkOgretim\/OKL\/IOK19001\.aspx$/i.test(sender.url || '')) {
    reply({error:'Kitaplık ekranı doğrulanamadı.'}); return;
  }
  (async()=>{
    const key=`journal:${sender.tab.id}:${sender.frameId}:library-delete`;
    const q=await readJournal(key),item=q?.items?.[q.index];
    if(!q?.active || !q.bulkApproved || q.phase!=='deleting' || !item || item.id!==message.id || Date.now()>Math.min(q.pace?.endsAt||q.started+1800000,q.started+4200000))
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
 if(message?.kind!=='library-delete-cancel')return;
 if(!sender.tab || !/^https:\/\/e-okul\.meb\.gov\.tr\/IlkOgretim\/OKL\/IOK19001\.aspx$/i.test(sender.url||''))return;
 (async()=>{
  const key=`journal:${sender.tab.id}:${sender.frameId}:library-delete`;
  const q=await readJournal(key);
  if(q){q.active=false;q.error='Kullanıcı durdurdu.';await writeJournal(key,q);}
  await OAWebExt.scripting.executeScript({target:{tabId:sender.tab.id,frameIds:[sender.frameId]},world:'MAIN',func:()=>{window.__oaLibraryCancelAt=Date.now();if(window.__oaLibraryDeleteTimer!=null){clearTimeout(window.__oaLibraryDeleteTimer);window.__oaLibraryDeleteTimer=null;}}});
  reply({ok:true});
 })().catch(e=>reply({error:e.message}));return true;
});
