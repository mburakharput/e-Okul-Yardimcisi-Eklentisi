// A job may wait for an in-document postback only while it has work to do.
globalThis.OAActiveTask = (step, isActive, delay) => {
  let timer;
  let running = false;
  let departed = false;
  addEventListener('pagehide', () => {
    departed = true;
    clearTimeout(timer);
  });
  async function run() {
    if (departed || running) return;
    clearTimeout(timer);
    running = true;
    let retryDelay;
    try {
      retryDelay = await step();
    } finally {
      running = false;
      if (!departed && isActive()) timer = setTimeout(() => {
        if (isActive()) void run();
      }, Math.max(delay, retryDelay || 0));
    }
  }
  run.cancelPending = () => clearTimeout(timer);
  return run;
};
