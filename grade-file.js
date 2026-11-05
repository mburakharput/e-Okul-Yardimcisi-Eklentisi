(() => {
  'use strict';
  const maxBytes = 1024 * 1024;

  const metadataColumns = ['Sınıf', 'Öğretim Yılı', 'Dönem', 'Ders'];
  const studentColumn = 'Okul No';

  function readWorkbook(bytes) {
    const workbook = XLSX.read(bytes, {type: 'array'});
    const meta = workbook.Sheets.Bilgiler;
    const grades = workbook.Sheets.Notlar;
    if (!meta || !grades) throw Error('Excel dosyasında Bilgiler ve Notlar sayfaları olmalı.');
    const table = sheet => XLSX.utils.sheet_to_json(sheet, {header: 1, defval: '', blankrows: false});
    const [metadata, [classId, year, term, course] = []] = table(meta);
    if (!metadata || metadataColumns.some((label, index) => metadata[index] !== label)) {
      throw Error('Bilgiler sayfasının başlıkları değişmiş. Ekrandan yeni bir Excel dosyası indirin.');
    }
    const [header, ...rows] = table(grades);
    const keys = header?.slice(1);
    if (header?.[0] !== studentColumn || !keys?.length || new Set(keys).size !== keys.length ||
      keys.some(key => !Object.hasOwn(OASync.fields, key)) || rows.length > 300) {
      throw Error('Notlar sayfasındaki sütunları ve satır sayısını kontrol edin.');
    }
    return {
      version: 1, kind: 'grades', classId: String(classId ?? '').trim(),
      year: String(year ?? '').trim(), term: Number(term), course: String(course ?? '').trim(),
      grades: rows.map(([no, ...values]) => ({
        no: String(no ?? '').trim(),
        values: Object.fromEntries(keys.map((key, index) => [key, String(values[index] ?? '').trim()]))
      }))
    };
  }

  function writeWorkbook(screen, rows) {
    const keys = Object.keys(OASync.fields).filter(key => rows.some(row => row.fields[key]));
    if (!screen.classId || !screen.year || !screen.term || !screen.course || !keys.length) {
      throw Error('Önce sınıf, dönem, ders ve not sütunlarını seçip listeyi açın.');
    }
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, XLSX.utils.aoa_to_sheet([
      metadataColumns, [screen.classId, screen.year, screen.term, screen.course]
    ]), 'Bilgiler');
    XLSX.utils.book_append_sheet(workbook, XLSX.utils.aoa_to_sheet([
      [studentColumn, ...keys], ...rows.map(row => [row.no, ...keys.map(key => row.fields[key]?.value ?? '')])
    ]), 'Notlar');
    XLSX.writeFile(workbook, 'eokul-notlar-' + screen.classId + '.xlsx');
  }

  globalThis.OAMountGradeFile = (host, getContext, getRows) => {
    const panel = document.createElement('details');
    const title = document.createElement('summary');
    title.textContent = 'Yerel Excel veya JSON dosyasından not doldur';
    const file = document.createElement('input');
    file.type = 'file';
    file.accept = '.xlsx,.json';
    file.setAttribute('aria-label', 'Not dosyası');
    const pace = OAPace.selector();
    const overwrite = document.createElement('input');
    overwrite.type = 'checkbox';
    const permission = document.createElement('label');
    permission.append(overwrite, ' Farklı mevcut notları değiştirmeye izin ver');
    const status = document.createElement('p');
    status.setAttribute('role', 'status');
    const preview = document.createElement('pre');
    preview.style.cssText = 'max-height:12em;overflow:auto;white-space:pre-wrap';
    const start = document.createElement('button');
    start.type = 'button';
    start.textContent = 'Önizlemeyi onayla ve doldur';
    start.disabled = true;
    const stop = document.createElement('button');
    stop.type = 'button';
    stop.textContent = 'Durdur';
    stop.disabled = true;
    panel.append(title, file, pace.label, permission, preview, status, start, stop);
    const download = document.createElement('button');
    download.type = 'button';
    download.textContent = 'Excel not dosyasını indir';
    download.onclick = () => {
      try { writeWorkbook(getContext(), getRows()); }
      catch (error) { status.textContent = error.message; }
    };
    panel.append(download);
    host.append(panel);

    let loaded, controller, revision = 0;
    const matches = (data, screen) => screen.kind === 'grades' && screen.classId && screen.year && screen.course &&
      data.classId === screen.classId && data.term === screen.term &&
      typeof data.year === 'string' && data.year.replace(/[–-]/g, '') === screen.year.replace(/[–-]/g, '') &&
      data.course === screen.course;
    file.onchange = async () => {
      const attempt = ++revision;
      loaded = undefined;
      start.disabled = true;
      preview.textContent = '';
      try {
        const selected = file.files[0];
        if (!selected) return;
        if (selected.size > maxBytes) throw Error('Not dosyası en fazla 1 MB olabilir.');
        const data = /\.xlsx$/i.test(selected.name || '') ? readWorkbook(await selected.arrayBuffer()) :
          JSON.parse((await selected.text()).replace(/^\uFEFF/, ''));
        if (attempt !== revision) return;
        const screen = getContext();
        if (data?.version !== 1 || data.kind !== 'grades' || !matches(data, screen)) {
          throw Error('Dosyanın sınıfı, öğretim yılı, dönemi ve dersi açık e-Okul ekranıyla eşleşmeli.');
        }
        const rows = getRows();
        if (!rows.length) throw Error('Önce e-Okul’da not listesini açın.');
        if (!Array.isArray(data.grades) || data.grades.some(row => !row || typeof row.no !== 'string' ||
          !row.values || typeof row.values !== 'object' || Array.isArray(row.values))) {
          throw Error('Dosyada geçerli not kayıtları bulunamadı.');
        }
        const keys = [...new Set(data.grades.flatMap(row => Object.keys(row.values)))];
        OASync.plan(data.grades, rows, keys, true);
        const entries = OASync.inspect(data.grades, rows, keys).filter(row => ['new', 'changed'].includes(row.status));
        preview.textContent = entries.map(row => row.no + ' · ' + row.key + ' · ' + (row.before || '—') + ' → ' + row.value).join('\n');
        status.textContent = entries.length + ' farklı alan bulundu. Dosya ve e-Okul ekranı eşleşiyor.';
        loaded = {data, keys, context: screen.context, entries};
        start.disabled = !entries.length;
      } catch (error) {
        if (attempt === revision) status.textContent = error.message;
      }
    };
    const cancel = () => controller?.abort();
    stop.onclick = cancel;
    window.addEventListener('pagehide', cancel);
    start.onclick = async () => {
      if (!loaded || controller) return;
      controller = new AbortController();
      const {signal} = controller;
      file.disabled = pace.input.disabled = overwrite.disabled = download.disabled = start.disabled = true;
      stop.disabled = false;
      let completed = 0;
      try {
        const {data, keys, context, entries} = loaded;
        if (getContext().context !== context) throw Error('Ekran değişti. Dosyayı yeniden seçin.');
        const rows = getRows();
        const current = OASync.inspect(data.grades, rows, keys).filter(row => ['new', 'changed'].includes(row.status));
        if (JSON.stringify(current) !== JSON.stringify(entries)) throw Error('Notlar değişti. Dosyayı yeniden seçip önizleyin.');
        const before = new Map();
        const groups = new Map();
        for (const change of OASync.plan(data.grades, rows, keys, overwrite.checked)) {
          before.set(change.field, change.field.value);
          if (!groups.has(change.no)) groups.set(change.no, []);
          groups.get(change.no).push(change);
        }
        const gap = OAPace.interval(pace.minutes(), groups.size);
        for (const changes of groups.values()) {
          if (!(await OAPace.wait(completed ? gap : 0, signal))) break;
          if (getContext().context !== context || changes.some(({field}) =>
            !field.isConnected || field.disabled || field.readOnly || field.value !== before.get(field))) {
            throw Error('Ekran veya not alanları değişti. Doldurma durduruldu.');
          }
          for (const {field, value} of changes) field.value = value;
          completed++;
          status.textContent = completed + ' / ' + groups.size + ' öğrenci dolduruldu.';
        }
        status.textContent += signal.aborted ? ' Durduruldu. ' : ' Tamamlandı. ';
        status.textContent += 'Alanları kontrol edip e-Okul’da Kaydet’e basabilirsiniz.';
      } catch (error) {
        status.textContent = error.message + (completed ? ' Doldurulmuş alanları kontrol edin.' : '');
      } finally {
        controller = undefined;
        file.disabled = pace.input.disabled = overwrite.disabled = download.disabled = false;
        stop.disabled = true;
        start.disabled = completed > 0;
        if (completed) loaded = undefined;
      }
    };
  };
})();
