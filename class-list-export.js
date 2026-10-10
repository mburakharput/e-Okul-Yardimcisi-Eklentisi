(() => {
  'use strict';
  const xml = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
  const enc = new TextEncoder();
  function zip(files) {
    const chunks=[], central=[]; let offset=0;
    const header=(length)=>{const b=new Uint8Array(length);return [b,new DataView(b.buffer)];};
    for(const [path,text] of Object.entries(files)) {
      const name=enc.encode(path),data=text instanceof Uint8Array?text:enc.encode(text); let crc=0xffffffff;
      for(const byte of data){crc^=byte;for(let i=0;i<8;i++)crc=(crc>>>1)^((crc&1)?0xedb88320:0);}crc=(crc^0xffffffff)>>>0;
      const [h,v]=header(30);v.setUint32(0,0x04034b50,true);v.setUint16(4,20,true);v.setUint16(6,0x800,true);v.setUint32(14,crc,true);v.setUint32(18,data.length,true);v.setUint32(22,data.length,true);v.setUint16(26,name.length,true);
      chunks.push(h,name,data);
      const [c,w]=header(46);w.setUint32(0,0x02014b50,true);w.setUint16(4,20,true);w.setUint16(6,20,true);w.setUint16(8,0x800,true);w.setUint32(16,crc,true);w.setUint32(20,data.length,true);w.setUint32(24,data.length,true);w.setUint16(28,name.length,true);w.setUint32(42,offset,true);central.push(c,name);offset+=h.length+name.length+data.length;
    }
    const size=central.reduce((n,b)=>n+b.length,0),[end,v]=header(22);v.setUint32(0,0x06054b50,true);v.setUint16(8,Object.keys(files).length,true);v.setUint16(10,Object.keys(files).length,true);v.setUint32(12,size,true);v.setUint32(16,offset,true);
    return new Blob([...chunks,...central,end],{type:'application/zip'});
  }
  const rows=(cls,tc)=>[['Sıra','No','Ad Soyad',...(tc?['TC Kimlik No']:[])],...cls.students.map((s,i)=>[i+1,s.no,s.name,...(tc?[s.tc]:[])])];
  function xlsx(classes,tc){
    const files={'xl/styles.xml':'<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="2"><font><sz val="11"/><name val="Arial"/></font><font><b/><sz val="11"/><name val="Arial"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="2"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0" applyAlignment="1"><alignment horizontal="left" vertical="center"/></xf><xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>','_rels/.rels':'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>'};
    files['[Content_Types].xml']='<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>'+classes.map((_,i)=>`<Override PartName="/xl/worksheets/sheet${i+1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('')+'</Types>';
    files['xl/workbook.xml']='<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>'+classes.map((c,i)=>`<sheet name="${xml(c.name.replace('/','-'))}" sheetId="${i+1}" r:id="rId${i+1}"/>`).join('')+'</sheets></workbook>';
    files['xl/_rels/workbook.xml.rels']='<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="styles" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>'+classes.map((_,i)=>`<Relationship Id="rId${i+1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i+1}.xml"/>`).join('')+'</Relationships>';
    classes.forEach((c,i)=>{files[`xl/worksheets/sheet${i+1}.xml`]='<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><cols><col min="1" max="1" width="8" customWidth="1"/><col min="2" max="2" width="12" customWidth="1"/><col min="3" max="3" width="36" customWidth="1"/><col min="4" max="4" width="20" customWidth="1"/></cols><sheetData>'+[[c.name+' Sınıf Listesi'],...rows(c,tc)].map((r,j)=>`<row r="${j+1}">`+r.map((s,k)=>`<c r="${String.fromCharCode(65+k)}${j+1}" t="inlineStr" s="${j<2?1:0}"><is><t xml:space="preserve">${xml(s)}</t></is></c>`).join('')+'</row>').join('')+'</sheetData><mergeCells count="1"><mergeCell ref="A1:'+ (tc?'D':'C') +'1"/></mergeCells></worksheet>';});return zip(files);
  }
  function docx(classes,tc){
    const pages=classes.map(c=>{
      const count=c.students.length+1;
      const height=Math.min(390,Math.floor(14300/count));
      const longest=Math.max(1,...c.students.map(s=>String(s.name).length));
      const font=Math.min(22,Math.floor(height/14),Math.floor(2*(tc?270:390)/(longest*.6+2)));
      const widths=tc?[700,1100,5600,2900]:[800,1500,8000];
      const p=(t,bold=false,title=false)=>`<w:p><w:pPr><w:jc w:val="${bold?'center':'left'}"/><w:spacing w:before="0" w:after="0" w:line="${title?420:Math.floor(height*.8)}" w:lineRule="exact"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial"/>${bold?'<w:b/>':''}<w:sz w:val="${title?28:font}"/></w:rPr><w:t xml:space="preserve">${xml(t)}</w:t></w:r></w:p>`;
      // Do not silently clip or discard students when a class is unusually large.
      if(font<12)throw Error('Bu sınıf tek A4 sayfaya okunabilir biçimde sığmıyor. Excel çıktısını kullanın.');
      return p(c.name+' Sınıf Listesi',true,true)+'<w:tbl><w:tblPr><w:tblW w:w="10300" w:type="dxa"/><w:tblLayout w:type="fixed"/><w:tblCellMar><w:top w:w="0" w:type="dxa"/><w:bottom w:w="0" w:type="dxa"/></w:tblCellMar><w:tblBorders>'+['top','left','bottom','right','insideH','insideV'].map(k=>`<w:${k} w:val="single" w:sz="4" w:color="CBD5E1"/>`).join('')+'</w:tblBorders></w:tblPr><w:tblGrid>'+widths.map(w=>`<w:gridCol w:w="${w}"/>`).join('')+'</w:tblGrid>'+rows(c,tc).map((r,j)=>`<w:tr><w:trPr><w:cantSplit/><w:trHeight w:val="${height}" w:hRule="exact"/>${j===0?'<w:tblHeader/>':''}</w:trPr>`+r.map((t,k)=>`<w:tc><w:tcPr><w:tcW w:w="${widths[k]}" w:type="dxa"/><w:vAlign w:val="center"/>${j===0?'<w:shd w:fill="EEF2FF"/>':''}</w:tcPr>`+p(t,j===0)+'</w:tc>').join('')+'</w:tr>').join('')+'</w:tbl>';
    });
    return zip({'[Content_Types].xml':'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>','_rels/.rels':'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>','word/document.xml':'<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>'+pages.join('<w:p><w:r><w:br w:type="page"/></w:r></w:p>')+'<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="720" w:bottom="720" w:left="803" w:right="803"/></w:sectPr></w:body></w:document>'});
  }
  async function pdf(cls,tc){
    // Render Turkish glyphs with the browser's local Arial font; no remote service.
    const canvas=document.createElement('canvas');canvas.width=1654;canvas.height=2339;
    const ctx=canvas.getContext('2d');if(!ctx)throw Error('PDF çizim alanı açılamadı.');
    const table=rows(cls,tc),left=90,right=1564,top=180,bottom=2240,height=Math.min(60,(bottom-top)/table.length);
    if(height<18)throw Error('Bu sınıf tek A4 sayfaya okunabilir biçimde sığmıyor. Excel çıktısını kullanın.');
    ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.fillStyle='#243b72';ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 38px Arial';ctx.fillText(cls.name+' Sınıf Listesi',827,110);
    const xs=tc?[left,left+110,left+290,right-420,right]:[left,left+110,left+330,right];
    table.forEach((row,j)=>{const y=top+j*height;ctx.fillStyle=j===0?'#eef2ff':'#fff';ctx.fillRect(left,y,right-left,height);ctx.strokeStyle='#9ba7bc';ctx.lineWidth=1;
      row.forEach((t,k)=>{ctx.strokeRect(xs[k],y,xs[k+1]-xs[k],height);let size=Math.min(28,height*.60);ctx.font=(j===0?'bold ':'')+size+'px Arial';while(ctx.measureText(String(t)).width>xs[k+1]-xs[k]-18&&size>8){size--;ctx.font=(j===0?'bold ':'')+size+'px Arial';}ctx.fillStyle='#172b4d';ctx.textAlign=j===0?'center':'left';ctx.fillText(String(t),j===0?(xs[k]+xs[k+1])/2:xs[k]+12,y+height/2);});
    });
    const jpeg=await new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(Error('PDF oluşturulamadı.')),'image/jpeg',.94));
    const bytes=new Uint8Array(await jpeg.arrayBuffer()),chunks=[],offsets=[0];let length=0;
    const add=v=>{const b=typeof v==='string'?enc.encode(v):v;chunks.push(b);length+=b.length;};
    add('%PDF-1.4\n');
    const object=(id,parts)=>{offsets[id]=length;add(id+' 0 obj\n');parts.forEach(add);add('\nendobj\n');};
    object(1,['<< /Type /Catalog /Pages 2 0 R >>']);object(2,['<< /Type /Pages /Kids [3 0 R] /Count 1 >>']);object(3,['<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.28 841.89] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>']);
    object(4,[`<< /Type /XObject /Subtype /Image /Width 1654 /Height 2339 /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${bytes.length} >>\nstream\n`,bytes,'\nendstream']);
    const commands='q 595.28 0 0 841.89 0 0 cm /Im0 Do Q';object(5,[`<< /Length ${enc.encode(commands).length} >>\nstream\n`,commands,'\nendstream']);
    const xref=length;add('xref\n0 6\n0000000000 65535 f \n');for(let i=1;i<=5;i++)add(String(offsets[i]).padStart(10,'0')+' 00000 n \n');add(`trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`);
    canvas.width=canvas.height=0;return new Blob(chunks,{type:'application/pdf'});
  }
  async function bundle(classes,tc,kind){
    const files={};for(const cls of classes){const name=cls.name.replace(/[/\\:*?"<>|]/g,'-')+' Sınıf Listesi.'+(kind==='word'?'docx':'pdf');if(files[name])throw Error('Sınıf dosya adları yineleniyor.');const blob=kind==='word'?docx([cls],tc):await pdf(cls,tc);files[name]=new Uint8Array(await blob.arrayBuffer());}return zip(files);
  }
  function download(blob,name){const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);}
  function print(classes,tc){
    const frame=document.createElement('iframe');frame.style.cssText='position:fixed;width:0;height:0;border:0';document.body.append(frame);
    const d=frame.contentDocument;d.open();d.write('<!doctype html><html lang="tr"><head><title>Sınıf Listeleri</title><style>@page{size:A4;margin:18mm}body{font:12pt Arial}section+section{break-before:page}table{width:100%;border-collapse:collapse}th,td{border:1px solid #888;padding:6px;text-align:center;vertical-align:middle}th{font-weight:700}td{text-align:left}h1{text-align:center}thead{display:table-header-group}tr{break-inside:avoid}</style></head><body>'+classes.map(c=>'<section><h1>'+xml(c.name)+' Sınıf Listesi</h1><table><thead><tr>'+rows(c,tc)[0].map(s=>'<th>'+xml(s)+'</th>').join('')+'</tr></thead><tbody>'+rows(c,tc).slice(1).map(r=>'<tr>'+r.map(s=>'<td>'+xml(s)+'</td>').join('')+'</tr>').join('')+'</tbody></table></section>').join('')+'</body></html>');d.close();
    const cleanup=()=>frame.remove();frame.contentWindow.addEventListener('afterprint',cleanup,{once:true});frame.contentWindow.focus();frame.contentWindow.print();setTimeout(cleanup,60000);
  }
  globalThis.OAClassListExport={xlsx,docx,pdf,bundle,download,print};
})();
