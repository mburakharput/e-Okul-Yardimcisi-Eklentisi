const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const OASync = require('./sync-core');

function mount() {
  const source = fs.readFileSync(require('node:path').join(__dirname, 'grade-file.js'), 'utf8');
  const delays = [];
  const createElement = () => ({
    children: [], style: {}, value: '',
    append(...children) { this.children.push(...children); },
    setAttribute() {}
  });
  let workbook;
  const XLSX = {
    read: () => workbook,
    writeFile: file => {workbook = file;},
    utils: {
      sheet_to_json: sheet => sheet,
      book_new: () => ({Sheets: {}}),
      aoa_to_sheet: rows => rows,
      book_append_sheet: (file, sheet, name) => {file.Sheets[name] = sheet;}
    }
  };
  const sandbox = vm.createContext({
    XLSX,
    OASync, AbortController, window: {addEventListener() {}}, document: {createElement}
  });
  vm.runInContext(fs.readFileSync(require.resolve('./pace'), 'utf8'), sandbox);
  sandbox.OAPace.wait = async (ms, signal) => {delays.push(ms); return !signal.aborted;};
  vm.runInContext(source, sandbox);
  const screen = {kind: 'grades', classId: '5-a', year: '2026–2027', term: 1, course: 'Türkçe', context: 'screen'};
  const fields = ['', ''].map(value => ({value, isConnected: true, maxLength: 3}));
  const rows = fields.map((field, index) => ({no: String(index + 1), fields: {written1: field}}));
  const host = createElement();
  sandbox.OAMountGradeFile(host, () => screen, () => rows);
  const [, file, pace, , , status, start, , download] = host.children[0].children;
  pace.children[1].value = '30';
  async function load(overrides = {}) {
    file.files = [{size: 128, text: async () => JSON.stringify({
      ...screen, version: 1, grades: [{no: '1', values: {written1: '83'}}, {no: '2', values: {written1: '92'}}],
      ...overrides
    })}];
    await file.onchange();
  }
  async function loadExcel() {
    file.files = [{name: 'notlar.xlsx', size: 128, arrayBuffer: async () => new ArrayBuffer(0)}];
    await file.onchange();
  }
  return {screen, fields, delays, status, start, load, loadExcel, download, workbook: () => workbook};
}

test('local grade file previews and fills students separately without submitting', async () => {
  const {fields, delays, start, load} = mount();
  await load();
  assert.deepEqual(fields.map(field => field.value), ['', '']);
  await start.onclick();
  assert.deepEqual(delays, [0, 1800000]);
  assert.deepEqual(fields.map(field => field.value), ['83', '92']);
});

test('file and active screen must match and stale previews cannot write', async () => {
  const {fields, screen, start, load, status} = mount();
  await load({classId: '5-b'});
  assert.equal(start.disabled, true);
  assert.match(status.textContent, /eşleşmeli/);
  await load();
  screen.context = 'other';
  await start.onclick();
  assert.deepEqual(fields.map(field => field.value), ['', '']);
  assert.match(status.textContent, /Ekran değişti/);
});

test('Excel export and import share a format and preserve screen matching', async () => {
  const {fields, download, workbook, loadExcel, start, status} = mount();
  download.onclick();
  const {Bilgiler, Notlar} = workbook().Sheets;
  assert.deepEqual(Array.from(Notlar[0]), ['Okul No', 'written1']);
  Notlar[1][1] = 83;
  Notlar[2][1] = 92;
  Bilgiler[1][0] = '5-b';
  await loadExcel();
  assert.equal(start.disabled, true);
  assert.match(status.textContent, /eşleşmeli/);
  Bilgiler[1][0] = '5-a';
  await loadExcel();
  assert.equal(start.disabled, false);
  await start.onclick();
  assert.deepEqual(fields.map(field => field.value), ['83', '92']);
});
