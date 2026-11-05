(() => {
  'use strict';
  const menu = document.querySelector('#menu');
  const status = document.querySelector('#status');
  const files = [
    "runtime-compat.js",
    "active-task.js",
    "history.js",
    "books.js",
    "core.js",
    "vendor/fflate.min.js",
    "vendor/xlsx.full.min.js",
    "vendor/pdf.worker.min.js",
    "vendor/pdf.min.js",
    "book-import.js",
    "menu-data.js",
    "content.js",
    "students.js",
    "student-inspect.js",
    "remarks-core.js",
    "remarks-grades.js",
    "remarks-grades-reader.js",
    "remarks.js",
    "activity-core.js",
    "activity.js",
    "sync-core.js",
    "sync.js",
    "reading-pull.js",
    "date-batch.js",
    "library-delete.js",
    "behavior.js",
    "social-emotional.js",
    "social-events-core.js",
    "social-events.js",
    "class-list-export.js",
    "class-list.js",
    "panel-shell.js",
    "photo-core.js",
    "photo-jpeg.js",
    "photo-export.js",
    "photo-prepare.js",
    "photo-upload.js",
    "photo-preview.js",
    "panel-menu.js"
  ];
  let opening = false;

  async function open(screen) {
    if (opening) return;
    opening = true;
    try {
      const [tab] = await OAWebExt.tabs.query({active: true, currentWindow: true});
      if (!tab?.url || new URL(tab.url).origin !== 'https://e-okul.meb.gov.tr') {
        throw Error('Önce işlem yapacağınız e-Okul sekmesini seçin.');
      }
      const cleanup = await OAWebExt.runtime.sendMessage({kind: 'clean-temporary-data'});
      if (!cleanup?.ok) throw Error('Geçici veriler temizlenemedi. Yeniden deneyin.');
      const target = {tabId: tab.id, allFrames: true};
      const frames = await OAWebExt.scripting.executeScript({
        target,
        func: async () => {
          if (location.origin !== 'https://e-okul.meb.gov.tr' || globalThis.OAActivationStarted) return false;
          globalThis.OAActivationStarted = true;
          return new Promise(resolve => {
            const request = indexedDB.deleteDatabase('oa-photo-drafts');
            request.onsuccess = () => resolve(true);
            request.onerror = request.onblocked = () => {
              globalThis.OAActivationStarted = false;
              resolve('cleanup-failed');
            };
          });
        }
      });
      if (frames.some(frame => frame.result === 'cleanup-failed')) {
        throw Error('Eski fotoğraf taslağı temizlenemedi. Eski e-Okul sekmelerini kapatıp yeniden deneyin.');
      }
      const documentIds = frames.filter(frame => frame.result === true).map(frame => frame.documentId);
      if (documentIds.length) {
        try {
          await OAWebExt.scripting.executeScript({target: {tabId: tab.id, documentIds}, files});
        } catch {
          throw Error('Panel açılamadı. e-Okul ekranını yenileyip yeniden deneyin.');
        }
      }
      if (screen) {
        const result = await OAWebExt.tabs.sendMessage(tab.id,
          {bridge: 'oa-menu', action: 'navigate', screen}, {frameId: 0});
        if (!result?.ok) throw Error(result?.error || 'İşlem açılamadı.');
      }
      window.close();
    } catch (error) {
      status.textContent = error.message;
    } finally {
      opening = false;
    }
  }

  const activate = document.createElement('button');
  activate.textContent = 'Bu ekranda paneli aç / devam et';
  activate.onclick = () => open();
  menu.append(activate);
  for (const [key, title, description] of OAMenu) {
    const button = document.createElement('button');
    const name = document.createElement('strong');
    const detail = document.createElement('span');
    name.textContent = title;
    detail.textContent = description;
    button.append(name, detail);
    button.onclick = () => open(key);
    menu.append(button);
  }
})();
