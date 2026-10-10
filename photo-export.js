(()=>{'use strict';
async function buildZIP(rows){
 if(!rows.length)throw Error('Önce fotoğrafları hazırlayın.');
 const files=Object.create(null);
 for(const row of rows){const number=String(row.student.number);
  if(!/^\d+$/.test(number)||files[number+'.jpg'])throw Error('Öğrenci numaraları tekil olmalı. Eşleşmeleri kontrol edin.');
  if(!row.prepared)throw Error(number+' numaralı öğrencinin fotoğrafı hazır değil.');
  const blob=await OAPhotoJPEG.ensureMinimumSize(row.prepared);files[number+'.jpg']=new Uint8Array(await blob.arrayBuffer());
 }
 return new Blob([fflate.zipSync(files,{level:0})],{type:'application/zip'});
}
globalThis.OAPhotoExport={buildZIP};
})();
