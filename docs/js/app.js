/* Private Pilot flashcards: app shell, storage, sync and views. */
(() => {
  'use strict';
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const MIN = 60000;

  /* ---------------- content ---------------- */
  const DATA = window.PPF_DATA || { units: [], version: '0' };
  const UNITS = DATA.units;
  const CARDS = [];
  const BYID = new Map();
  UNITS.forEach((u, ui) => u.cards.forEach((c, ci) => { c.u = u; c.ord = ui * 10000 + ci; CARDS.push(c); BYID.set(c.id, c); }));

  /* ---------------- icons ---------------- */
  const I = {
    x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    more: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="2.2"/><circle cx="12" cy="12" r="2.2"/><circle cx="19" cy="12" r="2.2"/></svg>',
    undo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 14L4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/></svg>',
    plane: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 1.6c.9 0 1.5.8 1.5 1.8v5.4l8 4.9v2.2l-8-2.4v5.1l2.3 1.7v1.6L12 21.1l-3.8 1.1v-1.6l2.3-1.7v-5.1l-8 2.4v-2.2l8-4.9V3.4c0-1 .6-1.8 1.5-1.8z"/></svg>',
    play: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 4.5v15l12.5-7.5z"/></svg>',
    hold: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="5" width="4.2" height="14" rx="1.3"/><rect x="13.8" y="5" width="4.2" height="14" rx="1.3"/></svg>',
    zoom: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M4 9V4h5M20 15v5h-5M15 4h5v5M9 20H4v-5"/></svg>',
    plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
    minus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M5 12h14"/></svg>',
    bury: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 12h18M6 16h12M9 20h6M12 3v6M9 6l3 3 3-3"/></svg>',
    pause: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M10 9v6M14 9v6"/></svg>',
    info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/></svg>',
    book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 21V5"/></svg>',
    ext: '<svg class="ext" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>',
    next: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>',
    back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>',
    ok: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l5 5L19.5 7"/></svg>',
    tip: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 17.5c0-2.5-3.5-4-3.5-8a6.5 6.5 0 0 1 13 0c0 4-3.5 5.5-3.5 8z"/><path d="M10 21h4"/></svg>',
    warn: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3.5L22 20.5H2z"/><path d="M12 10v5M12 17.7v.1"/></svg>',
    lamp: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4.5" fill="currentColor"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/></svg>',
    talk: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5h16v11h-8l-5 4v-4H4z"/><path d="M8 9h8M8 12h5"/></svg>',
  };

  /* ---------------- local storage ---------------- */
  const LS = 'ppf1.';
  const lsGet = k => { try { return JSON.parse(localStorage.getItem(LS + k) || 'null'); } catch (e) { return null; } };
  const lsSet = (k, v) => { try { localStorage.setItem(LS + k, JSON.stringify(v)); return true; } catch (e) { return false; } };
  const store = { cards: lsGet('cards') || {}, days: lsGet('days') || {}, prefs: lsGet('prefs') || {} };
  const P = () => Object.assign({}, Sched.DEFAULTS, store.prefs);
  let saveT = 0;
  function saveLocal() {
    clearTimeout(saveT);
    saveT = setTimeout(() => { lsSet('cards', store.cards); lsSet('days', store.days); lsSet('prefs', store.prefs); }, 120);
  }
  addEventListener('pagehide', () => { lsSet('cards', store.cards); lsSet('days', store.days); lsSet('prefs', store.prefs); Remote.flushNow(); });
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') { lsSet('cards', store.cards); lsSet('days', store.days); Remote.flushNow(); Radio.pause(); } else refresh(); });

  const today = (now = Date.now()) => Sched.dayNum(now, P().rollover);
  const todayKey = (now = Date.now()) => Sched.dayKey(today(now));
  const dayStats = (key = todayKey()) => store.days[key] || { n: 0, r: 0, l: 0, a: 0, ok: 0, t: 0, c: 0 };
  const unitOff = id => !!(store.prefs.off && store.prefs.off[id]);
  function extraNew() { const e = store.prefs.extraNew; return e && e.day === todayKey() ? e.n : 0; }

  /* ---------------- sync with the Claude account (artifact db) ---------------- */
  const Remote = {
    db: null, base: '', live: false, exists: new Set(), remoteMod: {}, pend: {}, busy: {}, timer: 0, status: 'local',
    async init() {
      const C = window.claude;
      if (!C || typeof C.use !== 'function') return;
      let db = null, user = null;
      try { [db, user] = await Promise.all([C.use('db'), C.use('user')]); } catch (e) { return; }
      if (!db || !user) return;
      let uid = null;
      try { uid = await user.id(); } catch (e) { uid = null; }
      if (!uid) return;
      this.db = db; this.base = 'data/users/' + uid;
      this.setStatus('syncing');
      const loadTimer = setTimeout(() => { if (!this.live) this.setStatus('waiting'); }, 10000);
      try {
        db.collection(this.base).onSnapshot(snap => {
          const changed = this.merge(snap);
          if (!snap.metadata.fromCache && !this.live) {
            this.live = true; clearTimeout(loadTimer);
            this.pushNewer();
            this.setStatus('synced');
          }
          if (changed) { saveLocal(); refresh(); }
        }, err => { clearTimeout(loadTimer); this.setStatus('local'); });
      } catch (e) { this.setStatus('local'); }
    },
    merge(snap) {
      let changed = false;
      for (const doc of snap.docs) {
        const data = doc.data() || {};
        this.exists.add(doc.id);
        if (/^u\d+$/.test(doc.id) && data.cards) {
          for (const [id, st] of Object.entries(data.cards)) {
            if (!BYID.has(id) || !st) continue;
            this.remoteMod[id] = st.mod || 0;
            const loc = store.cards[id];
            if (!loc || (st.mod || 0) > (loc.mod || 0)) { store.cards[id] = Object.assign({}, st); changed = true; }
          }
        } else if (doc.id === 'days' && data.d) {
          for (const [k, v] of Object.entries(data.d)) {
            const loc = store.days[k];
            if (v && (!loc || (v.c || 0) > (loc.c || 0))) { store.days[k] = Object.assign({}, v); changed = true; }
          }
        } else if (doc.id === 'prefs' && data.p && (data.mod || 0) > (store.prefs._mod || 0)) {
          store.prefs = Object.assign({}, data.p, { _mod: data.mod }); changed = true;
        }
      }
      return changed;
    },
    pushNewer() {
      for (const [id, st] of Object.entries(store.cards)) {
        const c = BYID.get(id);
        if (c && (st.mod || 0) > (this.remoteMod[id] || 0)) this.queueCard(c, st, true);
      }
      const days = {};
      for (const [k, v] of Object.entries(store.days)) days[k] = v;
      if (Object.keys(days).length) (this.pend.days = this.pend.days || {}, Object.assign(this.pend.days, days));
      if (store.prefs._mod) this.pend.prefs = true;
      this.kick(400);
    },
    queueCard(c, st, quiet) { const k = c.u.id; (this.pend[k] = this.pend[k] || {})[c.id] = Object.assign({}, st); if (!quiet) this.kick(); },
    queueDay(key, d) { (this.pend.days = this.pend.days || {})[key] = Object.assign({}, d); this.kick(); },
    queuePrefs() { this.pend.prefs = true; this.kick(); },
    kick(ms) { clearTimeout(this.timer); this.timer = setTimeout(() => this.flushNow(), ms || 1500); },
    flushNow() { if (!this.db || !this.live) return; for (const k of Object.keys(this.pend)) this.write(k); },
    async write(docId) {
      if (this.busy[docId] || !this.pend[docId]) return;
      const batch = this.pend[docId]; delete this.pend[docId];
      this.busy[docId] = true;
      const ref = this.db.doc(this.base + '/' + docId);
      try {
        if (docId === 'prefs') {
          const p = Object.assign({}, store.prefs); const mod = p._mod || Date.now(); delete p._mod;
          await ref.set({ p, mod });
          this.exists.add(docId);
        } else {
          const field = docId === 'days' ? 'd' : 'cards';
          if (this.exists.has(docId)) await ref.update({ [field]: batch });
          else { await ref.set({ [field]: batch }); this.exists.add(docId); }
          if (field === 'cards') for (const [id, st] of Object.entries(batch)) this.remoteMod[id] = st.mod || 0;
        }
        this.setStatus('synced');
      } catch (e) {
        if (docId !== 'prefs') this.pend[docId] = Object.assign(batch, this.pend[docId] || {});
        else this.pend.prefs = true;
        if (e && e.code === 'quota_exceeded') toast('Your progress could not be saved online: storage is full.');
        this.setStatus(e && (e.code === 'revoked' || e.code === 'not_granted') ? 'local' : 'retry');
        if (!(e && (e.code === 'revoked' || e.code === 'not_granted'))) setTimeout(() => this.write(docId), 15000);
      } finally {
        this.busy[docId] = false;
        if (this.pend[docId] && this.status !== 'retry') setTimeout(() => this.write(docId), 250);
      }
    },
    async replaceAll() {
      if (!this.db || !this.live) return;
      const byUnit = {};
      for (const u of UNITS) byUnit[u.id] = {};
      for (const [id, st] of Object.entries(store.cards)) { const c = BYID.get(id); if (c) byUnit[c.u.id][id] = st; }
      for (const u of UNITS) {
        if (!this.exists.has(u.id) && !Object.keys(byUnit[u.id]).length) continue;
        try { await this.db.doc(this.base + '/' + u.id).set({ cards: byUnit[u.id] }); this.exists.add(u.id); } catch (e) { /* retried by next answer */ }
      }
      try { await this.db.doc(this.base + '/days').set({ d: store.days }); this.exists.add('days'); } catch (e) { }
      this.queuePrefs();
    },
    setStatus(s) { this.status = s; const el = $('#syncState'); if (el) el.textContent = syncText(); },
  };
  function syncText() {
    return {
      local: lsOK ? 'Saved on this device.' : 'Progress is kept until you close this page (storage is blocked here).',
      syncing: 'Connecting to your Claude account…', waiting: 'Still connecting to your Claude account. Your answers are kept and will sync.',
      synced: 'Synced to your Claude account, so it follows you between devices.', retry: 'Offline right now. Answers are kept and will sync when the connection is back.',
    }[Remote.status] || '';
  }
  const lsOK = lsSet('probe', 1);

  /* ---------------- queues ---------------- */
  function scopeCards(scope) {
    return scope === 'all' ? CARDS.filter(c => !unitOff(c.u.id)) : CARDS.filter(c => c.u.id === scope);
  }
  function queues(scope, now = Date.now()) {
    const cfg = P(), t = Sched.dayNum(now, cfg.rollover), d = dayStats(Sched.dayKey(t));
    const learn = [], rev = [], fresh = [];
    for (const c of scopeCards(scope)) {
      const s = store.cards[c.id];
      if (s && (s.susp || s.bury === t)) continue;
      if (!s || !s.q) fresh.push(c);
      else if (s.q === 1 || s.q === 3) learn.push(c);
      else if (s.due <= t) rev.push(c);
    }
    learn.sort((a, b) => store.cards[a.id].due - store.cards[b.id].due);
    rev.sort((a, b) => (store.cards[a.id].due - store.cards[b.id].due) || (Sched.seeded(a.id + t) - Sched.seeded(b.id + t)));
    if (cfg.newOrder === 'random') fresh.sort((a, b) => Sched.seeded(a.id + 'n') - Sched.seeded(b.id + 'n'));
    const newLeft = Math.max(0, cfg.newPerDay + extraNew() - (d.n || 0));
    const revLeft = Math.max(0, cfg.revPerDay - (d.r || 0));
    const eod = Sched.dayStartMs(t + 1, cfg.rollover);
    return {
      learnNow: learn.filter(c => store.cards[c.id].due <= now),
      learnAhead: learn.filter(c => store.cards[c.id].due <= now + cfg.learnAhead * MIN),
      learnToday: learn.filter(c => store.cards[c.id].due < eod),
      learnLater: learn.filter(c => store.cards[c.id].due < eod && store.cards[c.id].due > now + cfg.learnAhead * MIN),
      rev: rev.slice(0, revLeft), fresh: fresh.slice(0, newLeft), unseen: fresh.length, revAll: rev.length,
    };
  }
  function counts(scope) { const q = queues(scope); return { n: q.fresh.length, l: q.learnToday.length, d: q.rev.length }; }

  /* ---------------- text and figures ---------------- */
  function md(s) {
    if (!s) return '';
    const lines = esc(s).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').split('\n');
    let out = '', list = false;
    for (const ln of lines) {
      const m = ln.match(/^\s*[-•]\s+(.*)$/);
      if (m) { if (!list) { out += '<ul>'; list = true; } out += '<li>' + m[1] + '</li>'; continue; }
      if (list) { out += '</ul>'; list = false; } else if (out) out += '<br>';
      out += ln;
    }
    return list ? out + '</ul>' : out;
  }
  // Pictures for each side. When the answer shows and the back has a labeled copy of a front
  // drawing ("svg:... lab=1"), the labels appear on that drawing in place instead of a second copy.
  function sides(c, revealed) {
    const b = revealed ? (c.b || []).slice() : [];
    const f = (c.f || []).map(x => {
      const i = revealed && x.startsWith('svg:') ? b.indexOf(x + ' lab=1') : -1;
      return i < 0 ? x : b.splice(i, 1)[0];
    });
    return { f, b };
  }
  // cap is an optional caption (HTML). FAA figures always name their source.
  function figHTML(spec, cap) {
    spec = String(spec || '').trim();
    const fig = (pic, text) => `<figure class="fig" data-fig="${esc(spec)}">${pic}${text ? `<figcaption>${text}</figcaption>` : ''}<span class="zoom">${I.zoom}</span></figure>`;
    if (spec.startsWith('svg:')) return fig(Figs.render(spec.slice(4)), cap);
    if (spec.startsWith('faa:')) {
      const id = spec.slice(4);
      // faa:3-1 is a Pilot's Handbook of Aeronautical Knowledge figure, faa:afh-3-1 one from the Airplane Flying
      // Handbook, faa:aim-4-3-1 one from the Aeronautical Information Manual
      const [, pre, num] = id.match(/^(afh-|aim-)?(.*)$/);
      const book = { 'afh-': 'Airplane Flying Handbook', 'aim-': 'Aeronautical Information Manual' }[pre] || "Pilot's Handbook of Aeronautical Knowledge";
      const from = `FAA ${book}, <span class="nw">figure ${esc(num)}</span>`;
      return fig(`<img src="img/faa/${esc(id)}.webp" alt="FAA ${book} figure ${esc(num)}" loading="lazy" decoding="async">`, cap ? `${cap}<small>${from}</small>` : from);
    }
    return '';
  }

  /* ---------------- the radio broadcast on the back of a METAR card ---------------- */
  // A recording made by tools/atis_audio.py: an ATIS, or the ASOS of an airport without a tower.
  // c.s = { k: 'ATIS' or 'ASOS', at: airport, p: sentences, c: when each starts (s), au: file, d: length }
  const clock = sec => { sec = Math.max(0, Math.round(sec || 0)); return Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0'); };
  function radioHTML(s) {
    if (!s) return '';
    const name = esc(s.at + ' ' + s.k);
    return `<div class="radio" data-au="${esc(s.au)}" data-d="${s.d}">
      <div class="rtop"><button class="rplay" type="button" aria-label="Play the ${name}">${I.play}</button>
      <div class="rmeta"><b>${name}</b><span>How it sounds on the radio</span></div><span class="rtime">${clock(s.d)}</span></div>
      <div class="rbar"><i></i></div>
      <p class="rtext">${s.p.map((x, i) => `<span class="cue" data-t="${s.c[i]}">${esc(x)}</span>`).join(' ')}</p></div>`;
  }
  // One <audio> element plays every recording. Each one is downloaded when its card's answer shows
  // and played from memory (a blob: address): iPhone Safari plays a file it was handed whole more
  // reliably than one it has to ask for in pieces. If that copy is missing or fails, it plays the
  // file's own address. Tapping a sentence plays from there.
  const Radio = (() => {
    let el = null, box = null, raf = 0;
    const mem = new Map(); // file -> blob: address once downloaded
    function load(url) {
      if (mem.has(url) || !window.fetch || !window.Blob || !URL.createObjectURL) return;
      mem.set(url, '');
      fetch(url).then(r => r.ok ? r.arrayBuffer() : Promise.reject(new Error(String(r.status))))
        .then(b => { mem.set(url, URL.createObjectURL(new Blob([b], { type: 'audio/mpeg' }))); })
        .catch(() => { mem.delete(url); });
    }
    function media() {
      if (el) return el;
      el = document.createElement('audio');
      el.preload = 'auto';
      el.setAttribute('playsinline', '');
      for (const ev of ['play', 'playing', 'pause', 'ended', 'seeked']) el.addEventListener(ev, show);
      el.addEventListener('error', () => {
        if (!box) return;
        if (el.src.startsWith('blob:')) { start(box, 0, true); return; } // the copy in memory failed: try the file itself
        const b = box; stop(); idle(b); toast('This recording could not be played.');
      });
      return el;
    }
    function start(b, at, direct) {
      const a = media(), url = b.dataset.au, copy = !direct && mem.get(url);
      if (box && box !== b) idle(box);
      box = b;
      a.src = copy || url;
      if (at) { if (a.readyState >= 1) a.currentTime = at; else a.addEventListener('loadedmetadata', () => { a.currentTime = at; }, { once: true }); }
      try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { } // play even with the iPhone's silent switch on
      const p = a.play();
      if (p && p.catch) p.catch(e => { if (e && e.name === 'NotAllowedError' && box === b) { idle(b); toast('Tap play again to hear the recording.'); } });
      show();
    }
    function toggle(b) {
      const a = media();
      if (box === b && box.isConnected && a.src && !a.ended) { if (a.paused) a.play().catch(() => { }); else a.pause(); return; }
      start(b, 0);
    }
    function from(cue) {
      const b = cue.closest('.radio'), t = +cue.dataset.t || 0;
      if (box === b && el && el.src && !el.ended) { el.currentTime = t; if (el.paused) el.play().catch(() => { }); }
      else start(b, t);
    }
    function idle(b) {
      b.classList.remove('on');
      b.querySelector('.rbar i').style.transform = 'scaleX(0)';
      b.querySelector('.rtime').textContent = clock(+b.dataset.d);
      for (const c of b.querySelectorAll('.cue.now')) c.classList.remove('now');
      const btn = b.querySelector('.rplay'); delete btn.dataset.on; btn.innerHTML = I.play; btn.setAttribute('aria-label', 'Play the ' + b.querySelector('.rmeta b').textContent);
    }
    function show() {
      cancelAnimationFrame(raf);
      if (!box || !el) return;
      if (!box.isConnected) { // the card was drawn again: follow the same recording, or stop if it is gone
        const again = $$('.radio').find(x => x.dataset.au === box.dataset.au);
        if (!again) { stop(); return; }
        box = again;
      }
      if (el.ended) { idle(box); return; }
      const playing = !el.paused, t = el.currentTime || 0, d = el.duration || +box.dataset.d || 1;
      box.classList.add('on');
      const btn = box.querySelector('.rplay');
      if (btn.dataset.on !== String(playing)) {
        btn.dataset.on = String(playing); btn.innerHTML = playing ? I.hold : I.play;
        btn.setAttribute('aria-label', (playing ? 'Pause' : 'Play') + ' the ' + box.querySelector('.rmeta b').textContent);
      }
      box.querySelector('.rbar i').style.transform = `scaleX(${Math.min(1, t / d).toFixed(4)})`;
      box.querySelector('.rtime').textContent = clock(t);
      let now = null;
      for (const c of box.querySelectorAll('.cue')) if (+c.dataset.t <= t + 0.05) now = c;
      for (const c of box.querySelectorAll('.cue.now')) if (c !== now) c.classList.remove('now');
      if (now && !now.classList.contains('now')) now.classList.add('now');
      if (playing) raf = requestAnimationFrame(show);
    }
    function stop() {
      cancelAnimationFrame(raf);
      const b = box; box = null;
      if (el && !el.paused) el.pause();
      if (b && b.isConnected) idle(b);
    }
    return { load, toggle, from, stop, pause: () => { if (el && !el.paused) el.pause(); } };
  })();
  document.addEventListener('click', e => {
    const b = e.target.closest('.radio .rplay'); if (b) { Radio.toggle(b.closest('.radio')); return; }
    const c = e.target.closest('.radio .cue'); if (c) Radio.from(c);
  });

  /* ---------------- toast, sheets, dialogs ---------------- */
  let toastT = 0;
  function toast(msg) {
    const t = $('#toast'); t.textContent = msg; t.hidden = false;
    clearTimeout(toastT); toastT = setTimeout(() => { t.hidden = true; }, 3200);
  }
  function openSheet(html, onClick) {
    const s = $('#sheet');
    s.innerHTML = `<div class="sheet" role="dialog" aria-modal="true"><div class="grab"></div>${html}</div>`;
    s.hidden = false;
    s.onclick = e => { if (e.target === s) closeSheet(); else if (onClick) onClick(e); };
  }
  function closeSheet() { const s = $('#sheet'); if (s.querySelector('.radio')) Radio.stop(); s.hidden = true; s.innerHTML = ''; }
  function confirmBox(title, text, okLabel, danger) {
    return new Promise(res => {
      const d = $('#dialog');
      d.innerHTML = `<div class="sheet" role="alertdialog" aria-modal="true"><h2>${esc(title)}</h2><p class="muted">${esc(text)}</p>
        <div class="btns"><button class="btn" data-a="no">Cancel</button><button class="btn ${danger ? 'danger' : 'pri'}" data-a="yes">${esc(okLabel)}</button></div></div>`;
      d.hidden = false;
      d.onclick = e => {
        const a = e.target.closest('[data-a]');
        if (e.target === d || a) { d.hidden = true; d.innerHTML = ''; res(!!(a && a.dataset.a === 'yes')); }
      };
      $('[data-a=yes]', d).focus();
    });
  }

  /* ---------------- image viewer ---------------- */
  let zoom = 1;
  function openViewer(spec) {
    const v = $('#viewer');
    const inner = spec.startsWith('faa:') ? `<img src="img/faa/${esc(spec.slice(4))}.webp" alt="FAA figure">` : Figs.render(spec.slice(4));
    v.innerHTML = `<div class="vb"><button class="ib" data-z="-1" aria-label="Zoom out">${I.minus}</button><div style="display:flex;gap:8px"><button class="ib" data-z="1" aria-label="Zoom in">${I.plus}</button><button class="ib" data-close aria-label="Close">${I.x}</button></div></div><div class="pane"><div>${inner}</div></div>`;
    v.hidden = false; zoom = 1; applyZoom();
    v.onclick = e => {
      const z = e.target.closest('[data-z]');
      if (z) { zoom = Math.max(1, Math.min(4, zoom + (+z.dataset.z))); applyZoom(); }
      if (e.target.closest('[data-close]')) closeViewer();
    };
    $('.pane', v).ondblclick = () => { zoom = zoom >= 3 ? 1 : zoom + 1; applyZoom(); };
  }
  function applyZoom() { const d = $('#viewer .pane > div'); if (d) d.style.width = (zoom === 1 ? 'min(100%, 1100px)' : (zoom * 100) + '%'); }
  function closeViewer() { const v = $('#viewer'); v.hidden = true; v.innerHTML = ''; }

  /* ---------------- views ---------------- */
  let view = 'decks';
  // Offline copy (GitHub site): the service worker registration, and whether a new version has taken over.
  const SW = { reg: null, ready: false };
  function fmtDay(iso) {
    const d = new Date(iso || '');
    return isNaN(d) ? '' : d.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
  }
  function verText() {
    if (SW.ready) return 'A new version is ready. Restart the app to use it.';
    const day = fmtDay(DATA.released);
    return ((day ? `Released ${day}. ` : '') + (SW.reg ? 'Updates download by themselves when you open the app online.' : '')).trim();
  }
  function updateReady() {
    SW.ready = true;
    if (view === 'decks') render();
    const st = $('#verState'), b = $('#pUpd');
    if (st) st.textContent = verText();
    if (b) { b.disabled = false; b.textContent = 'Restart to update'; }
  }
  async function checkUpdate() {
    if (SW.ready) { location.reload(); return; }
    const st = $('#verState'), b = $('#pUpd');
    if (!SW.reg || !st || !b) return;
    b.disabled = true; st.textContent = 'Checking for updates…';
    try { await SW.reg.update(); }
    catch (e) { st.textContent = 'Could not check for updates. Are you offline?'; b.disabled = false; return; }
    if (SW.ready) return;
    if (SW.reg.installing || SW.reg.waiting) st.textContent = 'Downloading the new version…';
    else { st.textContent = 'You have the latest version.'; b.disabled = false; }
  }
  // Links to faa.gov. In a home screen app on iPhone they open over the app, with Done to come back.
  const extLink = (u, cls, body, label) => `<a class="${cls}" href="${esc(u)}" target="_blank" rel="noopener"${label ? ` aria-label="${esc(label)}"` : ''}>${body}</a>`;
  const main = () => $('#main');
  // A route is a view name, or atc-<chapter> for a chapter of the ATC guide. Letters, digits and
  // hyphens only: claude.ai drops any other hash from the links it copies.
  const route = () => view + (A.ch ? '-' + A.ch.id : '');
  function setView(v) {
    const [, name, sub] = String(v).match(/^([^-]*)-?(.*)$/), from = view, fromCh = A.ch;
    A.pos[route()] = main().scrollTop;
    view = ['decks', 'browse', 'books', 'atc', 'stats', 'prefs'].includes(name) ? name : 'decks';
    A.ch = (view === 'atc' && CHAPTERS.find(c => c.id === sub)) || null;
    $$('#tabs a').forEach(a => { if (a.dataset.v === view) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    // From another tab, ATC goes back to the chapter you were reading. On the ATC tab itself, it goes to the contents.
    if (view === 'atc') A.last = A.ch;
    $('#tabs [data-v=atc]').href = '#atc' + (view !== 'atc' && A.last ? '-' + A.last.id : '');
    render();
    const resume = view === 'atc' && (A.ch ? from !== 'atc' : fromCh);
    main().scrollTop = (resume && A.pos[route()]) || 0;
  }
  function render() {
    if (view === 'decks') renderDecks();
    else if (view === 'browse') renderBrowse();
    else if (view === 'books') renderBooks();
    else if (view === 'atc') renderATC();
    else if (view === 'stats') renderStats();
    else renderPrefs();
  }
  function refresh() {
    if (!$('#study').hidden) { renderStudyCounts(); return; }
    if (view === 'decks' || view === 'stats') render();
  }

  const heroArt = `<svg class="bgart" viewBox="0 0 420 320" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <g stroke="#fff" stroke-opacity=".07" stroke-width="1">${[40, 100, 160, 220, 280, 340, 400].map(x => `<path d="M${x} 0V320"/>`).join('')}${[50, 110, 170, 230, 290].map(y => `<path d="M0 ${y}H420"/>`).join('')}</g>
    <g stroke="#fff" stroke-opacity=".08">${Array.from({ length: 42 }, (_, i) => `<path d="M${i * 10} 168v6"/>`).join('')}</g>
    <g transform="translate(352 86)" fill="none" stroke="#fff" stroke-opacity=".2">
      <circle r="78"/><circle r="56" stroke-opacity=".12"/>
      ${Array.from({ length: 36 }, (_, i) => `<path d="M0 ${-78}v${i % 3 ? 6 : 13}" transform="rotate(${i * 10})"/>`).join('')}
      <path d="M0 -92l6 14h-12z" fill="#fff" fill-opacity=".25" stroke="none"/>
    </g>
    <path d="M-20 300L150 214L300 178L440 120" stroke="#ff62b6" stroke-opacity=".55" stroke-width="4" fill="none"/>
    <g fill="none" stroke="#ff62b6" stroke-opacity=".6" stroke-width="3"><circle cx="150" cy="214" r="7"/><circle cx="300" cy="178" r="7"/></g>
  </svg>`;

  function unitProgress(u) {
    let seen = 0;
    for (const c of u.cards) { const s = store.cards[c.id]; if (s && s.q) seen++; }
    return seen;
  }
  function renderDecks() {
    const q = queues('all');
    const n = q.fresh.length, l = q.learnToday.length, d = q.rev.length;
    const total = CARDS.length;
    let seen = 0; for (const c of CARDS) { const s = store.cards[c.id]; if (s && s.q) seen++; }
    const pct = total ? Math.round(seen / total * 100) : 0;
    const any = n + l + d > 0 || q.learnAhead.length > 0;
    const cur = UNITS.find(u => !unitOff(u.id) && unitProgress(u) < u.cards.length);
    const nextLearn = q.learnLater.length ? Math.ceil((store.cards[q.learnLater[0].id].due - Date.now()) / MIN) : 0;
    const goLabel = any ? 'Study now' : nextLearn ? `Next card in ${nextLearn} min` : q.unseen ? 'Done for today' : 'All caught up';
    let html = `<section class="hero">${heroArt}<div class="wrap">
      <div class="plat"><claude-comment></claude-comment><claude-share></claude-share></div>
      <h1>Private Pilot</h1><p class="sub">Ground school flashcards in FAA curriculum order</p>
      <div class="today"><div class="n"><b>${n}</b><span>New</span></div><div class="l"><b>${l}</b><span>Learning</span></div><div class="d"><b>${d}</b><span>To review</span></div></div>
      <button class="go" id="goAll" ${any ? '' : 'disabled'}>${any ? I.play : ''}${esc(goLabel)}</button>
      <div class="course">${seen} of ${total} cards started · ${pct}% of the course<div class="bar"><i style="width:${pct}%"></i></div></div>
      ${!any && q.unseen ? `<div class="btns"><button class="btn" id="moreNew" style="background:rgba(255,255,255,.12);color:#fff;border-color:rgba(255,255,255,.25)">Learn 10 more new cards today</button></div>` : ''}
      ${SW.ready ? '<button class="updnote" id="updGo">A new version is ready. Tap to restart.</button>' : ''}
    </div></section>
    <div class="wrap"><div class="sect"><h2>Your route</h2><small>${UNITS.length} units</small></div><ol class="route">`;
    // Each unit shows its share of what "Study now" gives today, so new cards show only on the units
    // they will come from and the numbers add up to the totals above. A unit left out of "Study now"
    // shows what studying it on its own gives.
    const share = {};
    for (const u of UNITS) share[u.id] = { n: 0, l: 0, d: 0 };
    for (const [k, list] of [['n', q.fresh], ['l', q.learnToday], ['d', q.rev]]) for (const c of list) share[c.u.id][k]++;
    for (const u of UNITS) {
      const done = unitProgress(u), off = unitOff(u.id), c = off ? counts(u.id) : share[u.id];
      const cls = off ? 'off' : u === cur ? 'now' : done >= u.cards.length ? 'fin' : done ? 'part' : '';
      const z = v => `<span class="${v[1]}${v[0] ? '' : ' z'}">${v[0]}</span>`;
      html += `<li><button class="unit" data-unit="${u.id}" aria-label="${esc(u.title)}">
        <span class="wp ${cls}">${cls === 'now' ? `<b>${I.plane}</b>` : '<i></i>'}</span>
        <span><span class="t">${u.n}. ${esc(u.title)}</span><span class="m">${esc(u.src)} · ${u.cards.length} cards${off ? ' · not in daily study' : ''}</span>
        <span class="pb" style="display:block"><i style="width:${Math.round(done / u.cards.length * 100)}%"></i></span></span>
        <span class="cnt">${z([c.n, 'c-n'])}${z([c.l, 'c-l'])}${z([c.d, 'c-d'])}</span></button></li>`;
    }
    const inOrder = P().newOrder !== 'random', anyOff = UNITS.some(u => unitOff(u.id));
    html += `</ol><p class="note">Cards follow the FAA's Pilot's Handbook of Aeronautical Knowledge chapter by chapter, then the regulations, charts, radio work, maneuvers and the checkride. Each unit shows what “Study now” gives you from it today: blue numbers are new cards, red are cards you are learning, green are reviews due.${inOrder ? ' New cards come in route order, so blue shows only on the units you reach today.' : ''}${anyOff ? ' A unit taken out of “Study now” shows what studying it on its own gives.' : ''}</p><div style="height:20px"></div></div>`;
    main().innerHTML = html;
  }

  function openUnit(id) {
    const u = UNITS.find(x => x.id === id); if (!u) return;
    const c = counts(id), done = unitProgress(u);
    openSheet(`<h2>${u.n}. ${esc(u.title)}</h2><p class="muted" style="margin:0 0 10px">${esc(u.desc || '')}</p>
      <p class="note">${esc(u.src)} · ${done} of ${u.cards.length} cards started.<br>Studying just this unit today gives <span class="c-n">${c.n} new</span>, <span class="c-l">${c.l} learning</span> and <span class="c-d">${c.d} to review</span>.</p>
      <div class="btns"><button class="btn pri" data-act="study">${I.play} Study this unit</button><button class="btn" data-act="browse">${I.book} See its cards</button></div>
      <div class="row" style="margin-top:12px"><label for="incl">Include in “Study now”<small>When off, this unit's cards only appear when you study the unit itself.</small></label><input type="checkbox" class="switch" id="incl" ${unitOff(id) ? '' : 'checked'}></div>`,
      e => {
        const a = e.target.closest('[data-act]');
        if (a && a.dataset.act === 'study') { closeSheet(); openStudy(id); }
        if (a && a.dataset.act === 'browse') { closeSheet(); B.unit = id; B.limit = 80; location.hash = 'browse'; if (view === 'browse') renderBrowse(); }
      });
    $('#incl').onchange = e => {
      store.prefs.off = Object.assign({}, store.prefs.off); if (e.target.checked) delete store.prefs.off[id]; else store.prefs.off[id] = 1;
      prefsChanged(); renderDecks();
    };
  }

  /* ---------------- study ---------------- */
  const S = { scope: 'all', card: null, revealed: false, shownAt: 0, sinceNew: 0, done0: 0, answered: 0, undo: [], timer: 0 };
  function openStudy(scope, keepCard) {
    S.scope = scope || 'all'; S.sinceNew = 0; S.answered = 0;
    const c = counts(S.scope); S.done0 = c.n + c.l + c.d;
    const st = $('#study'); st.hidden = false;
    st.innerHTML = `<div class="sbar"><button class="ib" id="sClose" aria-label="Close">${I.x}</button><div class="ttl" id="sTitle"></div><div class="cnt" id="sCnt"></div><button class="ib" id="sMore" aria-label="More actions">${I.more}</button></div>
      <div class="prog"><i id="sProg" style="width:0"></i></div><div class="stage" id="stage"></div><div class="bbar" id="bbar"></div>`;
    $('#sClose').onclick = closeStudy;
    $('#sMore').onclick = studyMenu;
    $('#stage').onclick = e => {
      const f = e.target.closest('.fig'); if (f) { openViewer(f.dataset.fig); return; }
      if (!S.revealed && S.card && !e.target.closest('a,button')) reveal();
    };
    if (keepCard && BYID.has(keepCard)) { S.card = BYID.get(keepCard); S.revealed = false; S.shownAt = Date.now(); renderStudy(); }
    else nextCard();
  }
  function closeStudy() { Radio.stop(); const st = $('#study'); st.hidden = true; st.innerHTML = ''; clearTimeout(S.timer); S.card = null; render(); }
  function pick(now = Date.now()) {
    const q = queues(S.scope, now);
    if (q.learnNow.length) return { c: q.learnNow[0], k: 'l' };
    const r = q.rev.length, n = q.fresh.length;
    if (r || n) {
      const takeNew = n > 0 && (r === 0 || S.sinceNew >= Math.max(1, Math.floor(r / n)));
      if (takeNew) { S.sinceNew = 0; return { c: q.fresh[0], k: 'n' }; }
      S.sinceNew++; return { c: q.rev[0], k: 'd' };
    }
    if (q.learnAhead.length) return { c: q.learnAhead[0], k: 'l' };
    return null;
  }
  function nextCard() {
    Radio.stop();
    const p = pick();
    S.card = p ? p.c : null; S.kind = p ? p.k : ''; S.revealed = false; S.shownAt = Date.now();
    renderStudy();
  }
  function renderStudyCounts() {
    const c = counts(S.scope);
    const s = S.card && store.cards[S.card.id];
    const k = !S.card ? '' : !s || !s.q ? 'n' : s.q === 2 ? 'd' : 'l';
    const el = $('#sCnt'); if (!el) return;
    el.innerHTML = `<span class="c-n ${k === 'n' ? 'cur' : ''}">${c.n}</span><span class="c-l ${k === 'l' ? 'cur' : ''}">${c.l}</span><span class="c-d ${k === 'd' ? 'cur' : ''}">${c.d}</span>`;
    const left = c.n + c.l + c.d, tot = Math.max(S.done0, S.answered + left);
    $('#sProg').style.width = (tot ? Math.round(S.answered / tot * 100) : 100) + '%';
  }
  function renderStudy() {
    const u = S.scope === 'all' ? null : UNITS.find(x => x.id === S.scope);
    $('#sTitle').textContent = u ? u.n + '. ' + u.short : 'All units';
    renderStudyCounts();
    const stage = $('#stage'), bbar = $('#bbar');
    clearTimeout(S.timer);
    if (!S.card) {
      const q = queues(S.scope);
      const later = q.learnToday.filter(c => store.cards[c.id].due > Date.now());
      const mins = later.length ? Math.ceil((store.cards[later[0].id].due - Date.now()) / MIN) : 0;
      stage.innerHTML = `<div class="done">${I.plane}<h2>${later.length ? 'Done for now' : 'Done for today'}</h2>
        <p class="muted">${later.length ? `${later.length} learning card${later.length > 1 ? 's' : ''} will be ready in about ${mins} minute${mins > 1 ? 's' : ''}. Keep this open or come back later.` : `You studied ${S.answered} card${S.answered === 1 ? '' : 's'} in this session. Reviews are scheduled for the days ahead.`}</p>
        <div class="btns" style="justify-content:center">${q.unseen ? '<button class="btn pri" id="more10">Learn 10 more new cards</button>' : ''}<button class="btn" id="backDecks">Back to decks</button></div></div>`;
      bbar.innerHTML = '';
      const m = $('#more10'); if (m) m.onclick = () => { addNew(10); nextCard(); };
      $('#backDecks').onclick = closeStudy;
      if (later.length) S.timer = setTimeout(nextCard, Math.max(5000, store.cards[later[0].id].due - Date.now() - Sched.DEFAULTS.learnAhead * MIN + 500));
      return;
    }
    const c = S.card;
    const pics = sides(c, S.revealed);
    const fronts = pics.f.map(figHTML).join('');
    const backs = pics.b.map(figHTML).join('');
    stage.innerHTML = `<article class="qa"><div class="tag">${c.u.n}. ${esc(c.u.short)}</div>
      <div class="q">${md(c.q)}</div>${fronts}
      ${S.revealed ? `<section class="ans"><div class="a">${md(c.a)}</div>${c.n ? `<div class="n">${md(c.n)}</div>` : ''}${radioHTML(c.s)}${backs}${c.r ? `<div class="ref">Source: ${esc(c.r)}</div>` : ''}</section>` : ''}</article>`;
    stage.scrollTop = 0;
    if (S.revealed && c.s) Radio.load(c.s.au);
    if (!S.revealed) {
      bbar.innerHTML = `<button class="show" id="showAns">Show answer</button>`;
      $('#showAns').onclick = reveal;
    } else {
      const pv = Sched.preview(store.cards[c.id], Date.now(), P(), c.id);
      const L = ['Again', 'Hard', 'Good', 'Easy'];
      bbar.innerHTML = `<div class="rate">${L.map((l, i) => `<button class="r${i + 1}" data-r="${i + 1}" aria-label="${l}, next in ${pv[i]}"><small>${pv[i]}</small>${l}</button>`).join('')}</div>`;
      bbar.onclick = e => { const b = e.target.closest('[data-r]'); if (b) rate(+b.dataset.r); };
    }
  }
  function reveal() {
    if (!S.card || S.revealed) return;
    S.revealed = true; renderStudy();
    const ans = $('.ans'); if (ans && ans.getBoundingClientRect().top > innerHeight * .55) ans.scrollIntoView({ block: 'start', behavior: 'smooth' });
  }
  function rate(r) {
    const c = S.card; if (!c || !S.revealed) return;
    const now = Date.now(), cfg = P(), prev = store.cards[c.id];
    const prevQ = prev ? prev.q : 0;
    const res = Sched.answer(prev, r, now, cfg, c.id);
    const key = todayKey(now);
    const d = Object.assign({ n: 0, r: 0, l: 0, a: 0, ok: 0, t: 0, c: 0 }, store.days[key]);
    S.undo.push({ id: c.id, prev: prev ? Object.assign({}, prev) : null, key, dprev: store.days[key] ? Object.assign({}, store.days[key]) : null, sinceNew: S.sinceNew });
    if (S.undo.length > 30) S.undo.shift();
    if (!prevQ) d.n++;
    else if (prevQ === 2) { d.r++; if (r > 1) d.ok++; else d.a++; }
    else d.l++;
    d.c++; d.t += Math.min(60000, now - S.shownAt);
    store.days[key] = d;
    store.cards[c.id] = res.card;
    saveLocal(); Remote.queueCard(c, res.card); Remote.queueDay(key, d);
    S.answered++;
    if (res.leech) toast('Leech: you have forgotten this card ' + res.card.lapses + ' times. Re-read the source for it.');
    nextCard();
  }
  function undo() {
    const u = S.undo.pop(); if (!u) { toast('Nothing to undo.'); return; }
    const c = BYID.get(u.id);
    if (u.prev) store.cards[u.id] = Object.assign({}, u.prev, { mod: Date.now() }); else { store.cards[u.id] = Object.assign(Sched.blank(), { mod: Date.now() }); }
    if (u.dprev) store.days[u.key] = Object.assign({}, u.dprev, { c: (store.days[u.key] || {}).c || 0 }); else delete store.days[u.key];
    // keep "c" monotonic for sync, but take back the other counters
    if (u.dprev) store.days[u.key].c = Math.max(u.dprev.c, (store.days[u.key].c || 0));
    saveLocal(); Remote.queueCard(c, store.cards[u.id]); if (store.days[u.key]) Remote.queueDay(u.key, store.days[u.key]);
    S.answered = Math.max(0, S.answered - 1); S.sinceNew = u.sinceNew;
    S.card = c; S.revealed = false; S.shownAt = Date.now();
    if ($('#study').hidden) openStudy(S.scope, c.id); else renderStudy();
    toast('Undone.');
  }
  function addNew(n) {
    const key = todayKey();
    const e = store.prefs.extraNew && store.prefs.extraNew.day === key ? store.prefs.extraNew.n : 0;
    store.prefs.extraNew = { day: key, n: e + n }; prefsChanged();
  }
  function studyMenu() {
    const c = S.card;
    openSheet(`<div class="menu">
      <button data-m="undo">${I.undo} Undo last answer</button>
      ${c ? `<button data-m="bury">${I.bury} Bury this card until tomorrow</button><button data-m="susp">${I.pause} Suspend this card</button><button data-m="info">${I.info} Card info</button>` : ''}
    </div>`, e => {
      const m = e.target.closest('[data-m]'); if (!m) return;
      closeSheet();
      const act = m.dataset.m;
      if (act === 'undo') undo();
      if (act === 'bury' && c) { setFlag(c, 'bury', today()); toast('Buried until tomorrow.'); nextCard(); }
      if (act === 'susp' && c) { setFlag(c, 'susp', 1); toast('Suspended. Find it under Browse to bring it back.'); nextCard(); }
      if (act === 'info' && c) cardInfo(c);
    });
  }
  function setFlag(c, k, v) {
    const s = Object.assign(Sched.blank(), store.cards[c.id] || {}); s[k] = v; s.mod = Date.now();
    store.cards[c.id] = s; saveLocal(); Remote.queueCard(c, s);
  }
  function describeState(s) {
    if (!s || !s.q) return ['New', 'new'];
    if (s.susp) return ['Suspended', 'susp'];
    if (s.q === 1 || s.q === 3) return [s.q === 3 ? 'Relearning' : 'Learning', 'learn'];
    const d = s.due - today();
    return [d <= 0 ? 'Due today' : d === 1 ? 'Due tomorrow' : 'In ' + Sched.spanDays(d), 'rev'];
  }
  function cardInfo(c) {
    const s = store.cards[c.id];
    const st = describeState(s)[0];
    const rows = [['State', st], ['Reviews', s ? s.reps : 0], ['Lapses', s ? s.lapses : 0], ['Ease', s && s.ease ? Math.round(s.ease * 100) + '%' : '–'], ['Interval', s && s.q === 2 ? Sched.spanDays(s.ivl) : '–'], ['Leech', s && s.leech ? 'Yes' : 'No']];
    openSheet(`<h2>Card info</h2><p class="muted" style="margin:0 0 8px">${esc(c.u.n + '. ' + c.u.title)}</p>${rows.map(r => `<div class="row"><span>${r[0]}</span><b>${esc(r[1])}</b></div>`).join('')}
      <div class="btns">${s && s.susp ? '<button class="btn" data-c="unsusp">Unsuspend</button>' : '<button class="btn" data-c="susp">Suspend</button>'}<button class="btn danger" data-c="reset">Forget this card</button></div>`, async e => {
      const b = e.target.closest('[data-c]'); if (!b) return;
      if (b.dataset.c === 'susp') { setFlag(c, 'susp', 1); toast('Suspended.'); }
      if (b.dataset.c === 'unsusp') { setFlag(c, 'susp', 0); toast('Back in rotation.'); }
      if (b.dataset.c === 'reset') {
        closeSheet();
        if (!(await confirmBox('Forget this card?', 'It becomes a new card again, with its review history cleared.', 'Forget', true))) return;
        store.cards[c.id] = Object.assign(Sched.blank(), { mod: Date.now() }); saveLocal(); Remote.queueCard(c, store.cards[c.id]); toast('Card reset to new.');
      }
      closeSheet(); if (!$('#study').hidden) { if (S.card && store.cards[S.card.id] && store.cards[S.card.id].susp) nextCard(); else renderStudyCounts(); } else render();
    });
  }

  /* ---------------- browse ---------------- */
  const B = { q: '', unit: 'all', st: 'all', limit: 80 };
  function renderBrowse() {
    main().innerHTML = `<div class="wrap page"><h1>Browse</h1>
      <div class="filters"><input type="search" id="bq" placeholder="Search questions and answers" value="${esc(B.q)}" autocomplete="off">
      <select id="bu" aria-label="Unit"><option value="all">All units</option>${UNITS.map(u => `<option value="${u.id}" ${B.unit === u.id ? 'selected' : ''}>${u.n}. ${esc(u.short)}</option>`).join('')}</select>
      <select id="bs" aria-label="Status">${[['all', 'Any status'], ['new', 'New'], ['learn', 'Learning'], ['rev', 'In review'], ['due', 'Due today'], ['susp', 'Suspended'], ['leech', 'Leeches']].map(o => `<option value="${o[0]}" ${B.st === o[0] ? 'selected' : ''}>${o[1]}</option>`).join('')}</select></div>
      <p class="note" id="bn"></p><ul class="list" id="bl"></ul><button class="btn more" id="bmore" hidden>Show more</button></div>`;
    $('#bq').oninput = e => { B.q = e.target.value; B.limit = 80; listBrowse(); };
    $('#bu').onchange = e => { B.unit = e.target.value; B.limit = 80; listBrowse(); };
    $('#bs').onchange = e => { B.st = e.target.value; B.limit = 80; listBrowse(); };
    $('#bmore').onclick = () => { B.limit += 120; listBrowse(); };
    $('#bl').onclick = e => { const b = e.target.closest('[data-id]'); if (b) previewCard(BYID.get(b.dataset.id)); };
    listBrowse();
  }
  function listBrowse() {
    const words = B.q.toLowerCase().split(/\s+/).filter(Boolean), t = today();
    const res = CARDS.filter(c => {
      if (B.unit !== 'all' && c.u.id !== B.unit) return false;
      const s = store.cards[c.id];
      if (B.st === 'new' && s && s.q) return false;
      if (B.st === 'learn' && !(s && (s.q === 1 || s.q === 3))) return false;
      if (B.st === 'rev' && !(s && s.q === 2)) return false;
      if (B.st === 'due' && !(s && s.q === 2 && s.due <= t)) return false;
      if (B.st === 'susp' && !(s && s.susp)) return false;
      if (B.st === 'leech' && !(s && s.leech)) return false;
      if (words.length) { const h = (c.q + ' ' + c.a + ' ' + (c.n || '')).toLowerCase(); return words.every(w => h.includes(w)); }
      return true;
    });
    $('#bn').textContent = res.length + (res.length === 1 ? ' card' : ' cards');
    $('#bl').innerHTML = res.slice(0, B.limit).map(c => {
      const [lab, cls] = describeState(store.cards[c.id]);
      return `<li><button data-id="${c.id}"><span><span class="lq">${esc(c.q.replace(/\*\*|`/g, ''))}</span><span class="lu" style="display:block">${c.u.n}. ${esc(c.u.short)}</span></span><span class="pill ${cls}">${esc(lab)}</span></button></li>`;
    }).join('');
    $('#bmore').hidden = res.length <= B.limit;
  }
  function previewCard(c) {
    if (!c) return;
    const s = store.cards[c.id];
    const pics = sides(c, true);
    openSheet(`<div class="tag">${c.u.n}. ${esc(c.u.short)}</div><div class="q" style="font-size:20px">${md(c.q)}</div>${pics.f.map(figHTML).join('')}
      <section class="ans"><div class="a" style="font-size:18px">${md(c.a)}</div>${c.n ? `<div class="n">${md(c.n)}</div>` : ''}${radioHTML(c.s)}${pics.b.map(figHTML).join('')}${c.r ? `<div class="ref">Source: ${esc(c.r)}</div>` : ''}</section>
      <div class="btns"><button class="btn" data-p="info">${I.info} Card info</button>${s && s.susp ? '<button class="btn" data-p="unsusp">Unsuspend</button>' : ''}</div>`, e => {
      const f = e.target.closest('.fig'); if (f) { openViewer(f.dataset.fig); return; }
      const b = e.target.closest('[data-p]'); if (!b) return;
      if (b.dataset.p === 'info') cardInfo(c);
      if (b.dataset.p === 'unsusp') { setFlag(c, 'susp', 0); closeSheet(); toast('Back in rotation.'); listBrowse(); }
    });
    if (c.s) Radio.load(c.s.au);
  }

  /* ---------------- books: the FAA handbooks, opened from faa.gov (list in js/books.js) ---------------- */
  const bookArt = {
    // an airfoil with streamlines, and a traffic pattern with its 45-degree entry
    phak: `<svg viewBox="0 0 160 90" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M14 52c18-20 60-24 132-8-60 10-104 18-132 8z" fill="#fff" fill-opacity=".18"/><path d="M2 30c40-14 90-18 156-6M2 70c50 6 100 4 156-6" stroke-opacity=".7"/><path d="M2 16c44-10 96-12 156-2" stroke-opacity=".45"/></svg>`,
    afh: `<svg viewBox="0 0 160 90" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="20" y="16" width="120" height="56" rx="12" stroke-opacity=".65"/><path d="M46 16h68" stroke-width="7" stroke-opacity=".5"/><path d="M154 88l-24-16" stroke-dasharray="4 5" stroke-opacity=".65"/><path transform="translate(80 72) rotate(90) scale(.8) translate(-12 -12)" fill="#fff" stroke="none" d="M12 1.6c.9 0 1.5.8 1.5 1.8v5.4l8 4.9v2.2l-8-2.4v5.1l2.3 1.7v1.6L12 21.1l-3.8 1.1v-1.6l2.3-1.7v-5.1l-8 2.4v-2.2l8-4.9V3.4c0-1 .6-1.8 1.5-1.8z"/></svg>`,
  };
  // the smaller references below them: a tile with an icon each (white on the tile's color, set in app.css)
  const tileIcon = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
  const refArt = {
    cfr: '<b>§</b>',
    aim: tileIcon('<path d="M4.5 7h15L17 12.5H7z"/><path d="M9.5 12.5L8.6 21M14.5 12.5l.9 8.5M12 7V2.5M10.2 3.8h3.6M5 21h14"/>'),
    acs: tileIcon('<path d="M9 4H7a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2h-2"/><rect x="9" y="2.5" width="6" height="3.5" rx="1"/><path d="M8.5 13.5l2.5 2.5 4.5-5"/>'),
    awh: tileIcon('<path d="M16.5 17H18a4 4 0 0 0 .4-7.98A6 6 0 0 0 6.8 8a4.5 4.5 0 0 0 .2 9h.5"/><path d="M12.8 11.5l-2.8 4.5h4l-2.8 4.5"/>'),
    cug: tileIcon('<path d="M3 6.5L9 4l6 2.5L21 4v13.5L15 20l-6-2.5L3 20z"/><path d="M9 4v13.5M15 6.5V20"/>'),
    akts: tileIcon('<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/><path d="M8.5 17l2.5-3.5 2 2 2.5-4"/>'),
  };
  function renderBooks() {
    const what = c => /\.pdf$/i.test(c.u) ? `PDF, ${c.s}` : 'web page';
    const row = (n, c, name = c.t) => `<li>${extLink(c.u, 'ch', `<i>${esc(n)}</i><span>${esc(c.t)}</span><small>${esc(c.s || '')}</small>`, `${name}, ${what(c)}`)}</li>`;
    const chapters = b => b.ch ? `<details class="toc"><summary>Chapters<small>${esc(b.chNote || 'Smaller files, quicker on a phone')}</small></summary><ol>
            ${b.ch.map(c => row(c.n, c)).join('')}${(b.more || []).map(c => row('', c)).join('')}
          </ol></details>` : '';
    const homeApp = navigator.standalone === true;
    const refs = window.PPF_REFS || [];
    main().innerHTML = `<div class="wrap page"><h1>Books</h1>
      <p class="muted lead">The FAA handbooks and references this course follows, opened from faa.gov and the eCFR. You need a connection to read them.${homeApp ? ' A book opens over the app: tap Done to come back.' : ''}</p>
      ${(window.PPF_BOOKS || []).map(b => `<section class="book ${esc(b.id)}">
        <div class="cover">${bookArt[b.id] || ''}<b>${esc(b.short)}</b><span>${esc(b.title)}</span><small>${esc(b.code)}</small></div>
        <div class="bbody"><p class="note">${esc(b.about)}</p>
          ${extLink(b.full.u, 'bookgo', `${I.book}<span>Open the whole book<small>PDF, ${esc(b.full.s)}</small></span>${I.ext}`, `Open the whole ${b.title}, PDF, ${b.full.s}`)}
          ${chapters(b)}
          ${extLink(b.page, 'srcl', `The ${esc(b.short)} page on faa.gov`)}
        </div>
      </section>`).join('')}
      ${refs.length ? `<div class="sect"><h2>More references</h2></div>` : ''}
      ${refs.map(r => `<section class="rbook ${esc(r.id)}">
        <header><span class="tile" aria-hidden="true">${refArt[r.id] || I.book}</span><div><h3>${esc(r.title)}</h3><small>${esc(r.code)}</small></div></header>
        <p class="note">${esc(r.about)}</p>
        ${r.open ? extLink(r.open.u, 'refgo', `<span>${esc(r.open.t)}<small>${esc(r.open.s)}</small></span>${I.ext}`, `${r.open.t}: ${r.title}, ${r.open.s}`) : ''}
        ${r.parts ? `<div class="toc parts"><ol>${r.parts.map(c => row(c.n, c, `Part ${c.n}, ${c.t}`)).join('')}</ol></div>` : ''}
        ${chapters(r)}
        ${r.page ? extLink(r.page.u, 'srcl', esc(r.page.t)) : ''}
      </section>`).join('')}
      <p class="note">All of them are free U.S. government publications.</p>
    </div>`;
  }

  /* ---------------- ATC guide (written in js/atc.js, which explains the blocks) ---------------- */
  const GUIDE = window.PPF_ATC || { p: {}, quick: [], parts: [] };
  const CHAPTERS = GUIDE.parts.flatMap(p => p.ch.map(c => Object.assign(c, { part: p.t })));
  CHAPTERS.forEach((c, i) => { c.n = i + 1; });
  const A = { ch: null, last: null, pos: {} };   // open chapter, the one to come back to, scroll position by route
  let cited = new Set();   // the AIM paragraphs linked while a chapter is drawn
  const aimURL = p => { const [ch, sec] = p.split('-'); return `${GUIDE.aim}chap${ch}_section_${sec}.html#${p}`; };
  function cite(p) { cited.add(p); return extLink(aimURL(p), 'cite', 'AIM ' + p, `AIM ${p}, ${GUIDE.p[p] || ''}`); }
  const spoken = s => esc(s).replace(/\b(?:[A-Z]-)+[A-Z]\b/g, '<span class="nw">$&</span>');   // keeps V-F-R on one line
  const rich = s => spoken(s).replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/\s*\{(\d+-\d+-\d+)\}/g, (m, p) => ' ' + cite(p));
  const each = (list, fn) => list.map(fn).join('');
  const tiles = list => `<ul class="abc${list.length > 10 ? '' : ' digits'}">${each(list, t => `<li><b>${esc(t[0])}</b><span>${esc(t[1])}</span><small>${esc(t[2])}</small></li>`)}</ul>`;
  const BLOCKS = {
    h: b => `<h2>${rich(b.h)}</h2>`,
    ul: b => `<ul class="gl">${each(b.ul, x => `<li>${rich(x)}</li>`)}</ul>`,
    ol: b => `<ol class="key">${each(b.ol, (x, i) => `<li><i>${i + 1}</i><span>${rich(x)}</span></li>`)}</ol>`,
    // a key line is a text, numbered like the drawing's dots, or [letter, text]
    fig: b => `<div class="gfig">${figHTML(b.fig, b.cap && rich(b.cap))}${b.key ? `<ol class="key">${each(b.key, (k, i) => { const [n, t] = Array.isArray(k) ? k : [i + 1, k]; return `<li><i${Array.isArray(k) ? ' class="alt"' : ''}>${n}</i><span>${rich(t)}</span></li>`; })}</ol>` : ''}</div>`,
    call: b => `<ol class="call">${each(b.call, ([part, words]) => `<li><small>${rich(part)}</small><b>${spoken(words)}</b></li>`)}</ol>`,
    talk: b => {
      let last = '';
      return `<section class="talk${b.aim ? ' aimq' : ''}"><header>${b.aim ? `<b>From the AIM</b>${cite(b.aim)}` : `<b>${rich(b.t)}</b>`}</header>${each(b.talk, ([who, words, label]) => {
        if (!who || who === 'ok' || who === 'no') { last = ''; return who ? `<p class="vd ${who}">${who === 'ok' ? I.ok : I.x}<span>${rich(words)}</span></p>` : `<p class="stage-note">${rich(words)}</p>`; }
        const name = label || (who === last ? '' : who === 'me' ? 'You' : who); last = who;
        return `<div class="say ${who === 'me' ? 'me' : 'atc'}">${name ? `<small>${esc(name)}</small>` : ''}<p>${spoken(words)}</p></div>`;
      })}</section>`;
    },
    rows: b => `<table class="tb${b.big ? ' big' : ''}${b.note ? ' pad' : ''}">${b.head ? `<thead><tr>${each(b.head, x => `<th scope="col">${rich(x)}</th>`)}</tr></thead>` : ''}<tbody>${each(b.rows, r => `<tr><th scope="row">${rich(r[0])}</th><td>${rich(r[1])}</td></tr>`)}</tbody></table>`,
    tip: b => `<aside class="box tip">${I.tip}<p>${rich(b.tip)}</p></aside>`,
    warn: b => `<aside class="box warn">${I.warn}<p>${rich(b.warn)}</p></aside>`,
    abc: b => tiles(b.abc),
    lights: b => `<ul class="lights">${each(b.lights, ([lamp, name, ground, air]) => `<li><span class="lamp ${lamp}"><i></i></span><div><b>${esc(name)}</b><dl><dt>On the ground</dt><dd>${esc(ground)}</dd><dt>In the air</dt><dd>${esc(air)}</dd></dl></div></li>`)}</ul>`,
    words: b => `<input type="search" id="gq" placeholder="Find a phrase" aria-label="Find a phrase" autocomplete="off"><p class="note" id="gnone" hidden>No phrase like that here.</p>${each(b.words, ([group, list]) => `<section class="words"><h2>${esc(group)}</h2><ul>${each(list, ([w, mean, at]) => `<li>${extLink(GUIDE.pcg + 'glossary-' + at.replace('#', '.html#'), '', `<b>${esc(w)}</b><span>${esc(mean)}</span>${I.ext}`)}</li>`)}</ul></section>`)}`,
  };
  function block(b) {
    if (typeof b === 'string') return `<p>${rich(b)}</p>`;
    const k = Object.keys(BLOCKS).find(x => b[x]);
    return (k ? BLOCKS[k](b) : '') + (b.ref ? `<p class="cites">${each(b.ref, cite)}</p>` : '');
  }

  // The chart grid reaches past the frame on every side, so it fills a hero of any shape.
  const towerArt = `<svg class="bgart" viewBox="0 0 420 320" preserveAspectRatio="xMaxYMax meet" aria-hidden="true">
    <pattern id="atcgrid" width="60" height="60" patternUnits="userSpaceOnUse" x="40" y="50"><path d="M0 60V0H60" fill="none" stroke="#fff" stroke-opacity=".07"/></pattern><rect x="-2400" y="-600" width="4800" height="1200" fill="url(#atcgrid)"/>
    <g fill="none" stroke="#ff62b6" stroke-width="3" stroke-linecap="round">${each([26, 46, 66, 86], (r, i) => `<path stroke-opacity="${.6 - i * .13}" d="M${352 - r * .87} ${38 - r * .5}A${r} ${r} 0 0 0 ${352 - r * .87} ${38 + r * .5}M${352 + r * .87} ${38 - r * .5}A${r} ${r} 0 0 1 ${352 + r * .87} ${38 + r * .5}"/>`)}</g>
    <g fill="#fff"><circle cx="352" cy="38" r="5" fill="#ff62b6"/><path fill-opacity=".34" d="M350.5 42h3v24h-3z"/><path fill-opacity=".26" d="M326 66h52l6 9h-64z"/>
      <path fill-opacity=".34" d="M314 80h16.5l3 34H323zM334 80h16.5v34H337zM353.5 80H370l-3 34h-13.5zM373.5 80H390l-9 34h-10.5z"/><path fill-opacity=".22" d="M320 118h64l-7 13h-50z"/>
      <path fill-opacity=".13" d="M332 131h40l7 189h-54z"/><path fill-opacity=".09" d="M262 268h158v52H262z"/><path fill-opacity=".16" d="M274 280h12v10h-12zM294 280h12v10h-12zM388 280h12v10h-12zM408 280h12v10h-12z"/></g>
  </svg>`;
  function contentsHTML() {
    const icon = { letters: '<b>A</b>', lostcomm: I.lamp, emergency: I.warn, phrases: I.talk }, radio = UNITS.find(u => u.id === 'u21');
    return `<section class="hero tower">${towerArt}<div class="wrap"><h1>Talking to ATC</h1>
      <p class="sub">What to say on the radio from engine start to parking, and what you will hear back.</p>
      <nav class="quick" aria-label="Quick links">${each(GUIDE.quick, ([id, t]) => `<a href="#atc-${id}">${icon[id] || ''}${esc(t)}</a>`)}</nav></div></section>
      <div class="wrap">${each(GUIDE.parts, p => `<div class="sect"><h2>${esc(p.t)}</h2></div><ol class="chaps">${each(p.ch, c => `<li><a href="#atc-${c.id}"><i>${c.n}</i><span><b>${esc(c.t)}</b><small>${esc(c.d)}</small></span>${I.next}</a></li>`)}</ol>`)}
      ${radio ? `<div class="panel"><h3>Practice with cards</h3><p class="note">Unit 21 has ${radio.cards.length} flashcards on radio work and ATC.</p><button class="btn pri" data-study="${radio.id}">${I.play} Study the radio cards</button></div>` : ''}
      <div class="panel"><h3>About this guide</h3>
        <p class="note">It follows the FAA's Aeronautical Information Manual, or AIM. A label like ${cite('4-2-3')} opens that paragraph on faa.gov, which needs a connection. The guide itself works offline.</p>
        <p class="note">Calls marked “From the AIM” are the FAA's own words. The others follow the same formats with made-up airports, so don't use their frequencies.</p>
        <p class="note">Checked against the ${esc(GUIDE.edition)}. The FAA updates it about twice a year.</p>
        <div class="btns">${extLink(GUIDE.aim, 'btn', `${I.book} Open the AIM`)}${extLink(GUIDE.pcg, 'btn', 'Pilot/Controller Glossary')}</div></div></div>`;
  }
  function chapterHTML(c) {
    cited = new Set();
    const body = each(c.b, block), i = CHAPTERS.indexOf(c), num = p => p.split('-').reduce((s, x) => s * 100 + +x, 0);
    const step = (to, cls, label) => to ? `<a class="${cls}" href="#atc-${to.id}"><small>${label}</small><b>${esc(to.t)}</b></a>` : '<span></span>';
    return `<div class="gbar"><a href="#atc">${I.back}ATC guide</a><span>${c.n} of ${CHAPTERS.length}</span></div>
      <article class="wrap guide"><div class="tag">${esc(c.part)}</div><h1>${esc(c.t)}</h1>${body}
      ${cited.size ? `<section class="aimlist"><h2>Read it in the AIM</h2><ul>${each([...cited].sort((x, y) => num(x) - num(y)), p => `<li>${extLink(aimURL(p), '', `<b>${p}</b><span>${esc(GUIDE.p[p] || '')}</span>${I.ext}`)}</li>`)}</ul></section>` : ''}
      <nav class="steps" aria-label="Chapters">${step(CHAPTERS[i - 1], 'prev', 'Previous')}${step(CHAPTERS[i + 1], 'next', 'Next')}</nav></article>`;
  }
  function renderATC() {
    main().innerHTML = A.ch ? chapterHTML(A.ch) : contentsHTML();
    const q = $('#gq'); if (!q) return;
    q.oninput = () => {
      const want = q.value.trim().toLowerCase(); let any = false;
      for (const s of $$('.words')) {
        let some = false;
        for (const li of $$('li', s)) { const hit = li.textContent.toLowerCase().includes(want); li.hidden = !hit; some = some || hit; }
        s.hidden = !some; any = any || some;
      }
      $('#gnone').hidden = any;
    };
  }

  /* ---------------- stats ---------------- */
  function renderStats() {
    const t = today(), d = dayStats();
    let nw = 0, lr = 0, young = 0, mature = 0, susp = 0;
    for (const c of CARDS) {
      const s = store.cards[c.id];
      if (s && s.susp) susp++;
      else if (!s || !s.q) nw++;
      else if (s.q === 1 || s.q === 3) lr++;
      else if (s.ivl >= 21) mature++; else young++;
    }
    const tot = CARDS.length || 1;
    // forecast for the next 14 days
    const fc = Array(14).fill(0);
    for (const s of Object.values(store.cards)) if (s && s.q === 2 && !s.susp) { const k = Math.max(0, s.due - t); if (k < 14) fc[k]++; }
    const fmax = Math.max(1, ...fc);
    // last 30 days retention and streak
    let rv = 0, ok = 0, streak = 0;
    for (let i = 0; i < 30; i++) { const x = store.days[Sched.dayKey(t - i)]; if (x) { rv += x.r || 0; ok += x.ok || 0; } }
    for (let i = 0; i < 3650; i++) { const x = store.days[Sched.dayKey(t - i)]; if (x && x.c) streak++; else if (i > 0) break; }
    const mins = Math.round((d.t || 0) / MIN);
    const seg = [[nw, 'var(--new)', 'New'], [lr, 'var(--learn)', 'Learning'], [young, '#7cc98f', 'Young (reviews under 3 weeks apart)'], [mature, 'var(--due)', 'Mature (3 weeks or more)'], [susp, 'var(--hard)', 'Suspended']];
    const wd = i => new Date(Sched.dayStartMs(t + i, P().rollover)).toLocaleDateString(undefined, { weekday: 'narrow' });
    const anyDue = fc.some(v => v > 0);
    main().innerHTML = `<div class="wrap page"><h1>Stats</h1>
      <div class="kpis"><div class="kpi"><b>${d.c || 0}</b><span>answers today${mins ? `, ${mins} min` : ''}</span></div>
      <div class="kpi"><b>${streak}</b><span>day streak</span></div>
      <div class="kpi"><b>${rv ? Math.round(ok / rv * 100) + '%' : '–'}</b><span>reviews remembered, last 30 days</span></div>
      <div class="kpi"><b>${Math.round((tot - nw) / tot * 100)}%</b><span>of the course started</span></div></div>
      <div class="panel"><h3>Your ${CARDS.length} cards</h3><div class="stack">${seg.map(s => s[0] ? `<i style="width:${s[0] / tot * 100}%;background:${s[1]}"></i>` : '').join('')}</div>
      <div class="legend">${seg.map(s => `<span><i style="background:${s[1]}"></i>${s[2]}<b>${s[0]}</b></span>`).join('')}</div></div>
      <div class="panel"><h3>Reviews due, next 14 days</h3>${anyDue ? `<div class="bars">${fc.map((v, i) => `<div><em>${v || ''}</em><i style="height:${Math.round(v / fmax * 100)}%"></i><small class="${i ? '' : 'td'}">${wd(i)}</small></div>`).join('')}</div><p class="note" style="margin:8px 0 0">Starting today, on the left.</p>` : `<p class="empty">Nothing scheduled yet. Cards you learn today come back for review tomorrow and on later days.</p>`}</div>
      <div class="panel"><h3>Today</h3><div class="row"><span>New cards learned</span><b>${d.n || 0}</b></div><div class="row"><span>Reviews</span><b>${d.r || 0}</b></div><div class="row"><span>Forgotten (Again on a review)</span><b>${d.a || 0}</b></div><div class="row"><span>Learning steps</span><b>${d.l || 0}</b></div></div>
    </div>`;
  }

  /* ---------------- settings ---------------- */
  function prefsChanged() { store.prefs._mod = Date.now(); saveLocal(); Remote.queuePrefs(); }
  const fmtSteps = a => a.map(m => m >= 1440 && m % 1440 === 0 ? m / 1440 + 'd' : m >= 60 && m % 60 === 0 ? m / 60 + 'h' : m + 'm').join(' ');
  function parseSteps(s) {
    const out = [];
    for (const t of String(s).trim().split(/[\s,]+/).filter(Boolean)) {
      const m = t.match(/^(\d+(?:\.\d+)?)([smhd]?)$/i); if (!m) return null;
      const v = +m[1], u = (m[2] || 'm').toLowerCase();
      out.push(u === 's' ? v / 60 : u === 'h' ? v * 60 : u === 'd' ? v * 1440 : v);
    }
    return out;
  }
  function renderPrefs() {
    const c = P();
    const num = (id, label, help, val, min, max, step) => `<div class="row"><label for="${id}">${label}<small>${help}</small></label><input type="number" id="${id}" value="${val}" min="${min}" max="${max}" step="${step || 1}" inputmode="decimal"></div>`;
    main().innerHTML = `<div class="wrap page"><h1>Settings</h1>
      <div class="panel"><h3>Daily study</h3>
        ${num('pNew', 'New cards per day', 'Introduced in curriculum order. Anki default: 20.', c.newPerDay, 0, 9999)}
        ${num('pRev', 'Maximum reviews per day', 'Anki default: 200.', c.revPerDay, 0, 99999)}
        <div class="row"><label for="pOrder">New card order<small>Curriculum order follows the FAA handbook chapter by chapter.</small></label><select id="pOrder"><option value="curriculum" ${c.newOrder !== 'random' ? 'selected' : ''}>Curriculum order</option><option value="random" ${c.newOrder === 'random' ? 'selected' : ''}>Random</option></select></div>
      </div>
      <div class="panel"><details><summary>Scheduling: Anki SM-2 settings</summary>
        <p class="note">These match Anki's defaults. A new card moves through the learning steps; pressing Good on the last step graduates it to review. Each review multiplies the interval by the card's ease, which Again, Hard and Easy adjust.</p>
        <div class="row"><label for="pLs">Learning steps<small>Default: 1m 10m</small></label><input type="text" id="pLs" value="${fmtSteps(c.learnSteps)}" style="width:120px"></div>
        <div class="row"><label for="pRs">Relearning steps<small>Default: 10m</small></label><input type="text" id="pRs" value="${fmtSteps(c.relearnSteps)}" style="width:120px"></div>
        ${num('pGrad', 'Graduating interval (days)', 'Default: 1', c.gradIvl, 1, 365)}
        ${num('pEasy', 'Easy interval (days)', 'Default: 4', c.easyIvl, 1, 365)}
        ${num('pStart', 'Starting ease (%)', 'Default: 250', Math.round(c.startEase * 100), 131, 500)}
        ${num('pBonus', 'Easy bonus (%)', 'Default: 130', Math.round(c.easyBonus * 100), 100, 500)}
        ${num('pHard', 'Hard interval (%)', 'Default: 120', Math.round(c.hardMult * 100), 100, 200)}
        ${num('pMod', 'Interval modifier (%)', 'Default: 100', Math.round(c.ivlMod * 100), 50, 200)}
        ${num('pLapse', 'New interval after a lapse (%)', 'Default: 0', Math.round(c.lapseMult * 100), 0, 100)}
        ${num('pMax', 'Maximum interval (days)', 'Default: 36500', c.maxIvl, 1, 36500)}
        ${num('pLeech', 'Leech threshold (lapses)', 'Default: 8', c.leechThreshold, 1, 99)}
        ${num('pRoll', 'Next day starts at (hour)', 'Default: 4 (4 AM)', c.rollover, 0, 23)}
        <div class="btns"><button class="btn" id="pDefaults">Restore Anki defaults</button></div>
      </details></div>
      <div class="panel"><h3>Your progress</h3><p class="note" id="syncState">${esc(syncText())}</p>
        <div class="btns"><button class="btn" id="pExport">Save a backup</button><button class="btn" id="pCopy">Copy backup</button><button class="btn" id="pImport">Restore a backup</button><button class="btn danger" id="pReset">Reset all progress</button></div>
        <input type="file" id="pFile" accept="application/json,.json" hidden></div>
      <div class="panel"><h3>About</h3>
        <div class="row ver"><label>App version<small id="verState">${esc(verText())}</small></label><b>${DATA.release ? 'Version ' + DATA.release : esc(DATA.version)}</b></div>
        ${SW.reg ? `<div class="btns"><button class="btn" id="pUpd">${SW.ready ? 'Restart to update' : 'Check for updates'}</button></div>` : ''}
        <p class="note">${CARDS.length} cards in ${UNITS.length} units, content version ${esc(DATA.version)}. Figures come from the FAA's Pilot's Handbook of Aeronautical Knowledge (FAA-H-8083-25C), Airplane Flying Handbook (FAA-H-8083-3C) and Aeronautical Information Manual, U.S. government works; instrument, sign and chart drawings are original. Scheduling follows Anki's SM-2 algorithm.</p>
      <p class="note">A study aid, not a substitute for the FAA handbooks, the regulations (14 CFR), the AIM, your aircraft's POH or your flight instructor. Check current rules before you fly.</p></div>
    </div>`;
    const bind = (id, fn) => { const el = $('#' + id); el.onchange = () => { const v = fn(el.value); if (v === false) { toast('That value was not accepted.'); renderPrefs(); return; } prefsChanged(); }; };
    const n = (v, lo, hi) => { const x = Number(v); return Number.isFinite(x) ? Math.min(hi, Math.max(lo, x)) : null; };
    bind('pNew', v => { const x = n(v, 0, 9999); if (x === null) return false; store.prefs.newPerDay = Math.round(x); });
    bind('pRev', v => { const x = n(v, 0, 99999); if (x === null) return false; store.prefs.revPerDay = Math.round(x); });
    bind('pOrder', v => { store.prefs.newOrder = v; });
    bind('pLs', v => { const s = parseSteps(v); if (!s) return false; store.prefs.learnSteps = s; });
    bind('pRs', v => { const s = parseSteps(v); if (!s) return false; store.prefs.relearnSteps = s; });
    bind('pGrad', v => { const x = n(v, 1, 365); if (x === null) return false; store.prefs.gradIvl = Math.round(x); });
    bind('pEasy', v => { const x = n(v, 1, 365); if (x === null) return false; store.prefs.easyIvl = Math.round(x); });
    bind('pStart', v => { const x = n(v, 131, 500); if (x === null) return false; store.prefs.startEase = x / 100; });
    bind('pBonus', v => { const x = n(v, 100, 500); if (x === null) return false; store.prefs.easyBonus = x / 100; });
    bind('pHard', v => { const x = n(v, 100, 200); if (x === null) return false; store.prefs.hardMult = x / 100; });
    bind('pMod', v => { const x = n(v, 50, 200); if (x === null) return false; store.prefs.ivlMod = x / 100; });
    bind('pLapse', v => { const x = n(v, 0, 100); if (x === null) return false; store.prefs.lapseMult = x / 100; });
    bind('pMax', v => { const x = n(v, 1, 36500); if (x === null) return false; store.prefs.maxIvl = Math.round(x); });
    bind('pLeech', v => { const x = n(v, 1, 99); if (x === null) return false; store.prefs.leechThreshold = Math.round(x); });
    bind('pRoll', v => { const x = n(v, 0, 23); if (x === null) return false; store.prefs.rollover = Math.round(x); });
    $('#pDefaults').onclick = () => {
      const keep = { off: store.prefs.off, extraNew: store.prefs.extraNew, newPerDay: store.prefs.newPerDay, revPerDay: store.prefs.revPerDay, newOrder: store.prefs.newOrder };
      store.prefs = {}; for (const [k, v] of Object.entries(keep)) if (v !== undefined) store.prefs[k] = v;
      prefsChanged(); renderPrefs(); toast('Scheduling set back to Anki defaults.');
    };
    $('#pExport').onclick = exportBackup;
    $('#pCopy').onclick = async () => { try { await navigator.clipboard.writeText(backupJSON()); toast('Backup copied. Paste it somewhere safe, like Notes.'); } catch (e) { pasteBox(backupJSON(), true); } };
    $('#pImport').onclick = () => importChooser();
    $('#pFile').onchange = async e => { const f = e.target.files[0]; if (f) restore(await f.text()); e.target.value = ''; };
    $('#pReset').onclick = async () => {
      if (!(await confirmBox('Reset all progress?', 'Every card becomes new again and your study history is cleared. Save a backup first if you might want it back.', 'Reset everything', true))) return;
      store.cards = {}; store.days = {}; saveLocal(); await Remote.replaceAll(); toast('Progress reset.'); renderPrefs();
    };
  }
  function backupJSON() { return JSON.stringify({ app: 'private-pilot-flashcards', v: 1, at: new Date().toISOString(), cards: store.cards, days: store.days, prefs: store.prefs }); }
  let DL = null;
  if (window.claude && typeof window.claude.use === 'function') window.claude.use('downloads').then(d => { DL = d; }, () => { });
  async function exportBackup() {
    const name = 'pilot-flashcards-backup-' + todayKey() + '.json', data = backupJSON();
    if (window.claude && typeof window.claude.use === 'function') {
      // Inside Claude the frame blocks ordinary downloads: use the downloads capability, or show the text to copy.
      if (!DL) { pasteBox(data, true); return; }
      try { await DL.save({ filename: name, data }); toast('Backup saved.'); }
      catch (e) { pasteBox(data, true); }
      return;
    }
    try {
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([data], { type: 'application/json' })); a.download = name;
      document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      toast('Backup saved to your downloads.');
    } catch (e) { pasteBox(data, true); }
  }
  function pasteBox(text, show) {
    openSheet(`<h2>${show ? 'Your backup' : 'Restore a backup'}</h2><p class="note">${show ? 'Select all and copy this text, then keep it somewhere safe.' : 'Paste the backup text, or choose a backup file.'}</p>
      <textarea id="bk" ${show ? 'readonly' : ''} aria-label="Backup text">${esc(text || '')}</textarea>
      <div class="btns">${show ? '' : '<button class="btn" data-b="file">Choose a file</button><button class="btn pri" data-b="go">Restore</button>'}</div>`, e => {
      const b = e.target.closest('[data-b]'); if (!b) return;
      if (b.dataset.b === 'file') { closeSheet(); $('#pFile').click(); }
      if (b.dataset.b === 'go') { const v = $('#bk').value; closeSheet(); restore(v); }
    });
  }
  function importChooser() { pasteBox('', false); }
  async function restore(text) {
    let j;
    try { j = JSON.parse(text); } catch (e) { toast('That is not a backup file.'); return; }
    if (!j || j.app !== 'private-pilot-flashcards' || typeof j.cards !== 'object') { toast('That is not a backup from this app.'); return; }
    const n = Object.keys(j.cards).filter(id => BYID.has(id)).length;
    if (!(await confirmBox('Restore this backup?', `It holds progress for ${n} cards, saved ${String(j.at || '').slice(0, 10)}. Your current progress will be replaced.`, 'Restore'))) return;
    const now = Date.now(); store.cards = {};
    for (const [id, s] of Object.entries(j.cards)) if (BYID.has(id) && s && typeof s === 'object') store.cards[id] = Object.assign(Sched.blank(), s, { mod: now });
    store.days = j.days && typeof j.days === 'object' ? j.days : {};
    if (j.prefs && typeof j.prefs === 'object') store.prefs = Object.assign({}, j.prefs, { _mod: now });
    saveLocal(); await Remote.replaceAll(); toast('Backup restored.'); render();
  }

  /* ---------------- events ---------------- */
  document.addEventListener('click', e => {
    const u = e.target.closest('[data-unit]'); if (u) { openUnit(u.dataset.unit); return; }
    if (e.target.closest('#goAll')) { openStudy('all'); return; }
    if (e.target.closest('#moreNew')) { addNew(10); openStudy('all'); return; }
    if (e.target.closest('#updGo')) { location.reload(); return; }
    const st = e.target.closest('[data-study]'); if (st) { openStudy(st.dataset.study); return; }
    const f = e.target.closest('#main .fig'); if (f && !e.target.closest('a')) { openViewer(f.dataset.fig); return; }
    if (e.target.closest('#pUpd')) checkUpdate();
  });
  document.addEventListener('keydown', e => {
    if (e.target.matches('input,textarea,select')) return;
    if (!$('#viewer').hidden) { if (e.key === 'Escape') closeViewer(); return; }
    if (!$('#dialog').hidden || !$('#sheet').hidden) { if (e.key === 'Escape') { closeSheet(); } return; }
    if ($('#study').hidden) return;
    if (e.key === 'Escape') { closeStudy(); return; }
    if ((e.key === 'z' && (e.metaKey || e.ctrlKey)) || e.key === 'u') { e.preventDefault(); undo(); return; }
    if (!S.card) return;
    if (!S.revealed && (e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); reveal(); return; }
    if (S.revealed && (e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); rate(3); return; }
    if (S.revealed && e.key === 'p') { const r = $('#stage .radio'); if (r) { e.preventDefault(); Radio.toggle(r); } return; }
    if (S.revealed && /^[1-4]$/.test(e.key)) { e.preventDefault(); rate(+e.key); }
  });
  addEventListener('hashchange', () => { const h = location.hash.slice(1); if (h && h !== route()) setView(h); });

  /* ---------------- boot ---------------- */
  function start(saved) {
    saved = saved || {};
    const h = location.hash.slice(1);
    setView(saved.v || h || 'decks');
    if (saved.s) openStudy(saved.s, saved.c);
    const hot = window.claude && window.claude.hot;
    if (hot && typeof hot.snapshot === 'function') hot.snapshot(() => ({ v: route(), s: $('#study').hidden ? '' : S.scope, c: S.card ? S.card.id : '' }));
    Remote.init();
    const standalone = !window.claude && (location.protocol === 'https:' || /^(localhost|127\.0\.0\.1)$/.test(location.hostname)) && 'serviceWorker' in navigator;
    if (standalone) {
      // A page that was already running from the offline copy gets a new controller when an update installs.
      const hadCopy = !!navigator.serviceWorker.controller;
      navigator.serviceWorker.addEventListener('controllerchange', () => { if (hadCopy) updateReady(); });
      navigator.serviceWorker.register('sw.js').then(r => { SW.reg = r; if (view === 'prefs' && !$('#pUpd')) renderPrefs(); }).catch(() => { });
      // An app brought back from the background is not reloaded, so look for an update then too.
      document.addEventListener('visibilitychange', () => { if (!document.hidden && SW.reg) SW.reg.update().catch(() => { }); });
      if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => { });
    }
    setInterval(() => { if (!document.hidden) refresh(); }, 60000);
  }
  const hot = window.claude && window.claude.hot;
  if (hot && typeof hot.ready === 'function') hot.ready(start); else start(hot && hot.data || {});
})();
