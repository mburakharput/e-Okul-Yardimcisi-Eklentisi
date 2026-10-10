const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync(require('node:path').join(__dirname,'sync-background.js'),'utf8');
const sender={url:'http://localhost:3000/siniflarim/5-a/ogrenciler/liste',origin:'http://localhost:3000'};
function run(api){const c=vm.createContext({URL,ALLOWED_ORIGINS:new Set([sender.origin]),EOKUL:'https://e-okul.meb.gov.tr/',OAWebExt:api,setTimeout:fn=>fn()});vm.runInContext(source,c);return c.syncExternal;}
test('student page cannot request another class or prepare grades',async()=>{const f=run({});await assert.rejects(f({action:'prepare',classId:'5-a'},sender),/yalnızca/);await assert.rejects(f({action:'roster',classId:'5-b',year:'2026–2027'},sender),/aynı şubenin/);await assert.rejects(f({action:'check',classId:'5-a'},{url:'https://evil.test/siniflarim/5-a/ogrenciler/liste'}),/doğrulanamadı/);});
test('after a class change the old document is never accepted as ready',async()=>{
 let probes=0,opens=0;
 const api={tabs:{query:async()=>[{id:1}],sendMessage:async(id,m)=>{if(m.action==='probe')return {nonce:++probes<3?'old':'new'};opens++;return opens===1?{ok:true,step:'class',nonce:'old'}:{ok:true,step:'ready',nonce:'new',classId:'5-a',kind:'grades'};}},webNavigation:{getAllFrames:async()=>[{frameId:0,url:'https://e-okul.meb.gov.tr/IlkOgretim/OKL/IOK10007.aspx'}]}};
 const result=await run(api)({action:'roster',classId:'5-a',year:'2026–2027'},sender);assert.equal(opens,2);assert.equal(probes,3);assert.equal(result.candidates[0].nonce,'new');
});
test('multiple e-Okul tabs stop automatic navigation',async()=>{await assert.rejects(run({tabs:{query:async()=>[{id:1},{id:2}]}})({action:'roster',classId:'5-a',year:'2026–2027'},sender),/Tek e-Okul/);});
