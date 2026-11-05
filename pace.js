(function(root) {
  'use strict';
  const durations = [5, 10, 15, 30, 45, 60];

  function selector() {
    const label = document.createElement('label');
    const input = document.createElement('select');
    label.append('Hedef işlem süresi ', input);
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

  const api = {selector, interval, wait, schedule, remaining, mark};
  root.OAPace = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(globalThis);
