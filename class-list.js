(() => {
  "use strict";
const endpoint = '/IlkOgretim/OKL/IOK11012.aspx';
let available = [], busy = false, controller = null;
const clean = s => String(s || '').replace(/\s+/g, ' ').trim();
const normalize = s => clean(s).toLocaleLowerCase('tr-TR');
const escapeHTML = s => String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function readPage(options = {}) {
 const signal = options.signal ?? controller?.signal;
 return OAPace.request(async () => {
  const r = await fetch(endpoint, {credentials:'include', ...options, signal});
  if (!r.ok || new URL(r.url).pathname.toLowerCase() !== endpoint.toLowerCase()) throw Error('e-Okul oturumu veya erişim doğrulanamadı. e-Okul’a yeniden giriş yapın.');
  const doc = new DOMParser().parseFromString(await r.text(), 'text/html');
  if (!doc.querySelector('#ddlSinifSube') || !doc.querySelector('#Form1')) throw Error('Sınıf ekranına erişilemiyor. Yetkili e-Okul oturumunu kontrol edin.');
  return doc;
 }, signal);
}
function parseStudents(doc, cls, includeTC) {
  const selected=doc.querySelector('#ddlSinifSube');
  if(selected.value!==cls.id) throw Error('Dönen sınıf seçimi beklenen sınıfla eşleşmiyor.');
  const table=doc.querySelector('table#dgOgrenciler, table[id$="_dgOgrenciler"]');
  if(!table) throw Error('Öğrenci tablosu gelmedi. Listeleme formu veya oturum değişmiş olabilir.');
  const header=[...table.rows].find(r=>[...r.cells].some(c=>/öğrenci.*(?:adı|ad soyad)/.test(normalize(c.textContent))));
  if(!header) throw Error('Öğrenci tablosunun sütunları doğrulanamadı.');
  const titles=[...header.cells].map(c=>normalize(c.textContent));
  const noIndex=titles.findIndex(t=>/^(?:öğrenci|okul)\s*(?:no|numarası)/.test(t));
  const nameIndex=titles.findIndex(t=>/öğrenci.*(?:adı|ad soyad)/.test(t));
  if(noIndex<0 || nameIndex<0) throw Error('No ve Ad Soyad sütunları bulunamadı.');
  const students=[], seen=new Set();
  for(const row of table.rows){
    if(row===header || row.closest('table')!==table)continue;
    const no=clean(row.cells[noIndex]?.textContent),name=clean(row.cells[nameIndex]?.textContent);
    if(!/^\d{1,10}$/.test(no))continue;
    if(!name || seen.has(no))throw Error('Öğrenci satırları eksik veya yinelenmiş; çıktı oluşturulmadı.');
    const student={no,name};
    if(includeTC){const inputs=[...row.querySelectorAll('input[type=hidden]')].filter(e=>/hdnTCNo/i.test(e.id+' '+e.name));const tc=inputs.length===1?clean(inputs[0].value):'';if(!/^\d{11}$/.test(tc))throw Error('Seçilen TC bilgisi bazı öğrencilerde bulunamadı; çıktı oluşturulmadı.');student.tc=tc;}
    students.push(student);seen.add(no);
  }
  if(!students.length && !/öğrenci bulunamadı|kayıt bulunamadı|kayıt yok/i.test(clean(table.textContent)))throw Error('Öğrenci satırları doğrulanamadı; boş liste dışa aktarılmadı.');
  return students;
}
async function fetchClass(cls, includeTC) {
  const doc=await readPage(),form=doc.querySelector('#Form1');
  if(![...doc.querySelectorAll('#ddlSinifSube option')].some(o=>o.value===cls.id))throw Error('Sınıfa erişim değişti. Paneli yeniden açın.');
  const data=new URLSearchParams();
  // Preserve the fresh ASP.NET state, excluding student data and save actions.
  for(const input of form.querySelectorAll('input[type=hidden]')){
    if(/^__/.test(input.name) || input.name==='hdnDonem')data.append(input.name,input.value);
  }
  data.set('__EVENTTARGET','');data.set('__EVENTARGUMENT','');
  data.set('RaporEkranKodu','IOK11012');data.set('SecilmisKurum','');
  data.set('ddlSinifSube',cls.id);data.set('ddlKulupler',doc.querySelector('#ddlKulupler')?.value || '-2');
  data.set('hdnListe','1');data.set('btnListele','Öğrenci Listesi');
  const result=await readPage({method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},referrer:new URL('/IlkOgretim/OKL/IOK00011.aspx',location.origin).href,body:data.toString()});
  return {name:cls.name,students:parseStudents(result,cls,includeTC)};
}
function refreshExports(){const panel=document.getElementById('oa-class-list-panel');if(!panel)return;const selected=panel.querySelector('.oa-class-choice:checked');for(const kind of ['excel','word','pdf'])panel.querySelector('#oa-class-list-'+kind).disabled=busy||!selected;}
window.addEventListener('pagehide',()=>controller?.abort());
async function exportSelected(kind, pace){
  if(busy)return;const panel=document.getElementById('oa-class-list-panel'),status=panel.querySelector('#oa-class-list-status');
  const ids=[...panel.querySelectorAll('.oa-class-choice:checked')].map(e=>e.value),classes=available.filter(c=>ids.includes(c.id)),tc=panel.querySelector('#oa-class-list-tc').checked;
  if(!classes.length)return;
  busy=true;controller=new AbortController();refreshExports();panel.querySelectorAll('input').forEach(e=>e.disabled=true);let results=[];pace.input.disabled=true;
  try{const gap=OAPace.interval(pace.minutes(),classes.length);for(const [i,cls] of classes.entries()){if(i){status.textContent="Sıradaki sınıf için bekleniyor.";if(!(await OAPace.wait(gap,controller.signal)))break;}status.textContent=`${cls.name} alınıyor (${i+1}/${classes.length})…`;results.push(await fetchClass(cls,tc));}
    if(controller.signal.aborted)throw Error('İşlem durduruldu.');
    const exporter=globalThis.OAClassListExport;
    let blob,name;
    if(kind==='excel'){blob=exporter.xlsx(results,tc);name='Sınıf Listeleri.xlsx';}
    else if(results.length>1){blob=await exporter.bundle(results,tc,kind);name='Sınıf Listeleri - '+(kind==='word'?'Word':'PDF')+'.zip';}
    else{blob=kind==='word'?exporter.docx(results,tc):await exporter.pdf(results[0],tc);name=results[0].name.replace('/','-')+' Sınıf Listesi.'+(kind==='word'?'docx':'pdf');}
    if(controller.signal.aborted)throw Error('İşlem durduruldu.');
    exporter.download(blob,name);status.textContent=`${classes.length} sınıf, ${results.reduce((n,c)=>n+c.students.length,0)} öğrenci için dosya hazırlandı.`;
  }catch(e){status.textContent=controller.signal.aborted?'İşlem durduruldu.':e.message;}
  finally{for(const c of results){for(const s of c.students){delete s.tc;}c.students.length=0;}results=[];busy=false;controller=null;pace.input.disabled=false;panel.querySelectorAll('input').forEach(e=>e.disabled=false);refreshExports();}
}

async function loadClasses() {
  if(busy)return;
  available=[];
  const box = document.getElementById("oa-class-list-classes");
  const status = document.getElementById("oa-class-list-status");

  if (!box) return;

  box.innerHTML = "Sınıflar alınıyor...";
  if (status) status.textContent = "e-Okul'dan sınıflar okunuyor...";

  try {
    const doc = await readPage();

    const classes = [...doc.querySelectorAll("#ddlSinifSube option")]
      .filter(option => option.value && option.value !== "-1")
      .map(option => {
        const raw = option.textContent.trim();

        const match = raw.match(
          /(\d+)\.\s*Sınıf\s*\/\s*([A-ZÇĞİÖŞÜ])/i
        );

        if (!match) return null;

        return {
          id: option.value,
          grade: match[1],
          branch: match[2].toUpperCase(),
          name: `${match[1]}/${match[2].toUpperCase()}`
        };
      })
      .filter(cls=>cls && /^[5-8]$/.test(cls.grade));
    available=classes;

    if (!classes.length) {
      throw new Error("Erişilebilir sınıf bulunamadı.");
    }

    const groups = {};

    for (const cls of classes) {
      if (!groups[cls.grade]) groups[cls.grade] = [];
      groups[cls.grade].push(cls);
    }

    box.innerHTML = `
      <label style="
        display:flex;
        align-items:center;
        gap:8px;
        padding:9px;
        margin-bottom:8px;
        border:1px solid #dce3f4;
        border-radius:9px;
        background:#eef2ff;
        font-weight:700;
        cursor:pointer;
      ">
        <input
          type="checkbox"
          id="oa-class-list-all"
        >
        TÜMÜ
      </label>

      <div id="oa-class-groups"></div>
    `;

    const groupsBox = box.querySelector("#oa-class-groups");

    for (const grade of Object.keys(groups).sort((a, b) => a - b)) {
      const detail = document.createElement("details");

      detail.style.cssText = `
        margin-top:7px;
        border:1px solid #dce3f4;
        border-radius:9px;
        background:white;
        overflow:hidden;
      `;

      detail.innerHTML = `
        <summary style="
          display:flex;
          align-items:center;
          gap:8px;
          padding:10px;
          background:#f8faff;
          cursor:pointer;
          font-weight:700;
        ">
          <input
            type="checkbox"
            class="oa-grade-choice"
            data-grade="${grade}"
          >
          <span>${grade}. Sınıflar</span>
        </summary>

        <div style="
          display:grid;
          grid-template-columns:repeat(4,1fr);
          gap:7px;
          padding:9px;
        ">
          ${groups[grade].map(cls => `
            <label style="
              display:flex;
              align-items:center;
              justify-content:center;
              gap:4px;
              padding:7px 4px;
              border:1px solid #dce3f4;
              border-radius:8px;
              cursor:pointer;
            ">
              <input
                type="checkbox"
                class="oa-class-choice"
                data-grade="${grade}"
                data-name="${cls.name}"
                value="${escapeHTML(cls.id)}"
              >
              ${cls.name}
            </label>
          `).join("")}
        </div>
      `;

      groupsBox.append(detail);
    }

    const all = box.querySelector("#oa-class-list-all");
    const choices = [...box.querySelectorAll(".oa-class-choice")];
    const gradeChoices = [...box.querySelectorAll(".oa-grade-choice")];

    function refreshChecks() {
      for (const gradeChoice of gradeChoices) {
        const grade = gradeChoice.dataset.grade;

        const children = choices.filter(
          choice => choice.dataset.grade === grade
        );

        const checked = children.filter(choice => choice.checked);

        gradeChoice.checked =
          children.length > 0 &&
          checked.length === children.length;

        gradeChoice.indeterminate =
          checked.length > 0 &&
          checked.length < children.length;
      }

      const checked = choices.filter(choice => choice.checked);

      all.checked =
        choices.length > 0 &&
        checked.length === choices.length;

      all.indeterminate =
        checked.length > 0 &&
        checked.length < choices.length;
      refreshExports();
    }

    all.addEventListener("change", () => {
      choices.forEach(choice => {
        choice.checked = all.checked;
      });

      refreshChecks();
    });

    gradeChoices.forEach(gradeChoice => {
      gradeChoice.addEventListener("click", event => {
        event.stopPropagation();
      });

      gradeChoice.addEventListener("change", () => {
        const grade = gradeChoice.dataset.grade;

        choices
          .filter(choice => choice.dataset.grade === grade)
          .forEach(choice => {
            choice.checked = gradeChoice.checked;
          });

        refreshChecks();
      });
    });

    choices.forEach(choice => {
      choice.addEventListener("change", refreshChecks);
    });
    refreshChecks();

    if (status) {
      status.textContent =
        `${classes.length} sınıf bulundu. Almak istediğiniz sınıfları seçin.`;
    }

  } catch (error) {
    refreshExports();
    box.textContent = "Sınıflar alınamadı.";

    if (status) {
      status.textContent =
        error?.message || "Sınıflar alınırken hata oluştu.";
    }
  }
}  
globalThis.OAOpenClassList = function () {
    let panel = document.getElementById("oa-class-list-panel");

    if (!panel) {
      panel = document.createElement("section");
      panel.id = "oa-class-list-panel";

      panel.style.cssText = `
        position:fixed;
        right:14px;
        bottom:14px;
        width:390px;
        max-height:90vh;
        overflow-y:auto;
        max-width:94vw;
        z-index:2147483600;
        background:#fff;
        border:1px solid #dce3f4;
        border-radius:16px;
        box-shadow:0 8px 30px #20335722;
        color:#172b4d;
        font:14px/1.5 system-ui;
      `;

      panel.innerHTML = `
        <header style="
          padding:12px 16px;
          background:linear-gradient(110deg,#3857d6,#5544bf);
          color:white;
          font-weight:700;
          display:flex;
          justify-content:space-between;
          align-items:center;
        ">
          <span>👥 Sınıf Listesi Al</span>
          <button
            id="oa-class-list-close"
            type="button"
            style="
              border:0;
              background:transparent;
              color:white;
              font-size:20px;
              cursor:pointer;
            "
          >×</button>
        </header>

        <main style="padding:16px">
          <p style="margin-top:0">
            Erişebildiğiniz sınıfların öğrenci listelerini
            e-Okul'dan hazırlayın.
          </p>

          <div
            id="oa-class-list-classes"
            style="
              padding:12px;
              border:1px solid #dce3f4;
              border-radius:10px;
              background:#f8faff;
            "
          >
            Sınıflar henüz alınmadı.
          </div>

          <label style="display:block;margin:14px 0">
            <input
              id="oa-class-list-tc"
              type="checkbox"
            >
            TC Kimlik No'yu dahil et
          </label>

          <div style="
  display:grid;
  grid-template-columns:repeat(3,1fr);
  gap:8px;
">
  <button
    id="oa-class-list-excel"
    type="button"
    disabled
    title="Seçilen sınıfları Excel dosyası olarak indir"
    style="
      padding:9px 6px;
      border:1px solid #dce3f4;
      border-radius:9px;
      background:#f8faff;
      color:#243b72;
      font:600 12px system-ui;
      cursor:pointer;
    "
  >📊 Excel'e Aktar</button>

  <button
    id="oa-class-list-word"
    type="button"
    disabled
    title="Seçilen sınıfları Word dosyası olarak indir"
    style="
      padding:9px 6px;
      border:1px solid #dce3f4;
      border-radius:9px;
      background:#f8faff;
      color:#243b72;
      font:600 12px system-ui;
      cursor:pointer;
    "
  >📝 Word'e Aktar</button>

  <button
    id="oa-class-list-pdf"
    type="button"
    disabled
    title="Seçilen sınıfları PDF dosyası olarak indir"
    style="
      padding:9px 6px;
      border:1px solid #dce3f4;
      border-radius:9px;
      background:#f8faff;
      color:#243b72;
      font:600 12px system-ui;
      cursor:pointer;
    "
  >📄 PDF'e Aktar</button>
</div>

          <p
            id="oa-class-list-status"
            style="
              margin:14px 0 0;
              padding:10px;
              background:#eef2ff;
              border-radius:9px;
              color:#3048a5;
            "
          >
            Hazır.
          </p>
        </main>
      `;

      document.body.append(panel);
      globalThis.OADecoratePanel?.(panel);

      panel.querySelector("#oa-class-list-close").onclick = () => {
        controller?.abort();
        panel.hidden = true;
      };
      const pace=OAPace.selector();
      panel.querySelector('#oa-class-list-status').before(pace.label);
      for(const kind of ['excel','word','pdf'])panel.querySelector('#oa-class-list-'+kind).onclick=()=>void exportSelected(kind,pace);
    }

    panel.hidden = false;
loadClasses();
  };
})();
