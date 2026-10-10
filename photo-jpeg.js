(()=>{'use strict';
// JPEG COM metadata is ignored by image decoders; the encoded pixels stay intact.
async function ensureMinimumSize(blob){
 const minimum=21*1024;
 if(!blob||blob.type!=='image/jpeg')throw Error('JPEG fotoğraf gerekiyor.');
 const bytes=new Uint8Array(await blob.arrayBuffer());
 if(bytes[0]!==255||bytes[1]!==216||bytes[bytes.length-2]!==255||bytes[bytes.length-1]!==217)throw Error('JPEG içeriği doğrulanamadı.');
 if(bytes.length>=minimum)return blob;
 const extra=Math.max(4,minimum-bytes.length),length=extra-2;
 const comment=new Uint8Array(extra);comment[0]=255;comment[1]=254;comment[2]=length>>8;comment[3]=length&255;
 return new Blob([bytes.subarray(0,2),comment,bytes.subarray(2)],{type:'image/jpeg'});
}
const api={ensureMinimumSize};if(typeof module!=='undefined'&&module.exports)module.exports=api;else globalThis.OAPhotoJPEG=api;
})();
