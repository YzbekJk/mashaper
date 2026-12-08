/* Мэшапер: библиотека мэшапов, собранных в редакторе. Хранится в браузере (IndexedDB). */
(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const t = function () { return I18n.t.apply(null, arguments); };

  I18n.extend({
    ru: {
      tab_library: 'Библиотека', lib_title: 'Библиотека', lib_hint: 'Здесь мэшапы, которые вы собрали в редакторе. Они хранятся только в этом браузере: если очистить данные сайта, они пропадут, поэтому важное лучше скачать.',
      lib_empty: 'Пока пусто. Соберите мэшап в редакторе и нажмите «Экспорт»: он появится здесь.',
      lib_tracks: 'все дорожки', lib_edit: 'Изменить', lib_edit_fail: 'Редактор не загрузился, обновите страницу.', lib_dl: 'Скачать', lib_up: 'В «Загрузить мешап»', lib_rename: 'Переименовать', lib_del: 'Удалить', lib_save: 'Сохранить', lib_cancel: 'Отмена',
      lib_del_ask: (n) => 'Удалить «' + n + '» из библиотеки?', lib_no_idb: 'Хранилище недоступно (приватный режим?): мэшапы живут только до закрытия страницы.',
      lib_meta: (d, dur, extra, size) => d + ' · ' + dur + (extra ? ' · ' + extra : '') + ' · ' + size,
      lib_from: (n) => 'Из: ' + n, lib_untitled: 'Мэшап',
    },
    en: {
      tab_library: 'Library', lib_title: 'Library', lib_hint: 'Mashups you built in the editor. They are stored in this browser only: clearing site data removes them, so download the important ones.',
      lib_empty: 'Nothing here yet. Build a mashup in the editor and press “Export”: it will show up here.',
      lib_tracks: 'all tracks', lib_edit: 'Edit', lib_edit_fail: 'The editor did not load, refresh the page.', lib_dl: 'Download', lib_up: 'To “Upload a mashup”', lib_rename: 'Rename', lib_del: 'Delete', lib_save: 'Save', lib_cancel: 'Cancel',
      lib_del_ask: (n) => 'Delete “' + n + '” from the library?', lib_no_idb: 'Storage is unavailable (private mode?): mashups only live until the page is closed.',
      lib_meta: (d, dur, extra, size) => d + ' · ' + dur + (extra ? ' · ' + extra : '') + ' · ' + size,
      lib_from: (n) => 'From: ' + n, lib_untitled: 'Mashup',
    },
  });

  // ---------- автоназвание ----------
  const JUNK = /^(\d{2,3}([.,]\d+)?|\d{2,3}bpm|bpm|вокал|вокалы|vocals?|vox|acapp?ella|акапелла|инструментал|instrumental|inst|instr|stems?|минус|beat|bass|drums?|other|mix|master|final|v\d+|minor|major|минор|мажор|[a-g][#b♯♭]?(m|min|maj|minor|major))$/i;
  function cleanName(raw) {
    let s = String(raw || '').replace(/\.[^.]+$/, '');
    s = s.replace(/[\(\[][^\)\]]*[\)\]]/g, ' ').replace(/[_]+/g, ' ').replace(/\s+/g, ' ').trim();
    const words = s.split(' ').filter(Boolean);
    const out = [];
    for (let i = 0; i < words.length; i++) {
      const w = words[i].replace(/^[-–—,.]+|[-–—,.]+$/g, '');
      if (!w) { if (out.length) out.push(words[i]); continue; }
      const nextW = (words[i + 1] || '');
      const keyLetter = /^[a-g][#b♯♭]?$/i.test(w) && /^(minor|major|min|maj|минор|мажор)$/i.test(nextW);
      if (JUNK.test(w) || keyLetter) { if (out.length) break; else continue; }
      out.push(words[i]);
    }
    let r = out.join(' ').replace(/\s*[-–—,.]+$/, '').trim();
    if (!r) r = s || t('lib_untitled');
    return r;
  }
  function titleFor(names) {
    const seen = new Set(), list = [];
    names.forEach((n) => { const c = cleanName(n); const k = c.toLowerCase(); if (!seen.has(k)) { seen.add(k); list.push(c); } });
    if (!list.length) return t('lib_untitled');
    return list.length > 4 ? list.slice(0, 4).join(' x ') + ' x …' : list.join(' x ');
  }

  // ---------- хранилище ----------
  let db = null, mem = [], memId = 1, idbOk = true;
  function open() {
    if (db) return Promise.resolve(db);
    return new Promise((resolve) => {
      try {
        const rq = indexedDB.open('mashaper-lib', 1);
        rq.onupgradeneeded = () => rq.result.createObjectStore('mashups', { keyPath: 'id', autoIncrement: true });
        rq.onsuccess = () => { db = rq.result; resolve(db); };
        rq.onerror = () => { idbOk = false; resolve(null); };
        rq.onblocked = () => { idbOk = false; resolve(null); };
      } catch (e) { idbOk = false; resolve(null); }
    });
  }
  const req = (r) => new Promise((res, rej) => { r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
  async function list() {
    const d = await open();
    if (!d) return mem.slice().sort((a, b) => b.created - a.created);
    const all = await req(d.transaction('mashups').objectStore('mashups').getAll());
    return all.sort((a, b) => b.created - a.created);
  }
  async function add(item) {
    item.created = Date.now();
    const d = await open();
    if (!d) { item.id = memId++; mem.push(item); return item.id; }
    try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) { /* ок */ }
    const id = await req(d.transaction('mashups', 'readwrite').objectStore('mashups').add(item));
    return id;
  }
  async function put(item) {
    const d = await open();
    if (!d) { mem = mem.map((x) => (x.id === item.id ? item : x)); return; }
    await req(d.transaction('mashups', 'readwrite').objectStore('mashups').put(item));
  }
  async function remove(id) {
    const d = await open();
    if (!d) { mem = mem.filter((x) => x.id !== id); return; }
    await req(d.transaction('mashups', 'readwrite').objectStore('mashups').delete(id));
  }

  // ---------- вкладка ----------
  const urls = [];
  const fmtDur = (s) => Math.floor(s / 60) + ':' + String(Math.round(s % 60)).padStart(2, '0');
  const fmtSize = (b) => (b > 1048576 ? (b / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(b / 1024)) + ' KB');
  const safeName = (s) => String(s).replace(/[\\/:*?"<>|]+/g, ' ').replace(/\s+/g, ' ').trim() || 'mashup';
  function sendToUpload(item) {
    const dt = new DataTransfer();
    dt.items.add(new File([item.blob], safeName(item.title) + '.' + item.ext, { type: item.blob.type }));
    const inp = $('up-file'); inp.files = dt.files;
    inp.dispatchEvent(new Event('change', { bubbles: true }));
    location.hash = '#upload';
  }
  async function editItem(item) {
    const E = self.MashaperEditor;
    if (!E || !E.openFile) { window.alert(t('lib_edit_fail')); return; }
    location.hash = '#editor';
    if (E.setEditing) E.setEditing({ id: item.id, created: item.created });
    if (item.project && E.openProject) { E.openProject(item.project, item.title); return; }
    await E.openFile(new File([item.blob], safeName(item.title) + '.' + item.ext, { type: item.blob.type }), item.title);
  }
  async function render() {
    urls.splice(0).forEach((u) => URL.revokeObjectURL(u));
    const box = $('lib-list');
    const items = await list();
    box.innerHTML = '';
    $('lib-empty').hidden = items.length > 0;
    $('lib-warn').hidden = idbOk;
    items.forEach((it) => {
      const card = document.createElement('div');
      card.className = 'mcard lib-card';
      const top = document.createElement('div'); top.className = 'lib-top';
      const h = document.createElement('h3'); h.className = 'lib-title'; h.textContent = it.title;
      top.appendChild(h);
      const meta = document.createElement('p'); meta.className = 'when';
      const extra = [it.bpm ? +it.bpm.toFixed(1) + ' BPM' : '', it.key || ''].filter(Boolean).join(' · ');
      meta.textContent = t('lib_meta', new Date(it.created).toLocaleString(I18n.lang === 'en' ? 'en' : 'ru'), fmtDur(it.duration || 0), extra, fmtSize(it.blob.size));
      const from = document.createElement('p'); from.className = 'when'; from.textContent = ((it.sources && it.sources.length) ? t('lib_from', it.sources.join(', ')) : '') + (it.project ? ' · ' + t('lib_tracks') + ' (' + it.project.lanes.length + ')' : '');
      const url = URL.createObjectURL(it.blob); urls.push(url);
      const audio = document.createElement('audio'); audio.controls = true; audio.preload = 'metadata'; audio.src = url;
      const acts = document.createElement('div'); acts.className = 'mcard-actions';
      const dl = document.createElement('a'); dl.className = 'btn small'; dl.href = url; dl.download = safeName(it.title) + '.' + it.ext; dl.textContent = t('lib_dl');
      const ed = document.createElement('button'); ed.type = 'button'; ed.className = 'btn small primary'; ed.textContent = t('lib_edit'); ed.addEventListener('click', () => editItem(it));
      const up = document.createElement('button'); up.type = 'button'; up.className = 'btn small'; up.textContent = t('lib_up'); up.addEventListener('click', () => sendToUpload(it));
      const rn = document.createElement('button'); rn.type = 'button'; rn.className = 'btn small'; rn.textContent = t('lib_rename');
      rn.addEventListener('click', () => {
        const inp = document.createElement('input'); inp.type = 'text'; inp.value = it.title; inp.maxLength = 80; inp.className = 'lib-input';
        const ok = document.createElement('button'); ok.type = 'button'; ok.className = 'btn small'; ok.textContent = t('lib_save');
        const no = document.createElement('button'); no.type = 'button'; no.className = 'btn small'; no.textContent = t('lib_cancel');
        top.replaceChildren(inp, ok, no); inp.focus(); inp.select();
        const save = async () => { const v = inp.value.trim(); if (v) { it.title = v; await put(it); } render(); };
        ok.addEventListener('click', save); no.addEventListener('click', render);
        inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') save(); else if (e.key === 'Escape') render(); });
      });
      const del = document.createElement('button'); del.type = 'button'; del.className = 'btn small danger'; del.textContent = t('lib_del');
      del.addEventListener('click', async () => { if (window.confirm(t('lib_del_ask', it.title))) { await remove(it.id); render(); } });
      acts.append(ed, dl, up, rn, del);
      card.append(top, meta, from, audio, acts);
      box.appendChild(card);
    });
  }
  window.addEventListener('tabshow', (e) => { if (e.detail === 'library') render(); });
  window.addEventListener('langchange', () => { if (!$('tab-library').hidden) render(); });

  self.MashaperLibrary = { cleanName, titleFor, put, add, list, remove, safeName, render };
  if (I18n.apply) I18n.apply();
})();
