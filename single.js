/* Мэшапер: подгонка одного файла под известные тональность и BPM. */
(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const t = function () { return I18n.t.apply(null, arguments); };
  const A = self.MashaperAnalysis, Dsp = self.MashaperDsp;
  const tick = () => new Promise((r) => setTimeout(r, 0));

  I18n.extend({
    ru: {
      mode_two: 'Две песни', mode_one: 'Один файл',
      one_lead: 'Знаете, на какую тональность и BPM нужно подогнать? Загрузите один файл и укажите их. Можно указать что-то одно.',
      one_skey: 'Тональность файла', one_scents: 'Строй файла, центы', one_sbpm: 'BPM файла',
      one_target: 'Нужно подогнать до', one_tkey: 'Тональность', one_tcents: 'Строй, центы', one_tbpm: 'BPM',
      one_auto: 'Определить по звуку', one_none: 'Без тональности', one_keep: 'Не менять',
      one_found: (k, c, b) => 'Найдено: ' + k + (c ? ', строй ' + (c > 0 ? '+' : '') + c : '') + ', ' + b + '.',
      one_keyless: 'без тональности', one_nobpm: 'BPM не определён',
      one_nothing: 'Укажите тональность и/или BPM, до которых нужно подогнать.',
      one_src_keyless: 'У файла нет тональности (или она не определена). Выберите её вручную в «Тональность файла».',
      one_mismatch: (a, b) => 'Ошибка: у файла ' + a + ', а нужная тональность ' + b + '. Мажор и минор не смешиваются.',
      one_no_src_bpm: 'Не удалось определить BPM файла. Введите его вручную.',
      one_bad_bpm: 'BPM должен быть числом от 30 до 300.',
      one_key_note: (a, b, s) => 'Тональность: ' + a + ' → ' + b + ' (' + s + ').',
      one_key_same: (k) => 'Тональность уже совпадает (' + k + '), питч не меняю.',
      one_key_rel: (a, b) => 'Минор и мажор совмещаются: ' + a + ' и ' + b + ' — одни и те же ноты, питч не меняю.',
      one_bpm_note: (a, b, p, dir) => 'BPM: ' + a + ' → ' + b + ' (' + dir + ' на ' + p + '%).',
      one_bpm_same: (b) => 'Темп уже совпадает (' + b + ' BPM), темп не меняю.',
      one_faster: 'быстрее', one_slower: 'медленнее',
      one_over: (s, lim) => 'Внимание: файл нужно сдвинуть на ' + s + ', это больше вашей границы ±' + lim + '. Звук может исказиться. Всё равно подогнать?',
      one_out: 'Результат', one_loading: 'Анализирую…',
    },
    en: {
      mode_two: 'Two songs', mode_one: 'One file',
      one_lead: 'Know the key and BPM you need? Upload one file and enter them. You can set just one of the two.',
      one_skey: 'Key of the file', one_scents: 'Tuning of the file, cents', one_sbpm: 'BPM of the file',
      one_target: 'Match it to', one_tkey: 'Key', one_tcents: 'Tuning, cents', one_tbpm: 'BPM',
      one_auto: 'Detect by sound', one_none: 'Keyless', one_keep: 'Keep',
      one_found: (k, c, b) => 'Found: ' + k + (c ? ', tuning ' + (c > 0 ? '+' : '') + c : '') + ', ' + b + '.',
      one_keyless: 'keyless', one_nobpm: 'BPM not found',
      one_nothing: 'Set a key and/or BPM to match the file to.',
      one_src_keyless: 'The file has no key (or it was not detected). Pick it manually in “Key of the file”.',
      one_mismatch: (a, b) => 'Error: the file is ' + a + ' but the target key is ' + b + '. Major and minor are not mixed.',
      one_no_src_bpm: 'Could not detect the BPM of the file. Enter it manually.',
      one_bad_bpm: 'BPM must be a number from 30 to 300.',
      one_key_note: (a, b, s) => 'Key: ' + a + ' → ' + b + ' (' + s + ').',
      one_key_same: (k) => 'The key already matches (' + k + '), leaving the pitch as is.',
      one_key_rel: (a, b) => 'Minor and major go together: ' + a + ' and ' + b + ' share the same notes, leaving the pitch as is.',
      one_bpm_note: (a, b, p, dir) => 'BPM: ' + a + ' → ' + b + ' (' + dir + ' by ' + p + '%).',
      one_bpm_same: (b) => 'The tempo already matches (' + b + ' BPM), leaving it as is.',
      one_faster: 'faster', one_slower: 'slower',
      one_over: (s, lim) => 'Warning: the file needs to move by ' + s + ', which is beyond your limit of ±' + lim + '. The sound may get distorted. Match anyway?',
      one_out: 'Result', one_loading: 'Analyzing…',
    },
  });

  // ---------- переключатель режимов ----------
  function setMode(one) {
    $('mode-one').hidden = !one; $('mode-two').hidden = one;
    $('mode-btn-one').setAttribute('aria-pressed', String(one));
    $('mode-btn-two').setAttribute('aria-pressed', String(!one));
    try { localStorage.setItem('mashaper.mode', one ? 'one' : 'two'); } catch (e) { /* ок */ }
  }
  $('mode-btn-one').addEventListener('click', () => setMode(true));
  $('mode-btn-two').addEventListener('click', () => setMode(false));
  try { if (localStorage.getItem('mashaper.mode') === 'one') setMode(true); } catch (e) { /* ок */ }

  // ---------- выбор тональности ----------
  function fillKeys(sel, first) {
    sel.innerHTML = '';
    first.forEach(([v, key]) => { const o = document.createElement('option'); o.value = v; o.setAttribute('data-i18n', key); o.textContent = t(key); sel.appendChild(o); });
    ['major', 'minor'].forEach((mode) => {
      for (let i = 0; i < 12; i++) {
        const o = document.createElement('option');
        o.value = i + '-' + mode; o.textContent = A.keyName({ tonic: i, mode });
        sel.appendChild(o);
      }
    });
  }
  fillKeys($('skey-one'), [['auto', 'one_auto'], ['none', 'one_none']]);
  fillKeys($('tkey-one'), [['', 'one_keep']]);
  const parseKey = (v) => { const [a, m] = v.split('-'); return { tonic: +a, mode: m }; };
  const num = (s) => parseFloat(String(s).trim().replace(',', '.'));

  // ---------- загрузка и анализ ----------
  let song = null, token = 0, busy = false;
  const status = (msg, cls) => { const el = $('status-one'); el.textContent = msg || ''; el.className = 'status' + (cls ? ' ' + cls : ''); };
  function showErr(msg) { const e = $('err-one'); e.textContent = msg || ''; e.hidden = !msg; }

  async function decode(file) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) throw new Error(t('no_audio'));
    const c = new AC();
    try {
      const data = await file.arrayBuffer();
      const buf = await new Promise((res, rej) => { const p = c.decodeAudioData(data, res, rej); if (p && p.catch) p.catch(rej); });
      const ch = [];
      for (let i = 0; i < Math.min(2, buf.numberOfChannels); i++) ch.push(new Float32Array(buf.getChannelData(i)));
      return { channels: ch, sampleRate: buf.sampleRate };
    } finally { try { c.close(); } catch (e) { /* ок */ } }
  }
  function foundText() {
    if (!song) return '';
    const r = A.resolveKey({ key: song.key, keyOverride: 'auto' }, +$('key-threshold').value, false);
    const k = r.keyless ? t('one_keyless') : A.keyName(song.key);
    const c = A.songCents({ key: song.key });
    const b = song.bpm && song.bpm.bpm > 0 ? +song.bpm.bpm.toFixed(3) + ' BPM' : t('one_nobpm');
    return t('one_found', k, c, b);
  }
  $('file-one').addEventListener('change', async () => {
    const file = $('file-one').files[0];
    const my = ++token;
    song = null; $('fields-one').hidden = true; showErr('');
    $('name-one').removeAttribute('data-i18n');
    $('name-one').textContent = file ? file.name : t('pick');
    $('name-one').parentElement.classList.toggle('has-file', !!file);
    if (!file) { $('name-one').setAttribute('data-i18n', 'pick'); status(''); return; }
    try {
      status(t('reading'));
      const audio = await decode(file);
      if (my !== token) return;
      if (audio.channels[0].length < audio.sampleRate * 8) throw new Error(t('too_short'));
      status(t('analyzing'));
      await tick(); await tick();
      const mono = A.toMono(audio.channels, audio.sampleRate);
      const ak = A.analyzeKey(mono);
      await tick();
      const at = A.analyzeTempo(mono);
      if (my !== token) return;
      song = { name: file.name, channels: audio.channels, sampleRate: audio.sampleRate, key: ak.key, bpm: at.bpm };
      $('skey-one').value = 'auto'; $('scents-one').value = '';
      $('sbpm-one').value = at.bpm && at.bpm.bpm > 0 ? at.bpm.bpm.toFixed(3) : '';
      $('found-one').textContent = foundText();
      $('plan-one').textContent = ''; $('out-one').textContent = '';
      $('fields-one').hidden = false;
      status(t('done_len', Math.floor(audio.channels[0].length / audio.sampleRate / 60) + ':' + String(Math.round(audio.channels[0].length / audio.sampleRate % 60)).padStart(2, '0')), 'ok');
    } catch (err) {
      if (my !== token) return;
      status(err && err.message && !/decode/i.test(err.message) ? err.message : t('decode_fail'), 'bad');
    }
  });

  // ---------- расчёт и обработка ----------
  function setProg(label, f) { $('prog-one').hidden = false; $('proglab-one').textContent = label; $('progbar-one').value = f; }

  function makePlan() {
    const out = { notes: [], semis: 0, factor: 1, targetBpm: 0 };
    const tk = $('tkey-one').value, tbRaw = $('tbpm-one').value.trim();
    if (!tk && !tbRaw) return { error: t('one_nothing') };
    if (tk) {
      const target = parseKey(tk);
      const sv = $('skey-one').value;
      let src;
      if (sv === 'auto') {
        const r = A.resolveKey({ key: song.key, keyOverride: 'auto' }, +$('key-threshold').value, false);
        if (r.keyless) return { error: t('one_src_keyless') };
        src = { tonic: r.tonic, mode: r.mode };
      } else if (sv === 'none') return { error: t('one_src_keyless') };
      else src = parseKey(sv);
      const cs = $('scents-one').value.trim(), ct = $('tcents-one').value.trim();
      const sc = cs !== '' && isFinite(num(cs)) ? clampC(num(cs)) : (sv === 'auto' ? A.songCents({ key: song.key }) : 0);
      const tcc = ct !== '' && isFinite(num(ct)) ? clampC(num(ct)) : 0;
      const mixed = src.mode !== target.mode;
      const tTon = A.alignTonic(src, target);
      let d = (((tTon - src.tonic) % 12) + 12) % 12;
      if (d > 6) d -= 12;
      let dc = tcc - sc;
      if (Math.abs(dc) < 5) dc = 0;
      let total = d + dc / 100;
      if (total > 6) total -= 12; else if (total < -6) total += 12;
      total = Math.round(total * 100) / 100;
      out.semis = total;
      const tName = mixed ? A.keyName({ tonic: tTon, mode: src.mode }) + (I18n.lang === 'en' ? ' (relative key of ' : ' (относительная к ') + A.keyName(target) + ')' : A.keyName(target);
      out.notes.push(total === 0 ? t(mixed ? 'one_key_rel' : 'one_key_same', mixed ? A.keyName(src) : A.keyName(target), A.keyName(target))
        : t('one_key_note', A.keyName(src), tName, A.semis(total, I18n.lang)));
    }
    if (tbRaw) {
      const tb = num(tbRaw);
      if (!(tb >= 30 && tb <= 300)) return { error: t('one_bad_bpm') };
      const sb = num($('sbpm-one').value);
      if (!(sb > 0)) return { error: t('one_no_src_bpm') };
      const k = Math.round(Math.log2(tb / sb));
      const target = tb / Math.pow(2, k);
      let f = target / sb;
      if (Math.abs(f - 1) < 0.0005) f = 1;
      out.factor = f; out.targetBpm = target;
      out.notes.push(f === 1 ? t('one_bpm_same', +sb.toFixed(3))
        : t('one_bpm_note', +sb.toFixed(3), +target.toFixed(3), (Math.abs(f - 1) * 100).toFixed(2), f > 1 ? t('one_faster') : t('one_slower')));
    }
    return out;
  }
  const clampC = (v) => Math.max(-50, Math.min(50, Math.round(v)));

  async function process(pl) {
    busy = true; $('run-one').disabled = true;
    const ul = $('plan-one'); ul.textContent = '';
    pl.notes.forEach((n) => { const li = document.createElement('li'); li.textContent = n; ul.appendChild(li); });
    $('out-one').textContent = '';
    try {
      let ch = song.channels;
      if (pl.semis !== 0) ch = await Dsp.pitchShift(ch, pl.semis, (f) => setProg(t('prog_pitch'), f));
      if (pl.factor !== 1) ch = await Dsp.timeStretch(ch, pl.factor, (f) => setProg(t('prog_tempo'), f));
      setProg(t('prog_files'), 1);
      await tick();
      const sign = pl.semis > 0 ? '+' : '';
      const suffix = (pl.semis !== 0 ? '_' + sign + (+pl.semis.toFixed(2)) + 'st' : '') + (pl.factor !== 1 ? '_' + (+pl.targetBpm.toFixed(1)) + 'bpm' : '');
      self.MashaperAddOutput(t('one_out'), pl.notes.join(' '), song.name.replace(/\.[^.]+$/, '') + suffix, ch, song.sampleRate, $('out-one'));
    } catch (err) {
      showErr(t('process_fail', err && err.message ? err.message : t('unknown_err')));
    }
    $('prog-one').hidden = true;
    busy = false; $('run-one').disabled = false;
  }
  $('run-one').addEventListener('click', () => {
    if (!song || busy) return;
    showErr('');
    const pl = makePlan();
    if (pl.error) { showErr(pl.error); return; }
    const lim = +$('pitch-limit').value;
    if (pl.semis !== 0 && lim > 0 && Math.abs(pl.semis) > lim) {
      if (!window.confirm(t('one_over', A.semis(pl.semis, I18n.lang), lim))) return;
    }
    process(pl);
  });
  window.addEventListener('langchange', () => { if (song) $('found-one').textContent = foundText(); });
  if (I18n.apply) I18n.apply();
})();
