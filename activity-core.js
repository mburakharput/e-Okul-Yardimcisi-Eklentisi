(function(root){
 'use strict';
 const no=v=>String(v).trim().replace(/^0+(?=\d)/,'');
 function validate(packet){
  if(!packet||packet.version!==1||packet.source!=='ogretmen-asistani'||packet.kind!=='activity-grades'||!/^\d{1,2}-[a-z]$/.test(packet.class_id)||![1,2].includes(packet.term)||!/^\d{4}[–-]\d{4}$/.test(packet.year)||!Array.isArray(packet.records)||!packet.records.length||packet.records.length>300)throw Error('Katılım paketi geçersiz.');
  const seen=new Set();for(const row of packet.records){if(!row||!/^\d{1,12}$/.test(String(row.student_no))||typeof row.name!=='string'||row.name.length>160||!Array.isArray(row.scores)||row.scores.length!==3||!row.scores.some(v=>v!=='')||row.scores.some(v=>typeof v!=='string'||(v!==''&&!/^(?:100|[1-9]?\d)$/.test(v))))throw Error('Öğrenci numarası veya katılım puanı geçersiz.');if(seen.has(no(row.student_no)))throw Error('Tekrarlanan öğrenci numarası.');seen.add(no(row.student_no));}
  return packet;
 }
 function plan(packet,rows){validate(packet);const seen=new Set(),map=new Map();for(const r of rows){const key=no(r.no);if(seen.has(key))throw Error('e-Okul listesinde tekrarlanan okul numarası var.');seen.add(key);map.set(key,r);}
  const changes=[];for(const r of packet.records){const target=map.get(no(r.student_no));if(!target)throw Error(r.student_no+' numaralı öğrenci e-Okul listesinde bulunamadı.');for(let i=0;i<3;i++){const next=r.scores[i];if(next==='')continue;const field=target.fields[i];if(!field||field.disabled||field.readOnly)throw Error(r.student_no+' için '+(i+1)+'. katılım alanı açık değil.');if(field.value!==''&&field.value!==next)throw Error(r.student_no+' için mevcut puan farklı; üzerine yazılmadı.');if(field.value!==next)changes.push({field,value:next,no:r.student_no,slot:i+1});}}
  return changes;
 }
 const api={validate,plan};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.OAActivity=api;
})(globalThis);
