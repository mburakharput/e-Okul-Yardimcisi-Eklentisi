(() => {
  'use strict';
  if (document.getElementById('eokul-students') || !document.getElementById('Ogrenci_listesi1_dgListe')) return;
  const norm = s => String(s || '').replace(/\s+/g, ' ').trim().toLocaleLowerCase('tr-TR');
  const tables = () => [...document.querySelectorAll('table')].map(table => {
    const rows = [...table.rows].filter(r => r.closest('table') === table);
    const header = rows.find(r => {
      const labels = [...r.cells].map(c => norm(c.textContent));
      return (labels.includes('okul no') && labels.includes('adı soyadı')) ||
        (labels.includes('kitap grubu') && labels.some(x => ['kitap türü', 'kitap türü', 'kitap adı'].includes(x)));
    });
    return header ? {table, rows, header} : null;
  }).filter(Boolean);
  if (!tables().some(t => [...t.header.cells].some(c => norm(c.textContent) === 'okul no'))) return;
  if (document.getElementById('eokul-student-inspector')) return;
  const host = document.createElement('div');
  host.id = 'eokul-student-inspector';
  host.style.cssText = 'position:fixed;right:14px;bottom:14px;z-index:2147483647;width:310px;max-width:90vw';
  const root = host.attachShadow({mode:'closed'});
  root.innerHTML = `<style>:host{all:initial}section{font:14px/1.5 system-ui;background:white;color:#173047;border:1px solid #b9ccd9;border-radius:12px;padding:16px;box-shadow:0 4px 24px #17304733}b{display:block}button{font:inherit;background:#007b78;color:white;border:0;border-radius:7px;padding:10px;cursor:pointer}p{margin:8px 0}</style><section><b>Öğrenci okuma kayıtları · hazırlık</b><p>Bir öğrenciyi açtıktan sonra ekran raporunu indirin. Bu düğme kayıt yapmaz.</p><button type="button">Ekran raporu indir</button><p role="status"></p></section>`;
  document.body.append(host);
  const describe = e => ({tag:e.tagName.toLowerCase(), id:e.id || null, name:e.getAttribute('name'), type:e.getAttribute('type'), disabled:!!e.disabled,
    events:['onclick','onchange','href'].flatMap(attr => {
      const code = e.getAttribute(attr) || '';
      const functions = [...code.matchAll(/([A-Za-z_$][\w$]*)\s*\(/g)].map(m => m[1]);
      return functions.length ? [{attribute:attr, functions:[...new Set(functions)]}] : [];
    })});
  root.querySelector('button').onclick = () => {
    const allowed = new Set(['seç','okul no','adı soyadı','kitap grubu','kitap türü','kitap adı','sayfa sayısı']);
    const report = {version:1, purpose:'student-screen-structure',
      tables:tables().map(({table,rows,header}) => ({id:table.id || null,
        columns:[...header.cells].map(c => allowed.has(norm(c.textContent)) ? norm(c.textContent) : '(diğer sütun)'),
        rowCount:rows.length,
        sampleRows:rows.filter(r => r !== header).slice(0,3).map(r => [...r.cells].map((c,index) => ({column:index,controls:[...c.querySelectorAll('input,select,button,a,img,[onclick]')].map(describe)})))
      })),
      controls:[...document.querySelectorAll('select,input:not([type=hidden]),button,a[onclick],img[onclick],[onclick]')].filter(e => e.getClientRects().length).map(describe)
    };
    const url = URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:'application/json'}));
    const a = document.createElement('a'); a.href=url; a.download='eokul-ogrenci-ekran-raporu.json'; a.click();
    setTimeout(() => URL.revokeObjectURL(url),1000);
    root.querySelector('[role=status]').textContent='Rapor indirildi. Dosyayı bu sohbete ekleyebilirsiniz.';
  };
})();
