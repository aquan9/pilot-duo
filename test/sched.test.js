const S = require('../docs/js/sched.js');
const assert = (c, m) => { if (!c) { console.error('FAIL', m); process.exitCode = 1; } else console.log('ok  ', m); };
const now = new Date(2026, 11, 17, 10, 0, 0).getTime();
const cfg = { fuzz: false };
// new card previews: <1m <6m <10m 4d
assert(JSON.stringify(S.preview(null, now, cfg, 'x')) === JSON.stringify(['<1m', '<6m', '<10m', '4d']), 'new card buttons ' + S.preview(null, now, cfg, 'x'));
// good -> step 1 (10m) -> good graduates 1d
let r = S.answer(null, 3, now, cfg, 'x').card;
assert(r.q === 1 && r.step === 1 && r.due - now === 600000, 'good moves to 10m step');
assert(JSON.stringify(S.preview(r, now, cfg, 'x')) === JSON.stringify(['<1m', '<10m', '1d', '4d']), 'step-2 buttons ' + S.preview(r, now, cfg, 'x'));
r = S.answer(r, 3, now + 600000, cfg, 'x').card;
assert(r.q === 2 && r.ivl === 1 && r.ease === 2.5, 'graduates to 1 day, ease 2.5');
// review on time: hard 2? good 2.5->3? easy
const today = S.dayNum(now, 4);
let rev = { q: 2, ivl: 10, ease: 2.5, due: today, reps: 5 };
const p = S.preview(rev, now, cfg, 'x');
assert(JSON.stringify(p) === JSON.stringify(['<10m', '12d', '25d', '1.1mo']), 'review buttons ' + p);
// lapse
let lap = S.answer(rev, 1, now, cfg, 'x');
assert(lap.card.q === 3 && lap.card.lapses === 1 && lap.card.ease === 2.3 && lap.card.ivl === 1, 'lapse -> relearn, ease 2.3, ivl 1');
let back = S.answer(lap.card, 3, now + 600000, cfg, 'x').card;
assert(back.q === 2 && back.ivl === 1 && back.due === today + 1, 'relearn good -> review 1d');
// hard reduces ease, easy increases
assert(S.answer(rev, 2, now, cfg, 'x').card.ease === 2.35, 'hard ease -0.15');
assert(S.answer(rev, 4, now, cfg, 'x').card.ease === 2.65, 'easy ease +0.15');
// late review gets bonus
let late = { q: 2, ivl: 10, ease: 2.5, due: today - 4, reps: 5 };
assert(S.answer(late, 3, now, cfg, 'x').card.ivl === 30, 'late good (10+2)*2.5=30');
// fuzz stays in bounds and preview matches the answer
const fz = { fuzz: true };
for (let i = 0; i < 200; i++) {
  const id = 'card' + i; const c = { q: 2, ivl: 30, ease: 2.5, due: today, reps: i };
  const res = S.answer(c, 3, now, fz, id).card.ivl;
  const pv = S.preview(c, now, fz, id)[2];
  if (!(res >= 69 && res <= 81)) { assert(false, 'fuzz bounds ' + res); break; }
  if (pv !== S.spanDays(res)) { assert(false, 'preview matches ' + pv + ' ' + res); break; }
}
assert(true, 'fuzz bounds 75±5.7 and previews match');
// leech at 8 lapses
assert(S.leechMet(8, 8) && !S.leechMet(9, 8) && S.leechMet(12, 8), 'leech threshold 8, then every 4');
// day rollover at 4am
const a = new Date(2026, 11, 17, 3, 59).getTime(), b = new Date(2026, 11, 17, 4, 1).getTime();
assert(S.dayNum(b, 4) - S.dayNum(a, 4) === 1, 'day starts at 4am');
assert(S.dayKey(S.dayNum(now, 4)) === '2026-12-17', 'day key');
