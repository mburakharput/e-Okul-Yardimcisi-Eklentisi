const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const source = name => fs.readFileSync(require('node:path').join(__dirname, name), 'utf8');

test('manifest grants access only to the active tab and has no automatic scripts or external entry point', () => {
  const manifest = JSON.parse(source('manifest.json'));
  assert.deepEqual(manifest.permissions, ['activeTab', 'scripting', 'storage']);
  for (const key of ['content_scripts', 'host_permissions', 'optional_host_permissions', 'externally_connectable']) {
    assert.equal(manifest[key], undefined);
  }
});

function popup(tab) {
  const calls = [], buttons = [];
  const menu = {append: button => buttons.push(button)};
  const status = {};
  vm.runInNewContext(source('popup.js'), {
    URL, OAMenu: [], window: {close: () => calls.push('close')},
    document: {querySelector: key => key === '#menu' ? menu : status, createElement: () => ({})},
    OAWebExt: {
      tabs: {query: async options => {calls.push(['query', options]); return [tab];}},
      runtime: {sendMessage: async () => {calls.push('cleanup'); return {ok: true};}},
      scripting: {executeScript: async options => {
        calls.push(['inject', options]);
        return [{documentId: 'current-document', result: true}, {documentId: 'other-document', result: false}];
      }}
    }
  });
  return {calls, activate: buttons[0].onclick, status};
}

test('popup opening is idle and a lookalike origin never receives scripts', async () => {
  const {calls, activate, status} = popup({id: 10, url: 'https://e-okul.meb.gov.tr.example.test/'});
  assert.deepEqual(calls, []);
  await activate();
  assert.deepEqual(calls.map(entry => entry[0]), ['query']);
  assert.match(status.textContent, /e-Okul sekmesini/);
});

test('activation injects only into eligible documents in the selected tab', async () => {
  const {calls, activate} = popup({id: 10, url: 'https://e-okul.meb.gov.tr/'});
  await activate();
  assert.equal(calls[1], 'cleanup');
  assert.equal(calls[2][1].target.tabId, 10);
  assert.equal(calls[3][1].target.documentIds.join(), 'current-document');
  assert.ok(calls[3][1].files.includes('panel-menu.js'));
  assert.ok(!calls[3][1].files.includes('app-bridge.js'));
});

test('worker starts without storage access and cleans only legacy journal keys after a popup request', async () => {
  const listeners = [];
  const local = {'journal:1:0:students': {}, 'oa-history-v1': [], 'journal:unrelated': {}};
  const session = {};
  const storage = data => ({
    get: async key => key ? {[key]: data[key]} : {...data},
    remove: async keys => {for (const key of [].concat(keys)) delete data[key];},
    set: async entries => Object.assign(data, entries)
  });
  vm.runInNewContext(source('background.js'), {
    importScripts: () => {},
    OAWebExt: {runtime: {
      id: 'extension', getURL: path => 'chrome-extension://extension/' + path,
      onMessage: {addListener: fn => listeners.push(fn)}
    }, storage: {local: storage(local), session: storage(session)}}
  });
  const send = (message, sender) => new Promise(resolve => {
    const handled = listeners.some(fn => fn(message, sender, resolve));
    if (!handled) resolve(null);
  });
  assert.equal(Object.keys(local).length, 3);
  assert.equal(await send({kind: 'clean-temporary-data'}, {url: 'https://e-okul.meb.gov.tr/'}), null);
  const result = await send({kind: 'clean-temporary-data'}, {url: 'chrome-extension://extension/popup.html'});
  assert.equal(result.ok, true);
  assert.deepEqual(Object.keys(local), ['oa-history-v1', 'journal:unrelated', 'oa-legacy-journal-cleanup-v1']);
  const sender = {id: 'extension', url: 'https://e-okul.meb.gov.tr/', tab: {id: 1}, frameId: 0};
  const state = {active: true};
  assert.equal((await send({kind: 'write', scope: 'students', state}, sender)).ok, true);
  assert.equal((await send({kind: 'read', scope: 'students'}, sender)).state, state);
  session['journal:1:0:students'].expiresAt = 0;
  assert.equal((await send({kind: 'read', scope: 'students'}, sender)).state, null);
  assert.equal(Object.hasOwn(local, 'journal:1:0:students'), false);
  await send({kind: 'clean-temporary-data'}, {url: 'chrome-extension://extension/popup.html'});
  assert.equal(Object.hasOwn(session, 'journal:1:0:students'), false);
});

test('task retries only while active and stops when its document leaves', async () => {
  let pending, onHide, active = false, steps = 0;
  const context = vm.createContext({
    addEventListener: (name, fn) => {assert.equal(name, 'pagehide'); onHide = fn;},
    setTimeout: fn => {pending = fn; return 1;},
    clearTimeout: () => {pending = undefined;}
  });
  vm.runInContext(source('active-task.js'), context);
  const run = context.OAActiveTask(() => {steps++;}, () => active, 500);
  await run();
  assert.equal(pending, undefined);
  active = true;
  await run();
  active = false;
  pending();
  assert.equal(steps, 2);
  active = true;
  await run();
  onHide();
  assert.equal(pending, undefined);
  await run();
  assert.equal(steps, 3);
});
