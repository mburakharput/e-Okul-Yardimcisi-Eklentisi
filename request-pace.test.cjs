const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

test('requests serialize, vary the gap and skip a cancelled request', async () => {
  let now = 0, release;
  const delays = [], sent = [];
  const draws = [0, 0.75, 0.99999];
  const context = vm.createContext({
    AbortController, DOMException, Date: {now: () => now},
    Math: {max: Math.max, floor: Math.floor, random: () => draws.shift()},
    setTimeout: (fn, ms) => queueMicrotask(() => {delays.push(ms); now += ms; fn();}),
    clearTimeout() {}
  });
  vm.runInContext(fs.readFileSync(require.resolve('./pace'), 'utf8'), context);
  const {request} = context.OAPace;
  const first = request(() => new Promise(resolve => {sent.push(1); release = resolve;}));
  const second = request(() => sent.push(2));
  const cancelled = new AbortController();
  const third = request(() => sent.push(3), cancelled.signal);
  cancelled.abort();
  const rejected = assert.rejects(third, {name: 'AbortError'});
  const fourth = request(() => sent.push(4));
  await new Promise(resolve => setImmediate(resolve));
  assert.deepEqual(sent, [1]);
  release();
  await Promise.all([first, second, rejected, fourth]);
  assert.deepEqual(sent, [1, 2, 4]);
  assert.deepEqual(delays, [3000, 6000]);
});
