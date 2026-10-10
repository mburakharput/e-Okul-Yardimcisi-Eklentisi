(function(){
'use strict';
const norm=s=>BookCore.norm(s).replace(/[.:]/g,'');
const titleHeaders=['kitap adı','kitap adi','kitap ismi','eser adı','kitap','adı'];
const pageHeaders=['sayfa sayısı','sayfa sayisi','sayfa','sayfa adedi'];
function rowsToBooks(rows){
 let header=-1,title=-1,pages=-1;
 for(let i=0;i<rows.length;i++){const cells=rows[i].map(norm);title=cells.findIndex(x=>titleHeaders.includes(x));pages=cells.findIndex(x=>pageHeaders.includes(x));if(title>=0&&pages>=0){header=i;break;}}
 if(header<0)throw Error('Kitap Adı ve Sayfa Sayısı sütunları bulunamadı. Dosyada bu başlıkları kullanın.');
 const headings=rows[header].map(norm),type=headings.indexOf('kitap türü'),grade=headings.indexOf('sınıf');
 return BookCore.validate(rows.slice(header+1).filter(r=>r.some(x=>String(x??'').trim())).map(r=>({kitap_adi:r[title],sayfa_sayisi:String(r[pages]??'').replace(/\s*sayfa\s*$/i,''),...(type>=0&&r[type]?{kitap_turu:r[type]}:{}),...(grade>=0&&r[grade]?{sinif:r[grade]}:{})})));
}
async function read(file){
 const ext=file.name.split('.').pop().toLowerCase(),data=new Uint8Array(await file.arrayBuffer());
 if(['xlsx','xls'].includes(ext)){
  const workbook=XLSX.read(data,{type:'array'});const found=[];
  for(const name of workbook.SheetNames){const rows=XLSX.utils.sheet_to_json(workbook.Sheets[name],{header:1,defval:''});if(rows.some(r=>r.some(c=>titleHeaders.includes(norm(c)))&&r.some(c=>pageHeaders.includes(norm(c)))))found.push(...rowsToBooks(rows));}
  if(!found.length)throw Error('Excel dosyasında Kitap Adı ve Sayfa Sayısı sütunları bulunamadı.');return BookCore.validate(found);
 }
 if(ext==='docx'){
  const entries=fflate.unzipSync(data,{filter:e=>e.name==='word/document.xml'}),xml=entries['word/document.xml'];if(!xml)throw Error('Word dosyası okunamadı. DOCX biçiminde kaydedin.');
  const doc=new DOMParser().parseFromString(fflate.strFromU8(xml),'application/xml');
  if(doc.getElementsByTagName('parsererror').length)throw Error('Word belgesi bozuk.');
  const tables=Array.from(doc.getElementsByTagNameNS('*','tbl'));const found=[];
  for(const table of tables){const rows=Array.from(table.getElementsByTagNameNS('*','tr')).map(r=>Array.from(r.getElementsByTagNameNS('*','tc')).map(c=>Array.from(c.getElementsByTagNameNS('*','t')).map(t=>t.textContent).join('')));if(rows.some(r=>r.some(c=>titleHeaders.includes(norm(c)))&&r.some(c=>pageHeaders.includes(norm(c)))))found.push(...rowsToBooks(rows));}
  if(found.length)return BookCore.validate(found);
  return textToBooks(Array.from(doc.getElementsByTagNameNS('*','p')).map(p=>Array.from(p.getElementsByTagNameNS('*','t')).map(t=>t.textContent).join('')).join('\n'));
 }
 if(ext==='pdf'){
  const pdf=await pdfjsLib.getDocument({data,isEvalSupported:false,useSystemFonts:true}).promise;
  try{if(pdf.numPages>100)throw Error('PDF en fazla 100 sayfa olabilir.');const lines=[];
   for(let p=1;p<=pdf.numPages;p++){const page=await pdf.getPage(p),content=await page.getTextContent();const groups=new Map();for(const item of content.items){if(!item.str)continue;const y=Math.round(item.transform[5]/3)*3;if(!groups.has(y))groups.set(y,[]);groups.get(y).push(item);}for(const [y,items]of [...groups].sort((a,b)=>b[0]-a[0]))lines.push(items.sort((a,b)=>a.transform[4]-b.transform[4]).map(i=>i.str).join('  '));}
   if(!lines.some(l=>l.trim()))throw Error('Bu PDF fotoğraf içeriyor. Yazı seçilebilen bir PDF veya Excel/Word listesi yükleyin.');return textToBooks(lines.join('\n'));
  }finally{await pdf.destroy();}
 }
 throw Error('Word için DOCX, Excel için XLSX/XLS veya PDF dosyası seçin.');
}
function textToBooks(text){
 const lines=text.split(/\r?\n/).map(l=>l.trim()).filter(Boolean),books=[],hasHeader=lines.some(line=>titleHeaders.some(h=>norm(line).includes(h))&&pageHeaders.some(h=>norm(line).includes(h)));
 for(const line of lines){if(titleHeaders.some(h=>norm(line).includes(h))&&pageHeaders.some(h=>norm(line).includes(h)))continue;
 const m=line.match(/^(?:\d+[.)]\s*)?(.+?)\s*(?:[;\t|–—]|\s{2,}|\s+-\s+)\s*(\d{1,5})\s*(?:sayfa)?\s*$/i)||line.match(/^(?:\d+[.)]\s*)?(.+?)\s+(\d{1,5})\s+sayfa\s*$/i)||(hasHeader?line.match(/^(?:\d+[.)]\s*)?(.+?)\s+(\d{1,5})\s*$/):null);
 if(m)books.push({kitap_adi:m[1],sayfa_sayisi:Number(m[2])});else if(books.length)throw Error('Bir satır okunamadı: '+line.slice(0,80)+'. Kitap adı ve sayfa sayısını tablo sütunlarına yerleştirin.');
 }
 if(!books.length)throw Error('Kitaplar tanınamadı. Kitap Adı ve Sayfa Sayısı başlıklı tablo kullanın.');return BookCore.validate(books);
}
globalThis.OABookImport={read,rowsToBooks,textToBooks};
})();
