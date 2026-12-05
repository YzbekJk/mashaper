/* Мэшапер: редактор мэшапа (дорожки, клипы, питч/темп, экспорт). Всё считается в браузере. */
(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const t = function () { return I18n.t.apply(null, arguments); };
  const A = self.MashaperAnalysis, Dsp = self.MashaperDsp, Out = self.MashaperOut;
  const tick = () => new Promise((r) => setTimeout(r, 0));

  I18n.extend({
    ru: {
      tab_editor: 'Редактор', ed_title: 'Редактор мэшапа',
      ed_hint: 'Добавьте дорожки (GD Song, песню, голос), двигайте и режьте клипы, подгоняйте питч и темп, потом сохраните мэшап. Пробел: плей/пауза, S: разрезать, Delete: удалить, Ctrl+Z: отмена.',
      ed_add: 'Добавить дорожки из файлов', ed_bpm: 'BPM проекта', ed_grid: 'Сетка', ed_grid_off: 'Выкл', ed_grid_bar: 'Такт', ed_grid_beat: 'Доля', ed_grid_half: '1/2 доли', ed_grid_q: '1/4 доли',
      ed_key: 'Тональность проекта', ed_key_none: 'Не задана', ed_cents: 'Центы', ed_master: 'Громкость, дБ',
      ed_undo: 'Отменить', ed_redo: 'Вернуть', ed_zoom_in: 'Приблизить', ed_zoom_out: 'Отдалить',
      ed_empty: 'Пока пусто. Добавьте файлы, и каждый станет отдельной дорожкой.',
      ed_play: 'Играть', ed_pause: 'Пауза', ed_stop: 'В начало',
      ed_mute: 'Заглушить', ed_solo: 'Только эта', ed_del_track: 'Удалить дорожку', ed_vol: 'Громкость дорожки',
      ed_clip: 'Клип', ed_clip_none: 'Выберите клип на таймлайне.', ed_gain: 'Громкость клипа, дБ', ed_fi: 'Нарастание, с', ed_fo: 'Затухание, с',
      ed_split: 'Разрезать в курсоре', ed_dup: 'Дублировать', ed_del: 'Удалить клип',
      ed_track: 'Дорожка', ed_track_none: 'Выберите дорожку.', ed_analyze: 'Определить тональность и BPM',
      ed_analyzing: 'Анализирую…', ed_found: (k, b) => 'Найдено: ' + k + ', ' + b,
      ed_keyless: 'без тональности', ed_nobpm: 'BPM не определён',
      ed_semis: 'Питч, полутонов', ed_apply_pitch: 'Применить питч', ed_to_key: 'Подогнать под тональность проекта',
      ed_speed: 'Темп, BPM дорожки → нужный', ed_apply_bpm: 'Подогнать под BPM проекта', ed_factor: 'Множитель темпа', ed_apply_speed: 'Применить множитель',
      ed_reset: 'Сбросить обработку', ed_busy: 'Обработка…', ed_done: 'Готово.',
      ed_need_analyze: 'Сначала определите тональность и BPM дорожки.', ed_need_key: 'Задайте тональность проекта.', ed_mode_mismatch: 'Мажор и минор не смешиваются: у дорожки ',
      ed_keyless_track: 'У дорожки нет тональности, сдвигать нечего.',
      ed_shift_done: (s) => 'Питч сдвинут на ' + s + ' полутона.', ed_speed_done: (f) => 'Темп изменён, множитель ' + f + '.',
      ed_export: 'Сохранить мэшап', ed_fmt: 'Формат', ed_norm: 'Не допускать клиппинга', ed_save: 'Скачать', ed_to_upload: 'Отправить в «Загрузить мешап»',
      ed_rendering: 'Собираю мэшап…', ed_encoding: 'Кодирую…', ed_exported: (p) => 'Готово. Пик: ' + p + ' дБ.',
      ed_no_clips: 'На таймлайне нет клипов.', ed_decode_fail: (n) => 'Не удалось прочитать файл: ' + n,
      ed_no_audio: 'Браузер не поддерживает работу со звуком.', ed_too_long: 'Мэшап длиннее 15 минут, такое не собираем.',
      ed_unnamed: 'Дорожка', ed_cut: 'Клип', ed_tt: (a, b) => a + ' / ' + b,
    },
    en: {
      tab_editor: 'Editor', ed_title: 'Mashup editor',
      ed_hint: 'Add tracks (GD Song, song, vocals), move and cut clips, match pitch and tempo, then save the mashup. Space: play/pause, S: split, Delete: remove, Ctrl+Z: undo.',
      ed_add: 'Add tracks from files', ed_bpm: 'Project BPM', ed_grid: 'Grid', ed_grid_off: 'Off', ed_grid_bar: 'Bar', ed_grid_beat: 'Beat', ed_grid_half: '1/2 beat', ed_grid_q: '1/4 beat',
      ed_key: 'Project key', ed_key_none: 'Not set', ed_cents: 'Cents', ed_master: 'Master, dB',
      ed_undo: 'Undo', ed_redo: 'Redo', ed_zoom_in: 'Zoom in', ed_zoom_out: 'Zoom out',
      ed_empty: 'Nothing here yet. Add files and each becomes its own track.',
      ed_play: 'Play', ed_pause: 'Pause', ed_stop: 'To start',
      ed_mute: 'Mute', ed_solo: 'Solo', ed_del_track: 'Delete track', ed_vol: 'Track volume',
      ed_clip: 'Clip', ed_clip_none: 'Select a clip on the timeline.', ed_gain: 'Clip gain, dB', ed_fi: 'Fade in, s', ed_fo: 'Fade out, s',
      ed_split: 'Split at cursor', ed_dup: 'Duplicate', ed_del: 'Delete clip',
      ed_track: 'Track', ed_track_none: 'Select a track.', ed_analyze: 'Detect key and BPM',
      ed_analyzing: 'Analyzing…', ed_found: (k, b) => 'Found: ' + k + ', ' + b,
      ed_keyless: 'keyless', ed_nobpm: 'BPM not found',
      ed_semis: 'Pitch, semitones', ed_apply_pitch: 'Apply pitch', ed_to_key: 'Match the project key',
      ed_speed: 'Tempo, track BPM → target', ed_apply_bpm: 'Match the project BPM', ed_factor: 'Tempo factor', ed_apply_speed: 'Apply factor',
      ed_reset: 'Reset processing', ed_busy: 'Processing…', ed_done: 'Done.',
      ed_need_analyze: 'Detect the track’s key and BPM first.', ed_need_key: 'Set the project key.', ed_mode_mismatch: 'Major and minor are not mixed: the track is ',
      ed_keyless_track: 'The track has no key, nothing to shift.',
      ed_shift_done: (s) => 'Pitch shifted by ' + s + ' semitones.', ed_speed_done: (f) => 'Tempo changed, factor ' + f + '.',
      ed_export: 'Save the mashup', ed_fmt: 'Format', ed_norm: 'Prevent clipping', ed_save: 'Download', ed_to_upload: 'Send to “Upload a mashup”',
      ed_rendering: 'Rendering…', ed_encoding: 'Encoding…', ed_exported: (p) => 'Done. Peak: ' + p + ' dB.',
      ed_no_clips: 'No clips on the timeline.', ed_decode_fail: (n) => 'Could not read the file: ' + n,
      ed_no_audio: 'This browser has no audio support.', ed_too_long: 'The mashup is longer than 15 minutes, we do not render that.',
      ed_unnamed: 'Track', ed_cut: 'Clip', ed_tt: (a, b) => a + ' / ' + b,
    },
  });

  const LANE = 88, RULER = 28, BLOCK = 256;
  const P = { bpm: 140, grid: 1, keyTonic: -1, keyMode: 'major', cents: 0, master: 0, tracks: [], selTrack: null, selClip: null };
  let ctx = null, SR = 44100, uid = 1;
  let pps = 40, scrollSec = 0, playhead = 0;
  let playing = false, playFrom = 0, playCtxT = 0, live = [], raf = 0;
  let busy = false;
  const undoStack = [], redoStack = [];
  const canvas = $('ed-canvas');
  const g2 = canvas.getContext('2d');

  const dB = (x) => Math.pow(10, x / 20);
  const fmt = (s) => { s = Math.max(0, s); const m = Math.floor(s / 60); return m + ':' + (s % 60).toFixed(1).padStart(4, '0'); };
  const say = (id, msg, cls) => { const el = $(id); el.textContent = msg || ''; el.className = 'status' + (cls ? ' ' + cls : ''); };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  function getCtx() {
    if (ctx) return ctx;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) throw new Error(t('ed_no_audio'));
    ctx = new AC();
    SR = ctx.sampleRate;
    return ctx;
  }

  // ---------- модель ----------
  function track(i) { return P.tracks.find((x) => x.id === i) || null; }
  function selTrack() { return track(P.selTrack); }
  function selClip() { const tr = selTrack(); return tr && tr.clips.find((c) => c.id === P.selClip) || null; }
  function bufDur(tr) { return tr.buf.ch[0].length / SR; }
  function projectEnd() {
    let e = 0;
    P.tracks.forEach((tr) => tr.clips.forEach((c) => { e = Math.max(e, c.start + c.dur); }));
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
  function setBuf(tr, ch) { tr.buf = { ch }; tr.peaks = makePeaks(ch); tr.ab = null; }
  function audioBuf(tr) {
    if (tr.ab) return tr.ab;
    const c = getCtx(), n = tr.buf.ch[0].length;
    const ab = c.createBuffer(tr.buf.ch.length, n, SR);
    tr.buf.ch.forEach((x, i) => ab.copyToChannel(x, i));
    return (tr.ab = ab);
  }
  function snapshot() {
    return {
      sel: [P.selTrack, P.selClip],
      tracks: P.tracks.map((tr) => Object.assign({}, tr, { clips: tr.clips.map((c) => Object.assign({}, c)), info: tr.info ? Object.assign({}, tr.info) : null })),
    };
  }
  function restore(s) {
    P.tracks = s.tracks.map((tr) => Object.assign({}, tr, { clips: tr.clips.map((c) => Object.assign({}, c)) }));
    P.selTrack = s.sel[0]; P.selClip = s.sel[1];
    if (!selTrack()) { P.selTrack = null; P.selClip = null; }
    renderHeads(); updatePanels(); updateBar(); draw();
    if (playing) restart();
  }
  function pushUndo() { undoStack.push(snapshot()); if (undoStack.length > 100) undoStack.shift(); redoStack.length = 0; updateBar(); }
  function undo() { if (!undoStack.length) return; redoStack.push(snapshot()); restore(undoStack.pop()); }
  function redo() { if (!redoStack.length) return; undoStack.push(snapshot()); restore(redoStack.pop()); }

  // ---------- сетка ----------
  function gridStep() {
    if (!P.grid) return 0;
    return 60 / P.bpm * P.grid;
  }
  function snap(s) {
    const g = gridStep();
    return g ? Math.round(s / g) * g : s;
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
  function schedule(c, dest, from, base, nodes) {
    const solo = P.tracks.some((x) => x.solo);
    const master = c.createGain();
    master.gain.value = dB(P.master);
    master.connect(dest);
    P.tracks.forEach((tr) => {
      if (tr.mute || (solo && !tr.solo)) return;
      const tg = c.createGain();
      tg.gain.value = tr.gain;
      tg.connect(master);
      const ab = audioBuf(tr);
      tr.clips.forEach((cl) => {
        if (cl.start + cl.dur <= from) return;
        const skip = Math.max(0, from - cl.start), when = base + Math.max(0, cl.start - from);
        const src = c.createBufferSource();
        src.buffer = ab;
        const g = c.createGain();
        envelope(g.gain, when, skip, cl);
        src.connect(g); g.connect(tg);
        src.start(when, cl.off + skip, cl.dur - skip);
        if (nodes) nodes.push(src);
      });
    });
    return master;
  }
  function curTime() { return playing ? playFrom + (ctx.currentTime - playCtxT) : playhead; }
  function stopNodes() { live.forEach((n) => { try { n.stop(); } catch (e) { /* уже остановлен */ } try { n.disconnect(); } catch (e) { /* ок */ } }); live = []; }
  async function play() {
    if (playing) return;
    let c;
    try { c = getCtx(); } catch (e) { say('ed-status', e.message, 'bad'); return; }
    if (!P.tracks.length) return;
    try { await c.resume(); } catch (e) { /* ок */ }
    if (playhead >= projectEnd() - 0.01) playhead = 0;
    playFrom = playhead; playCtxT = c.currentTime + 0.05;
    stopNodes();
    schedule(c, c.destination, playFrom, playCtxT, live);
    playing = true; updateBar();
    cancelAnimationFrame(raf); raf = requestAnimationFrame(loop);
  }
  function pause() {
    if (!playing) return;
    playhead = Math.max(0, curTime());
    playing = false; stopNodes(); updateBar(); draw();
  }
  function restart() { if (!playing) return; playhead = Math.max(0, curTime()); playing = false; stopNodes(); play(); }
  function stopAll() { pause(); playhead = 0; scrollSec = 0; syncScroll(); updateBar(); draw(); }
  function loop() {
    if (!playing) return;
    const tt = curTime();
    if (tt >= projectEnd() + 0.05) { playhead = projectEnd(); playing = false; stopNodes(); updateBar(); draw(); return; }
    const w = canvas.clientWidth / pps;
    if (tt < scrollSec || tt > scrollSec + w * 0.92) { scrollSec = Math.max(0, tt - w * 0.1); syncScroll(); }
    draw();
    raf = requestAnimationFrame(loop);
  }

  // ---------- рисование ----------
  function colors() {
    const s = getComputedStyle(document.documentElement);
    const v = (n) => s.getPropertyValue(n).trim();
    return { bg: v('--bg'), surface: v('--surface'), fg: v('--fg'), muted: v('--muted'), line: v('--line'), accent: v('--accent') };
  }
  function sizeCanvas() {
    const dpr = window.devicePixelRatio || 1;
    const w = canvas.clientWidth, h = RULER + Math.max(1, P.tracks.length) * LANE;
    canvas.style.height = h + 'px';
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    }
    g2.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { w, h };
  }
  const X = (sec) => (sec - scrollSec) * pps;
  function draw() {
    if ($('tab-editor').hidden) return;
    const { w, h } = sizeCanvas();
    const C = colors();
    g2.clearRect(0, 0, w, h);
    g2.fillStyle = C.surface; g2.fillRect(0, 0, w, h);
    g2.fillStyle = C.bg; g2.fillRect(0, 0, w, RULER);
    // сетка
    const beat = 60 / P.bpm;
    const t0 = scrollSec, t1 = scrollSec + w / pps;
    g2.font = '11px ' + getComputedStyle(document.body).fontFamily;
    g2.textBaseline = 'middle';
    if (beat * pps >= 8) {
      for (let b = Math.floor(t0 / beat); b * beat <= t1; b++) {
        const x = Math.round(X(b * beat)) + 0.5, bar = b % 4 === 0;
        g2.strokeStyle = C.line; g2.globalAlpha = bar ? 0.9 : 0.4;
        g2.beginPath(); g2.moveTo(x, bar ? 0 : RULER - 6); g2.lineTo(x, h); g2.stroke();
      }
      g2.globalAlpha = 1;
    }
    const steps = [0.5, 1, 2, 5, 10, 15, 30, 60, 120, 300];
    const step = steps.find((s) => s * pps >= 70) || 600;
    g2.fillStyle = C.muted;
    for (let s = Math.ceil(t0 / step) * step; s <= t1; s += step) {
      const x = Math.round(X(s)) + 0.5;
      g2.strokeStyle = C.muted; g2.beginPath(); g2.moveTo(x, RULER - 10); g2.lineTo(x, RULER); g2.stroke();
      g2.fillText(fmt(s).replace(/\.0$/, ''), x + 3, RULER / 2 - 2);
    }
    // дорожки
    P.tracks.forEach((tr, i) => {
      const y0 = RULER + i * LANE;
      g2.strokeStyle = C.line; g2.beginPath(); g2.moveTo(0, y0 + LANE - 0.5); g2.lineTo(w, y0 + LANE - 0.5); g2.stroke();
      const dim = tr.mute || (P.tracks.some((x) => x.solo) && !tr.solo);
      tr.clips.forEach((cl) => {
        const xa = X(cl.start), xb = X(cl.start + cl.dur);
        if (xb < 0 || xa > w) return;
        const sel = cl.id === P.selClip;
        g2.globalAlpha = dim ? 0.4 : 1;
        g2.fillStyle = 'hsl(' + tr.hue + ' 55% ' + (sel ? '42%' : '34%') + ')';
        g2.fillRect(xa, y0 + 4, xb - xa, LANE - 8);
        // волна
        g2.strokeStyle = 'hsl(' + tr.hue + ' 80% 82%)';
        g2.beginPath();
        const mid = y0 + LANE / 2, amp = (LANE - 16) / 2;
        const xs = Math.max(0, Math.floor(xa)), xe = Math.min(w, Math.ceil(xb));
        for (let x = xs; x < xe; x++) {
          const ta = cl.off + (x - xa) / pps, tb = cl.off + (x + 1 - xa) / pps;
          let i0 = Math.floor(ta * SR / BLOCK), i1 = Math.max(i0 + 1, Math.ceil(tb * SR / BLOCK));
          i0 = Math.max(0, i0); i1 = Math.min(tr.peaks.length, i1);
          let m = 0;
          for (let k = i0; k < i1; k++) if (tr.peaks[k] > m) m = tr.peaks[k];
          // громкость клипа и дорожки видны на волне
          const a = Math.min(1, m * cl.gain * tr.gain) * amp;
          g2.moveTo(x + 0.5, mid - a); g2.lineTo(x + 0.5, mid + a + 0.5);
        }
        g2.stroke();
        // огибающая фейдов
        if (cl.fi > 0.01 || cl.fo > 0.01) {
          g2.strokeStyle = 'rgba(255,255,255,.8)'; g2.lineWidth = 1.5;
          g2.beginPath();
          g2.moveTo(xa, y0 + LANE - 4); g2.lineTo(xa + cl.fi * pps, y0 + 4);
          g2.lineTo(xb - cl.fo * pps, y0 + 4); g2.lineTo(xb, y0 + LANE - 4);
          g2.stroke(); g2.lineWidth = 1;
        }
        g2.globalAlpha = 1;
        g2.strokeStyle = sel ? C.accent : 'rgba(0,0,0,.45)'; g2.lineWidth = sel ? 2.5 : 1;
        g2.strokeRect(xa + 0.5, y0 + 4.5, xb - xa - 1, LANE - 9);
        g2.lineWidth = 1;
      });
    });
    // курсор
    const ph = playing ? curTime() : playhead;
    const px = Math.round(X(ph)) + 0.5;
    if (px >= 0 && px <= w) {
      g2.strokeStyle = C.accent; g2.lineWidth = 2;
      g2.beginPath(); g2.moveTo(px, 0); g2.lineTo(px, h); g2.stroke(); g2.lineWidth = 1;
      g2.fillStyle = C.accent;
      g2.beginPath(); g2.moveTo(px - 6, 0); g2.lineTo(px + 6, 0); g2.lineTo(px, 9); g2.fill();
    }
    $('ed-time').textContent = t('ed_tt', fmt(ph), fmt(projectEnd()));
  }
  function syncScroll() {
    const sc = $('ed-scroll');
    sc.max = Math.max(10, projectEnd() + 30);
    sc.value = scrollSec;
  }

  // ---------- дорожки: DOM ----------
  function renderHeads() {
    const box = $('ed-heads');
    box.innerHTML = '';
    P.tracks.forEach((tr) => {
      const d = document.createElement('div');
      d.className = 'ed-head' + (tr.id === P.selTrack ? ' sel' : '');
      d.style.height = LANE + 'px';
      const name = document.createElement('div');
      name.className = 'ed-hname'; name.textContent = tr.name; name.title = tr.name;
      name.style.borderLeftColor = 'hsl(' + tr.hue + ' 60% 50%)';
      const btns = document.createElement('div');
      btns.className = 'ed-hbtns';
      const mk = (label, title, on, fn, pressed) => {
        const b = document.createElement('button');
        b.type = 'button'; b.className = 'ed-mini'; b.textContent = label; b.title = title; b.setAttribute('aria-label', title);
        if (pressed !== undefined) b.setAttribute('aria-pressed', String(pressed));
        b.addEventListener('click', (e) => { e.stopPropagation(); fn(); });
        btns.appendChild(b);
      };
      mk('M', t('ed_mute'), 0, () => { pushUndo(); tr.mute = !tr.mute; renderHeads(); draw(); if (playing) restart(); }, tr.mute);
      mk('S', t('ed_solo'), 0, () => { pushUndo(); tr.solo = !tr.solo; renderHeads(); draw(); if (playing) restart(); }, tr.solo);
      mk('✕', t('ed_del_track'), 0, () => { pushUndo(); P.tracks = P.tracks.filter((x) => x !== tr); if (P.selTrack === tr.id) { P.selTrack = null; P.selClip = null; } renderHeads(); updatePanels(); updateBar(); draw(); if (playing) restart(); });
      const vol = document.createElement('input');
      vol.type = 'range'; vol.min = '0'; vol.max = '1.5'; vol.step = '0.01'; vol.value = tr.gain; vol.title = t('ed_vol'); vol.setAttribute('aria-label', t('ed_vol'));
      vol.addEventListener('pointerdown', (e) => e.stopPropagation());
      vol.addEventListener('change', () => { restart(); });
      vol.addEventListener('input', () => { tr.gain = +vol.value; draw(); });
      vol.addEventListener('pointerdown', () => pushUndo());
      d.append(name, btns, vol);
      d.addEventListener('click', () => { P.selTrack = tr.id; if (!tr.clips.some((c) => c.id === P.selClip)) P.selClip = null; renderHeads(); updatePanels(); draw(); });
      box.appendChild(d);
    });
    $('ed-empty').hidden = P.tracks.length > 0;
    $('ed-wrap').hidden = P.tracks.length === 0;
    $('ed-heads').style.paddingTop = RULER + 'px';
  }

  // ---------- панели клипа и дорожки ----------
  function updatePanels() {
    const cl = selClip(), tr = selTrack();
    $('ed-clip-none').hidden = !!cl; $('ed-clip-box').hidden = !cl;
    if (cl) {
      $('ed-gain').value = (20 * Math.log10(cl.gain || 1e-6)).toFixed(1);
      $('ed-fi').value = cl.fi.toFixed(2); $('ed-fo').value = cl.fo.toFixed(2);
    }
    $('ed-track-none').hidden = !!tr; $('ed-track-box').hidden = !tr;
    if (tr) {
      $('ed-tname').textContent = tr.name;
      $('ed-tinfo').textContent = trackInfoText(tr);
      $('ed-semis').value = '0';
      $('ed-factor').value = '1';
    }
  }
  function keyText(info) {
    if (!info || !info.key) return '—';
    return info.keyless ? t('ed_keyless') : A.keyName(info.key) + (info.cents ? ' ' + (info.cents > 0 ? '+' : '') + info.cents + '¢' : '');
  }
  function trackInfoText(tr) {
    if (!tr.info) return '';
    return t('ed_found', tr.info.key ? keyText(tr.info) : '—', tr.info.bpm ? +tr.info.bpm.toFixed(2) + ' BPM' : t('ed_nobpm'));
  }
  function updateBar() {
    $('ed-play').textContent = playing ? '⏸' : '▶';
    $('ed-play').title = playing ? t('ed_pause') : t('ed_play');
    $('ed-play').setAttribute('aria-label', $('ed-play').title);
    $('ed-undo').disabled = !undoStack.length; $('ed-redo').disabled = !redoStack.length;
    $('ed-play').disabled = !P.tracks.length;
    $('ed-save').disabled = $('ed-to-upload').disabled = !P.tracks.length || busy;
  }

  // ---------- добавление файлов ----------
  async function decodeFile(file) {
    const c = getCtx();
    const data = await file.arrayBuffer();
    const buf = await new Promise((res, rej) => {
      const p = c.decodeAudioData(data, res, rej);
      if (p && p.catch) p.catch(rej);
    });
    const ch = [];
    for (let i = 0; i < Math.min(2, buf.numberOfChannels); i++) ch.push(new Float32Array(buf.getChannelData(i)));
    if (ch.length === 1) ch.push(ch[0].slice());
    return ch;
  }
  async function addFiles(files) {
    if (busy) return;
    busy = true; updateBar();
    try {
      getCtx();
      for (const f of files) {
        say('ed-status', t('ed_busy') + ' ' + f.name);
        await tick();
        let ch;
        try { ch = await decodeFile(f); } catch (e) { say('ed-status', e && e.message && !/decode/i.test(e.message) ? e.message : t('ed_decode_fail', f.name), 'bad'); continue; }
        pushUndo();
        const tr = { id: uid++, name: f.name.replace(/\.[^.]+$/, '').slice(0, 40) || t('ed_unnamed'), hue: (P.tracks.length * 67 + 330) % 360, buf: { ch }, peaks: makePeaks(ch), ab: null, gain: 1, mute: false, solo: false, clips: [], info: null, speed: 1, semis: 0, orig: { ch } };
        tr.clips.push({ id: uid++, start: 0, off: 0, dur: ch[0].length / SR, gain: 1, fi: 0, fo: 0 });
        P.tracks.push(tr);
        P.selTrack = tr.id; P.selClip = null;
        await tick();
      }
      say('ed-status', '');
    } finally { busy = false; }
    renderHeads(); updatePanels(); updateBar(); syncScroll(); draw();
  }

  // ---------- действия над клипами ----------
  function split() {
    const tr = selTrack(); if (!tr) return;
    const at = playing ? curTime() : playhead;
    const cl = tr.clips.find((c) => (P.selClip ? c.id === P.selClip : true) && at > c.start + 0.02 && at < c.start + c.dur - 0.02);
    if (!cl) return;
    pushUndo();
    const d = at - cl.start;
    const right = Object.assign({}, cl, { id: uid++, start: at, off: cl.off + d, dur: cl.dur - d, fi: 0 });
    cl.dur = d; cl.fo = 0;
    tr.clips.push(right);
    P.selClip = right.id;
    updatePanels(); draw(); if (playing) restart();
  }
  function dupClip() {
    const tr = selTrack(), cl = selClip(); if (!tr || !cl) return;
    pushUndo();
    const n = Object.assign({}, cl, { id: uid++, start: cl.start + cl.dur });
    tr.clips.push(n); P.selClip = n.id;
    updatePanels(); syncScroll(); draw(); if (playing) restart();
  }
  function delClip() {
    const tr = selTrack(), cl = selClip(); if (!tr || !cl) return;
    pushUndo();
    tr.clips = tr.clips.filter((c) => c !== cl); P.selClip = null;
    updatePanels(); draw(); if (playing) restart();
  }

  // ---------- мышь / касания на таймлайне ----------
  let drag = null;
  function hit(x, y) {
    if (y < RULER) return { ruler: true };
    const i = Math.floor((y - RULER) / LANE);
    const tr = P.tracks[i];
    if (!tr) return {};
    for (let k = tr.clips.length - 1; k >= 0; k--) {
      const cl = tr.clips[k], xa = X(cl.start), xb = X(cl.start + cl.dur);
      if (x >= xa - 2 && x <= xb + 2) {
        const edge = Math.min(10, (xb - xa) / 3);
        return { tr, cl, mode: x < xa + edge ? 'trimL' : x > xb - edge ? 'trimR' : 'move' };
      }
    }
    return { tr };
  }
  function pos(e) { const r = canvas.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
  canvas.addEventListener('pointerdown', (e) => {
    const p = pos(e), h = hit(p.x, p.y);
    canvas.setPointerCapture(e.pointerId);
    if (h.ruler) {
      drag = { type: 'seek' };
      seek(clamp(scrollSec + p.x / pps, 0, 1e5));
      return;
    }
    if (h.cl) {
      P.selTrack = h.tr.id; P.selClip = h.cl.id;
      drag = { type: h.mode, tr: h.tr, cl: h.cl, x0: p.x, start: h.cl.start, off: h.cl.off, dur: h.cl.dur, moved: false, snap: snapshot() };
      renderHeads(); updatePanels(); draw();
    } else {
      if (h.tr) P.selTrack = h.tr.id;
      P.selClip = null;
      renderHeads(); updatePanels();
      drag = { type: 'seek' };
      seek(clamp(scrollSec + p.x / pps, 0, 1e5));
    }
  });
  canvas.addEventListener('pointermove', (e) => {
    const p = pos(e);
    if (!drag) {
      const h = hit(p.x, p.y);
      canvas.style.cursor = h.ruler ? 'pointer' : h.cl ? (h.mode === 'move' ? 'grab' : 'ew-resize') : 'default';
      return;
    }
    if (drag.type === 'seek') { seek(clamp(scrollSec + p.x / pps, 0, 1e5)); return; }
    const dx = (p.x - drag.x0) / pps, cl = drag.cl, tr = drag.tr;
    if (!drag.moved && Math.abs(p.x - drag.x0) < 3) return;
    drag.moved = true;
    const maxDur = bufDur(tr);
    if (drag.type === 'move') {
      cl.start = Math.max(0, snap(drag.start + dx));
    } else if (drag.type === 'trimL') {
      let s = snap(drag.start + dx);
      s = clamp(s, drag.start - drag.off, drag.start + drag.dur - 0.05);
      const d = s - drag.start;
      cl.start = s; cl.off = drag.off + d; cl.dur = drag.dur - d;
    } else {
      let end = snap(drag.start + drag.dur + dx);
      end = clamp(end, drag.start + 0.05, drag.start + (maxDur - drag.off));
      cl.dur = end - drag.start;
    }
    draw();
  });
  const endDrag = () => {
    if (drag && drag.moved && drag.snap) { undoStack.push(drag.snap); redoStack.length = 0; if (undoStack.length > 100) undoStack.shift(); updateBar(); syncScroll(); if (playing) restart(); }
    drag = null; updatePanels(); draw();
  };
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);
  canvas.addEventListener('wheel', (e) => {
    if (e.ctrlKey || e.metaKey) {
      e.preventDefault();
      const p = pos(e), at = scrollSec + p.x / pps;
      pps = clamp(pps * (e.deltaY < 0 ? 1.2 : 1 / 1.2), 4, 600);
      scrollSec = Math.max(0, at - p.x / pps);
      syncScroll(); draw();
    } else if (Math.abs(e.deltaX) > Math.abs(e.deltaY) || e.shiftKey) {
      e.preventDefault();
      scrollSec = Math.max(0, scrollSec + (e.deltaX || e.deltaY) / pps);
      syncScroll(); draw();
    }
  }, { passive: false });
  function seek(s) {
    playhead = s;
    if (playing) { playing = false; stopNodes(); play(); }
    draw();
  }
  function zoom(f) {
    const mid = scrollSec + canvas.clientWidth / pps / 2;
    pps = clamp(pps * f, 4, 600);
    scrollSec = Math.max(0, mid - canvas.clientWidth / pps / 2);
    syncScroll(); draw();
  }

  // ---------- обработка дорожки ----------
  function scaleClips(tr, f) { // темп ускорен в f раз: все длины в буфере делятся на f
    tr.clips.forEach((c) => { c.off /= f; c.dur /= f; c.fi /= f; c.fo /= f; });
  }
  async function runBusy(fn) {
    if (busy) return;
    busy = true; updateBar();
    ['ed-analyze', 'ed-apply-pitch', 'ed-to-key', 'ed-apply-bpm', 'ed-apply-speed', 'ed-reset'].forEach((id) => { $(id).disabled = true; });
    try { await fn(); } catch (e) { say('ed-tstatus', e && e.message ? e.message : String(e), 'bad'); }
    busy = false;
    ['ed-analyze', 'ed-apply-pitch', 'ed-to-key', 'ed-apply-bpm', 'ed-apply-speed', 'ed-reset'].forEach((id) => { $(id).disabled = false; });
    updateBar(); updatePanels(); draw();
  }
  async function analyzeTrack(tr) {
    say('ed-tstatus', t('ed_analyzing'));
    await tick(); await tick();
    const mono = A.toMono(tr.buf.ch, SR);
    const ak = A.analyzeKey(mono);
    await tick();
    const at = A.analyzeTempo(mono);
    const song = { key: ak.key, keyOverride: 'auto' };
    const r = A.resolveKey(song, 0.55, false);
    tr.info = { key: ak.key, keyless: !!r.keyless, cents: A.songCents(song), bpm: at.bpm && at.bpm.bpm > 0 ? at.bpm.bpm : 0 };
    say('ed-tstatus', '');
  }
  async function shift(tr, semis) {
    say('ed-tstatus', t('ed_busy'));
    const out = await Dsp.pitchShift(tr.buf.ch, semis, (f) => say('ed-tstatus', t('ed_busy') + ' ' + Math.round(f * 100) + '%'));
    pushUndo();
    setBuf(tr, out);
    tr.semis += semis;
    if (tr.info) tr.info = Object.assign({}, tr.info, { key: null, keyless: false, cents: 0 });
    say('ed-tstatus', t('ed_shift_done', +semis.toFixed(2)), 'ok');
    renderHeads();
    if (playing) restart();
  }
  async function stretch(tr, f) {
    if (Math.abs(f - 1) < 1e-6) return;
    say('ed-tstatus', t('ed_busy'));
    const out = await Dsp.timeStretch(tr.buf.ch, f, (p) => say('ed-tstatus', t('ed_busy') + ' ' + Math.round(p * 100) + '%'));
    pushUndo();
    setBuf(tr, out);
    scaleClips(tr, f);
    tr.speed *= f;
    if (tr.info && tr.info.bpm) tr.info = Object.assign({}, tr.info, { bpm: tr.info.bpm * f });
    say('ed-tstatus', t('ed_speed_done', +f.toFixed(4)), 'ok');
    syncScroll();
    if (playing) restart();
  }
  function octaveFactor(bpm, target) {
    let b = bpm;
    while (b * 1.4142 < target) b *= 2;
    while (b / 1.4142 > target) b /= 2;
    return target / b;
  }
  $('ed-analyze').addEventListener('click', () => { const tr = selTrack(); if (tr) runBusy(async () => { await analyzeTrack(tr); updatePanels(); }); });
  $('ed-apply-pitch').addEventListener('click', () => {
    const tr = selTrack(), s = parseFloat($('ed-semis').value.replace(',', '.'));
    if (tr && isFinite(s) && Math.abs(s) > 1e-6) runBusy(() => shift(tr, clamp(s, -24, 24)));
  });
  $('ed-to-key').addEventListener('click', () => {
    const tr = selTrack(); if (!tr) return;
    runBusy(async () => {
      if (P.keyTonic < 0) { say('ed-tstatus', t('ed_need_key'), 'bad'); return; }
      if (!tr.info || !tr.info.key) await analyzeTrack(tr);
      const k = tr.info.key;
      const bpm0 = tr.info.bpm;
      if (tr.info.keyless) { say('ed-tstatus', t('ed_keyless_track'), 'bad'); return; }
      if (k.mode !== P.keyMode) { say('ed-tstatus', t('ed_mode_mismatch') + A.keyName(k) + '.', 'bad'); return; }
      let d = ((P.keyTonic - k.tonic) % 12 + 12) % 12;
      if (d > 6) d -= 12;
      const semis = d + ((+P.cents || 0) - (tr.info.cents || 0)) / 100;
      if (Math.abs(semis) < 0.005) { say('ed-tstatus', t('ed_done'), 'ok'); return; }
      await shift(tr, semis);
      tr.info = { key: { tonic: P.keyTonic, mode: P.keyMode, score: k.score }, keyless: false, cents: +P.cents || 0, bpm: bpm0 };
    });
  });
  $('ed-apply-bpm').addEventListener('click', () => {
    const tr = selTrack(); if (!tr) return;
    runBusy(async () => {
      if (!tr.info) await analyzeTrack(tr);
      if (!tr.info.bpm) { say('ed-tstatus', t('ed_nobpm'), 'bad'); return; }
      await stretch(tr, octaveFactor(tr.info.bpm, P.bpm));
    });
  });
  $('ed-apply-speed').addEventListener('click', () => {
    const tr = selTrack(), f = parseFloat($('ed-factor').value.replace(',', '.'));
    if (tr && isFinite(f) && f > 0.25 && f < 4) runBusy(() => stretch(tr, f));
  });
  $('ed-reset').addEventListener('click', () => {
    const tr = selTrack(); if (!tr || (!tr.semis && tr.speed === 1)) return;
    pushUndo();
    scaleClips(tr, 1 / tr.speed);
    setBuf(tr, tr.orig.ch);
    tr.semis = 0; tr.speed = 1; tr.info = null;
    // клипы не должны выходить за исходный буфер
    tr.clips.forEach((c) => { c.off = clamp(c.off, 0, bufDur(tr) - 0.05); c.dur = Math.min(c.dur, bufDur(tr) - c.off); });
    updatePanels(); syncScroll(); draw(); if (playing) restart();
    say('ed-tstatus', t('ed_done'), 'ok');
  });

  // ---------- свойства клипа ----------
  $('ed-gain').addEventListener('change', () => { const c = selClip(); const v = parseFloat($('ed-gain').value.replace(',', '.')); if (c && isFinite(v)) { pushUndo(); c.gain = dB(clamp(v, -60, 12)); updatePanels(); draw(); if (playing) restart(); } });
  $('ed-fi').addEventListener('change', () => { const c = selClip(); const v = parseFloat($('ed-fi').value.replace(',', '.')); if (c && isFinite(v)) { pushUndo(); c.fi = clamp(v, 0, c.dur); updatePanels(); draw(); if (playing) restart(); } });
  $('ed-fo').addEventListener('change', () => { const c = selClip(); const v = parseFloat($('ed-fo').value.replace(',', '.')); if (c && isFinite(v)) { pushUndo(); c.fo = clamp(v, 0, c.dur); updatePanels(); draw(); if (playing) restart(); } });
  $('ed-split').addEventListener('click', split);
  $('ed-dup').addEventListener('click', dupClip);
  $('ed-del').addEventListener('click', delClip);

  // ---------- панель проекта ----------
  $('ed-files').addEventListener('change', () => { const f = Array.from($('ed-files').files); $('ed-files').value = ''; if (f.length) addFiles(f); });
  $('ed-bpm').addEventListener('change', () => { const v = parseFloat($('ed-bpm').value.replace(',', '.')); if (isFinite(v) && v >= 20 && v <= 400) P.bpm = v; $('ed-bpm').value = P.bpm; draw(); });
  $('ed-grid').addEventListener('change', () => { P.grid = +$('ed-grid').value; draw(); });
  $('ed-master').addEventListener('change', () => { const v = parseFloat($('ed-master').value.replace(',', '.')); P.master = isFinite(v) ? clamp(v, -30, 12) : 0; $('ed-master').value = P.master; if (playing) restart(); });
  $('ed-cents').addEventListener('change', () => { const v = parseFloat($('ed-cents').value.replace(',', '.')); P.cents = isFinite(v) ? clamp(Math.round(v), -50, 50) : 0; $('ed-cents').value = P.cents; });
  const keySel = $('ed-key');
  (function fillKeys() {
    keySel.innerHTML = '';
    const o = document.createElement('option'); o.value = ''; o.setAttribute('data-i18n', 'ed_key_none'); o.textContent = t('ed_key_none'); keySel.appendChild(o);
    ['major', 'minor'].forEach((mode) => {
      for (let i = 0; i < 12; i++) {
        const op = document.createElement('option');
        op.value = i + '-' + mode; op.textContent = A.keyName({ tonic: i, mode });
        keySel.appendChild(op);
      }
    });
  })();
  keySel.addEventListener('change', () => {
    if (!keySel.value) { P.keyTonic = -1; return; }
    const [a, m] = keySel.value.split('-');
    P.keyTonic = +a; P.keyMode = m;
  });
  $('ed-play').addEventListener('click', () => { if (playing) pause(); else play(); });
  $('ed-stop').addEventListener('click', stopAll);
  $('ed-undo').addEventListener('click', undo);
  $('ed-redo').addEventListener('click', redo);
  $('ed-zin').addEventListener('click', () => zoom(1.4));
  $('ed-zout').addEventListener('click', () => zoom(1 / 1.4));
  $('ed-scroll').addEventListener('input', () => { scrollSec = +$('ed-scroll').value; draw(); });
  window.addEventListener('resize', draw);
  window.addEventListener('langchange', () => { renderHeads(); updatePanels(); updateBar(); draw(); });
  window.addEventListener('tabshow', (e) => {
    document.body.classList.toggle('ed-wide', e.detail === 'editor');
    if (e.detail === 'editor') { renderHeads(); syncScroll(); draw(); } else if (playing) pause();
  });
  document.addEventListener('keydown', (e) => {
    if ($('tab-editor').hidden) return;
    const tg = e.target && e.target.tagName;
    if (tg === 'INPUT' || tg === 'SELECT' || tg === 'TEXTAREA') { return; }
    if (e.code === 'Space') { e.preventDefault(); if (playing) pause(); else play(); }
    else if (e.key === 's' || e.key === 'S' || e.key === 'ы' || e.key === 'Ы') { if (!e.ctrlKey && !e.metaKey) split(); }
    else if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); delClip(); }
    else if ((e.ctrlKey || e.metaKey) && (e.key === 'z' || e.key === 'Z' || e.key === 'я')) { e.preventDefault(); if (e.shiftKey) redo(); else undo(); }
    else if ((e.ctrlKey || e.metaKey) && (e.key === 'y' || e.key === 'Y')) { e.preventDefault(); redo(); }
  });

  // ---------- экспорт ----------
  async function render() {
    if (!P.tracks.some((x) => x.clips.length)) throw new Error(t('ed_no_clips'));
    const end = projectEnd();
    if (end > 900) throw new Error(t('ed_too_long'));
    getCtx();
    const OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    const len = Math.ceil((end + 0.05) * SR);
    const oc = new OAC(2, len, SR);
    schedule(oc, oc.destination, 0, 0, null);
    const buf = await oc.startRendering();
    const ch = [new Float32Array(buf.getChannelData(0)), new Float32Array(buf.getChannelData(1))];
    let peak = 0;
    ch.forEach((x) => { for (let i = 0; i < x.length; i++) { const v = x[i] < 0 ? -x[i] : x[i]; if (v > peak) peak = v; } });
    if ($('ed-norm').checked && peak > 0.98) {
      const k = 0.98 / peak;
      ch.forEach((x) => { for (let i = 0; i < x.length; i++) x[i] *= k; });
    }
    return { ch, peak };
  }
  async function exportBlob(kind) {
    say('ed-estatus', t('ed_rendering'));
    await tick();
    const r = await render();
    const fmtSel = $('ed-fmt').value;
    say('ed-estatus', t('ed_encoding'));
    await tick();
    const blob = fmtSel === 'wav' ? Out.encodeWav(r.ch, SR) : await Out.encodeMp3(r.ch, SR, (f) => say('ed-estatus', t('ed_encoding') + ' ' + Math.round(f * 100) + '%'));
    say('ed-estatus', t('ed_exported', r.peak > 0 ? (20 * Math.log10(r.peak)).toFixed(1) : '−∞'), 'ok');
    return { blob, ext: fmtSel };
  }
  async function exportRun(kind) {
    if (busy) return;
    busy = true; updateBar();
    try {
      pause();
      const { blob, ext } = await exportBlob(kind);
      const name = 'mashup.' + ext;
      if (kind === 'download') {
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob); a.download = name;
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(() => URL.revokeObjectURL(a.href), 60000);
      } else {
        const file = new File([blob], name, { type: blob.type });
        const dt = new DataTransfer(); dt.items.add(file);
        const inp = $('up-file'); inp.files = dt.files;
        inp.dispatchEvent(new Event('change', { bubbles: true }));
        location.hash = '#upload';
      }
    } catch (e) { say('ed-estatus', e && e.message ? e.message : String(e), 'bad'); }
    busy = false; updateBar();
  }
  $('ed-save').addEventListener('click', () => exportRun('download'));
  $('ed-to-upload').addEventListener('click', () => exportRun('upload'));

  // тестовый доступ (для проверок)
  self.MashaperEditor = { P, addFiles, split, draw, play, pause, undo, redo, exportBlob, setPps: (v) => { pps = v; } };

  renderHeads(); updatePanels(); updateBar();
  if (I18n.apply) I18n.apply();
})();
