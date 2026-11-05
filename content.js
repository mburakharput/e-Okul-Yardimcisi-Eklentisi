(() => {
  "use strict";
  if (globalThis.__bookHelper) return;
  globalThis.__bookHelper = true;
  const C = BookCore;
  const field = id => document.getElementById(id);
  const fields = () => ({group: field("ddlKitapTur"), type: field("ddlKitapAdi"), pages: field("txtSayfaSayisi"), title: field("txtAciklama")});
  if (Object.values(fields()).some(x => !x)) return;
  const host = document.createElement("div");
  host.style.cssText = "position:fixed;right:14px;bottom:14px;z-index:2147483647;width:390px;max-width:95vw";
  document.body.append(host);
  const shadow = host.attachShadow({mode: "closed"});globalThis.OAPanelRoot=shadow;
  shadow.innerHTML = `<style>
    :host{all:initial}*{box-sizing:border-box}section{font:14px/1.45 system-ui;background:#fff;color:#173047;border:1px solid #cbd6df;border-radius:14px;box-shadow:0 8px 40px #12283b33;overflow:hidden}
    header{background:#173d56;color:white;padding:12px 16px;font-weight:700;display:flex;justify-content:space-between;align-items:center}main{padding:14px;max-height:65vh;overflow:auto}p{margin:8px 0}button{cursor:pointer;border:1px solid #bacbd8;border-radius:7px;padding:8px;background:#eef4f8;color:#173047;font:inherit}button:disabled{opacity:.45;cursor:default}.primary{background:#007b78;color:white;border-color:#007b78}header button{padding:0 8px}nav{display:flex;gap:6px;flex-wrap:wrap;margin:12px 0}small{color:#516577}progress{width:100%;height:12px}#status{padding:10px;background:#edf5f6;border-radius:6px;white-space:pre-wrap}label{display:block;margin:10px 0}input[type=file]{width:100%;font:inherit}ol{padding-left:23px;max-height:160px;overflow:auto}li{margin:4px 0}summary{cursor:pointer}a{color:#007b78}
    main{color:#60516f;font-size:13px;line-height:1.6}main small{display:block;color:#94859e;font-size:11px;margin:6px 0}#groups{display:grid;grid-template-columns:1fr 1fr;gap:8px}#groups button{padding:12px 8px;background:#faf4ff;color:#76568e;border:1px solid #e5d7ee;font-size:12px}#groups button[aria-pressed=true]{background:#eaddf7;border-color:#ad87ca}main label{padding:12px;background:#fff;border:1px solid #e9def2;border-radius:13px;color:#745e87}main select{display:block;width:100%;margin-top:7px;padding:10px 12px!important;background:#faf6fe;color:#705789;font:600 13px system-ui}#selection{font-weight:650;color:#795a95;padding:10px 12px;background:#f3ecfb;border-radius:12px}#list{list-style:none;counter-reset:books;padding:0;margin:10px;max-height:220px}#list li{counter-increment:books;display:flex;align-items:flex-start;gap:9px;padding:10px 8px;margin:0;border-bottom:1px solid #f0e8f5;font-size:12px;color:#675777}#list li:before{content:counter(books);display:grid;place-items:center;flex:0 0 24px;height:24px;background:#f0e7fa;color:#946eaf;border-radius:8px;font:600 11px system-ui}#file{margin-top:9px;font-size:11px;color:#94849f;border:0!important;padding:0!important}#file::file-selector-button{border:1px solid #d9c3e9;border-radius:10px;background:#eee1fa;color:#78568f;padding:10px 13px;font:600 12px system-ui;margin-right:9px;cursor:pointer}#count{position:sticky;top:0;z-index:2;font-size:12px;font-weight:700;color:#795994;background:#f2eafa;padding:12px;border:1px solid #e4d5ef;border-radius:12px}progress{accent-color:#af86cc;height:8px}#status{background:#f3edf8;color:#766186;border:1px solid #e8dcef;border-radius:12px}#reset{margin:0 10px 8px}#stop{background:#fff1f4;color:#a76f84}main details>p{padding:0 12px;color:#94859e;font-size:12px}
    </style><section><header>Kitaplık Yardımcısı · 2.7.2 <button id="collapse" type="button">−</button></header><main>
    <p><b>Yüklenecek kitap gruplarını seç</b></p><small>Birden fazla grup seçebilirsiniz. Aynı adlı kitaplar yalnız bir kez eklenir.</small>
    <nav id="groups"><button type="button" data-group="temel-7-12">100 Temel Eser · 7–12</button><button type="button" data-group="temel-12plus">100 Temel Eser · 12+</button><button type="button" data-group="diger-7-12">Diğer kitaplar · 7–12</button><button type="button" data-group="diger-12plus">Diğer kitaplar · 12+</button></nav>
    <details><summary>Sınıfa göre kitap seç</summary><label>Sınıf düzeyi <select id="grade"><option value="">Tüm sınıflar</option><option value="5">5. sınıf</option><option value="6">6. sınıf</option><option value="7">7. sınıf</option><option value="8">8. sınıf</option></select></label></details>
    <p id="selection"></p><small>Sınıf düzeyleri öneridir. Tahmini sayfa sayıları kitap listesinde belirtilir.</small>
    <small id="category">Kitap türü listeden otomatik seçilir.</small><p id="count"></p><progress id="progress" value="0" max="1"></progress>
    <p id="status" role="status">Ekran kontrol ediliyor…</p>
    <label><input id="classCheck" type="checkbox"> Sınıf / şubeyi seçip “Seç” düğmesine bastım; bu sınıfa kitap ekleyeceğim.</label>
    <nav><button class="primary" id="all" type="button">Seçilen kitapları ekle</button><button id="stop" type="button">Durdur</button></nav>
    <details><summary>Seçilen kitaplar</summary><p>Seçtiğiniz gruptaki kitaplar aşağıda. Listeyi sınıf düzeyine göre daraltabilirsiniz.</p><ol id="list"></ol>
    <button id="reset" type="button">Hazır listeye dön</button></details>
    <label>📂 Kendi kitap listeni yükle<input id="file" type="file" accept=".csv,.json,.docx,.xlsx,.xls,.pdf"></label><small>Word (DOCX), Excel, PDF, CSV veya JSON yükleyin. Kitap Adı ve Sayfa Sayısı başlıklı tablo en iyi sonucu verir.</small>
    <nav><button id="report" type="button">Rapor indir</button><button id="resolve" type="button">Belirsiz kaydı kontrol ettim, atla</button></nav>
    <details id="review"><summary>Eklenemeyen kitapları incele</summary><div id="reviewList"></div></details>
    <small>Yükleme sırasında sınıfı değiştirmeyin ve bu sekmeyi açık tutun. Durdurma, gönderilmiş kaydı geri almaz.</small>
    </main></section>`;
  const ui = id => shadow.getElementById(id);
  const credit = document.createElement('footer');
  credit.textContent = 'by MBH';
  credit.style.cssText = 'text-align:right;padding:4px 12px 8px;color:#71808b;font:11px system-ui';
  shadow.querySelector('section').append(credit);
  let state, busy = false, halted = false, departing = false, notice = "", lastCheck = "";
  window.addEventListener("pagehide",()=>{departing=true;});
  window.addEventListener("pageshow",()=>{departing=false;});
  const catalog = BOOK_DATA.kitaplar.filter(b => !b.cilt_secimi_gerekli);
  const graded = catalog.some(b => b.sinif);
  const groupNames = {"temel-7-12":"100 Temel Eser · 7–12 yaş", "temel-12plus":"100 Temel Eser · 12+", "diger-7-12":"Diğer kitaplar · 7–12 yaş", "diger-12plus":"Diğer kitaplar · 12+"};
  const initial = () => ({grade:null, group:graded ? "diger-7-12" : null, history:[], failures:[], books: C.validate(graded ? C.selectCatalog(catalog,"diger-7-12") : catalog), index: 0, log: [], active: false, pending: null, tested: false, context: null, beat: 0});
  const rpc = async message => {
    const result = await OAWebExt.runtime.sendMessage(message);
    if (!result || result.error) throw Error(result?.error || "Eklenti bağlantısı kesildi. Sayfayı yenileyin.");
    return result;
  };
  const persist = () => departing ? Promise.resolve() : rpc({kind: "write", state: {...state, statusMessage: notice}});
  const context = () => JSON.stringify({url: location.origin + location.pathname,
    selections: [...document.querySelectorAll("select")].filter(s => !["ddlKitapTur", "ddlKitapAdi"].includes(s.id))
      .map(s => [s.id || s.name, s.value, s.selectedOptions[0]?.textContent.trim()])});
  function tableInfo() {
    const candidates = [];
    for (const table of document.querySelectorAll("table")) {
      const rows = [...table.rows].filter(r => r.closest("table") === table);
      for (const row of rows) {
        const labels = [...row.cells].map(c => C.norm(c.textContent));
        const title = labels.indexOf("kitap adı"), pages = labels.indexOf("sayfa sayısı");
        if (title >= 0 && pages >= 0) {
          candidates.push({table, title, pages, rows: rows.filter(r => r !== row).map(r => [...r.cells].map(c => c.textContent.trim()))});
          break;
        }
      }
    }
    if (candidates.length === 0 && /\/IOK19001\.aspx$/i.test(location.pathname)) {
      const empty = field('lblListeSonuc');
      const count = field('lblKayitSayisi');
      if (empty?.getClientRects().length && C.norm(empty.textContent) === 'kayıt bulunamadı.' &&
          (!count?.textContent.trim() || /^0(?:\s|$)/.test(count.textContent.trim()))) {
        classIdentity();
        return {table: empty.closest('table'), title: 0, pages: 1, rows: [], empty: true};
      }
    }
    if (candidates.length !== 1) throw Error("Kitap listesi güvenle okunamadı. Sınıfı seçip Seç düğmesine basın; ekran yüklenince tekrar deneyin.");
    return candidates[0];
  }
  function saveButton() {
    const buttons = [...document.querySelectorAll("[onclick],a[href],input[type=image],button,input[type=submit],img")].filter(e => {
      const code = (e.getAttribute("onclick") || "") + " " + (e.getAttribute("href") || "");
      return /\bAlanKontrolveKayit\s*\(/i.test(code) && e.getClientRects().length && !e.disabled;
    });
    // A clickable ancestor and its image can carry the same handler; use the outermost.
    const distinct = buttons.filter(b => !buttons.some(other => other !== b && other.contains(b)));
    if (distinct.length !== 1) throw Error("Kaydet düğmesi güvenle tanınamadı. Raporu indirip paylaşın; otomatik kayıt başlatılmadı.");
    return distinct[0];
  }
  function readiness() {
    const f = fields();
    if (Object.values(f).some(e => !e || e.disabled || !e.getClientRects().length)) throw Error("Kitap giriş ekranı hazır değil.");
    const table = tableInfo(); const save = saveButton();
    return {f, table, save};
  }
  function render() {
    if (!state) return;
    ui("selection").textContent = `${(Array.isArray(state.group) ? state.group.map(g=>groupNames[g]).join(' + ') : groupNames[state.group]) || 'Önceki / özel liste'}${state.grade ? ' · ' + state.grade + '. sınıf' : ''} · ${state.books.length} kitap · ${state.books.filter(b => b.tahmini).length} tahmini sayfa değeri`;
    for (const button of shadow.querySelectorAll("[data-group]")) {
      button.disabled = state.active || !!state.pending;
      button.classList.toggle("primary", (Array.isArray(state.group) ? state.group : [state.group]).includes(button.dataset.group));
      button.setAttribute("aria-pressed", String((Array.isArray(state.group) ? state.group : [state.group]).includes(button.dataset.group)));
    }
    ui("grade").disabled = state.active || !!state.pending;
    ui("grade").value = state.grade || "";
    ui("category").textContent = "ÇOCUK KİTAPLARI · " + (state.books[state.index] ? C.bookType(state.books[state.index]).name : "Tamamlandı");
    const added=state.log.filter(entry=>entry.sonuc === "Kaydı listede doğrulandı").length;
    const skipped=state.log.filter(entry=>entry.sonuc === "Aynı ad listede mevcut; atlandı").length;
    ui("count").textContent = `Eklenen: ${added} · Kalan: ${Math.max(0,state.books.length-state.index)} · Atlanan: ${skipped} · Toplam: ${state.books.length}`;
    if(state.active || state.pending || (state.context && state.index)){
      sessionStorage.setItem("oa:library-operation-view","1");
      const content=shadow.querySelector(".oa-current-content"),menu=shadow.querySelector(".oa-menu");
      if(content)content.hidden=false;if(menu)menu.hidden=true;
      const upload=content?.querySelector("details");if(upload)upload.open=true;
    }
    ui("progress").max = state.books.length; ui("progress").value = state.index;
    ui("status").textContent = notice || (state.pending ? `Kayıt sonucu bekleniyor: ${state.pending.book.kitap_adi}` : state.index >= state.books.length ? "Liste tamamlandı. Raporu indirebilirsiniz." : state.active ? "Yükleme sürüyor…" : `Sıradaki: ${state.books[state.index].kitap_adi}`);
    ui("all").disabled = state.active || !!state.pending || state.index >= state.books.length;
    ui("stop").disabled = !state.active;
    ui("file").disabled = state.active || !!state.pending;
    ui("reset").disabled = state.active || !!state.pending;
    ui("resolve").hidden = !state.pending || state.active;
    renderReview();
    const signature = JSON.stringify(state.books);
    if (signature !== lastCheck) {
      ui("list").replaceChildren(...state.books.map(b => {const li = document.createElement("li"); li.textContent = `${b.kitap_adi} — ${b.sayfa_sayisi} sayfa · ${C.bookType(b).name}${b.tahmini ? " · TAHMİNİ SAYFA" : ""}`; return li;}));
      lastCheck = signature;
    }
  }
  async function deferBook(reason, uncertain=false) {
    const book=state.pending?.book || state.books[state.index];
    const f=fields();
    if(f.title.value.trim() && C.titleKey(f.title.value)!==C.titleKey(book.kitap_adi)) throw Error("Giriş alanında başka kitap var; işlem durdu.");
    state.failures ||= [];
    state.failures.push({book:{...book},reason,uncertain});
    state.log.push({...book,sonuc:"İnceleme için ayrıldı",neden:reason,zaman:new Date().toISOString()});
    state.index++;state.pending=null;state.prepareSince=null;state.beat=Date.now();
    f.title.value="";f.pages.value="";
    if(state.index>=state.books.length)state.active=false;
    notice=state.active?"Bu kitap inceleme listesine ayrıldı; diğer kitaplarla devam ediliyor.":"Liste tamamlandı. Eklenemeyen kitapları incele bölümünü açın.";
    await persist();render();void tick();
  }
  function renderReview(){
    const items=state.failures||[];ui("review").hidden=!items.length;
    ui("review").querySelector("summary").textContent="Eklenemeyen kitapları incele · "+items.length;
    ui("reviewList").replaceChildren(...items.map(item=>{
      const row=document.createElement("div");row.style.cssText="padding:10px;margin:8px;border:1px solid #e8dcef;border-radius:12px";
      const reason=document.createElement("p");reason.textContent=item.reason;
      const title=document.createElement("input");title.value=item.book.kitap_adi;title.title="Kitap adını düzeltin";title.style.width="100%";
      const pages=document.createElement("input");pages.type="number";pages.min="1";pages.value=item.book.sayfa_sayisi;pages.title="Sayfa sayısı";pages.style.width="100%";
      const type=document.createElement("select");type.title="Kitap türünü seçin";for(const name of ["100 Temel Eser","7-12 Yaş","12 + Yaş"]){const o=document.createElement("option");o.value=o.textContent=name;type.append(o);}type.value=C.bookType(item.book).name;
      const retry=document.createElement("button");retry.textContent="Düzeltip sıraya al";
      const skip=document.createElement("button");skip.textContent="Atla";
      const locked=state.active||!!state.pending;for(const el of [title,pages,type,retry,skip])el.disabled=locked;
      retry.onclick=async()=>{try{
        if(state.context!==context())throw Error("Önce işlemin başladığı sınıfa dönün.");
        const table=tableInfo();
        if(table.rows.some(r=>C.titleKey(r[table.title])===C.titleKey(item.book.kitap_adi))){notice="Bu kitap e-Okul listesinde mevcut; yeniden eklenmeyecek.";}
        else{
          if(item.uncertain&&!confirm(item.book.kitap_adi+": e-Okul listesini kontrol edip kaydın bulunmadığını doğruladınız mı?"))return;
          const book=C.validate([{...item.book,kitap_adi:title.value,sayfa_sayisi:Number(pages.value),kitap_turu:type.value}])[0];
          const old=state.books.findIndex(b=>C.titleKey(b.kitap_adi)===C.titleKey(item.book.kitap_adi));
          if(state.books.some((b,i)=>i!==old&&C.titleKey(b.kitap_adi)===C.titleKey(book.kitap_adi)))throw Error("Bu kitap adı zaten yükleme listesinde var.");
          if(old>=0){state.books.splice(old,1);if(old<state.index)state.index--;}
          state.books.push(book);notice="Kitap sıraya alındı. Sınıfı onaylayıp Seçilen kitapları ekle düğmesine basın.";
        }
        state.failures=state.failures.filter(x=>x!==item);await persist();render();
      }catch(e){notice=e.message;render();}};
      skip.onclick=async()=>{state.failures=state.failures.filter(x=>x!==item);notice="Kitap inceleme listesinden atlandı.";await persist();render();};
      row.append(title,pages,type,reason,retry,skip);return row;
    }));
  }
  // Read only the selected class controls, never infer a class from book text.
  const BRIDGE = 'ogretmen-asistani:eokul:v1';
  const documentNonce = crypto.randomUUID();
  function classIdentity() {
    const selects = [...document.querySelectorAll('select')]
      .filter(s => !['ddlKitapTur', 'ddlKitapAdi'].includes(s.id) && s.getClientRects().length);
    const keys = new Set(), grades = new Set(), branches = new Set();
    for (const select of selects) {
      const label = (select.selectedOptions[0]?.textContent || '').normalize('NFKC')
        .toLocaleUpperCase('tr-TR').replace(/\s+/g, ' ').trim();
      const name = (select.id + ' ' + select.name).toLocaleLowerCase('tr-TR');
      const full = label.match(/^(1[0-2]|[1-9])\s*(?:\.?\s*SINIF\s*)?[-/]\s*([A-ZÇĞİÖŞÜ])(?:\s*ŞUBESİ)?$/u) ||
        label.match(/^(1[0-2]|[1-9])\s*\.?\s*SINIF\s+([A-ZÇĞİÖŞÜ])(?:\s*ŞUBESİ)?$/u);
      if (full) { keys.add(`${Number(full[1])}/${full[2]}`); continue; }
      if (/sinif|sınıf/.test(name)) {
        const grade = label.match(/^(1[0-2]|[1-9])\s*(?:\.?\s*SINIF)?$/u);
        if (!grade) throw Error('e-Okul sınıf seçimi okunamadı. Sınıfı seçip Seç düğmesine basın.');
        grades.add(Number(grade[1]));
      }
      if (/sube|şube/.test(name)) {
        const branch = label.match(/^([A-ZÇĞİÖŞÜ])(?:\s*ŞUBESİ)?$/u);
        if (!branch) throw Error('e-Okul şube seçimi okunamadı.');
        branches.add(branch[1]);
      }
    }
    if (grades.size > 1 || branches.size > 1) throw Error('e-Okul sınıf/şube seçimi belirsiz.');
    if (grades.size === 1 && branches.size === 1) keys.add(`${[...grades][0]}/${[...branches][0]}`);
    if (keys.size !== 1) throw Error('e-Okul sınıf/şubesi güvenle okunamadı; paket gönderilmedi.');
    const key = [...keys][0], [grade, branch] = key.split('/');
    if ((grades.size && !grades.has(Number(grade))) || (branches.size && !branches.has(branch)))
      throw Error('e-Okul sınıf seçimleri birbiriyle çelişiyor.');
    return key;
  }
  function assertAssistantClass() {
    if (state?.assistant && classIdentity() !== state.assistant.classKey)
      throw Error('Paketin sınıfı ile e-Okul sınıf/şubesi eşleşmiyor. Kayıt durduruldu.');
  }
  function packetBooks(packet) {
    if (!packet || packet.source !== 'ogretmen-asistani' || packet.kind !== 'class-library' ||
        packet.version !== 1 || typeof packet.class_id !== 'string' ||
        !/^(?:[1-9]|1[0-2])[-/][A-ZÇĞİÖŞÜ]$/iu.test(packet.class_id) ||
        JSON.stringify(packet).length > 2000000)
      throw Error('Geçersiz Öğretmen Asistanı sınıf kitaplığı paketi.');
    return C.validate(packet.books.map(b => ({...b,
      tahmini: typeof b.sayfa_sayisi_tahmini === 'boolean' ? b.sayfa_sayisi_tahmini : Boolean(b.tahmini)})));
  }
  function packetClass(packet) {
    return packet.class_id.normalize('NFKC').toLocaleUpperCase('tr-TR').replace('-', '/');
  }
  async function receiveAssistant(message) {
    if (!state) throw Error('Kitaplık motoru henüz hazır değil. Tekrar kontrol edin.');
    if (message.action === 'probe') {
      let classKey = null, error = '';
      try { readiness(); classKey = classIdentity(); } catch (e) { error = e.message; }
      return {bridge: BRIDGE, ok: true, classKey, context: context(), nonce: documentNonce,
        ready: !error && !busy && !state.active && !state.pending,
        error: error || (state.pending ? 'Belirsiz kayıt var; önce e-Okul panelinde kontrol edin.' :
          state.active || busy ? 'Kitaplık motorunda işlem devam ediyor.' : ''),
        progress: state.index, total: state.books.length,
        requestId: state.assistant?.classKey === classKey ? state.assistant.requestId || null : null};
    }
    if (message.action !== 'prepare') throw Error('Bu köprü yalnızca liste hazırlayabilir.');
    if (message.nonce !== documentNonce || message.context !== context())
      throw Error('Kontrolden sonra e-Okul ekranı değişti. Yeniden bağlantı kontrolü yapın.');
    readiness();
    const books = packetBooks(message.packet), classKey = packetClass(message.packet);
    if (classKey !== message.expectedClass || classKey !== classIdentity())
      throw Error(`Yanlış sınıf: paket ${classKey}, e-Okul ${classIdentity()}. Paket gönderilmedi.`);
    const fingerprint = JSON.stringify({classKey, books});
    // Retrying the same delivery must not reset progress or a pending operation.
    if (state.assistant?.requestId === message.requestId) {
      if (state.assistant.fingerprint !== fingerprint) throw Error('Aynı teslim kimliği farklı kitap listesiyle kullanılamaz.');
      return {bridge: BRIDGE, ok: true, prepared: true, duplicate: true, count: books.length, classKey};
    }
    if (busy || state.active || state.pending) throw Error('Devam eden veya belirsiz işlem var. Paket alınmadı.');
    if (state.index || state.log.length || state.assistant)
      throw Error('Önceki liste/ilerleme korunuyor. Raporu alın, panelde Hazır listeye dön seçeneğini kullanıp yeniden kontrol edin.');
    if (fields().title.value.trim() || fields().pages.value.trim())
      throw Error('e-Okul giriş alanları dolu. Önce mevcut bilgiyi kontrol edin.');
    busy = true;
    try {
      const next = {...initial(), grade: null, group: null, books, context: message.context,
        assistant: {classKey, sourceId: message.packet.class_id, requestId: message.requestId, fingerprint}};
      await rpc({kind: 'write', state: next});
      state = next; halted = false; ui('classCheck').checked = false;
      notice = `${classKey} sınıfı için ${books.length} kitap alındı. Sınıfı onaylayıp Seçilen kitapları ekle düğmesini kullanın.`;
      shadow.querySelector('main').hidden = false; ui('collapse').textContent = '−'; render();
      return {bridge: BRIDGE, ok: true, prepared: true, count: books.length, classKey};
    } finally {busy = false;}
  }

  async function pause(message) {state.active = false; notice = message; await persist(); render();}
  const pace = OAPace.selector();
  ui("all").before(pace.label);
  const tick = OAActiveTask(step, () => state?.active, 500);
  async function step() {
    if (!state || busy || (!state.active && !state.pending) || (halted && !state.pending)) return;
    busy = true;
    try {
      if (context() !== state.context) {
        if (!state.active) return;
        throw Error("Sınıf, dönem veya ekran değişti. İşlem durdu. Önceki sınıfa dönerek durumu kontrol edin.");
      }
      assertAssistantClass();
      const f = fields();
      const table = tableInfo();
      if (state.pending) {
        if (C.verified(state.pending, table.rows, table.title, table.pages, !f.title.value.trim() && !f.pages.value.trim())) {
          state.log.push({...state.pending.book, sonuc: "Kaydı listede doğrulandı", zaman: new Date().toISOString()});
          state.index++; state.pending = null; state.tested = true; state.beat = Date.now();
          if (state.mode === "one" || state.index >= state.books.length) state.active = false;
          notice = state.index >= state.books.length ? "Liste tamamlandı. Raporu indirebilirsiniz." : state.active ? "Kayıt doğrulandı. Sıradaki kitap hazırlanıyor…" : "Kayıt doğrulandı. Kalanları yükleyebilirsiniz.";
          await persist(); render(); return;
        }
        if (state.active && Date.now() - state.pending.time > 45000) {await deferBook("Kayıt sonucu doğrulanamadı; yeniden göndermeden e-Okul listesini kontrol edin.",true);return;}
        return;
      }
      if (state.pace && Date.now() > state.pace.endsAt) throw Error("İşlem süresi doldu.");
      if (state.index >= state.books.length) {await pause("Liste tamamlandı."); return;}
      const wait = OAPace.remaining(state.pace);
      if (wait) {notice = "Sıradaki kitap için bekleniyor.";render();return wait;}
      const {save} = readiness();
      if (f.title.value.trim() || f.pages.value.trim()) throw Error("Giriş alanlarında mevcut bilgi var. Kaydedin veya alanları temizleyip tekrar başlayın.");
      const book = state.books[state.index];
      if (table.rows.some(cells => C.titleKey(cells[table.title]) === C.titleKey(book.kitap_adi))) {
        state.log.push({...book, sonuc: "Aynı ad listede mevcut; atlandı", zaman: new Date().toISOString()});
        state.index++; state.beat = Date.now(); notice = `Listede mevcut, atlandı: ${book.kitap_adi}`;
        if (state.index >= state.books.length) {state.active = false; notice = "Liste tamamlandı. Raporu indirebilirsiniz.";}
        await persist(); render(); return;
      }
      const targetType = C.bookType(book);
      const groupOption=[...f.group.options].find(o=>C.norm(o.textContent)==="çocuk kitapları");
      const typeOption=[...f.type.options].find(o=>C.norm(o.textContent)===C.norm(targetType.name));
      const groupValue=groupOption?.value ?? "__missing__",typeValue=typeOption?.value ?? "__missing__";
      if (f.group.value !== groupValue || f.type.value !== typeValue) {
        state.prepareSince ||= Date.now();
        if (Date.now() - state.prepareSince > 45000) {await deferBook("Kitap grubu ve türü hazırlanamadı.");return;}
        const select = f.group.value !== groupValue ? f.group : f.type;
        const value = select === f.group ? groupValue : typeValue;
        if (![...select.options].some(option => option.value === value)) {
          if(Date.now()-state.prepareSince<5000)return;
          await deferBook("Gerekli kitap grubu veya tür seçeneği bulunamadı.");return;
        }
        const navigation = OAPace.claimNavigation("library");
        if (navigation) return navigation;
        state.beat = Date.now();
        await persist();
        if (!state.active || halted || context() !== state.context) return;
        select.value = value;
        OAPace.recordNavigation("library");
        select.dispatchEvent(new Event("change", {bubbles: true}));
        notice = "Sonraki kitap için grup ve tür hazırlanıyor…";
        render(); return; // Allow dependent options and ASP.NET postback to finish.
      }
      state.prepareSince = null;
      if (f.title.maxLength > 0 && book.kitap_adi.length > f.title.maxLength) {await deferBook("Kitap adı e-Okul alanının sınırını aşıyor.");return;}
      const navigation = OAPace.claimNavigation("library");
      if (navigation) return navigation;
      f.title.value = book.kitap_adi; f.pages.value = String(book.sayfa_sayisi);
      for (const e of [f.title, f.pages]) {e.dispatchEvent(new Event("input", {bubbles: true})); e.dispatchEvent(new Event("change", {bubbles: true}));}
      if (f.title.value !== book.kitap_adi || f.pages.value !== String(book.sayfa_sayisi)) throw Error("Giriş alanları doldurulamadı.");
      OAPace.mark(state.pace);
      state.pending = {book, before: C.matchingRows(table.rows, book, table.title, table.pages), time: Date.now()};
      state.beat = Date.now(); notice = "";
      await persist(); // Commit the uncertain operation before any irreversible click.
      if (!state.active || halted) {render(); return;}
      if (context() !== state.context) throw Error("Sınıf değişti; kayıt gönderilmedi.");
      assertAssistantClass();
      OAPace.recordNavigation("library");save.click(); render();
    } catch (error) {
      state.active = false; notice = error.message;
      try {await persist();} catch {} render();
    } finally {busy = false;}
  }
  async function start(mode) {
    if (busy || state.active || state.pending) return;
    try {
      if((await OAWebExt.runtime.sendMessage({kind:'read',scope:'library-delete'}))?.state?.active)throw Error('Önce kitaplık silme işlemini durdurun.');
      if (!ui("classCheck").checked) throw Error("Önce sınıf / şube seçiminizi onaylayın.");
      readiness();
      assertAssistantClass();
      if (state.grade) {
        const classLabels = [...document.querySelectorAll("select")].filter(e => !["ddlKitapTur","ddlKitapAdi"].includes(e.id)).map(e => e.selectedOptions[0]?.textContent || "");
        const detected = classLabels.map(text => text.match(/([5-8])\s*\.?\s*sınıf/i)).filter(Boolean).map(match => Number(match[1]));
        if (detected.length && detected.some(grade => grade !== state.grade)) throw Error(`Listede ${state.grade}. sınıf seçili; e-Okul sınıf seçimiyle eşleşmiyor.`);
      }
      state.prepareSince = null;
      if (state.context && state.context !== context()) throw Error("Bu işlem başka sınıfta başladı. O sınıfa dönün veya raporu indirip hazır listeyi yeniden başlatın.");
      state.pace = OAPace.schedule(pace.minutes(), mode === "one" ? 1 : Math.max(1,state.books.length-state.index));
      state.context = context(); state.active = true; state.mode = mode; state.beat = Date.now(); halted = false; notice = "";
      await persist(); render(); await tick();
    } catch (error) {state.active = false; notice = error.message; render();}
  }
  ui("all").onclick = () => start("all");
  ui("stop").onclick = () => {halted = true; tick.cancelPending(); pause("Durduruldu. Gönderilmiş bir kayıt varsa sonucu e-Okul'dan kontrol edin.").catch(e => {notice = e.message; render();});};
  ui("collapse").onclick = () => {const main = shadow.querySelector("main"); main.hidden = !main.hidden; ui("collapse").textContent = main.hidden ? "+" : "−";};
  async function chooseSelection(group, grade = null) {
    if (busy || state.active || state.pending) return;
    busy = true;
    try {
      const groups = Array.isArray(group) ? group : [group];
      if (!groups.length) throw Error("En az bir kitap grubu seçin.");
      const combined = groups.flatMap(g=>C.selectCatalog(catalog,g,grade));
      const seen = new Set();
      const books = combined.filter(b=>{const key=C.titleKey(b.kitap_adi);if(seen.has(key))return false;seen.add(key);return true;});
      const skipped = combined.length-books.length;
      if (!books.length) throw Error("Bu grupta seçilen sınıfa ait kitap yok. Başka sınıf veya Tüm uygun sınıflar seçin.");
      const history = [...(state.history || [])];
      if (state.index || state.log.length) history.push({sinif:state.grade, kayitlar:state.log, kalanlar:state.books.slice(state.index), zaman:new Date().toISOString()});
      state = {...initial(),grade,group:groups,books:C.validate(books),history};
      halted = false; ui("classCheck").checked = false;
      notice = `${groups.length} grup · ${books.length} kitap seçildi.${skipped ? " " + skipped + " tekrar eden kitap listeden çıkarıldı." : ""} e-Okul sınıfını onaylayıp yüklemeyi başlatın.`;
      await persist(); render();
    } catch(error) {notice = error.message;render();} finally {busy = false;}
  }
  for (const button of shadow.querySelectorAll("[data-group]")) button.onclick = () => {const groups = Array.isArray(state.group) ? [...state.group] : state.group ? [state.group] : [];const key=button.dataset.group;void chooseSelection(groups.includes(key)?groups.filter(g=>g!==key):[...groups,key],state.grade);};
  ui("grade").onchange = () => chooseSelection(state.group || "diger-7-12", Number(ui("grade").value) || null);
  ui("reset").onclick = () => chooseSelection("diger-7-12");
  ui("file").onchange = async event => {
    if (busy || state.active || state.pending) return;
    busy = true;
    try {
      const file = event.target.files[0]; if (!file) return;
      if (file.size > 15000000) throw Error("Dosya 15 MB'dan küçük olmalı.");
      notice = "Dosyanız okunuyor…"; render();
      const text = /\.(json|csv)$/i.test(file.name) ? await file.text() : ""; let books, assistant = null;
      if (/\.json$/i.test(file.name)) {
  const data = JSON.parse(text);
  if (data.source === 'ogretmen-asistani' && data.kind === 'class-library') {
    packetBooks(data);
    const classKey = packetClass(data);
    if (classKey !== classIdentity()) throw Error('JSON sınıfı ile e-Okul sınıf/şubesi eşleşmiyor.');
    assistant = {classKey, sourceId: data.class_id};
  }

  if (
    !Array.isArray(data) &&
    data.kind &&
    data.kind !== "class-library"
  ) {
    throw Error("Bu JSON sınıf kitaplığı aktarım paketi değil.");
  }

  const rows = Array.isArray(data)
    ? data
    : Array.isArray(data.books)
      ? data.books
      : data.kitaplar;

  if (!Array.isArray(rows)) {
    throw Error("JSON içinde okunabilir bir kitap listesi bulunamadı.");
  }

  books = C.validate(
    rows
      .filter(b => !b.cilt_secimi_gerekli)
      .map(b => ({
        ...b,
        tahmini:
          typeof b.sayfa_sayisi_tahmini === "boolean"
            ? b.sayfa_sayisi_tahmini
            : Boolean(b.tahmini),
      }))
  );
}
      else if (/\.csv$/i.test(file.name)) books = C.parseCSV(text);
      else books = await OABookImport.read(file);
      if (state.index && !confirm("Yeni dosya mevcut ilerlemeyi sıfırlar. Devam edilsin mi?")) return;
      state = {...initial(), grade:null, group:null, books, ...(assistant ? {assistant, context: context()} : {})}; notice = `${books.length} kitap okundu. Seçilen kitaplar bölümünden listeyi kontrol edip ekleyebilirsiniz.`;
      ui("classCheck").checked = false; await persist(); render();
    } catch (error) {notice = error.message; render();}
    finally {busy = false; event.target.value = "";}
  };
  ui("resolve").onclick = async () => {
    if (busy || state.active || !state.pending) return;
    if (!confirm(`${state.pending.book.kitap_adi}: e-Okul listesini kontrol ettiniz mi? Bu kayıt yeniden gönderilmeden atlanacak ve raporda elle kontrol edildi olarak kalacak.`)) return;
    state.log.push({...state.pending.book, sonuc: "Belirsiz sonuç; kullanıcı kontrol ederek atladı", zaman: new Date().toISOString()});
    state.index++; state.pending = null; notice = "Kayıt atlandı. Alanları temizleyip devam edebilirsiniz."; await persist(); render();
  };
  ui("report").onclick = () => {
    const report = {surum: "1.2.0", olusturma: new Date().toISOString(), islenen: state.index, toplam: state.books.length,
      sinif:state.grade, kaynak_sinif:state.assistant?.classKey || null, grup:state.group, onceki_islemler:state.history || [], kayitlar: state.log, belirsiz_kayit: state.pending?.book || null, kalanlar: state.books.slice(state.index), inceleme:state.failures||[], mesaj: notice,
      ekran: {alanlar: Object.fromEntries(Object.entries(fields()).map(([k,v]) => [k, !!v])), kaydet: [...document.querySelectorAll("[onclick]")].filter(e => /AlanKontrolveKayit/.test(e.getAttribute("onclick"))).map(e => ({tag: e.tagName, id: e.id}))}};
    const url = URL.createObjectURL(new Blob([JSON.stringify(report, null, 2)], {type: "application/json"}));
    const a = document.createElement("a"); a.href = url; a.download = "eokul-yukleme-raporu.json"; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  // Manual page interaction pauses the sequence before a new save can be issued.
  document.addEventListener("change", event => {
    if (event.isTrusted && state?.active && event.target.closest("select")) {halted = true; pause("Sayfadaki seçim değişti; yükleme durdu.").catch(() => {});}
  }, true);
  (async () => {
    try {
      state = (await rpc({kind: "read"})).state || initial();
      notice = state.statusMessage || "";
      // Migrate the remaining queue without changing progress or the pending journal.
      state.books = C.validate(state.books);
      if (state.active && (Date.now() - Math.max(state.beat, state.pace?.nextAt || 0) > 60000 || state.context !== context())) {
        state.active = false; notice = "Önceki işlem duraklatıldı. Sınıfı ve varsa belirsiz kaydı kontrol edin."; await persist();
      }
      render();
      await tick();
    } catch (error) {ui("status").textContent = error.message;}
  })();
})();





