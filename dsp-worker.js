/* Мэшапер: тяжёлая обработка звука (питч, темп) в фоновом потоке, чтобы страница не лагала. */
importScripts('dsp.js');
const D = self.MashaperDsp;
self.onmessage = async (e) => {
  const m = e.data, id = m.id;
  let last = 0;
  const prog = (f) => { const n = Date.now(); if (n - last > 80 || f >= 1) { last = n; self.postMessage({ id, p: f }); } };
  try {
    const out = m.fn === 'pitchShift' ? await D.pitchShift(m.chs, m.arg, prog) : await D.timeStretch(m.chs, m.arg, prog, m.opt);
    self.postMessage({ id, out }, out.map((x) => x.buffer));
  } catch (err) {
    self.postMessage({ id, err: String((err && err.message) || err) });
  }
};
