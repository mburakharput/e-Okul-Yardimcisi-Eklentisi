const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

test('navigation cooldown follows the tab across documents and operation types', () => {
  let now = 10000;
  const storage = new Map();
  function documentPace() {
    const context = vm.createContext({
      AbortController, Date: {now: () => now},
      sessionStorage: {getItem: key => storage.get(key), setItem: (key, value) => storage.set(key, value)}
    });
    vm.runInContext(fs.readFileSync(require.resolve('./pace'), 'utf8'), context);
    return context.OAPace;
  }
  assert.equal(documentPace().claimNavigation('library'), 0);
  now += 1000;
  const next = documentPace();
  assert.equal(next.claimNavigation('menu'), 5000);
  now += 5000;
  assert.equal(next.claimNavigation('menu'), 0);
  assert.equal(next.claimNavigation('reading'), 4000);
});
