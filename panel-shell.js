(() => {
  'use strict';
  if(window!==window.top)return;
  const key='oa:panel-layout:v1';
  let state={collapsed:false,bottom:14,right:14};
  try{Object.assign(state,JSON.parse(sessionStorage.getItem(key)||'{}'));}catch{}
  const save=()=>{try{sessionStorage.setItem(key,JSON.stringify(state));}catch{}};
  globalThis.OADecoratePanel=root=>{
    if(!root||root.querySelector('.oa-shell-bar'))return;
    const host=root.host||root;
    const style=document.createElement('style');
    const scope=root.host?'':'#'+root.id+' ';
    style.textContent=`${scope}.oa-shell-bar{display:flex;align-items:center;gap:7px;padding:11px 12px;border-radius:17px 17px 0 0;background:linear-gradient(120deg,#7464df,#b274c9,#e6a2b6);color:#fff;font:600 13px system-ui;box-sizing:border-box}
      ${scope}.oa-shell-bar button{border:1px solid #ffffff66;background:#ffffff24;color:white;border-radius:10px;padding:5px 9px;font:600 14px system-ui;cursor:pointer}
      ${scope}.oa-shell-grip{flex:1;cursor:grab;touch-action:none;user-select:none}
      ${scope}.oa-shell-bar button:hover{background:#ffffff48}
      ${scope}.oa-menu button:hover{background:#f0eafa!important;box-shadow:0 2px 8px #7464df22}
      ${scope}.oa-menu summary{background:linear-gradient(100deg,#eeeaff,#fff0f5)!important}
      ${scope}.oa-menu p{margin-top:5px}
      ${scope}.oa-menu{font-family:system-ui;color:#554768}
      ${scope}.oa-menu>p:first-child{font-size:16px!important;color:#6e558d!important;line-height:1.5;padding:4px 2px 12px!important;font-weight:700}
      ${scope}.oa-menu details{border:1px solid #ebdff3;border-radius:16px;margin-bottom:3px;overflow:hidden;background:#ffffffa8}
      ${scope}.oa-menu summary{list-style:none;padding:13px 14px!important;font-size:13px;color:#796089;position:relative}
      ${scope}.oa-menu summary:after{content:'⌄';position:absolute;right:14px;font-size:18px;color:#a889ba}
      ${scope}.oa-menu details[open]>summary:after{content:'⌃'}
      ${scope}.oa-menu details>div{padding:9px!important;gap:8px!important}
      ${scope}.oa-action-card{display:flex!important;align-items:center!important;gap:10px!important;text-align:left!important;padding:11px!important;border:1px solid #eee5f4!important;border-radius:14px!important;background:#fff!important;transition:background .16s,box-shadow .16s;color:#514361!important}
      ${scope}.oa-action-card:hover{background:#faf3ff!important;border-color:#d8c2e9!important;box-shadow:0 4px 12px #ab8cc425!important}
      ${scope}.oa-action-card[data-current=true]{background:#f0e8ff!important;border-color:#cbb4ec!important}
      ${scope}.oa-action-icon{display:grid;place-items:center;flex-shrink:0;width:38px;height:38px;background:#f4edfc;border-radius:12px;font-size:21px}
      ${scope}.oa-action-card:nth-child(3n+2) .oa-action-icon{background:#fff0f4}
      ${scope}.oa-action-card:nth-child(3n) .oa-action-icon{background:#eaf8f1}
      ${scope}.oa-action-words{flex:1;min-width:0}
      ${scope}.oa-action-words strong{display:block;font-size:12px;line-height:1.4}
      ${scope}.oa-action-words small{display:block;font-weight:400;color:#93869e;font-size:10px;line-height:1.4;margin-top:3px}
      ${scope}.oa-action-arrow{font-size:22px;color:#b89ac9}
      ${scope}.oa-current-content h3{background:#f2e9fc!important;color:#75558d!important;border-radius:14px!important}
      ${scope}.oa-current-content details{margin:10px 0;border:1px solid #e8def2;border-radius:15px;background:#fff;overflow:hidden}
      ${scope}.oa-current-content details>summary{display:flex;align-items:center;gap:10px;list-style:none;cursor:pointer;position:relative;padding:13px 38px 13px 12px;font:650 13px/1.45 system-ui;color:#70558b;background:linear-gradient(110deg,#f1eafd,#fff5fa);transition:background .18s}
      ${scope}.oa-current-content details>summary::-webkit-details-marker{display:none}
      ${scope}.oa-current-content details>summary:before{content:attr(data-oa-icon);display:grid;place-items:center;flex:0 0 32px;height:32px;border-radius:10px;background:#ffffffb8;font-size:18px}
      ${scope}.oa-current-content details>summary:after{content:'⌄';position:absolute;right:15px;color:#a285b8;font-size:20px;transition:transform .18s}
      ${scope}.oa-current-content details[open]>summary:after{transform:rotate(180deg)}
      ${scope}.oa-current-content details>summary:hover{background:linear-gradient(110deg,#eae0fa,#ffeaf4)}
      ${scope}.oa-current-content details>summary:focus-visible{outline:2px solid #ac89ce;outline-offset:-3px}
      ${scope}.oa-current-content details[open]{padding-bottom:10px}
      ${scope}.oa-current-content{padding:0 3px 8px;box-sizing:border-box}
      ${scope}.oa-current-content details> :not(summary){margin-left:12px;margin-right:12px;max-width:calc(100% - 24px);box-sizing:border-box}
      ${scope}.oa-current-content main,${scope}main{padding:16px!important}
      ${scope}input[type=checkbox]{accent-color:#a17ace}
      ${scope}main{background:#fcf9ff}
      ${scope}main>header,${scope}header{background:linear-gradient(120deg,#a68bd7,#d8a1c1)!important}
      ${scope}main button{border-color:#e4d6ee!important;border-radius:12px!important}
      ${scope}.oa-shell-folded{display:none!important}
      ${scope}main{max-height:calc(100vh - 150px)!important;overflow:auto}`;
    root.append(style);
    for(const summary of root.querySelectorAll('.oa-current-content details>summary')){
      const text=summary.textContent||'';
      summary.dataset.oaIcon=text.includes('Toplu Sil')?'🧹':text.includes('Geçmişi')?'🕘':text.includes('Kitap ekle')?'📚':'✨';
    }
    const tips={'Seçilen kitapları ekle':'Listede görünen kitapları seçili e-Okul sınıfına sırayla ekler.','Durdur':'Yeni kitap gönderimini durdurur. Gönderilmiş kayıt geri alınmaz.','Seçilen kitaplar':'Yüklenecek kitap adlarını ve sayfa sayılarını gösterir.','Sınıfa göre kitap seç':'Hazır kitap listesini seçtiğiniz sınıf düzeyine göre daraltır.','İşlem Geçmişi':'Önceki işlemleri ve sonuçlarını gösterir.','Hazır listeye dön':'Yüklediğiniz dosya yerine hazır kitap kataloğunu açar.','Rapor indir':'İşlem sonuçlarını dosya olarak indirir.'};
    for(const el of root.querySelectorAll('summary,button,select,input[type=file]'))if(!el.title){
      const text=(el.textContent||'').trim();
      el.title=tips[text]||(text.includes('Toplu Sil')?'Seçili sınıfın kitaplarını silme seçeneklerini açar.':el.matches('input[type=file]')?'Word, Excel, metin içeren PDF, CSV veya JSON kitap listesi seçin.':el.matches('select')?'Hazır kitap listesi için sınıf düzeyini seçin.':text?'Bu bölümü açmak veya kapatmak için tıklayın.':'');
    }
    const bar=document.createElement('div');bar.className='oa-shell-bar';
    const grip=document.createElement('span');grip.className='oa-shell-grip';grip.textContent='🌷 Öğretmen Asistanı · '+OAWebExt.runtime.getManifest().version;grip.title='Tutun ve istediğiniz konuma sürükleyin';
    const fold=document.createElement('button');fold.type='button';fold.title='Menüyü küçült / aç';
    bar.append(grip,fold);root.prepend(bar);
    const previousHeader=root.querySelector('header');
    if(previousHeader)previousHeader.style.setProperty('display','none','important');
    const previousMain=root.querySelector('main');
    if(previousMain)previousMain.hidden=false;
    host.style.cssText+=';position:fixed;z-index:2147483600;border-radius:18px;background:#fcf9ff;border:1px solid #e8ddf2;box-shadow:0 14px 45px #65569b35;overflow:hidden;';
    const position=()=>{host.style.top='auto';host.style.left='auto';host.style.right=Math.max(0,Math.min(Number(state.right)||14,innerWidth-180))+'px';host.style.bottom=Math.max(0,Math.min(Number(state.bottom)||14,innerHeight-48))+'px';};
    const render=()=>{
      for(const child of root.children)if(child!==bar&&child.tagName!=='STYLE')child.classList.toggle('oa-shell-folded',state.collapsed);
      fold.textContent=state.collapsed?'＋':'−';fold.setAttribute('aria-expanded',String(!state.collapsed));
      host.style.width=state.collapsed?'265px':'390px';host.style.maxWidth='calc(100vw - 20px)';host.style.maxHeight='calc(100vh - 24px)';
      if(!root.host){host.style.padding='0';host.style.overflowY=state.collapsed?'hidden':'auto';const menu=root.querySelector('.oa-menu'),content=root.querySelector('.oa-current-content');for(const el of [menu,content])if(el)el.style.padding='14px';}
      const main=root.querySelector('main');if(main)main.style.maxHeight='calc(100vh - 150px)';position();
    };
    fold.onclick=()=>{state.collapsed=!state.collapsed;save();render();};
    grip.addEventListener('pointerdown',e=>{if(e.button!==0)return;const box=host.getBoundingClientRect(),x=e.clientX,y=e.clientY;grip.setPointerCapture(e.pointerId);
      const move=event=>{state.right=Math.max(0,Math.min(innerWidth-box.width,innerWidth-box.right-(event.clientX-x)));state.bottom=Math.max(0,Math.min(innerHeight-48,innerHeight-box.bottom-(event.clientY-y)));position();};
      const finish=()=>{grip.removeEventListener('pointermove',move);grip.removeEventListener('pointerup',finish);grip.removeEventListener('pointercancel',finish);save();};
      grip.addEventListener('pointermove',move);grip.addEventListener('pointerup',finish);grip.addEventListener('pointercancel',finish);
    });
    window.addEventListener('resize',position);render();
  };
})();
