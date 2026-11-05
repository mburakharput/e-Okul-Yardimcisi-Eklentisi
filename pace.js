(function(root) {
  'use strict';
  const durations = [5, 10, 15, 30, 45, 60];

  function selector(defaultLabel) {
    const label = document.createElement('label');
    const input = document.createElement('select');
    label.append('Hedef işlem süresi ', input);
    if (defaultLabel) {
      const option = document.createElement('option');
      option.value = '0';
      option.textContent = defaultLabel;
      input.append(option);
    }
    for (const minutes of durations) {
      const option = document.createElement('option');
      option.value = String(minutes);
      option.textContent = minutes + ' dk';
      input.append(option);
    }
    return {label, input, minutes: () => Number(input.value)};
  }

  function interval(minutes, count) {
    if (!durations.includes(minutes) || !Number.isInteger(count) || count < 1) {
      throw Error('Süre veya işlem sayısı geçersiz.');
    }
    return count === 1 ? 0 : Math.max(1000, Math.ceil(minutes * 60000 / (count - 1)));
  }

  function wait(ms, signal) {
    if (signal.aborted) return Promise.resolve(false);
    if (ms <= 0) return Promise.resolve(true);
    return new Promise(resolve => {
      const timer = setTimeout(() => finish(true), ms);
      const cancel = () => finish(false);
      function finish(completed) {
        clearTimeout(timer);
        signal.removeEventListener('abort', cancel);
        resolve(completed);
      }
      signal.addEventListener('abort', cancel, {once: true});
    });
  }

  function schedule(minutes, count) {
    return {gap: interval(minutes, count), nextAt: 0, endsAt: Date.now() + (minutes + 10) * 60000};
  }

  function remaining(pace) {
    return Math.max(0, (pace?.nextAt || 0) - Date.now());
  }

  function mark(pace) {
    if (pace) pace.nextAt = Date.now() + pace.gap;
  }

  function randomGap(minimum, maximum) {
    return minimum + Math.floor(Math.random() * (maximum - minimum + 1));
  }

  function stepDelay(minutes, count, minimum, maximum) {
    if (count === 1) return 0;
    const target = minutes ? interval(minutes, count) : 0;
    return Math.max(target, randomGap(minimum, maximum));
  }

  let requestTail = Promise.resolve();
  let nextRequestAt = 0;
  const documentLifetime = new AbortController();
  root.addEventListener?.('pagehide', () => documentLifetime.abort(), {once: true});

  function request(send, signal = documentLifetime.signal) {
    const task = requestTail.then(async () => {
      const ready = await wait(Math.max(0, nextRequestAt - Date.now()), signal);
      if (!ready || signal.aborted || documentLifetime.signal.aborted) {
        throw new DOMException('İşlem durduruldu.', 'AbortError');
      }
      try {
        return await send();
      } finally {
        nextRequestAt = Date.now() + randomGap(3000, 7000);
      }
    });
    requestTail = task.catch(() => {});
    return task;
  }

  const navigationGaps = {menu: 3000, reading: 4000, studentBooks: 5000, dates: 6000, library: 6000};
  const navigationKey = 'oa:last-automated-navigation';

  function recordNavigation(kind) {
    root.sessionStorage.setItem(navigationKey, Date.now() + ':' + navigationGaps[kind]);
  }

  function claimNavigation(kind) {
    const gap = navigationGaps[kind];
    const now = Date.now();
    const [last, lastGap] = (root.sessionStorage.getItem(navigationKey) || '').split(':').map(Number);
    const remaining = last + Math.max(lastGap, gap) - now;
    if (remaining > 0 && remaining <= 6000) return remaining;
    recordNavigation(kind);
    return 0;
  }

  async function waitNavigation(kind) {
    while (!documentLifetime.signal.aborted) {
      const delay = claimNavigation(kind);
      if (!delay) return true;
      if (!(await wait(delay, documentLifetime.signal))) break;
    }
    return false;
  }

  const api = {selector, interval, wait, schedule, remaining, mark, request, stepDelay, claimNavigation, waitNavigation, recordNavigation};
  root.OAPace = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(globalThis);
