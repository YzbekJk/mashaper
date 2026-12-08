/* Мэшапер: перенаправляет pitchShift и timeStretch в Web Worker (с запасным вариантом в основном потоке). */
(function () {
  'use strict';
  const D = self.MashaperDsp;
  if (!D || typeof Worker === 'undefined') return;
  const local = { pitchShift: D.pitchShift, timeStretch: D.timeStretch };
  let worker = null, seq = 1, broken = false;
  const jobs = new Map();
  function getWorker() {
    if (worker || broken) return worker;
    try {
      const v = self.MASHAPER_VERSION ? '?v=' + self.MASHAPER_VERSION.v : '';
      worker = new Worker('dsp-worker.js' + v);
      worker.onmessage = (e) => {
        const m = e.data, j = jobs.get(m.id); if (!j) return;
        if (m.p !== undefined) { if (j.onProgress) j.onProgress(m.p); return; }
        jobs.delete(m.id);
        if (m.err) j.reject(new Error(m.err)); else j.resolve(m.out);
      };
      worker.onerror = () => {
        broken = true; try { worker.terminate(); } catch (e) { /* ок */ }
        worker = null;
        const all = Array.from(jobs.values()); jobs.clear();
        all.forEach((j) => j.fallback());
      };
    } catch (e) { broken = true; worker = null; }
    return worker;
  }
  function run(fn, chs, arg, onProgress, opt) {
    const w = getWorker();
    if (!w) return local[fn](chs, arg, onProgress, opt);
    return new Promise((resolve, reject) => {
      const id = seq++;
      jobs.set(id, { resolve, reject, onProgress, fallback: () => local[fn](chs, arg, onProgress, opt).then(resolve, reject) });
      try { w.postMessage({ id, fn, chs, arg, opt }); } catch (e) { jobs.delete(id); local[fn](chs, arg, onProgress, opt).then(resolve, reject); }
    });
  }
  D.pitchShift = (chs, semis, onProgress) => run('pitchShift', chs, semis, onProgress);
  D.timeStretch = (chs, speed, onProgress, opt) => run('timeStretch', chs, speed, onProgress, opt);
})();
