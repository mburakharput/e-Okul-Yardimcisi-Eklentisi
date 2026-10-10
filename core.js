(function(root) {
  "use strict";
  const cleanTitle = value => String(value ?? "").normalize("NFKC").replace(/[<>!'\u2018\u2019\u02BC\uFF07]/g, "").replace(/\s+/g, " ").trim();
  const norm = value => cleanTitle(value).toLocaleLowerCase("tr-TR");
  // Legacy e-Okul encodings can store an en/em dash separator as '?'.
  const titleKey = value => norm(value).replace(/\s+[–—?\-]\s+/g, " ").replace(/\s+/g, " ").trim();
  const types = {"100 temel eser": {name: "100 Temel Eser", value: "0"}, "12 + yaş": {name: "12 + Yaş", value: "1"}, "7-12 yaş": {name: "7-12 Yaş", value: "2"}};
  function bookType(book) {
    const text = String(book.kitap_turu ?? "7-12 Yaş").trim();
    const type = types[norm(text)];
    if (!type) throw Error(`Geçersiz Kitap Türü: ${text}. 100 Temel Eser, 7-12 Yaş veya 12 + Yaş kullanın.`);
    return type;
  }
  function validate(rows) {
    if (!Array.isArray(rows) || !rows.length || rows.length > 1000) throw Error("Liste 1–1000 kitap içermeli.");
    const seen = new Set();
    return rows.map((row, index) => {
      const title = cleanTitle(row.kitap_adi);
      const pages = Number(row.sayfa_sayisi);
      if (!title || title.length > 300 || !Number.isInteger(pages) || pages < 1 || pages > 20000)
        throw Error(`${index + 1}. kitap: ad veya sayfa sayısı geçersiz.`);
      if (row.cilt_secimi_gerekli) throw Error(`${title}: önce cilt adını belirleyin.`);
      if (seen.has(norm(title))) throw Error(`Tekrarlanan kitap adı: ${title}`);
      seen.add(norm(title));
      const type = bookType(row);
      if (row.sinif !== undefined && ![5,6,7,8].includes(Number(row.sinif))) throw Error(`${title}: sınıf 5, 6, 7 veya 8 olmalı.`);
      return {kitap_adi: title, sayfa_sayisi: pages, ...(row.kitap_turu !== undefined ? {kitap_turu: type.name} : {}),
        ...(row.sinif !== undefined ? {sinif:Number(row.sinif)} : {}),
        ...(row.kaynak_gruplari ? {kaynak_gruplari:row.kaynak_gruplari} : {}),
        ...(row.sayfa_durumu ? {sayfa_durumu:row.sayfa_durumu} : {}),
        ...(row.tahmini !== undefined ? {tahmini:Boolean(row.tahmini)} : {})};
    });
  }
  function parseCSV(text) {
    text = text.replace(/^\uFEFF/, "");
    const firstLine = text.split(/\r?\n/)[0];
    const separator = firstLine.includes(";") ? ";" : ",";
    const rows = []; let row = [], cell = "", quoted = false;
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (c === '"') {
        if (quoted && text[i + 1] === '"') {cell += '"'; i++;} else quoted = !quoted;
      } else if (!quoted && c === separator) {row.push(cell); cell = "";}
      else if (!quoted && (c === "\n" || c === "\r")) {
        if (c === "\r" && text[i + 1] === "\n") i++;
        row.push(cell); if (row.some(x => x.trim())) rows.push(row); row = []; cell = "";
      } else cell += c;
    }
    if (quoted) throw Error("CSV içinde kapanmamış tırnak var.");
    row.push(cell); if (row.some(x => x.trim())) rows.push(row);
    const headers = (rows.shift() || []).map(norm);
    const title = headers.indexOf("kitap adı"), pages = headers.indexOf("sayfa sayısı");
    if (title < 0 || pages < 0) throw Error("CSV başlıkları Kitap Adı ve Sayfa Sayısı olmalı.");
    const type = headers.indexOf("kitap türü");
    const grade = headers.indexOf("sınıf");
    return validate(rows.map(r => ({kitap_adi: r[title], sayfa_sayisi: r[pages], ...(type >= 0 ? {kitap_turu: r[type]} : {}), ...(grade >= 0 ? {sinif:r[grade]} : {})})));
  }
  function selectGrade(catalog, grade, source = "all") {
    if (![5,6,7,8].includes(Number(grade))) throw Error("Sınıf seçimi geçersiz.");
    return catalog.filter(book => !book.cilt_secimi_gerekli && Number(book.sinif) === Number(grade) &&
      (source === "all" || book.kaynak_gruplari?.includes(source)));
  }
  function catalogGroup(book) {
    return (book.kitap_turu === "100 Temel Eser" ? "temel" : "diger") + "-" + (Number(book.sinif) <= 6 ? "7-12" : "12plus");
  }
  function selectCatalog(catalog, group, grade = null) {
    if (!["temel-7-12","temel-12plus","diger-7-12","diger-12plus"].includes(group)) throw Error("Kitap grubu seçimi geçersiz.");
    return catalog.filter(b => !b.cilt_secimi_gerekli && catalogGroup(b) === group && (!grade || Number(b.sinif) === Number(grade)));
  }
  function matchingRows(rows, book, titleColumn, pagesColumn) {
    return rows.filter(cells => titleKey(cells[titleColumn]) === titleKey(book.kitap_adi) &&
      /^\d+$/.test(String(cells[pagesColumn] ?? "").trim()) && Number(cells[pagesColumn]) === book.sayfa_sayisi).length;
  }
  function verified(pending, rows, titleColumn, pagesColumn, fieldsEmpty) {
    return fieldsEmpty && matchingRows(rows, pending.book, titleColumn, pagesColumn) > pending.before;
  }
  const api = {catalogGroup, selectCatalog, selectGrade, bookType, cleanTitle, norm, titleKey, validate, parseCSV, matchingRows, verified};
  if (typeof module !== "undefined") module.exports = api;
  root.BookCore = api;
})(globalThis);
