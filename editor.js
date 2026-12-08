/* Мэшапер: редактор мэшапа в стиле CapCut, только звук. Всё считается в браузере. */
(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const t = function () { return I18n.t.apply(null, arguments); };
  const A = self.MashaperAnalysis, Dsp = self.MashaperDsp, Out = self.MashaperOut;
  const tick = () => new Promise((r) => setTimeout(r, 0));

  I18n.extend({
    ru: {
      tab_editor: 'Редактор', ed_title: 'Редактор мэшапа', ed_export_btn: 'Экспорт',
      ed_hint: 'Тяните таймлайн, чтобы двигать курсор. Коснитесь клипа, чтобы выбрать его: потом его можно двигать (в том числе на другую дорожку) и обрезать за края. Щипок или Ctrl+колесо: масштаб. Пробел: плей, S: разрезать, Delete: удалить, Ctrl+Z: отмена.',
      ed_empty: 'Добавьте звук: каждый файл станет клипом на таймлайне.',
      ed_title_lbl: 'Название мэшапа', ed_to_lib_chk: 'Сохранять в библиотеку', ed_to_lib: 'В библиотеку', ed_saved_lib: 'Сохранено в библиотеку.',
      ed_env_title: 'Громкость', ed_env_hint: 'Выберите клип, чтобы менять громкость по точкам.', ed_env_add: '+ Точка', ed_env_del: 'Удалить точку', ed_env_reset: 'Сбросить', ed_env_step: 'Ступенями', ed_lib_noproj: 'Мэшап сохранён, но дорожки не поместились в хранилище браузера: при изменении он откроется цельным.', ed_replace_lib: 'Обновить этот мэшап в библиотеке (а не создавать новый)', ed_undo: 'Назад', ed_redo: 'Вперёд', ed_physics: 'Физика прокрутки (инерция)', ed_on: 'Вкл', ed_off: 'Выкл', ed_env_limit: 'Лимит',
      ed_t_add: 'Добавить', ed_t_project: 'Проект', ed_t_export: 'Экспорт', ed_t_back: 'Назад', ed_t_split: 'Разрезать', ed_t_vol: 'Громкость', ed_t_fade: 'Плавность', ed_t_speed: 'Темп', ed_t_pitch: 'Питч', ed_t_dup: 'Копия', ed_t_del: 'Удалить',
      ed_mute: 'Заглушить дорожку', ed_sh_close: 'Закрыть',
      ed_vol: 'Громкость клипа', ed_fi: 'Нарастание', ed_fo: 'Затухание',
      ed_speed_t: 'Темп (множитель)', ed_pitch_t: 'Питч, полутонов', ed_apply: 'Применить', ed_reset: 'Сбросить обработку',
      ed_to_bpm: 'Под BPM проекта', ed_to_key: 'Под тональность проекта', ed_analyze: 'Определить ключ и BPM',
      ed_proj_bpm: 'BPM проекта', ed_proj_grid: 'Сетка', ed_grid_off: 'Выкл', ed_grid_bar: 'Такт', ed_grid_beat: 'Доля', ed_grid_half: '1/2 доли', ed_grid_q: '1/4 доли',
      ed_proj_key: 'Тональность проекта', ed_key_none: 'Не задана', ed_proj_cents: 'Центы', ed_proj_master: 'Общая громкость, дБ',
      ed_fmt: 'Формат', ed_norm: 'Не допускать клиппинга', ed_save: 'Скачать', ed_to_upload: 'В «Загрузить мешап»',
      ed_analyzing: 'Анализирую…', ed_found: (k, b) => 'Найдено: ' + k + ', ' + b, ed_keyless: 'без тональности', ed_nobpm: 'BPM не определён',
      ed_busy: 'Обработка…', ed_done: 'Готово.',
      ed_need_key: 'Задайте тональность проекта (вкладка «Проект»).', ed_mode_mismatch: 'Мажор и минор не смешиваются: у файла ', ed_keyless_track: 'У файла нет тональности, сдвигать нечего.',
      ed_shift_done: (s) => 'Питч сдвинут на ' + s + ' полутона.', ed_speed_done: (f) => 'Темп изменён, множитель ' + f + '.',
      ed_rendering: 'Собираю мэшап…', ed_encoding: 'Кодирую…', ed_exported: (p) => 'Готово. Пик: ' + p + ' дБ.',
      ed_no_clips: 'На таймлайне нет клипов.', ed_decode_fail: (n) => 'Не удалось прочитать файл: ' + n, ed_no_audio: 'Браузер не поддерживает работу со звуком.', ed_too_long: 'Мэшап длиннее 15 минут, такое не собираем.',
      ed_src_note: 'Темп и питч применяются ко всему файлу этого клипа.', ed_proj_info: (b, k) => b + ' BPM' + (k ? ' · ' + k : ''), ed_tt: (a, b) => a + ' / ' + b,
    },
    en: {
      tab_editor: 'Editor', ed_title: 'Mashup editor', ed_export_btn: 'Export',
      ed_hint: 'Drag the timeline to move the cursor. Tap a clip to select it: then move it (also to another track) and trim by the edges. Pinch or Ctrl+wheel: zoom. Space: play, S: split, Delete: remove, Ctrl+Z: undo.',
      ed_empty: 'Add audio: each file becomes a clip on the timeline.',
      ed_title_lbl: 'Mashup title', ed_to_lib_chk: 'Save to the library', ed_to_lib: 'To the library', ed_saved_lib: 'Saved to the library.',
      ed_env_title: 'Volume', ed_env_hint: 'Select a clip to shape its volume with points.', ed_env_add: '+ Point', ed_env_del: 'Delete point', ed_env_reset: 'Reset', ed_env_step: 'Steps', ed_lib_noproj: 'Saved, but the tracks did not fit into browser storage: it will open as a single clip.', ed_replace_lib: 'Update this mashup in the library (instead of a new one)', ed_undo: 'Undo', ed_redo: 'Redo', ed_physics: 'Scroll physics (inertia)', ed_on: 'On', ed_off: 'Off', ed_env_limit: 'Limit',
      ed_t_add: 'Add', ed_t_project: 'Project', ed_t_export: 'Export', ed_t_back: 'Back', ed_t_split: 'Split', ed_t_vol: 'Volume', ed_t_fade: 'Fade', ed_t_speed: 'Tempo', ed_t_pitch: 'Pitch', ed_t_dup: 'Copy', ed_t_del: 'Delete',
      ed_mute: 'Mute track', ed_sh_close: 'Close',
      ed_vol: 'Clip volume', ed_fi: 'Fade in', ed_fo: 'Fade out',
      ed_speed_t: 'Tempo (factor)', ed_pitch_t: 'Pitch, semitones', ed_apply: 'Apply', ed_reset: 'Reset processing',
      ed_to_bpm: 'Match project BPM', ed_to_key: 'Match project key', ed_analyze: 'Detect key and BPM',
      ed_proj_bpm: 'Project BPM', ed_proj_grid: 'Grid', ed_grid_off: 'Off', ed_grid_bar: 'Bar', ed_grid_beat: 'Beat', ed_grid_half: '1/2 beat', ed_grid_q: '1/4 beat',
      ed_proj_key: 'Project key', ed_key_none: 'Not set', ed_proj_cents: 'Cents', ed_proj_master: 'Master volume, dB',
      ed_fmt: 'Format', ed_norm: 'Prevent clipping', ed_save: 'Download', ed_to_upload: 'To “Upload a mashup”',
      ed_analyzing: 'Analyzing…', ed_found: (k, b) => 'Found: ' + k + ', ' + b, ed_keyless: 'keyless', ed_nobpm: 'BPM not found',
      ed_busy: 'Processing…', ed_done: 'Done.',
      ed_need_key: 'Set the project key (“Project” tab).', ed_mode_mismatch: 'Major and minor are not mixed: the file is ', ed_keyless_track: 'The file has no key, nothing to shift.',
      ed_shift_done: (s) => 'Pitch shifted by ' + s + ' semitones.', ed_speed_done: (f) => 'Tempo changed, factor ' + f + '.',
      ed_rendering: 'Rendering…', ed_encoding: 'Encoding…', ed_exported: (p) => 'Done. Peak: ' + p + ' dB.',
      ed_no_clips: 'No clips on the timeline.', ed_decode_fail: (n) => 'Could not read the file: ' + n, ed_no_audio: 'This browser has no audio support.', ed_too_long: 'The mashup is longer than 15 minutes, we do not render that.',
      ed_src_note: 'Tempo and pitch apply to the whole file behind this clip.', ed_proj_info: (b, k) => b + ' BPM' + (k ? ' · ' + k : ''), ed_tt: (a, b) => a + ' / ' + b,
    },
  });

  // ---------- иконки ----------
  const IC = {
    plus: 'M12 5v14M5 12h14',
    split: 'M6 9a3 3 0 100-6 3 3 0 000 6zM6 21a3 3 0 100-6 3 3 0 000 6zM20 4L8.1 15.9M14.5 14.5L20 20M8.1 8.1L12 12',
    vol: 'M11 5L6 9H2v6h4l5 4V5zM15.5 8.5a5 5 0 010 7M19 5a9 9 0 010 14',
    mute: 'M11 5L6 9H2v6h4l5 4V5zM22 9l-6 6M16 9l6 6',
    fade: 'M3 20L21 4M3 20h18M3 20V4',
    speed: 'M12 14l4-4M3.3 17a9 9 0 1117.4 0',
    pitch: 'M8 20V5M4 9l4-4 4 4M16 4v15M12 15l4 4 4-4',
    dup: 'M9 9h11v11H9zM5 15H4V4h11v1',
    del: 'M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3',
    proj: 'M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M14 4v4M8 10v4M16 16v4',
    exp: 'M12 4v11M7 11l5 5 5-5M5 20h14',
    back: 'M15 5l-7 7 7 7',
    undo: 'M9 14L4 9l5-5M4 9h10a6 6 0 010 12h-3',
    redo: 'M15 14l5-5-5-5M20 9H10a6 6 0 000 12h3',
    start: 'M6 5v14M19 5L9 12l10 7z',
    zin: 'M12 5v14M5 12h14',
    zout: 'M5 12h14',
    close: 'M6 9l6 6 6-6',
  };
  const svg = (name, cls) => '<svg viewBox="0 0 24 24" aria-hidden="true"' + (cls ? ' class="' + cls + '"' : '') + '><path d="' + IC[name] + '"/></svg>';
  const svgPlay = '<svg viewBox="0 0 24 24" class="fill" aria-hidden="true"><path d="M7 4l13 8-13 8z"/></svg>';
  const svgPause = '<svg viewBox="0 0 24 24" class="fill" aria-hidden="true"><path d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg>';

  const LANE = 66, RULER = 26, BLOCK = 256, HANDLE = 14;
  const P = { bpm: 140, grid: 1, keyTonic: -1, keyMode: 'major', cents: 0, master: 0, sources: [], lanes: [], selClip: null };
  let ctx = null, SR = 44100, uid = 1, bus = null, analyser = null;
  let pps = 40, playhead = 0;
  let playing = false, playFrom = 0, playCtxT = 0, live = [], raf = 0;
  let busy = false, sheet = null, guide = null;
  const undoStack = [], redoStack = [];
  const canvas = $('ed-canvas'), g2 = canvas.getContext('2d');
  const viz = $('ed-viz'), gv = viz.getContext('2d');

  const dB = (x) => Math.pow(10, x / 20);
  const fmt = (s) => { s = Math.max(0, s); const m = Math.floor(s / 60); return m + ':' + (s % 60).toFixed(1).padStart(4, '0'); };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const num = (s) => parseFloat(String(s).trim().replace(',', '.'));

  function getCtx() {
    if (ctx) return ctx;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) throw new Error(t('ed_no_audio'));
    ctx = new AC();
    SR = ctx.sampleRate;
    bus = ctx.createGain();
    analyser = ctx.createAnalyser(); analyser.fftSize = 256; analyser.smoothingTimeConstant = 0.75;
    bus.connect(analyser); analyser.connect(ctx.destination);
    return ctx;
  }

  // ---------- модель ----------
  const source = (id) => P.sources.find((s) => s.id === id) || null;
  function findClip(id) {
    for (let i = 0; i < P.lanes.length; i++) { const c = P.lanes[i].clips.find((x) => x.id === id); if (c) return { cl: c, lane: P.lanes[i], row: i }; }
    return null;
  }
  const selInfo = () => (P.selClip ? findClip(P.selClip) : null);
  const bufDur = (s) => s.buf.ch[0].length / SR;
  function projectEnd() {
    let e = 0;
    P.lanes.forEach((l) => l.clips.forEach((c) => { e = Math.max(e, c.start + c.dur); }));
    return e;
  }
  function makePeaks(ch) {
    const n = Math.ceil(ch[0].length / BLOCK), p = new Float32Array(n);
    for (let c = 0; c < ch.length; c++) {
      const x = ch[c];
      for (let b = 0; b < n; b++) {
        let m = 0; const e = Math.min(x.length, (b + 1) * BLOCK);
        for (let i = b * BLOCK; i < e; i++) { const v = x[i] < 0 ? -x[i] : x[i]; if (v > m) m = v; }
        if (m > p[b]) p[b] = m;
      }
    }
    return p;
  }
  function peakLevels(s) {
    if (s.pk && s.pk.src === s.peaks) return s.pk.lv;
    const lv = [s.peaks];
    while (lv[lv.length - 1].length > 4) {
      const a = lv[lv.length - 1], n = Math.ceil(a.length / 2), b = new Float32Array(n);
      for (let i = 0; i < n; i++) { const x = a[2 * i], y = 2 * i + 1 < a.length ? a[2 * i + 1] : 0; b[i] = x > y ? x : y; }
      lv.push(b);
    }
    s.pk = { src: s.peaks, lv };
    return lv;
  }
  function setBuf(s, ch) { s.buf = { ch }; s.peaks = makePeaks(ch); s.ab = null; }
  function audioBuf(s) {
    if (s.ab) return s.ab;
    const c = getCtx(), ab = c.createBuffer(s.buf.ch.length, s.buf.ch[0].length, SR);
    s.buf.ch.forEach((x, i) => ab.copyToChannel(x, i));
    return (s.ab = ab);
  }
  const cloneClip = (c) => Object.assign({}, c, { env: c.env ? c.env.map((p) => Object.assign({}, p)) : null });
  function envAt(cl, u) {
    const en = cl.env;
    if (!en || !en.length) return 1;
    if (cl.envStep) {
      let v = 1;
      for (let i = 0; i < en.length; i++) { if (en[i].t <= u + 1e-9) v = en[i].g; else break; }
      return v;
    }
    if (u <= en[0].t) return en[0].g;
    for (let i = 1; i < en.length; i++) {
      if (u <= en[i].t) { const a = en[i - 1], b = en[i]; return b.t === a.t ? b.g : a.g + (b.g - a.g) * (u - a.t) / (b.t - a.t); }
    }
    return en[en.length - 1].g;
  }
  function normalizeEnv(cl) {
    if (!cl.env || !cl.env.length) { cl.env = null; return; }
    const g0 = envAt(cl, 0), g1 = envAt(cl, cl.dur);
    const inner = cl.env.filter((p) => p.t > 0.001 && p.t < cl.dur - 0.001);
    cl.env = [{ t: 0, g: g0 }].concat(inner, [{ t: cl.dur, g: g1 }]);
  }
  function snapshot() {
    return {
      sel: P.selClip,
      sources: P.sources.map((s) => Object.assign({}, s, { info: s.info ? Object.assign({}, s.info) : null })),
      lanes: P.lanes.map((l) => Object.assign({}, l, { clips: l.clips.map(cloneClip) })),
    };
  }
  function restore(s) {
    P.sources = s.sources.map((x) => Object.assign({}, x));
    P.lanes = s.lanes.map((l) => Object.assign({}, l, { clips: l.clips.map(cloneClip) }));
    P.selClip = s.sel;
    if (P.selClip && !findClip(P.selClip)) P.selClip = null;
    refresh(); if (playing) restart();
  }
  function pushUndo(s) { undoStack.push(s || snapshot()); if (undoStack.length > 100) undoStack.shift(); redoStack.length = 0; updateBar(); }
  function undo() { if (!undoStack.length) return; redoStack.push(snapshot()); restore(undoStack.pop()); }
  function redo() { if (!redoStack.length) return; undoStack.push(snapshot()); restore(redoStack.pop()); }
  function dropEmptyLanes() { P.lanes = P.lanes.filter((l) => l.clips.length); }
  function newLane() { const l = { id: uid++, mute: false, clips: [] }; P.lanes.push(l); return l; }

  // ---------- сетка и прилипание ----------
  const gridStep = () => (P.grid ? 60 / P.bpm * P.grid : 0);
  function snapTime(s, skipId) {
    const thr = 9 / pps;
    let best = null, bd = thr;
    const cand = [playhead, 0];
    P.lanes.forEach((l) => l.clips.forEach((c) => { if (c.id !== skipId) { cand.push(c.start, c.start + c.dur); } }));
    cand.forEach((v) => { const d = Math.abs(v - s); if (d < bd) { bd = d; best = v; } });
    if (best !== null) { guide = best; return best; }
    const g = gridStep();
    if (g) { const v = Math.round(s / g) * g; if (Math.abs(v - s) < thr) { guide = v; return v; } }
    guide = null;
    return s;
  }

  // ---------- воспроизведение / сведение ----------
  function envelope(p, when, skip, cl) {
    let fi = Math.max(cl.fi, 0.004), fo = Math.max(cl.fo, 0.004);
    if (fi + fo > cl.dur) { const k = cl.dur / (fi + fo); fi *= k; fo *= k; }
    const pts = [[0, 0], [fi, cl.gain], [cl.dur - fo, cl.gain], [cl.dur, 0]];
    const val = (u) => {
      for (let i = 1; i < pts.length; i++) {
        if (u <= pts[i][0]) { const a = pts[i - 1], b = pts[i]; return b[0] === a[0] ? b[1] : a[1] + (b[1] - a[1]) * (u - a[0]) / (b[0] - a[0]); }
      }
      return 0;
    };
    p.setValueAtTime(val(skip), when);
    pts.forEach((pt) => { if (pt[0] > skip) p.linearRampToValueAtTime(pt[1], when + pt[0] - skip); });
  }
  function envAuto(p, when, skip, cl) {
    p.setValueAtTime(envAt(cl, skip), when);
    if (cl.envStep) { cl.env.forEach((pt) => { if (pt.t > skip) p.setValueAtTime(pt.g, when + pt.t - skip); }); return; }
    cl.env.forEach((pt) => { if (pt.t > skip) p.linearRampToValueAtTime(pt.g, when + pt.t - skip); });
    if (cl.dur > skip) p.linearRampToValueAtTime(envAt(cl, cl.dur), when + cl.dur - skip);
  }
  function schedule(c, dest, from, base, nodes) {
    const master = c.createGain();
    master.gain.value = dB(P.master);
    master.connect(dest);
    P.lanes.forEach((lane) => {
      if (lane.mute) return;
      lane.clips.forEach((cl) => {
        if (cl.start + cl.dur <= from) return;
        const s = source(cl.src); if (!s) return;
        const skip = Math.max(0, from - cl.start), when = base + Math.max(0, cl.start - from);
        const node = c.createBufferSource();
        node.buffer = audioBuf(s);
        const g = c.createGain();
        envelope(g.gain, when, skip, cl);
        if (cl.env && cl.env.length) {
          const ge = c.createGain();
          envAuto(ge.gain, when, skip, cl);
          node.connect(g); g.connect(ge); ge.connect(master);
        } else { node.connect(g); g.connect(master); }
        node.start(when, cl.off + skip, cl.dur - skip);
        if (nodes) nodes.push(node);
      });
    });
  }
  const curTime = () => (playing ? playFrom + (ctx.currentTime - playCtxT) : playhead);
  function stopNodes() { live.forEach((n) => { try { n.stop(); } catch (e) { /* ок */ } try { n.disconnect(); } catch (e) { /* ок */ } }); live = []; }
  async function play() {
    stopMomentum();
    if (playing || !P.lanes.length) return;
    let c;
    try { c = getCtx(); } catch (e) { setStatus(e.message, 'bad'); return; }
    try { await c.resume(); } catch (e) { /* ок */ }
    if (playhead >= projectEnd() - 0.01) playhead = 0;
    playFrom = playhead; playCtxT = c.currentTime + 0.05;
    stopNodes();
    schedule(c, bus, playFrom, playCtxT, live);
    playing = true; updateBar();
    cancelAnimationFrame(raf); raf = requestAnimationFrame(loop);
  }
  function pause() { if (!playing) return; playhead = Math.max(0, curTime()); playing = false; stopNodes(); updateBar(); draw(); }
  function restart() { if (!playing) return; playhead = Math.max(0, curTime()); playing = false; stopNodes(); play(); }
  function toStart() { pause(); playhead = 0; draw(); }
  function loop() {
    if (!playing) return;
    if (curTime() >= projectEnd() + 0.05) { playhead = projectEnd(); playing = false; stopNodes(); updateBar(); draw(); return; }
    drawNow();
    raf = requestAnimationFrame(loop);
  }
  function seek(s) {
    playhead = clamp(s, 0, 1e5);
    if (playing) { playing = false; stopNodes(); play(); }
    draw();
  }

  // ---------- рисование ----------
  let FF = null;
  const ff = () => FF || (FF = getComputedStyle(document.body).fontFamily);
  const C = { bg: '#0d0d11', line: '#26262e', mut: '#8e8ea0', fg: '#f2f2f6', acc: '#FF5C9E' };
  function sizeCanvas() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = canvas.clientWidth, rows = Math.max(3, P.lanes.length + 1), h = RULER + rows * LANE;
    if (canvas._h !== h) { canvas._h = h; canvas.style.height = h + 'px'; }
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) { canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); }
    g2.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { w, h };
  }
  const X = (sec, w) => w / 2 + (sec - playhead) * pps;
  const secAt = (x, w) => playhead + (x - w / 2) / pps;
  const rr = (x, y, w, h, r) => { g2.beginPath(); g2.moveTo(x + r, y); g2.arcTo(x + w, y, x + w, y + h, r); g2.arcTo(x + w, y + h, x, y + h, r); g2.arcTo(x, y + h, x, y, r); g2.arcTo(x, y, x + w, y, r); g2.closePath(); };
  let drawRaf = 0;
  function draw() { if (!drawRaf) drawRaf = requestAnimationFrame(drawNow); }
  function drawNow() {
    drawRaf = 0;
    if ($('tab-editor').hidden || document.hidden) return;
    const { w, h } = sizeCanvas();
    const ph = playing ? curTime() : playhead;
    const keep = playhead; playhead = ph; // центр таймлайна = текущее время
    g2.clearRect(0, 0, w, h);
    g2.fillStyle = C.bg; g2.fillRect(0, 0, w, h);
    const t0 = secAt(0, w), t1 = secAt(w, w);
    g2.font = '11px ' + ff();
    g2.textBaseline = 'middle';
    // сетка по долям
    const beat = 60 / P.bpm;
    if (beat * pps >= 9) {
      for (let b = Math.floor(t0 / beat); b * beat <= t1; b++) {
        if (b < 0) continue;
        const x = Math.round(X(b * beat, w)) + 0.5, bar = b % 4 === 0;
        g2.strokeStyle = C.line; g2.globalAlpha = bar ? 0.9 : 0.4;
        g2.beginPath(); g2.moveTo(x, bar ? RULER - 8 : RULER); g2.lineTo(x, h); g2.stroke();
      }
      g2.globalAlpha = 1;
    }
    // линейка
    const steps = [0.5, 1, 2, 5, 10, 15, 30, 60, 120, 300];
    const step = steps.find((s) => s * pps >= 70) || 600;
    g2.fillStyle = C.mut; g2.strokeStyle = C.mut;
    for (let s = Math.max(0, Math.ceil(t0 / step) * step); s <= t1; s += step) {
      const x = Math.round(X(s, w)) + 0.5;
      g2.beginPath(); g2.moveTo(x, RULER - 6); g2.lineTo(x, RULER); g2.stroke();
      g2.fillText(fmt(s).replace(/\.0$/, ''), x + 3, RULER / 2 - 1);
    }
    // строка для нового клипа
    const emptyY = RULER + P.lanes.length * LANE;
    g2.setLineDash([4, 4]); g2.strokeStyle = C.line;
    rr(Math.max(2, X(0, w)), emptyY + 8, Math.max(0, w - Math.max(2, X(0, w)) - 2), LANE - 16, 8); g2.stroke();
    g2.setLineDash([]);
    // дорожки и клипы
    P.lanes.forEach((lane, i) => {
      const y0 = RULER + i * LANE;
      lane.clips.forEach((cl) => {
        const s = source(cl.src); if (!s) return;
        const xa = X(cl.start, w), xb = X(cl.start + cl.dur, w);
        if (xb < -HANDLE || xa > w + HANDLE) return;
        const sel = cl.id === P.selClip, top = y0 + 6, ch = LANE - 12;
        g2.globalAlpha = lane.mute ? 0.4 : 1;
        g2.fillStyle = 'hsl(' + s.hue + ' 45% ' + (sel ? '30%' : '24%') + ')';
        rr(xa, top, Math.max(2, xb - xa), ch, 8); g2.fill();
        g2.save(); rr(xa, top, Math.max(2, xb - xa), ch, 8); g2.clip();
        // волна
        g2.strokeStyle = 'hsl(' + s.hue + ' 75% 72%)';
        g2.beginPath();
        const mid = top + ch / 2 + 5, amp = (ch - 22) / 2;
        const xs = Math.max(0, Math.floor(xa)), xe = Math.min(w, Math.ceil(xb));
        const lvs = peakLevels(s), per = SR / BLOCK / pps;
        const L = Math.max(0, Math.min(lvs.length - 1, Math.floor(Math.log2(Math.max(1, per)))));
        const pk = lvs[L], scl = SR / BLOCK / (1 << L), hasEnv = cl.env && cl.env.length;
        for (let x = xs; x < xe; x++) {
          const ta = cl.off + (x - xa) / pps, tb = cl.off + (x + 1 - xa) / pps;
          let i0 = Math.max(0, Math.floor(ta * scl)), i1 = Math.min(pk.length, Math.max(i0 + 1, Math.ceil(tb * scl)));
          let m = 0;
          for (let k = i0; k < i1; k++) if (pk[k] > m) m = pk[k];
          const a = Math.min(1, m * cl.gain * (hasEnv ? envAt(cl, (x + 0.5 - xa) / pps) : 1)) * amp;
          g2.moveTo(x + 0.5, mid - a); g2.lineTo(x + 0.5, mid + a + 0.5);
        }
        g2.stroke();
        // название
        g2.fillStyle = 'rgba(255,255,255,.85)'; g2.font = '600 11px ' + ff();
        g2.fillText(s.name, Math.max(xa, 0) + 8, top + 9);
        // фейды
        if (cl.fi > 0.01 || cl.fo > 0.01) {
          g2.strokeStyle = 'rgba(255,255,255,.75)'; g2.lineWidth = 1.5; g2.beginPath();
          g2.moveTo(xa, top + ch); g2.lineTo(xa + cl.fi * pps, top + 2); g2.lineTo(xb - cl.fo * pps, top + 2); g2.lineTo(xb, top + ch); g2.stroke(); g2.lineWidth = 1;
        }
        g2.restore();
        g2.globalAlpha = 1;
        if (sel) {
          g2.strokeStyle = C.fg; g2.lineWidth = 2; rr(xa, top, Math.max(2, xb - xa), ch, 8); g2.stroke(); g2.lineWidth = 1;
          g2.fillStyle = C.fg;
          rr(xa - 4, top + 6, 11, ch - 12, 4); g2.fill();
          rr(xb - 7, top + 6, 11, ch - 12, 4); g2.fill();
          g2.strokeStyle = '#14161F'; g2.lineWidth = 1.5;
          [xa + 1.5, xb - 3].forEach((x) => { g2.beginPath(); g2.moveTo(x, top + ch / 2 - 6); g2.lineTo(x, top + ch / 2 + 6); g2.stroke(); });
          g2.lineWidth = 1;
        }
      });
      // кнопка заглушения
      g2.globalAlpha = 1;
      g2.fillStyle = lane.mute ? C.acc : 'rgba(0,0,0,.55)';
      g2.beginPath(); g2.arc(18, y0 + LANE / 2, 13, 0, Math.PI * 2); g2.fill();
      g2.strokeStyle = lane.mute ? '#14161F' : C.fg; g2.lineWidth = 1.6;
      g2.save(); g2.translate(18 - 8, y0 + LANE / 2 - 8); g2.scale(16 / 24, 16 / 24);
      g2.stroke(new Path2D(lane.mute ? IC.mute : IC.vol)); g2.restore(); g2.lineWidth = 1;
    });
    // направляющая прилипания
    if (guide !== null) { const x = Math.round(X(guide, w)) + 0.5; g2.strokeStyle = '#ffd75e'; g2.beginPath(); g2.moveTo(x, RULER); g2.lineTo(x, h); g2.stroke(); }
    // курсор по центру
    g2.strokeStyle = C.fg; g2.lineWidth = 2;
    const cx = Math.round(w / 2) + 0.5;
    g2.beginPath(); g2.moveTo(cx, 0); g2.lineTo(cx, h); g2.stroke(); g2.lineWidth = 1;
    g2.fillStyle = C.fg; g2.beginPath(); g2.moveTo(cx - 6, 0); g2.lineTo(cx + 6, 0); g2.lineTo(cx, 9); g2.fill();
    playhead = keep;
    $('ed-time').textContent = t('ed_tt', fmt(ph), fmt(projectEnd()));
    const nowT = performance.now();
    if (!playing || nowT - lastViz > 32) { lastViz = nowT; drawViz(); }
    drawEnv(ph);
  }
  let vizBuf = null, vizIdle = '', lastViz = 0;
  function drawViz() {
    const dpr = Math.min(2, window.devicePixelRatio || 1), w = viz.clientWidth, h = viz.clientHeight;
    if (!w) return;
    if (viz.width !== Math.round(w * dpr) || viz.height !== Math.round(h * dpr)) { viz.width = Math.round(w * dpr); viz.height = Math.round(h * dpr); }
    const n = Math.min(64, Math.floor(w / 9)), bw = w / n;
    let data = null;
    if (playing && analyser) { if (!vizBuf || vizBuf.length !== analyser.frequencyBinCount) vizBuf = new Uint8Array(analyser.frequencyBinCount); data = vizBuf; analyser.getByteFrequencyData(data); }
    else if (vizIdle === w + 'x' + h + 'x' + dpr) return;
    vizIdle = data ? '' : w + 'x' + h + 'x' + dpr;
    gv.setTransform(dpr, 0, 0, dpr, 0, 0);
    gv.clearRect(0, 0, w, h);
    for (let i = 0; i < n; i++) {
      const v = data ? data[Math.min(data.length - 1, Math.floor(i / n * data.length * 0.8))] / 255 : 0.04;
      const bh = Math.max(3, v * (h - 50));
      gv.fillStyle = 'hsl(' + (330 - i / n * 60) + ' 85% 62%)';
      gv.globalAlpha = data ? 0.9 : 0.35;
      gv.fillRect(i * bw + 2, h - 12 - bh, bw - 4, bh);
    }
    gv.globalAlpha = 1;
  }


  // ---------- полоса громкости (точки) ----------
  const envCv = $('ed-env'), ge = envCv.getContext('2d');
  const ENV_H = 130, ENV_PAD = 18;
  let selPt = -1, selPtClip = null;
  let envMax = 2;
  const ENV_CAP = 10;
  const yOf = (g) => { const pos = envMax <= 2 ? g / 2 : Math.sqrt(Math.max(0, g) / envMax); return ENV_PAD + (1 - Math.min(1.08, pos)) * (ENV_H - 2 * ENV_PAD); };
  const gOf = (y) => {
    const pos = clamp(1 - (y - ENV_PAD) / (ENV_H - 2 * ENV_PAD), 0, 1);
    return clamp(envMax <= 2 ? pos * 2 : pos * pos * envMax, 0, envMax);
  };
  function syncEnvUi() {
    document.querySelectorAll('#ed-env-limits [data-max]').forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.max) === envMax)));
    const info = selInfo(), b = $('ed-env-step');
    if (b) b.setAttribute('aria-pressed', String(!!(info && info.cl.envStep)));
  }
  function fitEnvMax(cl) {
    if (!cl || !cl.env) return;
    const m = Math.max.apply(null, cl.env.map((p) => p.g).concat([1]));
    const need = m > 5.001 ? 10 : m > 2.001 ? 5 : 2;
    if (need > envMax) envMax = need;
  }
  function drawEnv(ph) {
    const dpr = Math.min(2, window.devicePixelRatio || 1), w = envCv.clientWidth;
    if (!w) return;
    if (envCv.width !== Math.round(w * dpr) || envCv.height !== Math.round(ENV_H * dpr)) { envCv.width = Math.round(w * dpr); envCv.height = Math.round(ENV_H * dpr); }
    ge.setTransform(dpr, 0, 0, dpr, 0, 0);
    ge.clearRect(0, 0, w, ENV_H);
    ge.fillStyle = C.bg; ge.fillRect(0, 0, w, ENV_H);
    const keep = playhead; playhead = ph;
    const info = selInfo();
    if (info) fitEnvMax(info.cl);
    syncEnvUi();
    ge.font = '11px ' + ff(); ge.textBaseline = 'middle';
    // уровни 0 / 100 / 200 %
    [[0, '0%'], [1, '100%'], [2, '200%'], [5, '500%'], [10, '1000%']].filter(([g]) => g <= envMax).forEach(([g, lab]) => {
      const y = Math.round(yOf(g)) + 0.5;
      ge.strokeStyle = C.line; ge.setLineDash(g === 1 ? [] : [3, 4]);
      ge.beginPath(); ge.moveTo(0, y); ge.lineTo(w, y); ge.stroke(); ge.setLineDash([]);
      ge.fillStyle = C.mut; ge.fillText(lab, 6, y - 7);
    });
    if (!info) {
      ge.fillStyle = C.mut; ge.textAlign = 'center'; ge.fillText(t('ed_env_hint'), w / 2, ENV_H / 2); ge.textAlign = 'left';
    } else {
      const cl = info.cl, xa = X(cl.start, w), xb = X(cl.start + cl.dur, w);
      ge.fillStyle = 'rgba(255,255,255,.05)'; ge.fillRect(xa, 0, xb - xa, ENV_H);
      ge.strokeStyle = 'rgba(255,255,255,.25)';
      [xa, xb].forEach((x) => { ge.beginPath(); ge.moveTo(Math.round(x) + 0.5, 0); ge.lineTo(Math.round(x) + 0.5, ENV_H); ge.stroke(); });
      // линия
      const pts = (cl.env || []).slice();
      const xs0 = Math.max(0, xa), xe0 = Math.min(w, xb);
      ge.beginPath();
      const stp = cl.envStep ? 1 : 2;
      let py = null;
      for (let x = Math.floor(xs0); x <= xe0; x += stp) {
        const y = yOf(envAt(cl, (x - xa) / pps));
        if (x === Math.floor(xs0)) ge.moveTo(x, y); else { if (cl.envStep && py !== null && y !== py) ge.lineTo(x, py); ge.lineTo(x, y); }
        py = y;
      }
      ge.strokeStyle = C.acc; ge.lineWidth = 2.5; ge.stroke(); ge.lineWidth = 1;
      ge.lineTo(xe0, ENV_H); ge.lineTo(Math.floor(xs0), ENV_H); ge.closePath(); ge.fillStyle = 'rgba(255,92,158,.16)'; ge.fill();
      // точки
      pts.forEach((p, i) => {
        const x = xa + p.t * pps, y = yOf(p.g), sel = i === selPt && cl.id === selPtClip;
        if (x < -10 || x > w + 10) return;
        ge.beginPath(); ge.arc(x, y, sel ? 9 : 7, 0, Math.PI * 2);
        ge.fillStyle = sel ? C.acc : C.fg; ge.fill(); ge.lineWidth = 2.5; ge.strokeStyle = sel ? C.fg : C.acc; ge.stroke(); ge.lineWidth = 1;
        if (sel) { ge.fillStyle = C.fg; ge.textAlign = 'center'; ge.fillText(Math.round(p.g * 100) + '%', x, Math.max(10, y - 18)); ge.textAlign = 'left'; }
      });
    }
    const cx = Math.round(w / 2) + 0.5;
    ge.strokeStyle = C.fg; ge.lineWidth = 2; ge.beginPath(); ge.moveTo(cx, 0); ge.lineTo(cx, ENV_H); ge.stroke(); ge.lineWidth = 1;
    playhead = keep;
  }
  let envDrag = null;
  const envPos = (e) => { const r = envCv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top, w: r.width }; };
  function envHit(p, cl) {
    const xa = X(cl.start, p.w);
    let best = -1, bd = 18;
    (cl.env || []).forEach((pt, i) => { const d = Math.hypot(xa + pt.t * pps - p.x, yOf(pt.g) - p.y); if (d < bd) { bd = d; best = i; } });
    return best;
  }
  function addPoint(cl, t, g) {
    if (!cl.env) cl.env = [];
    cl.env.push({ t: clamp(t, 0, cl.dur), g: clamp(g, 0, ENV_CAP) });
    cl.env.sort((a, b) => a.t - b.t);
    return cl.env.findIndex((p) => p.t === clamp(t, 0, cl.dur) && p.g === clamp(g, 0, ENV_CAP));
  }
  envCv.addEventListener('pointerdown', (e) => {
    envCv.setPointerCapture(e.pointerId); stopMomentum();
    const p = envPos(e), info = selInfo();
    if (playing) pause();
    envDrag = { x0: p.x, ph0: playhead, type: 'pan', moved: false };
    if (!info) return;
    const cl = info.cl, xa = X(cl.start, p.w), xb = X(cl.start + cl.dur, p.w);
    const i = envHit(p, cl);
    if (i >= 0) { selPt = i; selPtClip = cl.id; envDrag = { type: 'pt', cl, snap: snapshot(), moved: false }; draw(); return; }
    if (p.x >= xa && p.x <= xb && Math.abs(yOf(envAt(cl, (p.x - xa) / pps)) - p.y) < 16) {
      const snap = snapshot();
      const tt = (p.x - xa) / pps;
      const idx = addPoint(cl, tt, envAt(cl, tt));
      selPt = idx; selPtClip = cl.id; envDrag = { type: 'pt', cl, snap, moved: true, added: true };
      draw();
    }
  });
  envCv.addEventListener('pointermove', (e) => {
    if (!envDrag) return;
    const p = envPos(e);
    if (envDrag.type === 'pan') {
      if (Math.abs(p.x - envDrag.x0) > 4) envDrag.moved = true;
      if (envDrag.moved) {
        playhead = Math.max(0, envDrag.ph0 - (p.x - envDrag.x0) / pps); draw();
        if (e.pointerType === 'touch' && envDrag.ly !== undefined) window.scrollBy(0, envDrag.ly - e.clientY);
      }
      envDrag.ly = e.clientY; if (envDrag.moved) trackV(envDrag);
      return;
    }
    const cl = envDrag.cl, xa = X(cl.start, p.w);
    const pt = cl.env && cl.env[selPt]; if (!pt) return;
    envDrag.moved = true;
    const lo = selPt > 0 ? cl.env[selPt - 1].t + 0.005 : 0, hi = selPt < cl.env.length - 1 ? cl.env[selPt + 1].t - 0.005 : cl.dur;
    let tt = clamp((p.x - xa) / pps, lo, hi);
    const sn = snapTime(cl.start + tt, cl.id); if (guide !== null) tt = clamp(sn - cl.start, lo, hi);
    pt.t = tt;
    let g = gOf(p.y);
    if (Math.abs(g - 1) < 0.04) g = 1;
    pt.g = g;
    draw();
  });
  function envEnd(e) {
    const d = envDrag; envDrag = null; guide = null;
    if (!d) return;
    if (d.type === 'pt' && d.moved) { pushUndo(d.snap); if (playing) restart(); }
    else if (d.type === 'pan' && !d.moved) { selPt = -1; }
    else if (d.type === 'pan' && d.moved && e.type === 'pointerup') fling(d);
    draw();
  }
  envCv.addEventListener('pointerup', envEnd);
  envCv.addEventListener('pointercancel', envEnd);
  envCv.addEventListener('dblclick', (e) => {
    const info = selInfo(); if (!info) return;
    const i = envHit(envPos(e), info.cl);
    if (i >= 0) { pushUndo(); info.cl.env.splice(i, 1); if (!info.cl.env.length) info.cl.env = null; selPt = -1; draw(); if (playing) restart(); }
  });
  envCv.addEventListener('wheel', (e) => { if (e.ctrlKey || e.metaKey) { e.preventDefault(); pps = clamp(pps * (e.deltaY < 0 ? 1.2 : 1 / 1.2), 4, 600); draw(); } }, { passive: false });
  $('ed-env-add').addEventListener('click', () => {
    const info = selInfo(); if (!info) return;
    const cl = info.cl, at = playing ? curTime() : playhead, tt = at - cl.start;
    if (tt < 0 || tt > cl.dur) return;
    pushUndo();
    selPt = addPoint(cl, tt, envAt(cl, tt)); selPtClip = cl.id;
    draw(); if (playing) restart();
  });
  $('ed-env-del').addEventListener('click', () => {
    const info = selInfo(); if (!info || !info.cl.env || selPt < 0 || selPtClip !== info.cl.id) return;
    pushUndo(); info.cl.env.splice(selPt, 1); if (!info.cl.env.length) info.cl.env = null; selPt = -1;
    draw(); if (playing) restart();
  });
  $('ed-env-step').addEventListener('click', () => {
    const info = selInfo(); if (!info) return;
    pushUndo(); info.cl.envStep = !info.cl.envStep; draw(); if (playing) restart();
  });
  document.querySelectorAll('#ed-env-limits [data-max]').forEach((b) => b.addEventListener('click', () => {
    envMax = Number(b.dataset.max); draw();
  }));
  $('ed-env-reset').addEventListener('click', () => {
    const info = selInfo(); if (!info || !info.cl.env) return;
    pushUndo(); info.cl.env = null; info.cl.envStep = false; selPt = -1; draw(); if (playing) restart();
  });

  // ---------- панель инструментов и листы ----------
  function toolBtn(icon, key, fn, opts) {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'ce-tool' + (opts && opts.danger ? ' danger' : '');
    b.innerHTML = svg(icon) + '<span>' + t(key) + '</span>';
    if (opts && opts.id) b.dataset.tool = opts.id;
    if (opts && opts.pressed !== undefined) b.setAttribute('aria-pressed', String(opts.pressed));
    b.addEventListener('click', fn);
    return b;
  }
  function renderTools() {
    const box = $('ed-tools');
    box.innerHTML = '';
    const info = selInfo();
    if (!info) {
      box.append(
        toolBtn('plus', 'ed_t_add', () => $('ed-files').click(), { id: 'add' }),
        toolBtn('proj', 'ed_t_project', () => openSheet('project'), { id: 'project', pressed: sheet === 'project' }),
        toolBtn('exp', 'ed_t_export', () => openSheet('export'), { id: 'export', pressed: sheet === 'export' }),
      );
    } else {
      box.append(
        toolBtn('back', 'ed_t_back', () => { P.selClip = null; closeSheet(); refresh(); }, { id: 'back' }),
        toolBtn('split', 'ed_t_split', split, { id: 'split' }),
        toolBtn('vol', 'ed_t_vol', () => openSheet('vol'), { id: 'vol', pressed: sheet === 'vol' }),
        toolBtn('fade', 'ed_t_fade', () => openSheet('fade'), { id: 'fade', pressed: sheet === 'fade' }),
        toolBtn('speed', 'ed_t_speed', () => openSheet('speed'), { id: 'speed', pressed: sheet === 'speed' }),
        toolBtn('pitch', 'ed_t_pitch', () => openSheet('pitch'), { id: 'pitch', pressed: sheet === 'pitch' }),
        toolBtn('dup', 'ed_t_dup', dupClip, { id: 'dup' }),
        toolBtn('del', 'ed_t_del', delClip, { id: 'del', danger: true }),
      );
    }
  }
  const CLIP_SHEETS = ['vol', 'fade', 'speed', 'pitch'];
  function openSheet(name) {
    sheet = sheet === name ? null : name;
    renderSheet(); renderTools();
  }
  function closeSheet() { sheet = null; renderSheet(); }
  function setStatus(msg, cls) { const el = $('ed-sst'); if (el) { el.textContent = msg || ''; el.className = 'ce-st' + (cls ? ' ' + cls : ''); } }

  function el(tag, cls, html) { const e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; return e; }
  function slider(label, min, max, step, value, show, onInput, onCommit) {
    const row = el('div', 'ce-row');
    const lab = el('label', '', '<span>' + label + '</span><b></b>');
    const inp = el('input'); inp.type = 'range'; inp.min = min; inp.max = max; inp.step = step; inp.value = value;
    const upd = () => { lab.querySelector('b').textContent = show(+inp.value); };
    upd();
    let pushed = false;
    inp.addEventListener('pointerdown', () => { pushed = false; });
    inp.addEventListener('input', () => { if (!pushed && onInput) { pushUndo(); pushed = true; } upd(); onInput(+inp.value); });
    inp.addEventListener('change', () => { pushed = false; if (onCommit) onCommit(+inp.value); });
    row.append(lab, inp);
    row.inp = inp; row.upd = upd;
    return row;
  }
  function renderSheet() {
    const box = $('ed-sheet');
    if (!sheet) { box.hidden = true; box.innerHTML = ''; return; }
    box.hidden = false; box.innerHTML = '';
    const titles = { vol: 'ed_t_vol', fade: 'ed_t_fade', speed: 'ed_t_speed', pitch: 'ed_t_pitch', project: 'ed_t_project', export: 'ed_t_export' };
    const head = el('div', 'ce-sh-head', '<h3>' + t(titles[sheet]) + '</h3>');
    const cl = el('button', 'ce-ic', svg('close')); cl.type = 'button'; cl.setAttribute('aria-label', t('ed_sh_close'));
    cl.addEventListener('click', () => { closeSheet(); renderTools(); });
    head.appendChild(cl);
    box.appendChild(head);
    const info = selInfo();
    if (CLIP_SHEETS.includes(sheet) && !info) { closeSheet(); return; }
    const status = el('p', 'ce-st'); status.id = 'ed-sst';
    const redraw = () => { draw(); };
    if (sheet === 'vol') {
      const c = info.cl;
      box.appendChild(slider(t('ed_vol'), 0, 1000, 1, Math.round(c.gain * 100), (v) => v + '%', (v) => { c.gain = v / 100; redraw(); }, () => { if (playing) restart(); }));
    } else if (sheet === 'fade') {
      const c = info.cl, mx = Math.max(0.1, Math.min(15, c.dur / 2));
      box.appendChild(slider(t('ed_fi'), 0, mx.toFixed(2), 0.05, Math.min(c.fi, mx), (v) => v.toFixed(2) + ' c', (v) => { c.fi = v; redraw(); }, () => { if (playing) restart(); }));
      box.appendChild(slider(t('ed_fo'), 0, mx.toFixed(2), 0.05, Math.min(c.fo, mx), (v) => v.toFixed(2) + ' c', (v) => { c.fo = v; redraw(); }, () => { if (playing) restart(); }));
    } else if (sheet === 'speed') {
      const s = source(info.cl.src);
      box.appendChild(el('p', 'ce-st', t('ed_src_note') + (s.info ? ' ' + infoText(s) : '')));
      const sl = slider(t('ed_speed_t'), 0.5, 2, 0.01, 1, (v) => '×' + v.toFixed(2), () => {}, null);
      const chips = el('div', 'ce-chips');
      [0.75, 0.9, 1, 1.1, 1.25, 1.5, 2].forEach((v) => { const b = el('button', 'ce-chip', '×' + v); b.type = 'button'; b.addEventListener('click', () => { sl.inp.value = v; sl.upd(); }); chips.appendChild(b); });
      const btns = el('div', 'ce-btns');
      const ap = el('button', 'ce-btn main', t('ed_apply')); ap.type = 'button'; ap.id = 'ed-apply-speed';
      ap.addEventListener('click', () => { const f = +sl.inp.value; runBusy(() => stretch(s, f), btns); });
      const tb = el('button', 'ce-btn', t('ed_to_bpm')); tb.type = 'button'; tb.id = 'ed-to-bpm';
      tb.addEventListener('click', () => runBusy(async () => { if (!s.info) await analyzeSource(s); if (!s.info.bpm) { setStatus(t('ed_nobpm'), 'bad'); return; } await stretch(s, octaveFactor(s.info.bpm, P.bpm)); }, btns));
      btns.append(ap, tb, resetBtn(s));
      box.append(sl, chips, btns);
    } else if (sheet === 'pitch') {
      const s = source(info.cl.src);
      box.appendChild(el('p', 'ce-st', t('ed_src_note') + (s.info ? ' ' + infoText(s) : '')));
      const sl = slider(t('ed_pitch_t'), -12, 12, 0.25, 0, (v) => (v > 0 ? '+' : '') + v.toFixed(2), () => {}, null);
      const btns = el('div', 'ce-btns');
      const ap = el('button', 'ce-btn main', t('ed_apply')); ap.type = 'button'; ap.id = 'ed-apply-pitch';
      ap.addEventListener('click', () => { const v = +sl.inp.value; if (Math.abs(v) > 1e-6) runBusy(() => shift(s, v), btns); });
      const tk = el('button', 'ce-btn', t('ed_to_key')); tk.type = 'button'; tk.id = 'ed-to-key';
      tk.addEventListener('click', () => runBusy(() => matchKey(s), btns));
      const an = el('button', 'ce-btn', t('ed_analyze')); an.type = 'button'; an.id = 'ed-analyze';
      an.addEventListener('click', () => runBusy(async () => { await analyzeSource(s); setStatus(infoText(s), 'ok'); }, btns));
      btns.append(ap, tk, an, resetBtn(s));
      box.append(sl, btns);
    } else if (sheet === 'project') {
      const g = el('div', 'ce-grid');
      const f = (label, node) => { const r = el('div', 'ce-row'); r.append(el('label', '', '<span>' + label + '</span>'), node); return r; };
      const bpm = el('input'); bpm.type = 'text'; bpm.inputMode = 'decimal'; bpm.id = 'ed-bpm'; bpm.value = P.bpm;
      bpm.addEventListener('change', () => { const v = num(bpm.value); if (isFinite(v) && v >= 20 && v <= 400) P.bpm = v; bpm.value = P.bpm; updateBar(); draw(); });
      const grid = el('select');
      [['0', 'ed_grid_off'], ['4', 'ed_grid_bar'], ['1', 'ed_grid_beat'], ['0.5', 'ed_grid_half'], ['0.25', 'ed_grid_q']].forEach(([v, k]) => { const o = el('option', '', t(k)); o.value = v; grid.appendChild(o); });
      grid.value = String(P.grid);
      grid.addEventListener('change', () => { P.grid = +grid.value; draw(); });
      const key = el('select'); key.id = 'ed-key';
      const o0 = el('option', '', t('ed_key_none')); o0.value = ''; key.appendChild(o0);
      ['major', 'minor'].forEach((mode) => { for (let i = 0; i < 12; i++) { const o = el('option', '', A.keyName({ tonic: i, mode })); o.value = i + '-' + mode; key.appendChild(o); } });
      key.value = P.keyTonic < 0 ? '' : P.keyTonic + '-' + P.keyMode;
      key.addEventListener('change', () => { if (!key.value) P.keyTonic = -1; else { const [a, m] = key.value.split('-'); P.keyTonic = +a; P.keyMode = m; } updateBar(); });
      const cents = el('input'); cents.type = 'text'; cents.inputMode = 'numeric'; cents.value = P.cents;
      cents.addEventListener('change', () => { const v = num(cents.value); P.cents = isFinite(v) ? clamp(Math.round(v), -50, 50) : 0; cents.value = P.cents; });
      const master = el('input'); master.type = 'text'; master.inputMode = 'decimal'; master.value = P.master;
      master.addEventListener('change', () => { const v = num(master.value); P.master = isFinite(v) ? clamp(v, -30, 12) : 0; master.value = P.master; if (playing) restart(); });
      const phys = el('select');
      [['1', 'ed_on'], ['0', 'ed_off']].forEach(([v, k]) => { const o = el('option', '', t(k)); o.value = v; phys.appendChild(o); });
      phys.value = physics ? '1' : '0';
      phys.addEventListener('change', () => { physics = phys.value === '1'; if (!physics) stopMomentum(); try { localStorage.setItem('mashaper.ed.physics', phys.value); } catch (e) {} });
      g.append(f(t('ed_physics'), phys), f(t('ed_proj_bpm'), bpm), f(t('ed_proj_grid'), grid), f(t('ed_proj_key'), key), f(t('ed_proj_cents'), cents), f(t('ed_proj_master'), master));
      box.appendChild(g);
    } else if (sheet === 'export') {
      const g = el('div', 'ce-grid');
      const fmtSel = el('select'); fmtSel.id = 'ed-fmt';
      [['mp3', 'MP3'], ['wav', 'WAV']].forEach(([v, n]) => { const o = el('option', '', n); o.value = v; fmtSel.appendChild(o); });
      fmtSel.value = exportFmt; fmtSel.addEventListener('change', () => { exportFmt = fmtSel.value; });
      const r = el('div', 'ce-row'); r.append(el('label', '', '<span>' + t('ed_fmt') + '</span>'), fmtSel);
      const ck = el('label', 'ce-check', '<input type="checkbox" id="ed-norm"> <span>' + t('ed_norm') + '</span>');
      ck.querySelector('input').checked = exportNorm; ck.querySelector('input').addEventListener('change', (e) => { exportNorm = e.target.checked; });
      const tr = el('div', 'ce-row'); tr.append(el('label', '', '<span>' + t('ed_title_lbl') + '</span>'));
      const ti = el('input'); ti.type = 'text'; ti.id = 'ed-title'; ti.maxLength = 80;
      if (!titleManual) titleText = autoTitle();
      ti.value = titleText;
      ti.addEventListener('input', () => { titleText = ti.value; titleManual = ti.value.trim() !== '' && ti.value !== autoTitle(); });
      tr.appendChild(ti);
      const lk = el('label', 'ce-check', '<input type="checkbox" id="ed-lib"> <span>' + t('ed_to_lib_chk') + '</span>');
      lk.querySelector('input').checked = exportLib; lk.querySelector('input').addEventListener('change', (e) => { exportLib = e.target.checked; });
      g.append(tr, r, ck, lk);
      if (editingLib) {
        const rl = el('label', 'ce-check', '<input type="checkbox" id="ed-replace"> <span>' + t('ed_replace_lib') + '</span>');
        rl.querySelector('input').checked = exportReplace; rl.querySelector('input').addEventListener('change', (e) => { exportReplace = e.target.checked; });
        g.appendChild(rl);
      }
      const btns = el('div', 'ce-btns');
      const dl = el('button', 'ce-btn main', t('ed_save')); dl.type = 'button'; dl.id = 'ed-save'; dl.addEventListener('click', () => exportRun('download'));
      const up = el('button', 'ce-btn', t('ed_to_upload')); up.type = 'button'; up.id = 'ed-to-upload'; up.addEventListener('click', () => exportRun('upload'));
      const lb = el('button', 'ce-btn', t('ed_to_lib')); lb.type = 'button'; lb.id = 'ed-to-lib'; lb.addEventListener('click', () => exportRun('library'));
      btns.append(dl, up, lb);
      box.append(g, btns);
    }
    box.appendChild(status);
  }
  function resetBtn(s) {
    const b = el('button', 'ce-btn', t('ed_reset')); b.type = 'button'; b.id = 'ed-reset';
    b.addEventListener('click', () => {
      if (!s.semis && s.speed === 1) return;
      pushUndo();
      scaleClips(s, 1 / s.speed);
      setBuf(s, s.orig.ch);
      s.semis = 0; s.speed = 1; s.info = null;
      P.lanes.forEach((l) => l.clips.forEach((c) => { if (c.src === s.id) { c.off = clamp(c.off, 0, bufDur(s) - 0.05); c.dur = Math.min(c.dur, bufDur(s) - c.off); } }));
      draw(); renderSheet(); if (playing) restart();
    });
    return b;
  }
  let editingLib = null, exportReplace = true;
  let exportFmt = 'mp3', exportNorm = true, exportLib = true, titleManual = false, titleText = '';
  function autoTitle() {
    const items = [];
    P.lanes.forEach((l) => l.clips.forEach((c) => { const s = source(c.src); if (s) items.push([c.start, s.name]); }));
    items.sort((a, b) => a[0] - b[0]);
    return self.MashaperLibrary.titleFor(items.map((x) => x[1]));
  }

  function updateBar() {
    $('ed-play').innerHTML = playing ? svgPause : svgPlay;
    $('ed-play').setAttribute('aria-label', playing ? 'Pause' : 'Play');
    $('ed-play').disabled = !P.lanes.length;
    $('ed-undo').disabled = !undoStack.length; $('ed-redo').disabled = !redoStack.length;
    const kn = P.keyTonic >= 0 ? A.keyName({ tonic: P.keyTonic, mode: P.keyMode }) : '';
    $('ed-info').textContent = t('ed_proj_info', +P.bpm.toFixed(2), kn);
    $('ed-empty').hidden = P.lanes.length > 0;
  }
  function refresh() { if (!drag) dropEmptyLanes(); renderTools(); if (sheet && !selInfo() && CLIP_SHEETS.includes(sheet)) closeSheet(); else if (sheet && !busy && document.activeElement && !$('ed-sheet').contains(document.activeElement)) renderSheet(); updateBar(); draw(); }

  // ---------- добавление файлов ----------
  async function decodeFile(file) {
    const c = getCtx(), data = await file.arrayBuffer();
    const buf = await new Promise((res, rej) => { const p = c.decodeAudioData(data, res, rej); if (p && p.catch) p.catch(rej); });
    const ch = [];
    for (let i = 0; i < Math.min(2, buf.numberOfChannels); i++) ch.push(new Float32Array(buf.getChannelData(i)));
    if (ch.length === 1) ch.push(ch[0].slice());
    return ch;
  }
  const own = (x) => (x.byteLength === x.buffer.byteLength ? x : x.slice());
  function projectData() {
    const used = new Set();
    P.lanes.forEach((l) => l.clips.forEach((c) => used.add(c.src)));
    return {
      v: 1, sr: SR, uid, bpm: P.bpm, grid: P.grid, keyTonic: P.keyTonic, keyMode: P.keyMode, cents: P.cents, master: P.master,
      sources: P.sources.filter((s) => used.has(s.id)).map((s) => {
        const ch = s.buf.ch.map(own);
        const same = !s.orig || s.orig.ch === s.buf.ch;
        return { id: s.id, name: s.name, hue: s.hue, ch, orig: same ? null : s.orig.ch.map(own), speed: s.speed, semis: s.semis, info: s.info ? Object.assign({}, s.info) : null };
      }),
      lanes: P.lanes.map((l) => ({ id: l.id, mute: l.mute, clips: l.clips.map(cloneClip) })),
    };
  }
  function fixSr(ch, from) {
    if (!from || from === SR) return ch;
    return ch.map((x) => Dsp.resample(x, from / SR));
  }
  function openProject(d, title) {
    if (playing) pause();
    stopMomentum();
    if (P.lanes.length) pushUndo();
    P.bpm = d.bpm; P.grid = d.grid; P.keyTonic = d.keyTonic; P.keyMode = d.keyMode; P.cents = d.cents; P.master = d.master;
    P.sources = d.sources.map((s) => {
      const ch = fixSr(s.ch, d.sr);
      const orig = s.orig ? fixSr(s.orig, d.sr) : ch;
      return { id: s.id, name: s.name, hue: s.hue, buf: { ch }, peaks: makePeaks(ch), ab: null, orig: { ch: orig }, speed: s.speed, semis: s.semis, info: s.info };
    });
    P.lanes = d.lanes.map((l) => ({ id: l.id, mute: l.mute, clips: l.clips.map(cloneClip) }));
    uid = Math.max(d.uid || 1, uid);
    P.selClip = null; playhead = 0; selPt = -1;
    if (title) { titleText = title; titleManual = true; }
    refresh(); renderSheet(); updateBar();
  }
  async function openFile(file, title) {
    if (playing) pause();
    stopMomentum();
    if (P.lanes.length) pushUndo();
    P.lanes = []; P.sources = []; P.selClip = null; playhead = 0; selPt = -1;
    await addFiles([file]);
    const s0 = P.sources[0];
    if (s0 && title) { s0.name = String(title).slice(0, 40); refresh(); }
  }
  async function addFiles(files) {
    if (busy) return;
    busy = true;
    try {
      getCtx();
      for (const f of files) {
        let ch;
        await tick();
        try { ch = await decodeFile(f); } catch (e) { setStatus(e && e.message && !/decode/i.test(e.message) ? e.message : t('ed_decode_fail', f.name), 'bad'); continue; }
        pushUndo();
        const s = { id: uid++, name: f.name.replace(/\.[^.]+$/, '').slice(0, 40) || 'Audio', hue: (P.sources.length * 67 + 330) % 360, buf: { ch }, peaks: makePeaks(ch), ab: null, orig: { ch }, speed: 1, semis: 0, info: null };
        P.sources.push(s);
        const dur = ch[0].length / SR, start = playhead;
        let lane = P.lanes.find((l) => !l.clips.some((c) => c.start < start + dur && c.start + c.dur > start));
        if (!lane) lane = newLane();
        const cl = { id: uid++, src: s.id, start, off: 0, dur, gain: 1, fi: 0, fo: 0 };
        lane.clips.push(cl);
        P.selClip = cl.id;
        refresh();
      }
    } finally { busy = false; }
    refresh();
  }

  // ---------- действия над клипами ----------
  function split() {
    let info = selInfo();
    const at = playing ? curTime() : playhead;
    if (!info) {
      for (let i = 0; i < P.lanes.length && !info; i++) { const c = P.lanes[i].clips.find((x) => at > x.start + 0.02 && at < x.start + x.dur - 0.02); if (c) info = { cl: c, lane: P.lanes[i] }; }
    }
    if (!info) return;
    const cl = info.cl;
    if (!(at > cl.start + 0.02 && at < cl.start + cl.dur - 0.02)) return;
    pushUndo();
    const d = at - cl.start;
    const right = cloneClip(cl); right.id = uid++; right.start = at; right.off = cl.off + d; right.dur = cl.dur - d; right.fi = 0;
    if (cl.env) { const gg = envAt(cl, d); right.env = [{ t: 0, g: gg }].concat(cl.env.filter((p) => p.t > d + 0.001).map((p) => ({ t: p.t - d, g: p.g }))); cl.env = cl.env.filter((p) => p.t < d - 0.001).concat([{ t: d, g: gg }]); }
    cl.dur = d; cl.fo = 0;
    info.lane.clips.push(right);
    P.selClip = right.id;
    refresh(); if (playing) restart();
  }
  function dupClip() {
    const info = selInfo(); if (!info) return;
    pushUndo();
    const cl = info.cl, n = cloneClip(cl); n.id = uid++; n.start = cl.start + cl.dur;
    let lane = P.lanes.find((l) => !l.clips.some((c) => c.start < n.start + n.dur && c.start + c.dur > n.start));
    if (!lane) lane = newLane();
    lane.clips.push(n); P.selClip = n.id;
    refresh(); if (playing) restart();
  }
  function delClip() {
    const info = selInfo(); if (!info) return;
    pushUndo();
    info.lane.clips = info.lane.clips.filter((c) => c !== info.cl); P.selClip = null;
    dropEmptyLanes();
    closeSheet(); refresh(); if (playing) restart();
  }

  // ---------- жесты ----------
  let drag = null;
  const ptrs = new Map();
  const cpos = (e) => { const r = canvas.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top, w: r.width }; };
  function hit(p) {
    if (p.y < RULER) return { ruler: true };
    const row = Math.floor((p.y - RULER) / LANE);
    const lane = P.lanes[row];
    if (!lane) return { row };
    if (p.x < 36) return { row, lane, mute: true };
    for (let k = lane.clips.length - 1; k >= 0; k--) {
      const cl = lane.clips[k], xa = X(cl.start, p.w), xb = X(cl.start + cl.dur, p.w);
      const sel = cl.id === P.selClip;
      const pad = sel ? HANDLE : 0;
      if (p.x >= xa - pad && p.x <= xb + pad) {
        let mode = 'body';
        if (sel) { if (p.x <= xa + HANDLE) mode = 'trimL'; else if (p.x >= xb - HANDLE) mode = 'trimR'; }
        return { row, lane, cl, mode };
      }
    }
    return { row, lane };
  }
  canvas.addEventListener('pointerdown', (e) => {
    canvas.setPointerCapture(e.pointerId); stopMomentum();
    ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (ptrs.size === 2) {
      const [a, b] = Array.from(ptrs.values());
      drag = { type: 'pinch', d0: Math.hypot(a.x - b.x, a.y - b.y) || 1, pps0: pps };
      return;
    }
    if (ptrs.size > 2) return;
    const p = cpos(e), h = hit(p);
    if (h.mute) { pushUndo(); h.lane.mute = !h.lane.mute; draw(); if (playing) restart(); drag = { type: 'none' }; return; }
    if (playing) pause();
    drag = { type: 'pending', x0: p.x, y0: p.y, ph0: playhead, h, moved: false };
    if (h.cl && h.mode !== 'body') {
      drag.type = h.mode; drag.snap = snapshot(); drag.cl = h.cl; drag.start = h.cl.start; drag.off = h.cl.off; drag.dur = h.cl.dur; drag.env0 = h.cl.env ? h.cl.env.map((p) => Object.assign({}, p)) : null;
    } else if (h.cl && h.cl.id === P.selClip) {
      drag.type = 'pmove'; drag.cl = h.cl; drag.snap = snapshot(); drag.start = h.cl.start;
    }
  });
  canvas.addEventListener('pointermove', (e) => {
    if (ptrs.has(e.pointerId)) ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (!drag) {
      const h = hit(cpos(e));
      canvas.style.cursor = h.cl ? (h.mode === 'body' ? (h.cl.id === P.selClip ? 'grab' : 'pointer') : 'ew-resize') : h.mute ? 'pointer' : 'default';
      return;
    }
    if (drag.type === 'pinch') {
      if (ptrs.size < 2) return;
      const [a, b] = Array.from(ptrs.values());
      pps = clamp(drag.pps0 * (Math.hypot(a.x - b.x, a.y - b.y) / drag.d0), 4, 600);
      draw(); return;
    }
    if (drag.type === 'none') return;
    const p = cpos(e), dx = p.x - drag.x0;
    if (drag.type === 'pending' || drag.type === 'pmove') {
      if (Math.abs(dx) < 5 && Math.abs(p.y - drag.y0) < 5) return;
      drag.type = drag.type === 'pending' ? 'pan' : 'move';
      if (drag.type === 'pan') drag.ly = e.clientY;
    }
    drag.moved = true;
    if (drag.type === 'pan') {
      playhead = Math.max(0, drag.ph0 - dx / pps); draw();
      if (e.pointerType === 'touch' && drag.ly !== undefined) window.scrollBy(0, drag.ly - e.clientY);
      drag.ly = e.clientY; trackV(drag); return;
    }
    const cl = drag.cl;
    const s = source(cl.src);
    if (drag.type === 'move') {
      let st = Math.max(0, drag.start + dx / pps);
      const a = snapTime(st, cl.id), ga = guide;
      guide = null;
      const b = snapTime(st + cl.dur, cl.id) - cl.dur, gb = guide;
      if (ga !== null && (gb === null || Math.abs(a - st) <= Math.abs(b - st))) { st = a; guide = ga; } else if (gb !== null) { st = b; guide = gb; } else guide = null;
      cl.start = Math.max(0, st);
      const row = clamp(Math.floor((p.y - RULER) / LANE), 0, P.lanes.length);
      const cur = findClip(cl.id);
      if (cur && cur.row !== row) {
        cur.lane.clips = cur.lane.clips.filter((c) => c !== cl);
        const target = row >= P.lanes.length ? newLane() : P.lanes[row];
        target.clips.push(cl);
      }
    } else if (drag.type === 'trimL') {
      let st = snapTime(drag.start + dx / pps, cl.id);
      st = clamp(st, drag.start - drag.off, drag.start + drag.dur - 0.05);
      const d = st - drag.start;
      cl.start = st; cl.off = drag.off + d; cl.dur = drag.dur - d;
      if (drag.env0) cl.env = drag.env0.map((p) => ({ t: p.t - d, g: p.g }));
    } else if (drag.type === 'trimR') {
      let end = snapTime(drag.start + drag.dur + dx / pps, cl.id);
      end = clamp(end, drag.start + 0.05, drag.start + (bufDur(s) - drag.off));
      cl.dur = end - drag.start;
    }
    draw();
  });
  function endDrag(e) {
    ptrs.delete(e.pointerId);
    if (ptrs.size > 0 && drag && drag.type === 'pinch') { if (ptrs.size < 2) drag = { type: 'none' }; return; }
    const d = drag; drag = null; guide = null;
    if (!d) return;
    if (d.type === 'pan' && d.moved && e.type === 'pointerup') fling(d);
    if (d.type === 'pending' && !d.moved && e.type === 'pointerup') {
      if (d.h.ruler) seek(secAt(d.x0, cpos(e).w));
      else if (d.h.cl) P.selClip = d.h.cl.id;
      else P.selClip = null;
      refresh(); return;
    }
    if (d.type === 'pmove' && !d.moved) { refresh(); return; }
    if (d.moved && d.snap && (d.type === 'move' || d.type === 'trimL' || d.type === 'trimR')) { if (d.type !== 'move' && d.cl) normalizeEnv(d.cl); pushUndo(d.snap); if (playing) restart(); }
    refresh();
  }
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);
  canvas.addEventListener('wheel', (e) => {
    if (e.ctrlKey || e.metaKey) { e.preventDefault(); pps = clamp(pps * (e.deltaY < 0 ? 1.2 : 1 / 1.2), 4, 600); draw(); }
    else if (Math.abs(e.deltaX) > Math.abs(e.deltaY) || e.shiftKey) { e.preventDefault(); if (playing) pause(); playhead = Math.max(0, playhead + (e.deltaX || e.deltaY) / pps); draw(); }
  }, { passive: false });
  // ---------- инерция прокрутки ----------
  let physics = true, momRaf = 0;
  try { physics = localStorage.getItem('mashaper.ed.physics') !== '0'; } catch (e) {}
  function stopMomentum() { if (momRaf) { cancelAnimationFrame(momRaf); momRaf = 0; } }
  function trackV(d) { const n = performance.now(); (d.vs = d.vs || []).push([n, playhead]); if (d.vs.length > 8) d.vs.shift(); }
  function fling(d) {
    if (!physics || !d || !d.vs || d.vs.length < 2) return;
    const now = performance.now(), last = d.vs[d.vs.length - 1];
    if (now - last[0] > 90) return;
    const first = d.vs.find((v) => last[0] - v[0] <= 100) || d.vs[0];
    const dt = last[0] - first[0]; if (dt < 8) return;
    let v = (last[1] - first[1]) / dt; // сек / мс
    if (Math.abs(v * pps) < 0.15) return;
    let prev = now;
    const step = (ts) => {
      const dtt = Math.min(40, ts - prev); prev = ts;
      playhead = Math.max(0, playhead + v * dtt);
      v *= Math.exp(-dtt / 350);
      drawNow();
      if (Math.abs(v * pps) < 0.02 || (playhead <= 0 && v < 0)) { momRaf = 0; return; }
      momRaf = requestAnimationFrame(step);
    };
    momRaf = requestAnimationFrame(step);
  }
  function zoom(f) { pps = clamp(pps * f, 4, 600); draw(); }

  // ---------- обработка файла ----------
  function scaleClips(s, f) {
    P.lanes.forEach((l) => l.clips.forEach((c) => { if (c.src === s.id) { c.off /= f; c.dur /= f; c.fi /= f; c.fo /= f; if (c.env) c.env.forEach((p) => { p.t /= f; }); } }));
  }
  async function runBusy(fn, btnBox) {
    if (busy) return;
    busy = true;
    const bs = btnBox ? Array.from(btnBox.querySelectorAll('button')) : [];
    bs.forEach((b) => { b.disabled = true; });
    try { await fn(); } catch (e) { setStatus(e && e.message ? e.message : String(e), 'bad'); }
    busy = false;
    bs.forEach((b) => { b.disabled = false; });
    draw();
  }
  function infoText(s) {
    if (!s.info) return '';
    const k = s.info.key ? (s.info.keyless ? t('ed_keyless') : A.keyName(s.info.key) + (s.info.cents ? ' ' + (s.info.cents > 0 ? '+' : '') + s.info.cents + '¢' : '')) : '—';
    return t('ed_found', k, s.info.bpm ? +s.info.bpm.toFixed(2) + ' BPM' : t('ed_nobpm'));
  }
  async function analyzeSource(s) {
    setStatus(t('ed_analyzing'));
    await tick(); await tick();
    const mono = A.toMono(s.buf.ch, SR);
    const ak = A.analyzeKey(mono);
    await tick();
    const at = A.analyzeTempo(mono);
    const song = { key: ak.key, keyOverride: 'auto' };
    const r = A.resolveKey(song, 0.55, false);
    s.info = { key: ak.key, keyless: !!r.keyless, cents: A.songCents(song), bpm: at.bpm && at.bpm.bpm > 0 ? at.bpm.bpm : 0 };
    setStatus('');
  }
  async function shift(s, semis) {
    setStatus(t('ed_busy'));
    const out = await Dsp.pitchShift(s.buf.ch, semis, (f) => setStatus(t('ed_busy') + ' ' + Math.round(f * 100) + '%'));
    pushUndo();
    setBuf(s, out); s.semis += semis;
    if (s.info) s.info = Object.assign({}, s.info, { key: null, keyless: false, cents: 0 });
    setStatus(t('ed_shift_done', +semis.toFixed(2)), 'ok');
    if (playing) restart();
  }
  async function stretch(s, f) {
    if (Math.abs(f - 1) < 1e-6) return;
    setStatus(t('ed_busy'));
    const out = await Dsp.timeStretch(s.buf.ch, f, (p) => setStatus(t('ed_busy') + ' ' + Math.round(p * 100) + '%'));
    pushUndo();
    setBuf(s, out); scaleClips(s, f); s.speed *= f;
    if (s.info && s.info.bpm) s.info = Object.assign({}, s.info, { bpm: s.info.bpm * f });
    setStatus(t('ed_speed_done', +f.toFixed(4)), 'ok');
    if (playing) restart();
  }
  function octaveFactor(bpm, target) {
    let b = bpm;
    while (b * 1.4142 < target) b *= 2;
    while (b / 1.4142 > target) b /= 2;
    return target / b;
  }
  async function matchKey(s) {
    if (P.keyTonic < 0) { setStatus(t('ed_need_key'), 'bad'); return; }
    if (!s.info || !s.info.key) await analyzeSource(s);
    const k = s.info.key, bpm0 = s.info.bpm;
    if (s.info.keyless) { setStatus(t('ed_keyless_track'), 'bad'); return; }
    if (k.mode !== P.keyMode) { setStatus(t('ed_mode_mismatch') + A.keyName(k) + '.', 'bad'); return; }
    let d = ((P.keyTonic - k.tonic) % 12 + 12) % 12;
    if (d > 6) d -= 12;
    const semis = d + ((+P.cents || 0) - (s.info.cents || 0)) / 100;
    if (Math.abs(semis) < 0.005) { setStatus(t('ed_done'), 'ok'); return; }
    await shift(s, semis);
    s.info = { key: { tonic: P.keyTonic, mode: P.keyMode, score: k.score }, keyless: false, cents: +P.cents || 0, bpm: bpm0 };
  }

  // ---------- кнопки, клавиши ----------
  $('ed-files').addEventListener('change', () => { const f = Array.from($('ed-files').files); $('ed-files').value = ''; if (f.length) addFiles(f); });
  $('ed-empty-add').innerHTML = svg('plus');
  $('ed-empty-add').setAttribute('aria-label', 'Add');
  $('ed-empty-add').addEventListener('click', () => $('ed-files').click());
  $('ed-undo').innerHTML = svg('undo') + '<b>' + t('ed_undo') + '</b>'; $('ed-redo').innerHTML = svg('redo') + '<b>' + t('ed_redo') + '</b>';
  $('ed-stop').innerHTML = svg('start'); $('ed-zin').innerHTML = svg('zin'); $('ed-zout').innerHTML = svg('zout');
  $('ed-play').addEventListener('click', () => { if (playing) pause(); else play(); });
  $('ed-stop').addEventListener('click', toStart);
  $('ed-undo').addEventListener('click', undo);
  $('ed-redo').addEventListener('click', redo);
  $('ed-zin').addEventListener('click', () => zoom(1.4));
  $('ed-zout').addEventListener('click', () => zoom(1 / 1.4));
  $('ed-export-open').addEventListener('click', () => { sheet = 'export'; renderSheet(); renderTools(); $('ed-sheet').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); });
  window.addEventListener('resize', draw);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) draw(); });
  window.addEventListener('langchange', () => { $('ed-undo').innerHTML = svg('undo') + '<b>' + t('ed_undo') + '</b>'; $('ed-redo').innerHTML = svg('redo') + '<b>' + t('ed_redo') + '</b>'; renderTools(); renderSheet(); updateBar(); draw(); });
  window.addEventListener('tabshow', (e) => {
    document.body.classList.toggle('ed-wide', e.detail === 'editor');
    if (e.detail === 'editor') { refresh(); } else if (playing) pause();
  });
  document.addEventListener('keydown', (e) => {
    if ($('tab-editor').hidden) return;
    const tg = e.target && e.target.tagName;
    if (tg === 'INPUT' || tg === 'SELECT' || tg === 'TEXTAREA') return;
    if (e.code === 'Space') { e.preventDefault(); if (playing) pause(); else play(); }
    else if (e.key === 's' || e.key === 'S' || e.key === 'ы' || e.key === 'Ы') { if (!e.ctrlKey && !e.metaKey) split(); }
    else if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); delClip(); }
    else if ((e.ctrlKey || e.metaKey) && (e.key === 'z' || e.key === 'Z' || e.key === 'я')) { e.preventDefault(); if (e.shiftKey) redo(); else undo(); }
    else if ((e.ctrlKey || e.metaKey) && (e.key === 'y' || e.key === 'Y')) { e.preventDefault(); redo(); }
    else if (e.key === 'ArrowLeft') { seek(playhead - 20 / pps); }
    else if (e.key === 'ArrowRight') { seek(playhead + 20 / pps); }
  });

  // ---------- экспорт ----------
  async function render() {
    if (!P.lanes.some((x) => x.clips.length)) throw new Error(t('ed_no_clips'));
    const end = projectEnd();
    if (end > 900) throw new Error(t('ed_too_long'));
    getCtx();
    const OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    const oc = new OAC(2, Math.ceil((end + 0.05) * SR), SR);
    schedule(oc, oc.destination, 0, 0, null);
    const buf = await oc.startRendering();
    const ch = [new Float32Array(buf.getChannelData(0)), new Float32Array(buf.getChannelData(1))];
    let peak = 0;
    ch.forEach((x) => { for (let i = 0; i < x.length; i++) { const v = x[i] < 0 ? -x[i] : x[i]; if (v > peak) peak = v; } });
    if (exportNorm && peak > 0.98) { const k = 0.98 / peak; ch.forEach((x) => { for (let i = 0; i < x.length; i++) x[i] *= k; }); }
    return { ch, peak };
  }
  async function exportBlob() {
    setStatus(t('ed_rendering')); await tick();
    const r = await render();
    setStatus(t('ed_encoding')); await tick();
    const blob = exportFmt === 'wav' ? Out.encodeWav(r.ch, SR) : await Out.encodeMp3(r.ch, SR, (f) => setStatus(t('ed_encoding') + ' ' + Math.round(f * 100) + '%'));
    setStatus(t('ed_exported', r.peak > 0 ? (20 * Math.log10(r.peak)).toFixed(1) : '−∞'), 'ok');
    return { blob, ext: exportFmt, duration: r.ch[0].length / SR };
  }
  async function exportRun(kind) {
    if (busy) return;
    busy = true;
    ['ed-save', 'ed-to-upload', 'ed-to-lib'].forEach((id) => { const b = $(id); if (b) b.disabled = true; });
    try {
      pause();
      const { blob, ext, duration } = await exportBlob();
      const title = (titleText.trim() || autoTitle());
      const name = self.MashaperLibrary.safeName(title) + '.' + ext;
      if (kind === 'library' || exportLib) {
        const srcNames = []; const used = new Set();
        P.lanes.forEach((l) => l.clips.forEach((c) => { used.add(c.src); }));
        P.sources.forEach((s) => { if (used.has(s.id)) srcNames.push(s.name); });
        const rec = { title, blob, ext, duration, bpm: P.bpm, key: P.keyTonic >= 0 ? A.keyName({ tonic: P.keyTonic, mode: P.keyMode }) : '', sources: srcNames, project: projectData() };
        const L = self.MashaperLibrary;
        const save = async (r) => {
          if (editingLib && exportReplace && L.put) { r.id = editingLib.id; r.created = editingLib.created; await L.put(r); } else { const id = await L.add(r); editingLib = { id, created: r.created }; }
        };
        try { await save(rec); } catch (e) { delete rec.project; await save(rec); setStatus(t('ed_lib_noproj'), 'bad'); throw new Error(t('ed_lib_noproj')); }
        setStatus(t('ed_saved_lib'), 'ok');
      }
      if (kind === 'library') { /* только сохранение */ } else if (kind === 'download') {
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob); a.download = name;
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(() => URL.revokeObjectURL(a.href), 60000);
      } else {
        const dt = new DataTransfer(); dt.items.add(new File([blob], name, { type: blob.type }));
        const inp = $('up-file'); inp.files = dt.files;
        inp.dispatchEvent(new Event('change', { bubbles: true }));
        location.hash = '#upload';
      }
    } catch (e) { setStatus(e && e.message ? e.message : String(e), 'bad'); }
    busy = false;
    ['ed-save', 'ed-to-upload', 'ed-to-lib'].forEach((id) => { const b = $(id); if (b) b.disabled = false; });
  }

  self.MashaperEditor = { P, addFiles, openFile, openProject, setEditing: (x) => { editingLib = x; exportReplace = true; }, split, draw, play, pause, undo, redo, exportBlob, openSheet, setPps: (v) => { pps = v; draw(); }, setPlayhead: (v) => { playhead = v; draw(); }, getPlayhead: () => playhead, setPhysics: (v) => { physics = v; }, matchKey, shift, stretch, source, analyzeSource, envAt, setSelClip: (id) => { P.selClip = id; refresh(); } };

  renderTools(); updateBar();
  if (I18n.apply) I18n.apply();
})();
