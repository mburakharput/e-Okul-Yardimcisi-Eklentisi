const {test} = require('node:test');
const assert = require('node:assert/strict');
const {interval, wait, schedule, remaining, mark, stepDelay} = require('./pace');

test('all six pacing durations spread starts across the selected time', () => {
  for (const minutes of [5, 10, 15, 30, 45, 60]) {
    assert.equal(interval(minutes, 1), 0);
    assert.equal(interval(minutes, 31) * 30, minutes * 60000);
  }
  assert.throws(() => interval(20, 31), /geçersiz/);
  assert.throws(() => interval(5, 0), /geçersiz/);
});

test('a persisted schedule can defer the next unit after a postback', () => {
  const pace = schedule(60, 2);
  assert.equal(remaining(pace), 0);
  mark(pace);
  const resumed = JSON.parse(JSON.stringify(pace));
  assert.ok(remaining(resumed) > 3590000);
  assert.ok(resumed.endsAt > resumed.nextAt);
});

test('stop aborts an outstanding wait and prevents another unit', async () => {
  const controller = new AbortController();
  const sleeping = wait(3600000, controller.signal);
  controller.abort();
  assert.equal(await sleeping, false);
  assert.equal(await wait(0, controller.signal), false);
  assert.equal(await wait(0, new AbortController().signal), true);
});

test('photo and opinion steps use separate delay ranges and respect longer targets', () => {
  for (const [min, max] of [[5000, 10000], [15000, 30000]]) {
    assert.equal(stepDelay(0, 1, min, max), 0);
    for (let i = 0; i < 20; i++) {
      const delay = stepDelay(0, 5, min, max);
      assert.ok(delay >= min && delay <= max);
    }
    assert.equal(stepDelay(5, 2, min, max), 300000);
  }
});
