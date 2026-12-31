/* The plan rules. No screens in here, so they can be tested on their own. */
const Logic = (() => {
  const TYPES = {
    off: { name: 'Off', detail: 'No throwing today', effort: 0, why: 'Your arm gets stronger when it recovers. Taking the day off counts as following the plan.' },
    light: { name: 'Light', detail: 'Easy catch, low effort', effort: 1, why: 'It keeps your arm moving without adding much stress.' },
    medium: { name: 'Medium', detail: 'Catch at a moderate effort', effort: 2, why: "It's a step between easy days and hard days." },
    longtoss: { name: 'Long toss', detail: 'High intent', effort: 3, why: 'High-intent days are where you push velocity, so easier days go around them.' },
    bullpen: { name: 'Bullpen', detail: 'Work on hitting your spots', effort: 3, why: 'Command comes from throwing to a target off the mound.' },
    start: { name: 'Start', detail: 'Game day', effort: 4, why: 'This is what the rest of the week was for.' },
    tryout: { name: 'Tryouts', detail: 'Show command, not max velo', effort: 3, why: "You'll have been off a mound for two months, so stay in control." },
    sim: { name: 'Sim game', detail: 'Live hitters', effort: 3, why: "It's the last hard day before your start, so make it feel like a game." }
  };
  const PICKABLE = ['off', 'light', 'medium', 'longtoss', 'bullpen'];
  const ELBOW = 'Inner elbow';
  const PITCHES = {
    Fastballs: ['4-Seam', '2-Seam', 'Sinker', 'Running Fastball', 'Cutter', 'Splinker'],
    'Breaking balls': ['Slider', 'Sweeper', 'Slurve', 'Curveball', '12-6 Curve', 'Sweeping Curve', 'Knuckle-Curve'],
    'Off-speed': ['Changeup', 'Circle Change', 'Vulcan Change', 'Kick Change', 'Splitter', 'Forkball', 'Palmball', 'Screwball'],
    Specialty: ['Knuckleball', 'Eephus']
  };
  const ALL_PITCHES = Object.values(PITCHES).flat();
  const RENAMED = { Fastball: '4-Seam', Change: 'Changeup' };
  const START_RULES = [
    [-3, 'bullpen', 'Short and easy, 3 days out'], [-2, 'light', 'Stay loose'], [-1, 'light', 'Stay fresh'],
    [1, 'off', 'Recover'], [2, 'light', 'Build back up'], [3, 'medium', 'Build back up']
  ];
  /* The build-up to the first start. Days that aren't listed are off. throws includes plyo balls and flat-ground pitches. */
  const RAMP_FROM = '2026-12-31', RAMP_TO = '2027-02-03', easy = '3 to 5';
  const RAMP = {
    '2026-12-31': { type: 'light', throws: 30, dist: 90, effort: easy }, '2027-01-02': { type: 'light', throws: 35, dist: 90, effort: easy },
    '2027-01-04': { type: 'medium', throws: 35, dist: 120, effort: '6 to 7' }, '2027-01-06': { type: 'light', throws: 30, dist: 90, effort: easy },
    '2027-01-08': { type: 'medium', throws: 45, dist: 120, effort: '6 to 7', flat: 10 },
    '2027-01-11': { type: 'tryout', throws: 30, dist: 90, effort: '8', pitches: 20, pitchText: '15 to 20', note: '20 pitches at most.' },
    '2027-01-13': { type: 'light', throws: 30, dist: 90, effort: easy }, '2027-01-14': { type: 'medium', throws: 50, dist: 120, effort: '6 to 7', flat: 10 },
    '2027-01-18': { type: 'longtoss', throws: 40, effort: '8 to 9' },
    '2027-01-20': { type: 'bullpen', throws: 25, dist: 120, effort: '7', pitches: 20, note: 'Fastballs and changeups only.' }, '2027-01-22': { type: 'light', throws: 20, dist: 90, effort: easy },
    '2027-01-23': { type: 'bullpen', throws: 25, dist: 120, effort: '8', pitches: 25, note: 'Add your sinker, and up to 5 sliders.' }, '2027-01-25': { type: 'light', throws: 25, dist: 90, effort: easy },
    '2027-01-26': { type: 'bullpen', throws: 25, dist: 120, effort: '8 to 9', pitches: 30, note: 'Use all four pitches.' }, '2027-01-27': { type: 'light', throws: 25, dist: 90, effort: easy },
    '2027-01-29': { type: 'sim', throws: 30, dist: 120, effort: '9', pitches: 45, note: '3 innings of 15 pitches.' },
    '2027-02-01': { type: 'bullpen', throws: 20, dist: 120, effort: '6', pitches: 15, note: 'Easy. Just hit your spots.' }, '2027-02-02': { type: 'light', throws: 20, dist: 90, effort: easy },
    '2027-02-03': { type: 'light', throws: 20, dist: 90, effort: easy }
  };
  const inRamp = (D, day) => D.ramp === true && day >= RAMP_FROM && day <= RAMP_TO;
  /* What the plan asks for on a day: throws, distance, effort, pitches. */
  function dose(D, day, type = plan(D, day)) {
    const r = inRamp(D, day) && !D.shutdown ? RAMP[day] : null;
    if (type === 'start') return day === RAMP_TO && D.ramp ? { cap: 50 } : {};
    if (r && r.type === type) return r;
    if (type === 'light' && inRamp(D, day)) return { throws: 25, dist: 90, effort: easy };
    return { effort: { light: easy, medium: '6 to 7', longtoss: '8 to 9', bullpen: '8 to 9' }[type], ...(type === 'bullpen' ? { pitches: D.penGoal } : {}) };
  }
  /* Runs once. Turns the ramp-up on and sets the first start. */
  function loadRamp(D, today) {
    if (D.ramp !== null && D.ramp !== undefined) return false;
    if (today > RAMP_TO) { D.ramp = false; return false; }
    D.ramp = true; D.shutdown = false; D.rampNew = true;
    for (const k in D.changes) if (k >= today && k <= RAMP_TO) delete D.changes[k];
    rampStart(D, today); return true;
  }
  const rampStart = (D, today) => addStart(D, RAMP_TO, aroundStart(D, RAMP_TO, today).filter((c) => c.day > RAMP_TO));

  // Sunday first
  const fresh = () => ({
    v: 1, ramp: null, rampNew: false, sess: null, cues: {}, gameTime: {}, mine: {}, plans: {}, once: null, routines: [], liftPicks: {}, rec: null, week: ['light', 'longtoss', 'off', 'light', 'medium', 'bullpen', 'off'], shutdown: true,
    changes: {}, starts: [], logs: [], checks: [], pens: [], games: [], past: {}, first: null,
    arsenal: ['4-Seam', 'Sinker', 'Slider', 'Changeup'], penGoal: 25, maxPitches: 95, veloGoal: 88, draft: null, backedUp: null,
    liftWeek: ['off', 'lower', 'off', 'upper', 'off', 'full', 'off'], liftMoves: {}, liftPast: {}, liftFirst: null, lifts: [], work: null, weights: {},
    liftPick: ['Trap bar deadlift', 'Split squat', 'Dumbbell bench press', 'Chest-supported row']
  });

  const pad = (n) => String(n).padStart(2, '0');
  const key = (d) => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const date = (k) => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d, 12); };
  const add = (k, n) => { const d = date(k); d.setDate(d.getDate() + n); return key(d); };
  const between = (a, b) => Math.round((date(b) - date(a)) / 864e5);
  const weekday = (k) => date(k).getDay();

  function plan(D, day, today) {
    if (today && day < today && D.past[day]) return D.past[day];
    if (D.starts.includes(day)) return 'start';
    if (D.changes[day]) return D.changes[day];
    if (D.shutdown) return [1, 3, 5].includes(weekday(day)) ? 'light' : 'off';
    if (inRamp(D, day)) return RAMP[day] ? RAMP[day].type : 'off';
    return D.week[weekday(day)];
  }
  /* Remembers what the plan was on past days, so changing your week later doesn't rewrite history. */
  function remember(D, today) {
    if (!D.first) D.first = today;
    for (let k = D.first; k < today; k = add(k, 1)) if (!D.past[k]) D.past[k] = plan(D, k);
    if (!D.liftFirst) D.liftFirst = today;
    for (let k = D.liftFirst; k < today; k = add(k, 1)) if (!D.liftPast[k]) D.liftPast[k] = liftPlan(D, k);
  }

  function aroundStart(D, start, today) {
    const others = D.starts.filter((s) => s !== start), out = [];
    for (const [n, type, why] of START_RULES) {
      const day = add(start, n);
      if (day < today || others.includes(day)) continue;
      const recovering = others.some((s) => between(s, day) >= 1 && between(s, day) <= 2);
      const preparing = others.some((s) => between(day, s) >= 1 && between(day, s) <= 2);
      if (n < 0 && recovering) continue;
      if (TYPES[type].effort > 1 && preparing) continue;
      out.push({ day, from: plan(D, day), to: type, why });
    }
    return out;
  }
  function addStart(D, start, list) {
    if (!D.starts.includes(start)) D.starts.push(start);
    D.starts.sort();
    list.forEach((c) => { D.changes[c.day] = c.to; });
  }
  function removeStart(D, start) {
    D.starts = D.starts.filter((s) => s !== start);
    for (const [n, type] of START_RULES) { const k = add(start, n); if (D.changes[k] === type) delete D.changes[k]; }
  }

  /* Florida high school rule for ages 15 to 18, the same as MLB Pitch Smart. */
  const restDays = (p) => p >= 76 ? 4 : p >= 61 ? 3 : p >= 46 ? 2 : p >= 31 ? 1 : 0;

  /* After a game: easier days while you owe rest. Only ever makes a day easier. */
  function afterGame(D, day, pitches, today) {
    const rest = restDays(pitches), out = [];
    for (let n = 1; n <= Math.max(1, rest) + 1; n++) {
      const k = add(day, n);
      if (k < today || D.starts.includes(k)) continue;
      const to = rest === 0 ? 'light' : n === 1 ? 'off' : n <= Math.max(2, rest) ? 'light' : 'medium';
      const from = plan(D, k);
      if (rest === 0 && n > 1) continue;
      if (TYPES[from].effort > TYPES[to].effort) out.push({ day: k, from, to, why: n === 1 ? 'Recover' : n <= rest ? 'Still resting' : 'Build back up' });
    }
    return out;
  }

  const armEntries = (D) => [...D.logs, ...D.checks, ...D.pens, ...D.games].filter((e) => e.feel);
  function warnings(D, today) {
    const out = [], recent = add(today, -2), now = plan(D, today), entries = armEntries(D);
    const lighter = TYPES[now].effort > 1 && now !== 'start';
    if (entries.some((e) => e.day >= recent && (e.sore || []).includes(ELBOW)))
      out.push({ text: 'You marked inner elbow soreness. Take it seriously. Get it checked if it comes back or hurts while you throw.', lighter });
    const low = {};
    entries.forEach((e) => { low[e.day] = Math.min(low[e.day] || 10, e.feel); });
    const days = Object.keys(low).sort(), last = days[days.length - 1];
    if (last && last >= recent) {
      const f = days.slice(-3).map((d) => low[d]);
      if (low[last] <= 5) out.push({ text: 'You last rated your arm ' + low[last] + ' out of 10. A lighter day would help it recover.', lighter });
      else if (f.length === 3 && f[0] > f[1] && f[1] > f[2]) out.push({ text: 'Your arm rating has dropped three times in a row. A lighter day would help it recover.', lighter });
    }
    const owed = {};
    D.games.forEach((g) => { owed[g.day] = (owed[g.day] || 0) + (g.pitches || 0); });
    for (const [day, p] of Object.entries(owed)) {
      const rest = restDays(p), ready = add(day, rest + 1);
      if (!rest || today <= day || today >= ready) continue;
      const clash = D.starts.find((s) => s >= today && s < ready);
      out.push({ text: 'You threw ' + p + ' pitches on ' + short(day) + '. You need ' + rest + (rest === 1 ? ' rest day' : ' rest days') + ', so you can pitch in a game again on ' + short(ready) + '.' + (clash ? ' Your start on ' + short(clash) + ' is too soon.' : ''), lighter });
    }
    return out;
  }
  const short = (k) => date(k).toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' });

  const threw = (D, k) => [D.logs, D.pens, D.games].some((l) => l.some((e) => e.day === k));
  const needsCheck = (D, today) => {
    const y = add(today, -1);
    const hard = D.pens.some((e) => e.day === y) || D.games.some((e) => e.day === y);
    return hard && !D.checks.some((e) => e.day === today);
  };
  /* Days on plan in a row. Rest days count. Today only counts once it's done. */
  function onPlan(D, today) {
    let n = 0;
    const ok = (k) => plan(D, k, today) === 'off' ? !threw(D, k) : threw(D, k);
    if (plan(D, today) !== 'off' && threw(D, today)) n++;
    for (let k = add(today, -1); D.first && k >= D.first && ok(k); k = add(k, -1)) n++;
    return n;
  }

  /* Boxes are numbered 0 to 24, left to right and top to bottom. */
  const miss = (a, b) => Math.max(Math.abs(a % 5 - b % 5), Math.abs(Math.floor(a / 5) - Math.floor(b / 5)));
  function command(pitches) {
    const n = pitches.length;
    if (!n) return null;
    const off = pitches.filter((p) => miss(p.aim, p.land) > 0), way = { 'glove side': 0, 'arm side': 0, high: 0, low: 0 };
    off.forEach((p) => {
      const x = p.land % 5 - p.aim % 5, y = Math.floor(p.land / 5) - Math.floor(p.aim / 5);
      if (x < 0) way['glove side']++; if (x > 0) way['arm side']++;
      if (y < 0) way.high++; if (y > 0) way.low++;
    });
    const top = Object.entries(way).sort((a, b) => b[1] - a[1]);
    return {
      n, hit: Math.round(100 * (n - off.length) / n),
      close: Math.round(100 * pitches.filter((p) => miss(p.aim, p.land) <= 1).length / n),
      way: off.length >= 3 && top[0][1] > top[1][1] ? 'Misses mostly ' + top[0][0] : off.length >= 3 ? 'Misses are spread out' : ''
    };
  }
  function velos(D) {
    const best = {};
    D.games.forEach((g) => { if (g.velo) best[g.day] = Math.max(best[g.day] || 0, g.velo); });
    D.pens.forEach((p) => p.pitches.forEach((x) => { if (x.velo) best[p.day] = Math.max(best[p.day] || 0, x.velo); }));
    return Object.keys(best).sort().map((day) => ({ day, velo: best[day] }));
  }
  function weeks(D, today, count) {
    const monday = add(today, -((weekday(today) + 6) % 7)), out = [];
    for (let i = count - 1; i >= 0; i--) {
      const from = add(monday, -7 * i), to = add(from, 7), inside = (e) => e.day >= from && e.day < to;
      const n = D.logs.filter(inside).reduce((s, e) => s + e.count, 0) + D.pens.filter(inside).reduce((s, e) => s + e.pitches.length, 0) + D.games.filter(inside).reduce((s, e) => s + (e.pitches || 0), 0);
      const f = armEntries(D).filter(inside).map((e) => e.feel);
      out.push({ from, n, feel: f.length ? Math.round(f.reduce((a, b) => a + b, 0) / f.length) : null });
    }
    return out;
  }
  /* ---------- Lifting ---------- */
  const lift = (name, sets, reps, o = {}) => ({ name, sets, reps, ...o });
  const each = { each: true }, boom = { boom: true };
  const WORKOUTS = {
    lower: { name: 'Lower', level: 'Hardest', list: [
      lift('Pogo hops', 2, 10, boom), lift('Box jump', 3, 3, boom), lift('Broad jump', 3, 3, boom), lift('Lateral bound', 3, 3, { ...boom, ...each }), lift('Trap bar deadlift', 4, 5), lift('Split squat', 3, 6, { ...each, full: 'Rear-foot elevated split squat' }),
      lift('Romanian deadlift', 3, 8), lift('Side lunge', 2, 8, each), lift('Pallof press', 3, 10, each)] },
    upper: { name: 'Upper', level: 'Medium', list: [
      lift('Med ball slam', 3, 5, boom), lift('Med ball chest pass', 3, 5, boom), lift('Dumbbell bench press', 3, 8), lift('Chest-supported row', 4, 8), lift('Lat pulldown', 3, 8),
      lift('Landmine press', 3, 8, each), lift('Face pull', 3, 15), lift('Cable external rotation', 2, 15, each)] },
    full: { name: 'Full body', level: 'Lightest', list: [
      lift('Pogo hops', 2, 10, boom), lift('Med ball rotational throw', 3, 4, { ...boom, ...each }), lift('Goblet squat', 2, 6), lift('One-arm dumbbell row', 2, 8, each), lift('Push-up', 2, 10, { body: true })] }
  };
  const LIFT_NAMES = Object.values(WORKOUTS).flatMap((w) => w.list).filter((l) => !l.boom && !l.body).map((l) => l.name);

  const ADDED = ['Pogo hops', 'Broad jump', 'Med ball chest pass'];
  /* The exercises in a workout: just for today, or your own version, or the original. */
  const planOf = (D, type) => (D.routines.find((r) => r.id === type) || {}).list || D.plans[type] || WORKOUTS[type].list;
  /* Your own saved routines sit next to the three built-in workouts. */
  const MAX_ROUTINES = 5;
  const workout = (D, type) => { const r = D.routines.find((x) => x.id === type); return r ? { name: r.name, level: 'Mine', mine: true, list: r.list } : WORKOUTS[type] && Object.hasOwn(WORKOUTS, type) ? WORKOUTS[type] : null; };
  /* Every workout that can be picked for a day. */
  const choices = (D) => [...Object.entries(WORKOUTS).map(([k, w]) => [k, w.name]), ...D.routines.filter((r) => r.list.length).map((r) => [r.id, r.name])];
  /* Nothing can go on a start or the day before one. */
  const canLift = (D, day) => !D.starts.includes(day) && !D.starts.includes(add(day, 1));
  function dropRoutine(D, id) {
    D.routines = D.routines.filter((r) => r.id !== id);
    for (const k in D.liftPicks) if (D.liftPicks[k] === id) delete D.liftPicks[k];
    for (const k in D.liftMoves) if (D.liftMoves[k] === id) D.liftMoves[k] = 'off';
    D.liftWeek = D.liftWeek.map((t) => t === id ? 'off' : t);
    if (D.once && D.once.type === id) D.once = null;
  }
  const listFor = (D, type, day) => D.once && D.once.day === day && D.once.type === type ? D.once.list : planOf(D, type);
  /* Changes a workout. always also changes it for next time. */
  function changeList(D, type, day, always, fn) {
    const clone = (l) => l.map((x) => ({ ...x }));
    if (D.work && D.work.type === type) D.work.list = fn(clone(D.work.list));
    else if (!always || (D.once && D.once.day === day && D.once.type === type)) D.once = { day, type, list: fn(clone(listFor(D, type, day))) };
    if (always) { const r = D.routines.find((x) => x.id === type), l = fn(clone(planOf(D, type))); if (r) r.list = l; else D.plans[type] = l; }
  }
  const addTo = (x) => (l) => { if (l.some((y) => y.name === x.name)) return l; const at = x.boom ? l.reduce((n, y, i) => y.boom ? i + 1 : n, 0) : l.length; l.splice(at, 0, { ...x }); return l; };
  const swapIn = (from, x) => (l) => { const i = l.findIndex((y) => y.name === from); if (i < 0) return addTo(x)(l); if (l.some((y) => y.name === x.name)) return l; l[i] = { ...x }; return l; };
  const dropFrom = (name) => (l) => l.length > 1 ? l.filter((y) => y.name !== name) : l;
  /* Lifts with a weight that can be followed over time. */
  const liftNames = (D) => [...new Set([...LIFT_NAMES, ...[...Object.values(D.plans), ...D.routines.map((r) => r.list)].flat().filter((x) => !x.boom && !x.body).map((x) => x.name), ...D.lifts.flatMap((e) => Object.keys(e.sets).filter((n) => e.sets[n].some((s) => s.w !== undefined)))])];

  /* Hardest right after a start, lightest right before one, nothing the day before or the day of. */
  function liftPlan(D, day, today) {
    if (today && day < today && D.liftPast[day]) return D.liftPast[day];
    if (D.starts.includes(day) || D.starts.includes(add(day, 1))) return 'off';
    if (D.liftPicks[day]) return D.liftPicks[day];
    if (D.liftMoves[day]) return D.liftMoves[day];
    const prev = D.starts.filter((s) => s < day && between(s, day) <= 6).pop(), next = D.starts.find((s) => s > day);
    const left = next ? between(day, next) : 99;
    let type;
    if (prev) type = { 1: 'lower', 3: 'upper', 5: 'full' }[between(prev, day)] || 'off';
    else type = D.liftWeek[weekday(day)];
    if (type === 'off') return type;
    return left === 2 || (left === 3 && type === 'lower') ? 'full' : type;
  }
  const liftDone = (D, k) => D.lifts.some((e) => e.day === k);
  /* Rest days in the next week where a workout could go. */
  function moveTargets(D, from, today) {
    const out = [];
    for (let n = 0; n <= 6; n++) {
      const k = add(today, n);
      if (k !== from && liftPlan(D, k) === 'off' && !liftDone(D, k) && !D.starts.includes(k) && !D.starts.includes(add(k, 1))) out.push(k);
    }
    return out;
  }
  function moveLift(D, from, to) { const type = liftPlan(D, from); delete D.liftPicks[from]; delete D.liftPicks[to]; D.liftMoves[from] = 'off'; D.liftMoves[to] = type; }
  /* Did a workout on a different day than planned? Trade the days, so it isn't counted as a miss later. */
  function settleLift(D, day, type) {
    const planned = liftPlan(D, day);
    if (planned === type) return;
    for (let n = 1; n <= 6; n++) {
      const k = add(day, n);
      if (liftPlan(D, k) === type) { delete D.liftPicks[k]; delete D.liftPicks[day]; D.liftMoves[k] = planned; D.liftMoves[day] = type; return; }
    }
  }
  /* Workouts since the last planned one you missed. Rest days don't matter. */
  function liftStreak(D, today) {
    let missed = '';
    for (let k = D.liftFirst || today; k < today; k = add(k, 1)) if (liftPlan(D, k, today) !== 'off' && !liftDone(D, k)) missed = k;
    return new Set(D.lifts.filter((e) => e.day > missed).map((e) => e.day)).size;
  }
  const byDay = (a, b) => a.day < b.day ? -1 : a.day > b.day ? 1 : 0;
  const lastSets = (D, name) => {
    const e = [...D.lifts].sort(byDay).reverse().find((x) => (x.sets[name] || []).some((s) => s.w !== undefined));
    return e ? e.sets[name].filter((s) => s.w !== undefined) : [];
  };
  /* Best set of each workout: heaviest, then most reps. */
  const liftHistory = (D, name) => [...D.lifts].sort(byDay).map((e) => {
    const s = (e.sets[name] || []).filter((x) => x.w > 0).sort((a, b) => b.w - a.w || b.r - a.r)[0];
    return s && { day: e.day, w: s.w, r: s.r };
  }).filter(Boolean);
  function weekWeights(D) {
    const weeks = {};
    Object.entries(D.weights).forEach(([k, w]) => { const m = add(k, -((weekday(k) + 6) % 7)); (weeks[m] ??= []).push(w); });
    return Object.keys(weeks).sort().map((from) => ({ from, avg: Math.round(10 * weeks[from].reduce((a, b) => a + b, 0) / weeks[from].length) / 10, n: weeks[from].length }));
  }

  /* Accepts only a real backup from this app. */
  function readBackup(text) {
    let d; try { d = JSON.parse(text); } catch (e) { return null; }
    if (!d || d.v !== 1 || !Array.isArray(d.week) || d.week.length !== 7 || !d.week.every((t) => PICKABLE.includes(t))) return null;
    for (const k of ['starts', 'logs', 'checks', 'pens', 'games']) if (!Array.isArray(d[k])) return null;
    const D = { ...fresh(), ...d };
    // Version 1 called these Fastball and Change.
    const fix = (p) => { if (RENAMED[p.type]) p.type = RENAMED[p.type]; };
    D.pens.forEach((p) => p.pitches.forEach(fix));
    if (D.draft) { fix(D.draft); D.draft.pitches.forEach(fix); }
    D.arsenal = ALL_PITCHES.filter((p) => Array.isArray(D.arsenal) && D.arsenal.includes(p));
    if (!D.arsenal.length) D.arsenal = fresh().arsenal;
    const plain = (o) => o && typeof o === 'object' && !Array.isArray(o);
    for (const k of ['liftMoves', 'liftPast', 'weights', 'cues', 'gameTime', 'mine', 'plans', 'liftPicks']) if (!plain(D[k])) D[k] = {};
    if (!Array.isArray(D.lifts)) D.lifts = [];
    const tidy = (l) => Array.isArray(l) ? l.filter((x) => plain(x) && typeof x.name === 'string' && x.name).map((x) => ({ ...x, sets: Math.min(10, Math.max(1, parseInt(x.sets, 10) || 3)), reps: Math.min(100, Math.max(1, parseInt(x.reps, 10) || 8)) })) : [];
    D.routines = (Array.isArray(D.routines) ? D.routines : []).filter((r) => plain(r) && typeof r.id === 'string' && !WORKOUTS[r.id] && r.id !== 'off' && typeof r.name === 'string' && r.name).slice(0, MAX_ROUTINES).map((r) => ({ id: r.id, name: r.name.slice(0, 20), list: tidy(r.list) }));
    const real = (t) => !!workout(D, t);
    if (!Array.isArray(D.liftWeek) || D.liftWeek.length !== 7 || !D.liftWeek.every((t) => t === 'off' || real(t))) D.liftWeek = fresh().liftWeek;
    for (const k in D.liftPicks) if (!real(D.liftPicks[k])) delete D.liftPicks[k];
    for (const k in D.liftMoves) if (D.liftMoves[k] !== 'off' && !real(D.liftMoves[k])) D.liftMoves[k] = 'off';
    for (const k in D.plans) { D.plans[k] = tidy(D.plans[k]); if (!WORKOUTS[k] || !D.plans[k].length) delete D.plans[k]; }
    for (const k in D.mine) { const x = D.mine[k]; if (!plain(x) || !Array.isArray(x.m)) delete D.mine[k]; else { x.name = k; x.sets = parseInt(x.sets, 10) || 3; x.reps = parseInt(x.reps, 10) || 8; } }
    if (D.once) { if (!plain(D.once) || !real(D.once.type) || !tidy(D.once.list).length) D.once = null; else D.once.list = tidy(D.once.list); }
    if (D.sess && !(plain(D.sess) && TYPES[D.sess.type] && D.sess.type !== 'off' && typeof D.sess.day === 'string')) D.sess = null;
    if (D.work && !real(D.work.type)) D.work = null;
    // A workout left open by an older version keeps the exercises it started with.
    if (D.work && !tidy(D.work.list).length) D.work.list = workout(D, D.work.type).list.filter((x) => !ADDED.includes(x.name)).map((x) => ({ ...x })); else if (D.work) D.work.list = tidy(D.work.list);
    if (D.work) D.work.i = Math.min(Math.max(0, parseInt(D.work.i, 10) || 0), D.work.list.length - 1);
    D.liftPick = Array.isArray(D.liftPick) ? D.liftPick.filter((n) => liftNames(D).includes(n)).slice(0, 4) : fresh().liftPick;
    return D;
  }
  return { MAX_ROUTINES, workout, choices, canLift, dropRoutine, RAMP, RAMP_FROM, RAMP_TO, inRamp, dose, loadRamp, rampStart, planOf, listFor, changeList, addTo, swapIn, dropFrom, liftNames, PITCHES, ALL_PITCHES, WORKOUTS, LIFT_NAMES, liftPlan, liftDone, moveTargets, moveLift, settleLift, liftStreak, lastSets, liftHistory, weekWeights, TYPES, PICKABLE, ELBOW, fresh, key, date, add, between, weekday, plan, remember, aroundStart, addStart, removeStart, restDays, afterGame, warnings, threw, needsCheck, onPlan, miss, command, velos, weeks, readBackup, short };
})();
if (typeof module !== 'undefined') module.exports = Logic;
