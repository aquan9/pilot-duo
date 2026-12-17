/* Spaced-repetition scheduler modelled on Anki's SM-2 ("v3") scheduler.
   Pure functions only: no DOM and no storage, so it can be unit-tested in Node.

   Card state fields
     q       0 new (never answered), 1 learning, 2 review, 3 relearning
     due     learning/relearning: epoch ms; review: day number
     ivl     current review interval in days
     ease    ease factor (2.5 = 250%)
     reps    number of answers
     lapses  number of times a review card was forgotten
     step    index of the current (re)learning step
     leech   1 once the card has lapsed `leechThreshold` times
     susp    1 when suspended
     bury    day number the card is buried until the end of
     mod     last modified (epoch ms)                                    */
(function (root) {
  'use strict';
  const MIN = 60000, HOUR = 3600000, DAY = 86400000;

  const DEFAULTS = {
    newPerDay: 20,
    revPerDay: 200,
    learnSteps: [1, 10],     // minutes
    relearnSteps: [10],      // minutes
    gradIvl: 1,              // days, after the last learning step
    easyIvl: 4,              // days, when a new card is answered Easy
    startEase: 2.5,
    easyBonus: 1.3,
    hardMult: 1.2,
    ivlMod: 1.0,
    lapseMult: 0.0,          // new interval after a lapse = old * this
    minLapseIvl: 1,
    maxIvl: 36500,
    leechThreshold: 8,
    rollover: 4,             // hour of the day when a new study day starts
    learnAhead: 20,          // minutes
    fuzz: true,
    newOrder: 'curriculum',  // or 'random'
  };

  /* ---------- days ---------- */
  function dayNum(t, rollover) {
    const d = new Date(t - rollover * HOUR);
    return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / DAY);
  }
  function dayStartMs(day, rollover) {
    const u = new Date(day * DAY);
    return new Date(u.getUTCFullYear(), u.getUTCMonth(), u.getUTCDate(), rollover).getTime();
  }
  function dayKey(day) {
    const u = new Date(day * DAY);
    return u.getUTCFullYear() + '-' + String(u.getUTCMonth() + 1).padStart(2, '0') + '-' +
      String(u.getUTCDate()).padStart(2, '0');
  }

  /* ---------- deterministic randomness (so button previews match the result) ---------- */
  function seeded(str) {
    let h = 1779033703 ^ str.length;
    for (let i = 0; i < str.length; i++) {
      h = Math.imul(h ^ str.charCodeAt(i), 3432918353);
      h = (h << 13) | (h >>> 19);
    }
    h = Math.imul(h ^ (h >>> 16), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    let a = (h ^ (h >>> 16)) >>> 0;
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  /* ---------- interval fuzz, as in Anki ---------- */
  const FUZZ_RANGES = [[2.5, 7, 0.15], [7, 20, 0.1], [20, Infinity, 0.05]];
  function fuzzDelta(ivl) {
    if (ivl < 2.5) return 0;
    let d = 1;
    for (const [start, end, f] of FUZZ_RANGES) d += f * Math.max(0, Math.min(ivl, end) - start);
    return d;
  }
  function fuzzBounds(ivl, min, max) {
    min = Math.min(min, max);
    ivl = Math.min(Math.max(ivl, min), max);
    const d = fuzzDelta(ivl);
    let lo = Math.round(ivl - d), hi = Math.round(ivl + d);
    lo = Math.min(Math.max(lo, min), max);
    hi = Math.min(Math.max(hi, min), max);
    if (hi === lo && hi > 2 && hi < max) hi = lo + 1;
    return [lo, hi];
  }
  // interval modifier, minimum, maximum and fuzz (Anki: constrain_passing_interval)
  function constrain(ivl, minimum, cfg, seed) {
    ivl = ivl * cfg.ivlMod;
    const max = cfg.maxIvl;
    const min = Math.min(Math.max(minimum, 1), max);
    if (!cfg.fuzz) return Math.min(Math.max(Math.round(ivl), min), max);
    const [lo, hi] = fuzzBounds(ivl, min, max);
    return Math.min(Math.max(Math.floor(lo + seeded(seed) * (1 + hi - lo)), min), max);
  }

  /* ---------- learning steps ---------- */
  function hardDelayMin(steps, idx) {
    const cur = steps[idx];
    if (idx === 0) {
      if (steps.length > 1) return (steps[0] + steps[1]) / 2;   // average of the first two steps
      return Math.min(cur * 1.5, cur + 1440);                    // one step: 50% longer, max +1 day
    }
    return cur;                                                  // later steps repeat
  }

  function leechMet(lapses, threshold) {
    if (threshold <= 0) return false;
    const half = Math.max(1, Math.ceil(threshold / 2));
    return lapses >= threshold && (lapses - threshold) % half === 0;
  }

  function blank() {
    return { q: 0, due: 0, ivl: 0, ease: 0, reps: 0, lapses: 0, step: 0, leech: 0, susp: 0, bury: 0, mod: 0 };
  }

  /* Answer a card. rating: 1 Again, 2 Hard, 3 Good, 4 Easy.
     Returns { card, leech } without mutating the input. */
  function answer(input, rating, now, cfg, id) {
    cfg = Object.assign({}, DEFAULTS, cfg || {});
    const c = Object.assign(blank(), input || {});
    const today = dayNum(now, cfg.rollover);
    const seed = String(id) + ':' + c.reps;
    let leech = false;

    const setLearn = (q, idx, delayMin) => {
      c.q = q; c.step = idx;
      if (delayMin >= 1440) c.due = dayStartMs(today + Math.max(1, Math.round(delayMin / 1440)), cfg.rollover);
      else c.due = now + Math.round(delayMin * MIN);
    };
    const toReview = (days, fuzz) => {
      c.q = 2; c.step = 0;
      c.ivl = fuzz ? constrain(days, 1, cfg, seed) : Math.min(Math.max(Math.round(days), 1), cfg.maxIvl);
      c.due = today + c.ivl;
      if (!c.ease) c.ease = cfg.startEase;
    };

    if (c.q === 0 || c.q === 1) {
      const steps = cfg.learnSteps.length ? cfg.learnSteps : [1];
      const idx = c.q === 0 ? 0 : Math.min(c.step, steps.length - 1);
      if (rating === 4) toReview(Math.max(cfg.easyIvl, 1), true);
      else if (rating === 3) {
        if (!cfg.learnSteps.length || idx + 1 >= steps.length) toReview(Math.max(cfg.gradIvl, 1), true);
        else setLearn(1, idx + 1, steps[idx + 1]);
      } else if (rating === 2) setLearn(1, idx, hardDelayMin(steps, idx));
      else setLearn(1, 0, steps[0]);
    } else if (c.q === 2) {
      const cur = Math.max(c.ivl, 1);
      const late = Math.max(0, today - c.due);
      if (rating === 1) {
        c.lapses += 1;
        c.ease = Math.max(1.3, c.ease - 0.2);
        c.ivl = Math.min(Math.max(cfg.minLapseIvl, Math.round(cur * cfg.lapseMult), 1), cfg.maxIvl);
        if (leechMet(c.lapses, cfg.leechThreshold)) { c.leech = 1; leech = true; }
        if (cfg.relearnSteps.length) setLearn(3, 0, cfg.relearnSteps[0]);
        else { c.q = 2; c.due = today + c.ivl; }
      } else {
        const hardMin = cfg.hardMult <= 1 ? 0 : cur + 1;
        const hard = constrain(cur * cfg.hardMult, hardMin, cfg, seed);
        const goodMin = cfg.hardMult <= 1 ? cur + 1 : hard + 1;
        const good = constrain((cur + late / 2) * c.ease, goodMin, cfg, seed);
        const easy = constrain((cur + late) * c.ease * cfg.easyBonus, good + 1, cfg, seed);
        if (rating === 2) { c.ivl = hard; c.ease = Math.max(1.3, c.ease - 0.15); }
        else if (rating === 3) c.ivl = good;
        else { c.ivl = easy; c.ease += 0.15; }
        c.due = today + c.ivl;
      }
    } else if (c.q === 3) {
      const steps = cfg.relearnSteps.length ? cfg.relearnSteps : [10];
      const idx = Math.min(c.step, steps.length - 1);
      if (rating === 1) setLearn(3, 0, steps[0]);
      else if (rating === 2) setLearn(3, idx, hardDelayMin(steps, idx));
      else if (rating === 3) {
        if (idx + 1 < steps.length) setLearn(3, idx + 1, steps[idx + 1]);
        else toReview(c.ivl, false);
      } else toReview(c.ivl + 1, false);
    }
    c.reps += 1;
    c.mod = now;
    c.ease = Math.round(c.ease * 1000) / 1000;
    return { card: c, leech };
  }

  /* Human readable delay until the card is due again, like Anki's buttons. */
  function describe(next, now, cfg) {
    cfg = Object.assign({}, DEFAULTS, cfg || {});
    if (next.q === 1 || next.q === 3) {
      const mins = (next.due - now) / MIN;
      if (mins < 60) return '<' + Math.max(1, Math.round(mins)) + 'm';
      if (mins < 1440) return '<' + Math.round(mins / 60) + 'h';
      return Math.round(mins / 1440) + 'd';
    }
    return spanDays(next.ivl);
  }
  function spanDays(d) {
    if (d < 30) return d + 'd';
    if (d < 365) { const m = d / 30; return (m < 10 ? m.toFixed(1).replace(/\.0$/, '') : Math.round(m)) + 'mo'; }
    const y = d / 365; return (y < 10 ? y.toFixed(1).replace(/\.0$/, '') : Math.round(y)) + 'y';
  }

  function preview(card, now, cfg, id) {
    return [1, 2, 3, 4].map(r => describe(answer(card, r, now, cfg, id).card, now, cfg));
  }

  const api = { DEFAULTS, dayNum, dayStartMs, dayKey, seeded, fuzzBounds, answer, preview, describe, spanDays, blank, leechMet };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Sched = api;
})(this);
