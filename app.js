const L = Logic, SAVE = 'baseball-hq-v1';
let D = load(), today = L.key(new Date()), tab = 'home', view = 'home', F = {};
const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const id = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const wk = (k) => L.date(k).toLocaleDateString('en-US', { weekday: 'short' });
const mdy = (k) => L.date(k).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

function load() {
  let raw = null;
  try { raw = localStorage.getItem(SAVE); } catch (e) { return L.fresh(); }
  if (!raw) return L.fresh();
  const d = L.readBackup(raw);
  if (d) return d;
  try { localStorage.setItem(SAVE + '-unreadable-' + Date.now(), raw); } catch (e) {}
  return L.fresh();
}
function save() {
  try { localStorage.setItem(SAVE, JSON.stringify(D)); return true; }
  catch (e) { toast("Couldn't save. Your phone's storage may be full."); return false; }
}
let timer;
function toast(t) { const el = $('#toast'); el.textContent = t; el.classList.add('show'); clearTimeout(timer); timer = setTimeout(() => el.classList.remove('show'), 2600); }
const homeView = () => ({ home: 'home', lift: 'lift', recruit: 'recruit' }[tab] || 'today');
function go(v, f = {}) { view = v; F = f; if (v === 'session') stayAwake(); else { stopTimer(); letSleep(); } draw(); scrollTo(0, 0); }
const btn = (act, text, cls = '', data = '') => `<button class="${cls}" data-act="${act}" ${data}>${text}</button>`;
const svg = (d) => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const PIC = {
  ball: svg('<circle cx="12" cy="12" r="9"/><path d="M6 5.500c3 4 3 9 0 13M18 5.500c-3 4-3 9 0 13"/>'), zone: svg('<path d="M4 4h16v16H4zM4 9.300h16M4 14.700h16M9.300 4v16M14.700 4v16"/>'), game: svg('<path d="M12 3l9 9-9 9-9-9z"/><circle cx="12" cy="12" r="1.500"/>'), arm: svg('<path d="M2 12h5l3-7 4 14 3-7h5"/>'),
  chart: svg('<path d="M3 20h18M4 15l5-5 4 3 7-8"/>'), clock: svg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.500 2"/>'), trash: svg('<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5"/>'), more: svg('<path d="M9 5l7 7-7 7"/>'), check: svg('<path d="M5 13l5 5 9-11"/>'),
  gear: svg('<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.500"/><circle cx="8" cy="17" r="2.500"/>')
};
/* Leaving is always on the left. Finishing is always on the right. */
const bar = (left, mid, right) => `<header class="bar"><span>${left}</span><div>${mid}</div><span>${right}</span></header>`;
const form = (title, back = 'home', data = '') => bar(btn(back, 'Cancel', 'link', data), `<h1>${title}</h1>`, '');
const page = (title, act = 'home') => bar('', `<h1>${title}</h1>`, btn(act, 'Done', 'link'));
const foot = (html) => html;
const trash = (act, text, data = '') => btn(act, PIC.trash + text, 'trash', data);
const seg = (act, list, now, label) => `<div class="g${list.length}" role="group" aria-label="${label}">${list.map(([v, t]) => btn(act, t, v === now ? 'on' : '', `data-v="${v}" aria-pressed="${v === now}"`)).join('')}</div>`;
const err = (k) => F.err && F.err[k] ? `<p class="err" role="alert">${F.err[k]}</p>` : '';
const bad = (k) => F.err && F.err[k] ? 'bad' : '';
/* Shows the message next to the thing that needs fixing. */
function fail(k, text) { F.err = { [k]: text }; draw(); const el = $('main .err'); if (el) el.scrollIntoView({ block: 'center' }); }
/* Our own popup, so the buttons can say what they do. */
function ask({ title, text = '', yes, kill, no = 'Cancel' }) {
  return new Promise((done) => {
    const d = document.createElement('dialog');
    d.innerHTML = `<form method="dialog"><h2>${title}</h2>${text ? `<p>${text}</p>` : ''}${yes ? `<button class="yes" value="yes">${yes}</button>` : ''}${kill ? `<button class="kill" value="kill">${kill}</button>` : ''}<button value="no" autofocus>${no}</button></form>`;
    d.addEventListener('close', () => { d.remove(); done(d.returnValue || 'no'); });
    document.body.append(d); d.showModal();
  });
}
const plural = (n, one, many = one + 's') => `${n} ${n === 1 ? one : many}`;

function armPicker() {
  const spots = ['Shoulder', 'Bicep', L.ELBOW, 'Forearm', 'Other'];
  return `<div class="stack"><div class="row"><h2>Arm feel</h2><span class="mute small">1 is bad, 10 is great</span></div>
  <div class="g5">${[...Array(10)].map((_, i) => btn('feel', i + 1, F.feel === i + 1 ? 'on' : '', `data-v="${i + 1}" aria-pressed="${F.feel === i + 1}"`)).join('')}</div>${err('feel')}</div>
  <div class="stack"><h2>Any soreness?</h2><div class="g3">${btn('sore', 'None', F.sore.length ? '' : 'on', 'data-v=""')}${spots.map((s) => btn('sore', s, F.sore.includes(s) ? 'on' : '', `data-v="${s}" aria-pressed="${F.sore.includes(s)}"`)).join('')}</div>
  ${F.sore.includes(L.ELBOW) ? '<p>Heads up: inner elbow soreness is one to take seriously. Get it checked if it comes back or hurts while you throw. You can still save and keep your plan.</p>' : ''}</div>`;
}
const changeRows = (list) => `<div>${list.map((c) => `<div class="day"><span>${wk(c.day)}</span><span>${L.TYPES[c.to].name}<br><span class="mute small reg">${c.from === c.to ? 'No change' : 'Was ' + L.TYPES[c.from].name.toLowerCase()}</span></span><span class="mute small">${c.why}</span></div>`).join('')}</div>`;

const flame = (n, small, grew) => { const g = Math.min(1, Math.sqrt(n / 50)), px = Math.round(small ? 18 + 16 * g : 36 + 76 * g); return n ? `<svg viewBox="0 0 24 24" width="${px}" height="${px}" aria-hidden="true" ${grew ? 'class="grew"' : ''} style="flex-shrink:0"><path fill="#2e90ff" d="M13 1.500c.6 4.200 6.500 6.300 6.500 12.700A7.500 7.500 0 0 1 12 22a7.500 7.500 0 0 1-7.500-7.800c0-3.400 2.200-5 2.500-8 1.900.9 2.900 2.300 3 4.300 1.900-2.200 3.100-5.200 3-9z"/><path fill="#bfe0ff" d="M12.300 11c.3 2.200 3 3.200 3 6.300A3.300 3.300 0 0 1 12 20.800a3.300 3.300 0 0 1-3.300-3.500c0-2.500 2.900-3.300 3.600-6.300z"/></svg>` : ''; };
const weighCard = () => D.weights[today] && !F.reweigh ? `<div class="card row"><span>Weighed in: <b>${D.weights[today]} lb</b></span>${btn('reweigh', 'Edit', 'link')}</div>`
  : `<div class="card stack"><div class="row"><label for="lb"><b>Morning weight</b></label><span class="row" style="gap:8px"><input class="box ${bad('lb')}" id="lb" inputmode="decimal" maxlength="5" placeholder="lb" value="${esc(F.lb ?? D.weights[today] ?? '')}">${btn('weigh', 'Save')}</span></div>${err('lb')}</div>`;
const gear = () => btn('open', PIC.gear, 'link', 'data-v="settings" aria-label="Settings"');
const movePick = (k) => { const to = L.moveTargets(D, k, today); return to.length ? `<select data-move="${k}" aria-label="Move ${wk(k)} workout"><option value="">Move</option>${to.map((t) => `<option value="${t}">To ${t === today ? 'today' : wk(t)}</option>`).join('')}</select>` : ''; };
/* Picks a workout for one day: the three built-in ones or any saved routine. */
const pickDay = (k) => { const now = L.liftPlan(D, k); return L.canLift(D, k) && !L.liftDone(D, k) ? `<select data-pickday="${k}" aria-label="Change ${wk(k)} workout"><option value="">Change</option>${L.choices(D).filter(([v]) => v !== now).map(([v, t]) => `<option value="${esc(v)}">${esc(t)}</option>`).join('')}${D.liftPicks[k] ? '<option value="reset">Back to plan</option>' : ''}</select>` : ''; };
/* Points for a small line chart. */
const points = (list, w, h, pad) => { const lo = Math.min(...list), hi = Math.max(...list), y = (n) => hi === lo ? h / 2 : pad + (h - 2 * pad) * (hi - n) / (hi - lo); return list.map((n, i) => [pad + (w - 2 * pad) * i / Math.max(1, list.length - 1), y(n)].map((x) => Math.round(x * 10) / 10)); };

let E = null; // the bullpen or workout being edited
let histY = 0;
const call = (p) => ['hit', 'close'][L.miss(p.aim, p.land)] || 'miss';
const typeButtons = (list, now, act, many) => list.map((t) => { const on = many ? many.includes(t) : t === now; return btn(act, t, on ? 'on' : '', `data-v="${t}" aria-pressed="${on}"`); }).join('');
const strip = (list, src) => `<div class="strip">${list.map((p, i) => btn('fix', `${i + 1}. ${p.type}${p.velo ? ' ' + p.velo : ''}`, '', `data-v="${i}" data-src="${src}"`)).reverse().join('')}</div>`;
const ROWS = ['above the zone', 'high', 'middle height', 'low', 'below the zone'], COLS = ['way glove side', 'glove side', 'middle', 'arm side', 'way arm side'];
/* The strike zone from the mound, with home plate under it. */
const grid = (aim, land, aiming, text) => `<div><div class="zone ${aiming ? 'aiming' : ''}">${[...Array(25)].map((_, i) => { const r = Math.floor(i / 5), x = i % 5; return btn('box', text(i) || '', i === land && i !== aim ? 'land' : i === aim ? 'aim' : r > 0 && r < 4 && x > 0 && x < 4 ? 'in' : '', `data-v="${i}" aria-label="${ROWS[r]}, ${COLS[x]}${i === aim ? ', target' : ''}${i === land ? ', landed here' : ''}"`); }).join('')}</div>
  <div class="row mute small" style="margin-top:8px"><span>Glove side</span><span>Your view from the mound</span><span>Arm side</span></div></div>`;
const dateBox = () => `<label class="stack"><h2>Date</h2><input type="date" data-date max="${today}" value="${F.date}"></label>`;
/* History, newest first, a card for each week. */
function byWeek(list) {
  const weeks = {};
  [...list].reverse().sort((a, b) => a.e.day < b.e.day ? 1 : a.e.day > b.e.day ? -1 : 0).forEach((x) => { (weeks[L.add(x.e.day, -((L.weekday(x.e.day) + 6) % 7))] ??= []).push(x); });
  const now = L.add(today, -((L.weekday(today) + 6) % 7));
  return Object.keys(weeks).sort().reverse().map((w) => `<section class="stack"><h2>${w === now ? 'This week' : 'Week of ' + mdy(w)}</h2><div class="items">${weeks[w].map((x) => btn('edit', `<span><b>${x.t}, ${wk(x.e.day)} ${mdy(x.e.day)}</b><br><span class="mute small">${x.s}</span></span>${PIC.more}`, 'item', `data-l="${x.l}" data-v="${esc(x.e.id)}"`)).join('')}</div></section>`).join('');
}

/* ---------- Drill guides, shared by throwing and lifting ---------- */
const moveOf = (n) => Moves.ALL[n] || D.mine[n] || { name: n, m: [], alt: [] };
const cue = (key) => { const own = D.cues[key], base = Drills.ALL[key] ? Drills.guide(key) : Moves.ALL[key] || {}; return { do: own?.do ?? base.do ?? '', feel: own?.feel ?? base.feel ?? '', watch: own?.watch ?? base.watch ?? '' }; };
const guide = (key, name) => {
  const g = cue(key), parts = [['What to do', g.do], ['Feel you want', g.feel], ['Watch out for', g.watch]].filter((x) => x[1]);
  return `${parts.length ? `<div class="card guide">${parts.map(([t, x]) => `<div><b>${t}</b>${esc(x)}</div>`).join('')}</div>` : ''}
  <div class="${/^W\d$/.test(key) ? 'solo' : 'g2'}"><a class="btn" target="_blank" rel="noopener" href="https://www.youtube.com/results?search_query=${encodeURIComponent(name + (Drills.ALL[key] ? ' baseball pitcher drill' : ' exercise form'))}">Watch it</a>${btn('cue', parts.length ? 'Edit cues' : 'Add your cues', '', `data-v="${esc(key)}" data-name="${esc(name)}"`)}</div>`;
};
const zonesOf = (list) => [...new Set(list.flatMap((x) => moveOf(x.name).m))];
const zoneText = (z) => { const t = Moves.join(Moves.say(z)); return t ? t[0].toUpperCase() + t.slice(1) : 'No muscles picked'; };
const mini = (z) => `<div class="mini">${Body.draw(z, esc(zoneText(z)), false)}</div>`;
const scope = () => seg('scope', [['today', 'Just today'], ['always', 'From now on']], F.scope ??= 'today', 'Use it');
const dosePick = () => `<div class="g2">${[['sets', 'Sets', 1], ['reps', 'Reps', 1]].map(([k, t, by]) => `<div class="card stack tight mid" style="padding:12px 8px"><b class="small">${t}</b><div class="row" style="gap:4px;justify-content:center">${btn('step', '−', '', `data-k="${k}" data-v="-${by}" aria-label="Less ${t}"`)}<input class="box" style="width:52px" data-n="${k}" inputmode="numeric" maxlength="3" aria-label="${t}" value="${esc(F[k])}">${btn('step', '+', '', `data-k="${k}" data-v="${by}" aria-label="More ${t}"`)}</div></div>`).join('')}</div>${err('sets')}`;
const doseOf = (x) => `${x.sets} ${x.sets === 1 ? 'set' : 'sets'} of ${x.reps}${x.each ? ' each side' : ''}`;

/* ---------- The guided throwing session ---------- */
let K = null, tick = null, sound = null; // K is the timer that's running
const clockText = (k) => { const [h, m] = k.split(':').map(Number); return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`; };
const minus = (time, n) => { const [h, m] = time.split(':').map(Number), t = (h * 60 + m - n + 1440) % 1440; return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`; };
const twoAfter = (day) => D.starts.includes(L.add(day, -2));
const stepsFor = (day, type) => Drills.steps(type, L.dose(D, day, type), L.inRamp(D, day), twoAfter(day) && type !== 'start');
/* The next day of a kind, so a routine shows real numbers. */
const nextOf = (type) => { for (let n = 0; n < 60; n++) { const k = L.add(today, n); if (L.plan(D, k, today) === type) return k; } return ''; };
const routineOf = (type) => stepsFor(nextOf(type) || (L.inRamp(D, today) ? L.add(L.RAMP_TO, 1) : today), type);
const amount = (x) => x.ball ? `${x.n} throws, ${x.ball.replace(/ g$/, '').replace(', ', ' and ')} g, ${x.most}` : x.sub || (x.tiles || []).map(([v, k]) => k === 'Effort' ? `effort ${v}` : k === 'Feet' ? (/\d/.test(v) ? `${v} ft` : v.toLowerCase()) : `${v} ${k.toLowerCase()}`).join(', ') || 'Your normal distance';
const goalFor = (list) => list.reduce((s, x) => s + (x.n || 0), 0);
const penGoal = (day) => L.dose(D, day, L.plan(D, day, today)).pitches || D.penGoal;
const mmss = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
const beep = (hz) => { try { const o = sound.createOscillator(), g = sound.createGain(); o.frequency.value = hz; g.gain.value = .15; o.connect(g); g.connect(sound.destination); o.start(); o.stop(sound.currentTime + .25); } catch (e) {} };
function timerFor(x) {
  if (!x.hold) return null;
  if (K && K.id === x.id) return K;
  stopTimer(); const parts = [];
  for (let n = 0; n < x.sets; n++) for (let s = 0; s < x.sides; s++) { if (parts.length) parts.push({ name: x.sides > 1 ? 'Switch sides' : 'Quick rest', s: x.sides > 1 ? 5 : 15, gap: true }); parts.push({ name: x.sides > 1 ? (s ? 'Left side' : 'Right side') : `Hold ${n + 1} of ${x.sets}`, s: x.hold }); }
  return K = { id: x.id, parts, at: 0, left: x.hold, end: 0, on: false };
}
function stopTimer() { clearInterval(tick); tick = null; K = null; }
function runTimer() {
  clearInterval(tick); tick = setInterval(() => {
    if (!K || !K.on) return;
    let left = Math.ceil((K.end - Date.now()) / 1000);
    while (left <= 0 && K.on) {
      if (K.at === K.parts.length - 1) { K.on = false; K.done = true; K.left = 0; beep(880); clearInterval(tick); return view === 'session' && draw(); }
      K.at++; K.end += K.parts[K.at].s * 1000; left = Math.ceil((K.end - Date.now()) / 1000); beep(K.parts[K.at].gap ? 660 : 520);
      if (view === 'session') draw();
    }
    K.left = left; const el = $('#clock'); if (el) el.textContent = mmss(left);
  }, 200);
}
let awake = null;
const stayAwake = async () => { try { if (view === 'session' && navigator.wakeLock && !document.hidden) awake ??= await navigator.wakeLock.request('screen'); } catch (e) {} };
const letSleep = () => { if (awake) awake.release().catch(() => {}); awake = null; };

const doseNote = (k, t) => { const q = L.dose(D, k, t); return L.inRamp(D, k) && q.throws ? ` <span class="mute small reg">${q.pitches ? (q.pitchText || String(q.pitches)).replace(' to ', '-') + ' pitches' : q.throws + ' throws'}</span>` : ''; };
/* One line about a day's throwing. */
const throwLine = (k, t) => {
  const q = L.dose(D, k, t);
  if (t === 'start') return D.gameTime[k] ? `Warm up at ${clockText(minus(D.gameTime[k], Drills.CLOCK['Roll out']))}` : q.cap ? `${q.cap} pitches at most` : 'Game day';
  if (t === 'off') return D.games.some((g) => g.day === L.add(k, -1)) ? 'Recover from yesterday' : 'Rest your arm';
  return q.pitches ? `${(q.pitchText || String(q.pitches)).replace(' to ', '-')} pitches${q.effort ? ', effort ' + q.effort : ''}` : q.throws ? `${q.throws} throws, effort ${q.effort}` : L.TYPES[t].detail;
};
const views = {
  /* Today, this week's schedule, the numbers and the last few games. */
  home() {
    const next = D.starts.find((s) => s >= today), gap = next && L.between(today, next), type = L.plan(D, today), lt = L.liftPlan(D, today), W = L.workout(D, lt), threw = L.threw(D, today), lifted = L.liftDone(D, today), later = [1, 2, 3, 4, 5, 6].map((n) => L.add(today, n)).find((k) => L.liftPlan(D, k) !== 'off');
    const on = D.sess && D.sess.day === today, row = (c, k, t, s, b) => `<div class="go ${c}"><i></i><span><b class="small">${k}</b><br><b class="what">${t}</b><br><span class="mute small">${s}</span></span>${b}</div>`, done = `<b class="did">${PIC.check}Done</b>`;
    const monday = L.add(today, -((L.weekday(today) + 6) % 7)), week = [0, 1, 2, 3, 4, 5, 6].map((n) => L.add(monday, n));
    const cell = (c, name, did, rest) => `<span class="${c} ${did ? 'yes' : rest ? 'mute' : ''}">${did ? PIC.check : ''}<span>${name}</span></span>`;
    const rows = week.map((k) => {
      const past = k < today, t = past && !D.past[k] ? null : L.plan(D, k, today), l = past && !D.liftPast[k] ? null : L.liftPlan(D, k, today), a = L.threw(D, k), e = D.lifts.find((x) => x.day === k), lw = e ? { name: e.name || L.workout(D, e.type)?.name || 'Workout' } : l && L.workout(D, l);
      const tn = t && !(a && t === 'off') ? L.TYPES[t].name : a ? 'Threw' : '–';
      return `<div class="wd ${k === today ? 'now' : past ? 'past' : ''}" ${k === today ? 'aria-current="date"' : ''}><b>${wk(k)} <span>${L.date(k).getDate()}</span></b>${cell('t', tn, a, !t || t === 'off')}${cell('l', lw ? esc(lw.name) : l ? 'Rest' : '–', !!e, !lw)}</div>`;
    }).join('');
    const n = L.liftStreak(D, today), v = L.velos(D), best = v.length ? Math.max(...v.map((x) => x.velo)) : null, w = L.weekWeights(D), now = w[w.length - 1], old = w[Math.max(0, w.length - 5)], up = now ? Math.round((now.avg - old.avg) * 10) / 10 : 0;
    const feels = [...D.logs, ...D.checks, ...D.pens, ...D.games].filter((e) => e.feel && e.day > L.add(today, -7) && e.day <= today).map((e) => e.feel), feel = feels.length ? Math.round(10 * feels.reduce((a, b) => a + b, 0) / feels.length) / 10 : null;
    const stat = (to, t, x, s, pre = '') => btn('homeTo', `<b class="small mute">${t}</b><span class="num2">${pre}<span class="big">${x}</span></span><span class="mute small reg">${s}</span>`, 'stat', `data-v="${to}"`);
    const games = [...D.games].sort((a, b) => a.day < b.day ? 1 : -1).slice(0, 3);
    return `<div class="row"><h2>${L.date(today).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}</h2>${next ? `<b class="acc">${gap === 0 ? 'Start today' : gap === 1 ? 'Start tomorrow' : 'Start in ' + gap + ' days'}</b>` : ''}</div>
    <div class="card stack" style="gap:16px"><h2 class="acc">Today</h2>${row('t', 'Throwing', L.TYPES[type].name, throwLine(today, type), threw && !on ? done : type === 'off' ? '' : btn('homeThrow', on ? 'Continue' : 'Start'))}
    ${row('l', 'Lifting', D.work ? esc(L.workout(D, D.work.type).name) : W ? esc(W.name) : 'Rest', D.work ? 'Workout in progress' : W ? plural(L.listFor(D, lt, today).length, 'exercise') : later ? `${esc(L.workout(D, L.liftPlan(D, later)).name)} ${later === L.add(today, 1) ? 'tomorrow' : 'on ' + wk(later)}` : 'Nothing planned this week', D.work ? btn('homeLift', 'Continue') : lifted ? done : W ? btn('homeLift', 'Start') : '')}</div>
    <div class="card"><h2 class="acc" style="margin-bottom:8px">This week</h2><div class="wd head"><span></span><b class="t">Throwing</b><b class="l">Lifting</b></div>${rows}</div>
    <div class="g2">${stat('lift:ltrends', 'Workouts in a row', n, n ? 'Keep it alive' : 'Finish one to light it', flame(n, true))}${stat('throw:trends', 'Top velo', best ?? '–', best ? (best >= D.veloGoal ? `You hit ${D.veloGoal}` : `${D.veloGoal - best} mph to go`) : `Goal: ${D.veloGoal} mph`)}
    ${stat('lift:ltrends', 'Body weight', now ? now.avg : '–', !now ? 'Weigh in mornings' : now === old ? "This week's average" : up ? `${up > 0 ? 'Up' : 'Down'} ${Math.abs(up)} since ${mdy(old.from)}` : `Same as ${mdy(old.from)}`)}${stat('throw:history', 'Arm feel', feel ?? '–', feel ? '7-day average' : 'Rate it as you log')}</div>
    <div class="stack"><h2 class="acc">Recent outings</h2>${games.length ? `<div class="card" style="padding:6px 16px">${games.map((g) => `<div class="out"><b>${wk(g.day)}, ${mdy(g.day)}</b><b>${g.ip || 0} IP, ${g.runs || 0} R</b><span class="mute small">${g.pitches || 0} pitches${g.strikes && g.pitches ? `, ${Math.round(100 * g.strikes / g.pitches)}% strikes` : ''}</span><span class="mute small">${g.k || 0} K, ${g.walks || 0} BB</span></div>`).join('')}</div>` : `<div class="card mute">Your games show up here once you log one.${next ? ` Your next start is ${wk(next)}, ${mdy(next)}.` : ''}</div>`}</div>`;
  },
  session() {
    const S = D.sess; if (!S) return views.today();
    const list = stepsFor(S.day, S.type), x = list[S.i = Math.min(S.i, list.length - 1)], st = Drills.stages(list), at = st.findIndex((s) => S.i >= s.from && S.i < s.from + s.n), s = st[at], nx = list[S.i + 1], goal = goalFor(list);
    const t = timerFor(x), time = S.type === 'start' && D.gameTime[S.day], next = st[at + 1], part = t && t.parts[t.at];
    const by = time && next && Drills.CLOCK[next.name] ? `<p class="mute small mid">Finish this part by <b class="acc">${clockText(minus(time, Drills.CLOCK[next.name]))}</b></p>` : '';
    const counts = x.n && x.stage === 'Plyo balls';
    return `${bar(btn('leaveSess', 'Close', 'link'), `<b>${s.name}${s.n > 1 ? `, ${S.i - s.from + 1} of ${s.n}` : ''}</b>`, next ? btn('skipStage', 'Skip all', 'link') : '')}
    <div class="dots" aria-hidden="true">${st.map((_, i) => `<i class="${i === at ? 'now' : i < at ? 'done' : ''}"></i>`).join('')}</div>${by}
    <div class="stack tight mid"><b class="acc small">${x.label}</b><h1>${x.name}</h1><p class="mute">${counts ? (goal > x.n && L.inRamp(D, S.day) && S.type !== 'start' ? `Counts toward your ${goal} throws` : 'Easy throws into the wall') : x.sub || x.note || ''}</p></div>
    ${t ? `<div class="stack mid"><b class="${part.gap ? 'acc' : 'mute'}" id="part">${t.done ? 'Done' : t.parts.length > 1 ? part.name : '&nbsp;'}</b><div class="timer" id="clock" role="timer">${mmss(t.left)}</div>${t.done ? btn('timerAgain', 'Do it again') : btn('timer', t.on ? 'Pause' : t.at || t.left < part.s ? 'Keep going' : x.sides > 1 ? 'Start right side' : 'Start', t.on ? '' : 'main')}</div>` : ''}
    ${x.ball ? `<div class="dose"><div><strong>${x.ball} g</strong><span>${x.ball.includes(',') ? 'Balls, 5 throws each' : 'Ball'}</span></div><div><strong>${x.n}</strong><span>Throws</span></div></div>`.replace(' g g', ' g') + `<div class="card stack"><div class="row"><h2>Intensity</h2><b class="acc" style="font-size:24px">${x.most}</b></div><div class="meter"><i style="width:${x.pct}%"></i></div><p class="mute small">Go easier than you think. Your elbow takes more stress than it feels like.</p></div>` : ''}
    ${x.tiles && x.tiles.length ? `<div class="dose">${x.tiles.map(([v, k]) => `<div><strong class="${String(v).length > 8 ? 'sm' : ''}">${v}</strong><span>${k}</span></div>`).join('')}</div>` : ''}
    ${x.pen ? btn('open', D.draft ? 'Continue pitch chart' : 'Open pitch chart', 'main', 'data-v="pen"') : ''}
    ${guide(x.id, x.name)}
    ${x.label === 'Throwing' ? `<div class="card row"><label for="so"><b>Total so far</b><br><span class="mute small">${goal && L.inRamp(D, S.day) && S.type !== 'start' ? `Goal: ${goal}, with plyos` : 'Plyos count too'}</span></label><div class="row" style="gap:6px">${btn('sessStep', '−', 'step', 'data-v="-1" aria-label="One less"')}<input class="box" style="width:60px" id="so" data-so inputmode="numeric" maxlength="3" value="${S.n}">${btn('sessStep', '+', 'step', 'data-v="1" aria-label="One more"')}</div></div>` : ''}
    <div class="${S.i ? 'nextback' : ''}">${S.i ? btn('sessBack', 'Back') : ''}${btn('sessNext', nx ? 'Next: ' + (nx.stage === x.stage ? nx.name : nx.stage) : S.type === 'start' ? 'Log the game' : 'Finish and log it', x.pen ? '' : 'main')}</div>
    ${nx ? btn('sessSkip', 'Skip this one', 'link') : ''}`;
  },
  /* Every kind of day's routine, to read through any time. */
  plans() {
    const kinds = ['light', 'medium', 'longtoss', 'bullpen', 'start', ...['tryout', 'sim'].filter(nextOf)], t = F.type ??= kinds.find((k) => nextOf(k) === today) || kinds[0], day = nextOf(t), list = routineOf(t);
    return `${bar(btn('home', 'Back', 'link'), '<h1>Routines</h1>', '')}
    <div class="g3" role="group" aria-label="Kind of day">${kinds.map((k) => btn('planKind', L.TYPES[k].name, k === t ? 'on' : '', `data-v="${k}" aria-pressed="${k === t}"`)).join('')}</div>
    <p class="mute small mid">${day ? `${day === today ? 'Planned for today' : `Next one: ${wk(day)}, ${mdy(day)}`}. The numbers are for that day.` : 'None planned right now.'}</p>
    ${Drills.stages(list).map((s) => `<section class="stack" style="gap:8px"><div class="row"><h2 class="acc">${s.name}</h2>${t === 'start' && Drills.CLOCK[s.name] ? `<span class="mute small">${Drills.CLOCK[s.name]} min before</span>` : ''}</div><div class="items">${list.slice(s.from, s.from + s.n).map((x, i) => btn('planDrill', `<b>${x.name}</b><span class="mute small">${amount(x)}</span>`, 'item slim', `data-v="${s.from + i}"`)).join('')}</div></section>`).join('')}`;
  },
  planDrill() {
    const x = routineOf(F.type)[F.i];
    return `${bar(btn('planBack', 'Back', 'link'), `<b>${x.stage}</b>`, '')}<div class="stack tight mid"><b class="acc small">${x.label}</b><h1>${x.name}</h1><p class="mute">${amount(x)}</p>${x.note ? `<p class="mute small">${x.note}</p>` : ''}</div>${guide(x.id, x.name)}`;
  },
  cue() {
    const g = F.g ??= cue(F.key);
    return `${form('Cues', 'cueBack')}<p class="mute mid">${esc(F.name)}</p>${[['do', 'What to do'], ['feel', 'Feel you want'], ['watch', 'Watch out for']].map(([k, t]) => `<label class="note">${t}<textarea data-g="${k}" maxlength="300">${esc(g[k])}</textarea></label>`).join('')}${btn('cueSave', 'Save cues', 'main')}${D.cues[F.key] ? btn('cueReset', 'Go back to the original', 'link') : ''}`;
  },
  /* The exercises in one workout: swap, remove, add. */
  moves() {
    const list = L.listFor(D, F.type, today), always = (F.scope ??= 'today') === 'always', show = always ? L.planOf(D, F.type) : list;
    const W = L.workout(D, F.type), one = W.mine;
    return `${page(esc(W.name))}${one && !W.list.length ? '<p class="mute mid">Nothing here yet. Add your first exercise.</p>' : `${scope()}<p class="mute small mid">${always ? one ? 'Changes here are saved to this routine.' : 'Changes here stick for every ' + W.name.toLowerCase() + ' workout.' : 'Changes here are only for today.'}</p>`}
    <div class="items">${show.map((x) => `<div class="mv"><span><b>${esc(x.name)}</b><br><span class="mute small">${doseOf(x)}</span></span><span class="row" style="gap:6px">${btn('swap', 'Swap', '', `data-v="${esc(x.name)}" aria-label="Swap ${esc(x.name)}"`)}${btn('dropMove', PIC.trash, 'ico', `data-v="${esc(x.name)}" aria-label="Remove ${esc(x.name)}"`)}</span></div>`).join('')}</div>${err('drop')}
    ${btn('addMove', 'Add an exercise', 'main')}
    ${show.length ? `<div class="card">${Body.draw(zonesOf(show), esc(zoneText(zonesOf(show))))}<p class="mute small mid" style="margin-top:8px">${zoneText(zonesOf(show))}</p></div>` : ''}
    ${one ? `${btn('renameRoutine', 'Rename')}${trash('dropRoutine', 'Delete routine')}` : ''}
    ${(D.plans[F.type] && !one) || (D.once && D.once.day === today && D.once.type === F.type) ? btn('resetMoves', 'Go back to the original list', 'link') : ''}`;
  },
  /* Naming a new routine, or renaming one. */
  routine() {
    return `${form(F.edit ? 'Rename' : 'New routine', F.edit ? 'routineBack' : 'home')}<label class="field">Name<input data-n="name" class="${bad('name')}" maxlength="20" placeholder="Arm day" value="${esc(F.name ?? '')}"></label>${err('name')}
    ${F.edit ? '' : `<div class="stack"><h2>Start with</h2><div class="g2">${[['', 'Empty'], ...L.choices(D)].map(([v, t]) => btn('routineFrom', esc(t), (F.from || '') === v ? 'on' : '', `data-v="${esc(v)}" aria-pressed="${(F.from || '') === v}"`)).join('')}</div><p class="mute small">Starting from a workout copies its exercises. Changing your copy won't change the original.</p></div>`}
    ${btn('saveRoutine', F.edit ? 'Save name' : 'Create routine', 'main')}`;
  },
  /* Swapping one exercise for another, or adding one. */
  swap() {
    const have = (D.work ? D.work.list : L.listFor(D, F.type, today)).map((x) => x.name), from = F.from && moveOf(F.from), to = F.to && moveOf(F.to);
    const picks = from ? [...new Set([...from.alt, ...(F.to ? [F.to] : [])])].filter((n) => !have.includes(n) || n === F.to) : [];
    const lost = from && to ? from.m.filter((z) => !to.m.includes(z)) : [], both = from && to ? from.m.filter((z) => to.m.includes(z)) : [], more = from && to ? to.m.filter((z) => !from.m.includes(z)) : [];
    const words = !to ? '' : !from ? zoneText(to.m) : !lost.length && !more.length ? 'Works the same muscles.' : `${esc(to.name)} works your ${Moves.join(Moves.say(to.m)) || 'own picks'}${lost.length ? `, but not your ${Moves.join(Moves.say(lost), 'or')}` : ''}.`;
    return `${form(from ? 'Swap' : 'Add', 'moveBack')}
    ${from ? `<div class="stack"><h2>Same job as ${esc(from.name)}</h2><div class="g2">${picks.map((n) => btn('pickMove', esc(n), n === F.to ? 'on' : '', `data-v="${esc(n)}" aria-pressed="${n === F.to}"`)).join('')}${btn('ownMove', 'Add my own')}</div>${btn('every', 'See every exercise')}</div>` : ''}
    ${to ? `<div class="card">${from ? `<div class="g2 mid"><div>${mini(from.m)}<p class="mute small">${esc(from.name)}</p></div><div>${mini(to.m)}<p class="small"><b>${esc(to.name)}</b></p></div></div>` : `<div class="stack mid"><h2>${esc(to.name)}</h2>${mini(to.m)}</div>`}</div><p class="mute small mid">${words}</p>
    ${guide(to.name, to.name)}${dosePick()}<div class="stack"><h2>Use it</h2>${scope()}</div>${btn('useMove', (from ? 'Swap to ' : 'Add ') + esc(to.name), 'main')}${D.mine[to.name] ? trash('dropMine', 'Delete this from my exercises') : ''}` : ''}`;
  },
  every() {
    const have = (D.work ? D.work.list : L.listFor(D, F.type, today)).map((x) => x.name), mine = Object.keys(D.mine), all = [...(mine.length ? [['Mine', mine]] : []), ...Object.entries(Moves.GROUPS).map(([g, t]) => [t, Object.values(Moves.ALL).filter((x) => x.group === g).map((x) => x.name)])];
    return `${form(F.from ? 'Swap' : 'Add', F.from ? 'everyBack' : 'moveBack')}${btn('ownMove', 'Add my own')}
    ${all.map(([t, l]) => [t, l.filter((n) => !have.includes(n))]).filter((x) => x[1].length).map(([t, l]) => `<div class="stack"><h2>${t}</h2><div class="g2">${l.map((n) => btn('pickMove', esc(n), '', `data-v="${esc(n)}"`)).join('')}</div></div>`).join('')}`;
  },
  own() {
    F.m ??= [];
    return `${form('My exercise', F.from ? 'everyBack' : 'every')}<label class="field">Name<input data-n="name" class="${bad('name')}" maxlength="32" placeholder="Hip thrust" value="${esc(F.name ?? '')}"></label>${err('name')}
    <div class="stack"><h2>What does it work?</h2><div class="g3">${Object.entries(Moves.ZONES).map(([z, t]) => btn('zone', t, F.m.includes(z) ? 'on' : '', `data-v="${z}" aria-pressed="${F.m.includes(z)}"`)).join('')}</div>${err('m')}</div>
    <div class="card">${Body.draw(F.m, esc(zoneText(F.m)))}</div>
    <div class="card"><label class="set" style="padding:0;min-height:44px"><span><b>Track weight</b></span><input class="switch" type="checkbox" role="switch" aria-label="Track weight" data-track ${F.track === false ? '' : 'checked'}></label></div>
    ${dosePick()}${scope()}${btn('saveOwn', 'Save and use it', 'main')}`;
  },
  lift() {
    const type = L.liftPlan(D, today), W = L.workout(D, type), done = L.liftDone(D, today), n = L.liftStreak(D, today), game = D.starts.includes(today), before = D.starts.includes(L.add(today, 1)), after = D.starts.includes(L.add(today, -1));
    const why = { lower: after ? 'you started yesterday, so your legs get the most time to recover before the next one.' : 'legs and hips are where a lot of your velocity comes from.', upper: 'a strong back and shoulders help slow your arm down after release.', full: "it keeps you strong without making you sore." }[type] || 'you picked this one for today.';
    const days = [1, 2, 3, 4, 5, 6].map((x) => L.add(today, x));
    const show = F.body || (W ? type : days.map((k) => L.liftPlan(D, k)).find((t) => t !== 'off') || 'lower'), Z = zonesOf(D.work && D.work.type === show ? D.work.list : L.listFor(D, show, today));
    return `<div class="row"><h2>${L.date(today).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}</h2><span class="row" style="gap:6px">${flame(n, true, F.grew)}<b>${n} in a row</b>${gear()}</span></div>
    ${weighCard()}
    <div class="hero"><div class="big wrap ${W && W.name.length > 9 ? 'long' : ''}">${W ? esc(W.name) : 'Rest'}</div><p class="lead">${W ? W.mine ? 'My routine, ' + plural(L.listFor(D, type, today).length, 'exercise') : W.level + ' day of the week' : game ? 'Game day' : before ? 'Day before your start' : 'No lifting today'}</p><p class="small">Why: ${W ? why : game || before ? 'you want fresh legs on the mound.' : "you get stronger while you recover. Rest days don't break your streak."}</p>${D.work ? btn('open', 'Continue workout', '', 'data-v="workout"') : done ? '<b>Done for today</b>' : W ? btn('startLift', 'Start workout', '', `data-v="${type}"`) : ''}</div>
    ${done || D.work || !L.canLift(D, today) ? '' : `<div class="card two"><div class="row"><span>${W ? 'Want a different routine?' : 'Want to lift anyway?'}</span>${pickDay(today)}</div>${W && movePick(today) ? `<div class="row"><span>Can't lift today? Move it and keep your streak.</span>${movePick(today)}</div>` : ''}</div>`}
    ${btn('lplans', 'See every workout')}
    <div class="card stack"><h2>Muscles worked</h2><div class="g3" role="group" aria-label="Workout">${L.choices(D).map(([v, t]) => btn('body', esc(t), v === show ? 'on' : '', `data-v="${esc(v)}" aria-pressed="${v === show}"`)).join('')}</div>${Body.draw(Z, esc(zoneText(Z)))}<p class="mute small mid">${zoneText(Z)}</p>${D.work ? '' : btn('openMoves', 'Change exercises', '', `data-v="${show}"`)}</div>
    <div class="stack"><div class="row"><h2>My routines</h2><span class="mute small">${D.routines.length} of ${L.MAX_ROUTINES}</span></div>${D.routines.length ? `<div class="items">${D.routines.map((x) => btn('openRoutine', `<span><b>${esc(x.name)}</b><br><span class="mute small">${x.list.length ? plural(x.list.length, 'exercise') : 'Empty. Add an exercise to use it.'}</span></span>${PIC.more}`, 'item', `data-v="${esc(x.id)}"`)).join('')}</div>` : '<p class="mute small">Build your own workouts, then pick them with Change on any day.</p>'}${D.routines.length < L.MAX_ROUTINES ? btn('newRoutine', 'New routine') : ''}</div>
    <div class="g2">${btn('open', 'Trends', '', 'data-v="ltrends"')}${btn('open', 'History', '', 'data-v="lhistory"')}</div>
    <div><h2 style="padding-bottom:8px">Next 6 days</h2>${days.map((k) => { const t = L.liftPlan(D, k), s = D.starts.includes(k); return `<div class="day"><span>${wk(k)}</span><span class="${s ? 'acc' : t === 'off' ? 'mute' : ''}">${s ? 'Start' : t === 'off' ? 'Rest' : esc(L.workout(D, t).name)}${t !== 'off' ? ` <span class="mute small reg">${L.workout(D, t).level}</span>` : ''}</span>${t === 'off' ? '' : movePick(k)}${pickDay(k)}</div>`; }).join('')}</div>
    ${D.work || (!done && L.canLift(D, today)) ? '' : `<div class="stack"><h2>Do a different workout today</h2><div class="g3">${L.choices(D).map(([k, t]) => btn('startLift', esc(t), '', `data-v="${esc(k)}"`)).join('')}</div></div>`}`;
  },
  /* Every workout, to read through any time. */
  lplans() {
    const all = L.choices(D), days = [...Array(14)].map((_, n) => L.add(today, n)), next = (k) => days.find((x) => L.liftPlan(D, x) === k && !(x === today && L.liftDone(D, x)));
    const t = F.type ??= (all.map(([k]) => [k, next(k)]).filter((x) => x[1]).sort((a, b) => a[1] < b[1] ? -1 : 1)[0] || all[0])[0], day = next(t), list = L.planOf(D, t), Z = zonesOf(list);
    const part = (name, l) => l.length ? `<section class="stack" style="gap:8px"><h2 class="acc">${name}</h2><div class="items">${l.map((x) => btn('liftMove', `<b>${esc(x.name)}</b><span class="mute small">${doseOf(x)}</span>`, 'item slim', `data-v="${esc(x.name)}"`)).join('')}</div></section>` : '';
    return `${bar(btn('home', 'Back', 'link'), '<h1>Workouts</h1>', '')}
    <div class="g3" role="group" aria-label="Workout">${all.map(([k, n]) => btn('planKind', esc(n), k === t ? 'on' : '', `data-v="${esc(k)}" aria-pressed="${k === t}"`)).join('')}</div>
    <p class="mute small mid">${day ? day === today ? 'Planned for today.' : `Next one: ${wk(day)}, ${mdy(day)}.` : 'Not planned in the next 2 weeks.'}</p>
    ${part('Explosive', list.filter((x) => x.boom))}${part('Strength', list.filter((x) => !x.boom))}
    <div class="card">${Body.draw(Z, esc(zoneText(Z)))}<p class="mute small mid" style="margin-top:8px">${zoneText(Z)}</p></div>
    ${D.work ? '' : btn('openMoves', 'Change exercises', '', `data-v="${esc(t)}"`)}`;
  },
  liftMove() {
    const x = L.planOf(D, F.type).find((y) => y.name === F.name), m = moveOf(x.name), old = L.lastSets(D, x.name);
    return `${bar(btn('planBack', 'Back', 'link'), `<b>${x.boom ? 'Explosive' : 'Strength'}</b>`, '')}<div class="stack tight mid"><h1 class="wrap">${esc(x.full || x.name)}</h1><p class="mute">${doseOf(x)}</p></div>
    <div class="card stack mid">${mini(m.m)}<p class="mute small">${zoneText(m.m)}</p></div>${old.length ? `<div class="card stack tight mid"><b>Last time</b><span class="mute">${old.map((o) => `<span style="white-space:nowrap">${o.w} lb x ${o.r}</span>`).join(', ')}</span></div>` : ''}${guide(x.name, x.name)}`;
  },
  workout() {
    const K = D.work; if (!K) return views.lift();
    const list = K.list, x = list[K.i], weighted = !x.boom && !x.body, sets = K.sets[x.name] ??= [], old = L.lastSets(D, x.name), nx = list[K.i + 1];
    const rows = [...Array(x.sets)].map((_, i) => {
      const s = sets[i] ??= {}, g = ghost(x, i);
      return `<div class="lift ${weighted ? '' : 'nw'}"><b>${i + 1}</b>${weighted ? `<input class="${bad('w' + i)}" data-set="${i}" data-f="w" inputmode="decimal" maxlength="5" aria-label="Set ${i + 1} weight in pounds" placeholder="${g ?? 'lb'}" value="${esc(s.w)}">` : ''}<input class="${bad('r' + i)}" data-set="${i}" data-f="r" inputmode="numeric" maxlength="3" aria-label="Set ${i + 1} reps" placeholder="${x.reps}" value="${esc(s.r)}">${btn('check', `<span>${PIC.check}</span>`, 'ck' + (F.pop === i ? ' pop' : ''), `data-v="${i}" aria-pressed="${!!s.done}" aria-label="Set ${i + 1} done"`)}</div>${err('w' + i)}${err('r' + i)}`;
    }).join('');
    const first = weighted && !old.length && !sets.some((s) => s.done);
    return `${bar(btn('leaveLift', 'Close', 'link'), `<b>${esc(L.workout(D, K.type).name)}, ${K.i + 1} of ${list.length}</b>`, btn('finishLift', 'Finish', 'link'))}
    <div class="dots" aria-hidden="true">${list.map((l, i) => `<i class="${i === K.i ? 'now' : (K.sets[l.name] || []).filter((s) => s.done).length >= l.sets ? 'done' : ''}"></i>`).join('')}</div>
    <div class="row"><div class="stack tight" style="flex:1;min-width:0"><b class="acc small">${x.boom ? 'Explosive' : 'Strength'}</b><h1 class="wrap">${esc(x.full || x.name)}</h1><p class="mute">${doseOf(x)}</p></div><div style="width:138px;flex-shrink:0">${mini(moveOf(x.name).m)}</div></div>
    ${btn('swap', 'Taken? Swap it', '', `data-v="${esc(x.name)}"`)}
    <div class="stack" style="gap:8px"><div class="lift mute small ${weighted ? '' : 'nw'}"><span>Set</span>${weighted ? '<span>Weight</span>' : ''}<span>Reps</span><span>Done</span></div>${rows}</div>${err('sets')}
    <p class="mute small">${x.boom ? 'Go all out on every rep and rest fully between sets. Stop if you start slowing down.' : first ? 'First time doing this one. Pick a weight you can control for every rep.' : weighted ? 'Grey numbers are your last weight. Tap the circle to use them, or type over them.' : ''}</p>
    ${guide(x.name, x.name)}
    ${foot(`<div class="${K.i ? 'nextback' : ''}">${K.i ? btn('goLift', 'Back', '', 'data-v="-1"') : ''}${nx ? btn('goLift', 'Next: ' + esc(nx.name), 'main', 'data-v="1"') : btn('finishLift', 'Finish workout', 'main')}</div>`)}
    <div class="g2">${btn('addMove', 'Add an exercise')}${btn('dropMove', 'Remove this one', '', `data-v="${esc(x.name)}"`)}</div>${err('drop')}`;
  },
  ltrends() {
    const n = L.liftStreak(D, today), W = L.weekWeights(D).slice(-8), now = W[W.length - 1], P = W.length > 1 ? points(W.map((w) => w.avg), 350, 90, 9) : null;
    return `${page('Lift trends')}
    <div class="card row" style="justify-content:flex-start;gap:16px;min-height:140px">${n ? `<span style="width:112px;display:flex;justify-content:center;flex-shrink:0">${flame(n)}</span>` : ''}<div><div class="big" style="font-size:56px">${n}</div><b>${n === 1 ? 'workout' : 'workouts'} in a row</b><br><span class="mute small">Move a workout and you keep it. Miss one and it resets.</span></div></div>
    <div class="stack"><div class="row"><div><h2>Body weight</h2><span class="mute small">${now ? 'Average for each week, in lb' : 'Weigh in each morning to start this'}</span></div>${now ? `<span class="big">${now.avg}</span>` : ''}</div>${P ? `<svg viewBox="0 0 350 110" role="img" aria-label="Weekly average weight from ${W[0].avg} to ${now.avg} pounds"><polyline points="${P.map((p) => p.join()).join(' ')}" fill="none" stroke="#fff" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${P[P.length - 1][0]}" cy="${P[P.length - 1][1]}" r="7" fill="#fff"/><text x="0" y="107" fill="#b4b4b8" font-size="13">Week of ${mdy(W[0].from)}</text><text x="350" y="107" fill="#b4b4b8" font-size="13" text-anchor="end">This week</text></svg>`.replace('This week', now.from === L.add(today, -((L.weekday(today) + 6) % 7)) ? 'This week' : 'Week of ' + mdy(now.from)) : ''}</div>
    <div class="stack"><div class="row"><div><h2>Strength</h2><span class="mute small">${F.pick ? D.liftPick.length + ' of 4 picked' + (D.liftPick.length === 4 ? '. Tap one to remove it.' : '') : 'Best set from each workout'}</span></div>${btn('pickLifts', F.pick ? 'Done' : 'Choose lifts')}</div>
    ${F.pick ? `<div class="g2">${L.liftNames(D).map((t) => btn('pickLift', esc(t), D.liftPick.includes(t) ? 'on' : '', `data-v="${esc(t)}" aria-pressed="${D.liftPick.includes(t)}"`)).join('')}</div>${err('pick')}` : D.liftPick.map((t) => {
      const h = L.liftHistory(D, t).slice(-12), a = h[0], b = h[h.length - 1], up = b ? Math.round((b.w - a.w) * 10) / 10 : 0;
      return `<div class="card row"><div style="flex:1;min-width:0"><b>${esc(t)}</b><br><span class="mute small">${!b ? 'Not done yet' : h.length < 2 ? 'First one logged' : up > 0 ? 'Up ' + up + ' lb since ' + mdy(a.day) : up < 0 ? 'Down ' + -up + ' lb since ' + mdy(a.day) : 'Same as ' + mdy(a.day)}</span></div>${h.length > 1 ? `<svg viewBox="0 0 84 44" width="62" height="34" aria-hidden="true"><polyline points="${points(h.map((x) => x.w), 84, 44, 5).map((p) => p.join()).join(' ')}" fill="none" stroke="var(--accent)" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/></svg>` : ''}${b ? `<b style="white-space:nowrap">${b.w} lb x ${b.r}</b>` : ''}</div>`;
    }).join('') || '<p class="mute">Choose up to 4 lifts to follow.</p>'}</div>`;
  },
  lhistory() {
    const now = F.filter || 'all', all = D.lifts.map((e) => ({ e, l: 'lifts', t: esc(e.name || L.workout(D, e.type)?.name || 'Workout'), s: plural(Object.values(e.sets).flat().length, 'set') })).filter((x) => now === 'all' || (now === 'mine' ? !L.WORKOUTS[x.e.type] : x.e.type === now)), own = D.lifts.some((e) => !L.WORKOUTS[e.type]);
    return `${page('History')}${seg('filter', [['all', 'All'], ...Object.entries(L.WORKOUTS).map(([k, w]) => [k, w.name]), ...(own ? [['mine', 'Mine']] : [])], now, 'Show')}${byWeek(all) || `<div class="card stack"><p>${D.lifts.length ? 'None of these yet.' : 'No workouts yet. Finished workouts show up here, and you can tap one to fix it.'}</p></div>`}`;
  },
  liftEdit() {
    const w = { name: esc(E.name || L.workout(D, E.type)?.name || 'Workout') };
    return `${form(`${w?.name || 'Workout'}, ${mdy(E.day)}`, 'back')}${Object.entries(E.sets).map(([n, list], a) => `<div class="stack" style="gap:8px"><h2>${esc(n)}</h2>${list.map((s, i) => { const has = s.w !== undefined, k = a + '-' + i; return `<div class="lift nw" style="grid-template-columns:32px ${has ? 'minmax(0,1fr) ' : ''}minmax(0,1fr)"><b>${i + 1}</b>${has ? `<input class="${bad('w' + k)}" data-e="${a}" data-i="${i}" data-f="w" inputmode="decimal" maxlength="5" aria-label="${esc(n)} set ${i + 1} weight in pounds" value="${esc(s.w)}">` : ''}<input class="${bad('r' + k)}" data-e="${a}" data-i="${i}" data-f="r" inputmode="numeric" maxlength="3" aria-label="${esc(n)} set ${i + 1} reps" value="${esc(s.r)}"></div>${err('w' + k)}${err('r' + k)}`; }).join('')}</div>`).join('')}
    <p class="mute small">Weight on the left, reps on the right.</p>${trash('del', 'Delete workout')}${foot(btn('saveLiftEdit', 'Save changes', 'main'))}`;
  },
  today() {
    const type = L.plan(D, today), T = L.TYPES[type], done = L.threw(D, today), next = D.starts.find((s) => s >= today);
    const gap = next && L.between(today, next);
    const short = type === 'bullpen' && next && gap <= 3 && !L.inRamp(D, today), Q = L.dose(D, today, type), ramp = L.inRamp(D, today), S = D.sess, late = S && S.day !== today, on = S && !late, plan = type === 'off' ? [] : stepsFor(today, type), goal = goalFor(plan), time = D.gameTime[today], clash = D.rampNew && D.starts.find((s) => s >= today && s !== L.RAMP_TO && Math.abs(L.between(s, L.RAMP_TO)) <= 3);
    const days = [1, 2, 3, 4, 5, 6].map((n) => L.add(today, n));
    const main = type === 'off' ? '' : btn('startSess', on ? 'Continue session' : type === 'start' ? 'Start warmup' : 'Start session');
    const lead = type === 'start' ? (time ? `Begin warming up at ${clockText(minus(time, Drills.CLOCK['Roll out']))}` : 'Add first pitch to set your clock') : ramp && Q.throws ? (Q.pitches ? `${Q.throws} warmup throws, then ${Q.pitchText || Q.pitches} pitches` : `${Q.throws} total throws, effort ${Q.effort}`) : type === 'bullpen' ? D.penGoal + ' pitches' + (short ? ', easy effort' : '') : T.detail;
    const why = type === 'off' && ramp && today >= '2027-01-15' && today <= '2027-01-17' ? "it's your planned 3-day break from throwing, so your arm can catch up." : short ? 'it keeps your command sharp without leaving you tired for your start.' : T.why[0].toLowerCase() + T.why.slice(1);
    const count = (s) => { const l = plan.slice(s.from, s.from + s.n); return s.name === 'Roll out' ? plural(s.n, 'spot') : s.name === 'Stretching' ? plural(s.n, 'drill') : s.name === 'Bands' ? plural(s.n, 'move') : s.name === 'Plyo balls' ? `${goalFor(l)} throws, ${l[0].most}` : s.name === 'Throwing' ? (goalFor(l) && ramp ? `${goalFor(l) - (Q.flat || 0)} throws${Q.flat ? `, ${Q.flat} pitches` : Q.pitches ? ', then pitches' : ''}` : plural(s.n, 'drill')) : l.map((x) => x.label).filter((x, i, a) => a.indexOf(x) === i).reverse().join(', ').replace('Hold', 'Stretch').toLowerCase().replace(/^./, (c) => c.toUpperCase()); };
    const stale = (D.logs.length + D.pens.length + D.games.length >= 5) && (!D.backedUp || L.between(D.backedUp, today) >= 14);
    return `<div class="row"><h2>${L.date(today).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}</h2><span class="row">${next ? `<b class="acc">${gap === 0 ? 'Start today' : gap === 1 ? 'Start tomorrow' : 'Start in ' + gap + ' days'}</b>` : ''}${gear()}</span></div>
    ${D.rampNew ? `<div class="card stack"><p><b>Your ramp-up is loaded</b> through your start on ${wk(L.RAMP_TO)}, ${mdy(L.RAMP_TO)}. Show it to your coach before the harder days.${clash ? ` You also have a start saved on ${mdy(clash)}.` : ''}</p>${clash ? btn('rampClash', `Remove the ${mdy(clash)} start`, '', `data-v="${clash}"`) : ''}${btn('rampOk', 'Got it')}</div>` : ''}
    ${late ? `<div class="card stack"><span>You didn't finish ${wk(S.day)}'s session.</span><div class="g2">${btn('lateLog', 'Log it')}${btn('lateDrop', 'Discard it')}</div></div>` : ''}
    ${L.warnings(D, today).map((w, i) => `<div class="card warn"><p>${esc(w.text)}</p>${w.lighter && i === 0 ? btn('lighter', 'Make today light') : ''}</div>`).join('')}
    ${new Date().getHours() < 12 && !D.weights[today] ? weighCard() : ''}
    ${L.needsCheck(D, today) ? `<div class="card row"><span><b>Arm check</b><br><span class="mute small">How does it feel after yesterday?</span></span>${btn('open', 'Rate it', '', 'data-v="arm"')}</div>` : ''}
    <div class="hero"><div class="big">${T.name}</div><p class="lead">${lead}</p><p class="small">${type === 'start' && Q.cap ? `${Q.cap} pitches at most. Stay loose and don't tire yourself out.` : Q.note ? Q.note + ' Why: ' + why : 'Why: ' + why}</p>${done && !on ? '<b>Logged for today</b>' : main}</div>
    ${done || !plan.length ? '' : `${type === 'start' ? `<div class="card stack"><div class="row"><label for="fp"><b>First pitch</b></label><input class="box" style="width:156px;font-size:18px" id="fp" type="time" data-first value="${time || ''}"></div><p class="mute small">Pitching the bottom of the 1st? Add about 15 minutes.</p></div>` : ''}
    <div class="stack"><div class="row"><h2>${type === 'start' ? 'Your warmup clock' : "Today's session"}</h2>${type === 'start' ? '' : `<select data-change="${today}" aria-label="Change today"><option value="">Change</option>${L.PICKABLE.map((p) => `<option value="${p}">${L.TYPES[p].name}</option>`).join('')}<option value="reset">Back to plan</option></select>`}</div>
    <div class="card" style="padding:8px 16px">${Drills.stages(plan).filter((s) => type !== 'start' || s.name !== 'After the game').map((s) => `<div class="stage"><span>${s.name}</span><span class="mute">${type === 'start' && time ? clockText(minus(time, Drills.CLOCK[s.name])) : type === 'start' ? Drills.CLOCK[s.name] + ' min before' : count(s)}</span></div>`).join('')}</div>
    ${type === 'start' ? btn('open', 'Log the game', '', 'data-v="game"') : type === 'bullpen' ? btn('open', D.draft ? 'Continue bullpen chart' : 'Just chart my bullpen', '', 'data-v="pen"') : btn('open', 'Just log my throwing', '', 'data-v="log"')}</div>`}
    ${btn('plans', 'See every routine')}
    <div class="g3">${[['log', 'Throwing'], ['pen', 'Bullpen'], ['game', 'Game'], ['arm', 'Arm check'], ['trends', 'Trends'], ['history', 'History']].map(([v, t]) => btn('open', t, '', `data-v="${v}"`)).join('')}</div>
    <div><div class="row"><h2>Next 6 days</h2>${btn('open', 'Add a start', 'link', 'data-v="start"')}</div>
    ${D.shutdown ? '<p class="mute small" style="padding-bottom:10px">Shutdown is on, so the plan is light throwing only. Turn it off in Settings once you\'ve built back up.</p>' : ''}
    ${days.map((k) => { const t = L.plan(D, k); return `<div class="day"><span>${wk(k)}</span><span class="${t === 'start' ? 'acc' : ''}">${L.TYPES[t].name}${doseNote(k, t)}</span>${t === 'start' ? '' : `<select data-change="${k}" aria-label="Change ${wk(k)}"><option value="">Change</option>${L.PICKABLE.map((p) => `<option value="${p}">${L.TYPES[p].name}</option>`).join('')}<option value="reset">Back to plan</option></select>`}</div>`; }).join('')}</div>
    ${stale ? `<div class="card row"><span>Save a backup. Your logs are only on this phone.</span>${btn('backup', 'Save')}</div>` : ''}`;
  },
  log() {
    const old = D.logs[D.logs.length - 1];
    const Q = L.dose(D, today, L.plan(D, today));
    F.level ??= { off: 'Light', light: 'Light', medium: 'Medium' }[L.plan(D, today)] || 'High'; F.count ??= !F.edit && L.inRamp(D, today) && Q.throws ? Q.throws : old ? old.count : 40; F.dist ??= !F.edit && Q.dist ? Q.dist : old ? old.dist : 90; F.sore ??= [];
    const step = (k, name, by, unit) => `<div class="stack tight"><div class="row"><label for="n-${k}"><b>${name}</b>${unit}</label><div class="row" style="gap:6px">${btn('step', '−', '', `data-k="${k}" data-v="${-by}" aria-label="Less ${name}"`)}<input class="box ${bad(k)}" id="n-${k}" data-n="${k}" inputmode="numeric" maxlength="3" value="${esc(F[k])}">${btn('step', '+', '', `data-k="${k}" data-v="${by}" aria-label="More ${name}"`)}</div></div>${err(k)}</div>`;
    return `${form(F.edit ? 'Edit throwing' : F.warm ? 'Warmup throws' : 'Log throwing', F.edit ? 'back' : 'home')}${F.warm ? '<p class="mute mid">Your charted pitches are already saved. This is everything else you threw.</p>' : F.mound ? '<p class="mute mid">Add the pitches you threw off the mound to this number.</p>' : ''}${F.edit ? dateBox() : ''}<div class="stack"><h2>Intensity</h2>${seg('level', ['Light', 'Medium', 'High'].map((v) => [v, v]), F.level, 'Intensity')}</div>
    ${step('count', 'Throws', 5, '')}${step('dist', 'Max distance', 10, ' <span class="mute small">feet</span>')}${armPicker()}${F.edit ? trash('del', 'Delete this log') : ''}${foot(btn('saveLog', F.edit ? 'Save changes' : 'Save', 'main'))}`;
  },
  arm() { F.sore ??= []; return `${form(F.edit ? 'Arm check, ' + mdy(F.day) : 'Arm check', F.edit ? 'back' : 'home')}${armPicker()}${F.edit ? trash('del', 'Delete this arm check') : ''}${foot(btn('saveArm', F.edit ? 'Save changes' : 'Save', 'main'))}`; },
  penDone() { F.sore ??= []; return `${bar(btn('open', 'Back', 'link', 'data-v="pen"'), '<h1>Nice work</h1>', '')}<p class="mute mid">${plural(D.draft.pitches.length, 'pitch', 'pitches')} charted. How does your arm feel?</p>${armPicker()}${trash('dropPen', 'Discard bullpen')}${foot(btn('savePen', 'Save bullpen', 'main'))}`; },
  pen() {
    D.draft ??= { day: today, type: D.arsenal[0], batter: 'R', aim: 16, pitches: [] };
    if (!D.arsenal.includes(D.draft.type)) D.draft.type = D.arsenal[0];
    const P = D.draft, mine = P.pitches.filter((p) => p.type === P.type), c = L.command(mine), last = P.pitches[P.pitches.length - 1];
    return `<div class="stack pen">${bar(btn('leavePen', 'Close', 'link'), `<b>${P.pitches.length} of ${penGoal(P.day)}</b>`, btn('finishPen', 'Finish', 'link'))}
    <div class="g4 types">${typeButtons(D.arsenal, P.type, 'ptype')}</div>
    <div class="row"><div style="flex:1">${seg('batter', [['R', 'Righty'], ['L', 'Lefty']], P.batter, 'Batter')}</div>${btn('open', 'Change arsenal', '', 'data-v="arsenal" style="font-size:15px"')}</div>
    <div class="row">${last ? `<span><b>Last: ${last.type}, ${call(last)}</b></span><span class="row" style="gap:8px"><input class="box" data-mph inputmode="numeric" maxlength="3" placeholder="mph" aria-label="Velocity of the last pitch in mph" value="${last.velo || ''}">${btn('undo', 'Undo')}</span>` : '<span class="mute">Your last pitch shows up here.</span><span style="height:48px"></span>'}</div><p class="err" id="mph-err" role="alert" hidden></p>
    <div class="row"><div><h2>${F.aiming ? 'Tap your new target' : 'Tap where it landed'}</h2><span class="mute small">${c ? `<b class="acc">${c.hit}% hit</b>, ${c.close}% hit or close` : 'No ' + P.type + ' yet'}</span></div>${btn('aim', F.aiming ? 'Cancel' : 'Move target', '', 'style="font-size:15px"')}</div>
    ${grid(P.aim, null, F.aiming, (i) => mine.filter((p) => p.aim === P.aim && p.land === i).length)}
    ${P.pitches.length ? `<div class="stack tight"><span class="mute small">Tap a pitch to fix it</span>${strip(P.pitches, 'draft')}</div>` : ''}</div>`;
  },
  fix() {
    const p = F.p, types = L.ALL_PITCHES.filter((t) => D.arsenal.includes(t) || t === p.type);
    return `<div class="stack pen">${bar(btn('fixBack', 'Cancel', 'link'), `<b>Pitch ${F.i + 1}</b>`, btn('fixSave', 'Save', 'link'))}
    <div class="g4 types">${typeButtons(types, p.type, 'fixType')}</div>${seg('fixBatter', [['R', 'Righty'], ['L', 'Lefty']], p.batter || 'R', 'Batter')}
    <div class="row"><label for="fixmph"><b>Velocity</b></label><input class="box ${bad('fixmph')}" id="fixmph" data-fixmph inputmode="numeric" maxlength="3" placeholder="mph" value="${esc(p.velo)}"></div>${err('fixmph')}
    ${seg('fixMode', [['land', 'Where it landed'], ['aim', 'Your target']], F.mode, 'Which box to change')}
    ${grid(p.aim, p.land, F.mode === 'aim', (i) => i === p.land ? '●' : '')}
    <p class="mute small mid">White is where it landed. Teal is the target.</p>${F.many ? trash('fixDrop', 'Remove this pitch') : ''}</div>`;
  },
  penEdit() {
    const c = L.command(E.pitches);
    return `${form('Bullpen, ' + mdy(E.day), 'back')}<p class="mute">${plural(E.pitches.length, 'pitch', 'pitches')}, ${c.hit}% hit, ${c.close}% hit or close. Tap a pitch to fix it.</p><div class="items">${E.pitches.map((p, i) => btn('fix', `<span><b>${i + 1}. ${p.type}</b> <span class="mute small">${call(p)}${p.velo ? ', ' + p.velo + ' mph' : ''}</span></span>${PIC.more}`, 'item', `data-v="${i}" data-src="saved"`)).join('')}</div>${armPicker()}${trash('del', 'Delete bullpen')}${foot(btn('savePenEdit', 'Save changes', 'main'))}`;
  },
  arsenal() {
    return `${page('Arsenal', 'arsenalDone')}<p class="mute">Tap the pitches you throw. Taking one out keeps its past numbers.</p>${err('arsenal')}
    ${Object.entries(L.PITCHES).map(([group, list]) => `<div class="stack"><h2>${group}</h2><div class="g3">${typeButtons(list, null, 'pitch', D.arsenal)}</div></div>`).join('')}`;
  },
  start() {
    F.date ??= L.add(today, 1);
    const have = D.starts.includes(F.date), list = L.aroundStart(D, F.date, today);
    return `${form('Add a start')}<label class="stack"><h2>Start date</h2><input type="date" data-date min="${today}" value="${F.date}"></label>
    ${have ? '<p>You already have a start on this day.</p>' : `<p class="mute">Here's how I'd change the days around it. You can edit any day later.</p>${changeRows(list)}<div class="stack">${btn('addStart', 'Use this plan', 'main', 'data-v="1"')}${btn('addStart', 'Add the start, keep my week')}</div>`}`;
  },
  game() {
    F.sore ??= []; F.date ??= today; F.g ??= {};
    const f = [['ip', 'Innings'], ['pitches', 'Pitches'], ['strikes', 'Strikes'], ['hits', 'Hits'], ['runs', 'Runs'], ['walks', 'Walks'], ['k', 'Strikeouts'], ['velo', 'Top velo']];
    const n = [['good', 'What worked', 'Slider to righties'], ['bad', "What didn't", 'Fell behind early'], ['fix', 'What to fix', 'First-pitch strikes']];
    return `${form(F.edit ? 'Edit game' : 'Log a game', F.edit ? 'back' : 'home')}${dateBox()}
    <div class="g3">${f.map(([k, t]) => `<label class="field">${t}<input class="${bad(k)}" data-g="${k}" inputmode="decimal" maxlength="5" placeholder="–" value="${esc(F.g[k])}"></label>`).join('')}</div>${err('pitches')}${err('strikes')}
    ${n.map(([k, t, h]) => `<label class="note">${t}<textarea data-g="${k}" placeholder="${h}">${esc(F.g[k])}</textarea></label>`).join('')}${armPicker()}${F.edit ? trash('del', 'Delete game') : ''}${foot(btn('saveGame', F.edit ? 'Save changes' : 'Save game', 'main'))}`;
  },
  after() { return `${bar('', '<h1>Easier days</h1>', '')}<p>${F.text}</p>${changeRows(F.list)}<div class="stack">${btn('useAfter', 'Use this plan', 'main')}${btn('home', 'Keep my week')}</div>`; },
  trends() {
    const v = L.velos(D).slice(-12), best = v.length ? Math.max(...v.map((x) => x.velo)) : null, W = L.weeks(D, today, 6), max = Math.max(1, ...W.map((w) => w.n));
    const since = L.add(today, -30), all = D.pens.filter((p) => p.day >= since).flatMap((p) => p.pitches);
    let chart = '';
    if (v.length > 1) {
      const lo = Math.min(...v.map((x) => x.velo)) - 1, hi = Math.max(D.veloGoal, best) + 1, y = (n) => 10 + 90 * (hi - n) / (hi - lo), x = (i) => 8 + 294 * i / (v.length - 1);
      chart = `<svg viewBox="0 0 350 124" role="img" aria-label="Top velocity from ${v[0].velo} to ${v[v.length - 1].velo} mph, goal ${D.veloGoal}"><line x1="0" x2="308" y1="${y(D.veloGoal)}" y2="${y(D.veloGoal)}" stroke="#8a8a90" stroke-width="2" stroke-dasharray="5 5"/><text x="314" y="${y(D.veloGoal) + 5}" fill="#c8c8cc" font-size="14">Goal</text><polyline points="${v.map((p, i) => x(i) + ',' + y(p.velo)).join(' ')}" fill="none" stroke="var(--accent)" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/><circle cx="302" cy="${y(v[v.length - 1].velo)}" r="7" fill="var(--accent)"/><text x="0" y="121" fill="#b4b4b8" font-size="13">${mdy(v[0].day)}</text><text x="302" y="121" fill="#b4b4b8" font-size="13" text-anchor="middle">${mdy(v[v.length - 1].day)}</text></svg>`;
    }
    const left = best ? D.veloGoal - best : 0, n = L.onPlan(D, today);
    return `${page('Trends')}
    <div class="stack"><div class="row"><div><h2>Top velo</h2><span class="mute small">${best ? left > 0 ? left + ' mph from your goal of ' + D.veloGoal : 'You hit your goal of ' + D.veloGoal : 'Add velo in a bullpen or game to start this'}</span></div>${best ? `<span class="big acc" style="font-size:56px">${best}</span>` : ''}</div>${chart}</div>
    <div class="stack"><div class="row"><h2>Command</h2><span class="mute small"><b class="acc">Hit</b> / hit or close, last 30 days</span></div>${all.length ? L.ALL_PITCHES.map((t) => { const c = L.command(all.filter((p) => p.type === t)); return c ? `<div><div class="row"><b>${t} <span class="mute small">${c.n} ${c.n === 1 ? 'pitch' : 'pitches'}</span></b><b><span class="acc">${c.hit}%</span> / ${c.close}%</b></div><div class="pct"><i style="width:${c.close}%"></i><i style="width:${c.hit}%"></i></div><span class="mute small">${c.way}</span></div>` : ''; }).join('') : `<div class="card row"><span>Shows how often you hit your spot.</span>${btn('open', 'Chart one', '', 'data-v="pen"')}</div>`}</div>
    <div class="stack"><div><h2>Workload and arm feel</h2><span class="mute small">Throws each week, with your average arm feel on top</span></div>${W.some((w) => w.n) ? `<div class="weeks">${W.map((w) => `<div><b class="acc">${w.feel ?? ''}</b><i style="height:${Math.round(90 * w.n / max)}px"></i><b>${w.n}</b><br><span class="mute small">${mdy(w.from)}</span></div>`).join('')}</div>` : `<div class="card row"><span>Shows if you're doing too much.</span>${btn('open', 'Log throwing', '', 'data-v="log"')}</div>`}</div>
    <div class="card row"><div><h2>Days on plan in a row</h2><span class="mute small">Rest days count too</span></div><span class="big">${n}</span></div>`;
  },
  history() {
    const arm = (e) => `Arm ${e.feel}/10, ${e.sore.length ? 'sore: ' + e.sore.join(', ').toLowerCase() : 'no soreness'}`;
    const all = [
      ...D.logs.map((e) => ({ e, l: 'logs', t: `${e.level} throwing`, s: `${e.count} throws, ${e.dist} ft. ${arm(e)}` })),
      ...D.checks.map((e) => ({ e, l: 'checks', t: 'Arm check', s: arm(e) })),
      ...D.pens.map((e) => { const c = L.command(e.pitches); return { e, l: 'pens', t: 'Bullpen', s: `${e.pitches.length} pitches, ${c.hit}% hit, ${c.close}% hit or close. ${arm(e)}` }; }),
      ...D.games.map((e) => ({ e, l: 'games', t: 'Game', s: `${e.ip || 0} IP, ${e.pitches || 0} pitches, ${e.hits || 0} H, ${e.runs || 0} R, ${e.walks || 0} BB, ${e.k || 0} K${e.velo ? ', top ' + e.velo : ''}. ${arm(e)}${['good', 'bad', 'fix'].filter((k) => e[k]).map((k) => `<br>${{ good: 'Worked', bad: "Didn't work", fix: 'Fix' }[k]}: ${esc(e[k])}`).join('')}` }))
    ].sort((a, b) => a.e.day < b.e.day ? 1 : a.e.day > b.e.day ? -1 : 0);
    const now = F.filter || 'all', show = all.filter((x) => now === 'all' || x.l === now);
    return `${page('History')}${seg('filter', [['all', 'All'], ['logs', 'Throws'], ['pens', 'Bullpens'], ['games', 'Games'], ['checks', 'Arm']], now, 'Show')}${byWeek(show) || (all.length ? '<div class="card">None of these yet.</div>' : `<div class="card stack"><p>Nothing logged yet. Your throwing, bullpens, games and arm checks show up here, and you can tap one to fix it.</p>${btn('open', 'Log throwing', '', 'data-v="log"')}</div>`)}`;
  },
  settings() {
    const names = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const num = (k, t) => `<label class="set">${t}<input class="box" inputmode="numeric" maxlength="3" data-num="${k}" value="${D[k]}"></label>`;
    return `${page('Settings')}
    <div class="card"><label class="set"><span><b>Shutdown</b><br><span class="mute small">Light throwing Monday, Wednesday and Friday only. Turning it off goes straight to your full week, so build up first.</span></span><input class="switch" type="checkbox" role="switch" aria-label="Shutdown" data-shutdown ${D.shutdown ? 'checked' : ''}></label></div>
    ${today <= L.RAMP_TO ? `<div class="card"><label class="set"><span><b>Ramp-up</b><br><span class="mute small">Day-by-day throwing through ${mdy(L.RAMP_TO)}. Off uses your normal week. Shutdown pauses it.</span></span><input class="switch" type="checkbox" role="switch" aria-label="Ramp-up" data-ramp ${D.ramp ? 'checked' : ''}></label></div>` : ''}
    <div class="stack"><h2>Normal week</h2><div class="card">${[1, 2, 3, 4, 5, 6, 0].map((i) => `<label class="set">${names[i]}<select data-week="${i}">${L.PICKABLE.map((p) => `<option value="${p}" ${D.week[i] === p ? 'selected' : ''}>${L.TYPES[p].name}</option>`).join('')}</select></label>`).join('')}</div></div>
    <div class="stack"><h2>Normal lifting week</h2><p class="mute small">Used when no start is close. Around a start, the app sets it: lower the day after, upper 3 days after, full body 5 days after, and nothing the day before.</p><div class="card">${[1, 2, 3, 4, 5, 6, 0].map((i) => `<label class="set">${names[i]}<select data-liftweek="${i}"><option value="off">Rest</option>${L.choices(D).map(([k, n]) => `<option value="${esc(k)}" ${D.liftWeek[i] === k ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select></label>`).join('')}</div></div>
    <div class="stack"><h2>Starts</h2><div class="card">${D.starts.filter((s) => s >= today).map((s) => `<div class="set">${L.short(s)}${trash('delStart', 'Remove', `data-v="${s}" aria-label="Remove start on ${mdy(s)}"`)}</div>`).join('') || '<span class="mute">No starts coming up</span>'}</div></div>
    <div class="stack"><h2>Numbers</h2><div class="card">${num('penGoal', 'Pitches in a bullpen')}${num('veloGoal', 'Velo goal')}<label class="set"><span>Game pitch limit<br><span class="mute small">95 at ages 15-16, 105 at 17 and up</span></span><select data-max><option ${D.maxPitches === 95 ? 'selected' : ''}>95</option><option ${D.maxPitches === 105 ? 'selected' : ''}>105</option></select></label></div></div>
    <div class="stack"><h2>Backup</h2><p class="mute small">Your logs are only on this phone. Save a backup to Files every week or so.${D.backedUp ? ' Last one: ' + mdy(D.backedUp) + '.' : ''}</p><div class="g2">${btn('backup', 'Save a backup')}${btn('pick', 'Restore a backup')}</div><input type="file" id="file" accept=".json,application/json" hidden></div>`;
  }
};

const ICON = { home: '<path d="M3 11l9-8 9 8v10H3z"/>', throw: '<circle cx="12" cy="12" r="9"/><path d="M6 5.500c3 4 3 9 0 13M18 5.500c-3 4-3 9 0 13"/>', lift: '<path d="M2 12h20M6 6v12M18 6v12"/>', recruit: '<path d="M3 6h18v13H3zM3 7l9 7 9-7"/>' };
const TABS = [['home', 'Home'], ['throw', 'Throwing'], ['lift', 'Lifting'], ['recruit', 'Recruiting']];
function draw() {
  const root = view === homeView(), was = document.activeElement, spot = was && was.dataset && was.dataset.act && was.closest('main') ? [was.dataset.act, was.dataset.v] : null;
  document.body.dataset.tab = tab;
  $('main').className = root ? '' : 'full';
  $('main').innerHTML = views[view]();
  $('nav').style.display = root ? '' : 'none';
  $('nav').innerHTML = TABS.map(([k, t]) => `<button data-act="tab" data-v="${k}" class="${k === tab ? 'sel' : ''}" ${k === tab ? 'aria-current="page"' : ''}>${svg(ICON[k])}${t}</button>`).join('');
  delete F.pop; delete F.grew;
  if (spot) { const el = [...document.querySelectorAll(`main [data-act="${spot[0]}"]`)].find((b) => b.dataset.v === spot[1]); if (el) el.focus({ preventScroll: true }); }
}

/* The grey number: your last finished set today, or the same set last time. */
function ghost(x, i) {
  const now = (D.work.sets[x.name] || []).slice(0, i).filter((s) => s.done && s.w !== undefined).pop(), old = L.lastSets(D, x.name);
  return now ? now.w : old.length ? (old[i] || old[old.length - 1]).w : null;
}
/* Is the session waiting on the pitch chart? */
const inPen = () => D.sess && D.sess.day === today && !!stepsFor(D.sess.day, D.sess.type)[D.sess.i]?.pen;
const needFeel = () => { if (F.feel) return false; fail('feel', 'Rate your arm from 1 to 10 first.'); return true; };
const find = (l, v) => D[l].find((e) => e.id === v);
const copy = (x) => JSON.parse(JSON.stringify(x));
/* Where a finished edit goes back to. */
const backTo = () => { const y = histY, f = F.filter; E = null; go(tab === 'lift' ? 'lhistory' : 'history', { filter: f }); scrollTo(0, y); };
const acts = {
  tab: (v) => { tab = v; go(homeView()); },
  homeTo: (v) => { const [t, to] = v.split(':'); tab = t; go(to); },
  homeThrow: () => { tab = 'throw'; acts.startSess(); },
  homeLift: () => { tab = 'lift'; D.work ? go('workout') : acts.startLift(L.liftPlan(D, today)); }, home: () => go(homeView()),
  weigh: () => { F.lb = $('#lb').value; const n = parseFloat(F.lb.replace(',', '.')); if (!(n >= 70 && n <= 450)) return fail('lb', 'Enter your weight in pounds, like 175.'); D.weights[today] = Math.round(n * 10) / 10; F = {}; if (save()) toast('Weight saved'); draw(); },
  body: (v) => { F.body = v; draw(); },
  reweigh: () => { F.reweigh = true; draw(); },
  startLift: (v) => { D.work ??= { day: today, type: v, i: 0, sets: {}, list: copy(L.listFor(D, v, today)) }; save(); go('workout'); },
  /* Guided session */
  startSess: () => { D.sess ??= { day: today, type: L.plan(D, today), i: 0, n: 0, got: {}, v: 3 }; D.sess.got ??= {}; save(); go('session'); },
  timer: () => {
    try { sound ??= new (window.AudioContext || window.webkitAudioContext)(); sound.resume(); } catch (e) {}
    if (K.on) { K.on = false; K.left = Math.max(1, Math.ceil((K.end - Date.now()) / 1000)); clearInterval(tick); } else { K.on = true; K.end = Date.now() + K.left * 1000; runTimer(); }
    draw();
  },
  timerAgain: () => { K = null; draw(); acts.timer(); },
  sessMove: (to) => { const S = D.sess; S.i = to; stopTimer(); save(); go('session'); },
  sessNext: () => {
    const S = D.sess, list = stepsFor(S.day, S.type), x = list[S.i];
    if (x.n && !S.got[x.id]) { S.got[x.id] = x.n; S.n += x.n; }
    if (list[S.i + 1]) return acts.sessMove(S.i + 1);
    acts.sessLog();
  },
  sessBack: () => { const S = D.sess, x = stepsFor(S.day, S.type)[S.i - 1]; if (S.got[x.id]) { S.n = Math.max(0, S.n - S.got[x.id]); delete S.got[x.id]; } acts.sessMove(S.i - 1); },
  sessSkip: () => acts.sessMove(D.sess.i + 1),
  skipStage: () => { const S = D.sess, st = Drills.stages(stepsFor(S.day, S.type)); acts.sessMove(st.find((s) => s.from > S.i).from); },
  sessStep: (v) => { D.sess.n = Math.max(0, D.sess.n + +v); save(); draw(); },
  /* Opens the normal log with the numbers from the session filled in. */
  sessLog: () => {
    const S = D.sess, q = L.dose(D, S.day, S.type), pen = D.pens.find((p) => p.day === S.day);
    if (S.type === 'start') { D.sess = null; save(); return go('game', { date: S.day }); }
    save(); go('log', { sess: true, warm: !!pen, mound: !pen && ['bullpen', 'sim', 'tryout'].includes(S.type), date: S.day, count: S.n || '', dist: q.dist, level: { light: 'Light', medium: 'Medium' }[S.type] || 'High', feel: pen?.feel, sore: pen ? [...pen.sore] : [] });
  },
  leaveSess: async () => {
    const S = D.sess; if (!S.i && !S.n) { D.sess = null; save(); return go('today'); }
    if (K && K.on) acts.timer();
    const a = await ask({ title: 'Leave this session?', text: 'You can keep it and pick up where you left off.', yes: 'Keep it for later', kill: 'Discard session', no: 'Stay here' });
    if (a === 'no') return;
    if (a === 'kill') { D.sess = null; if (save()) toast('Session discarded'); }
    go('today');
  },
  lateLog: () => acts.sessLog(), lateDrop: () => { D.sess = null; save(); draw(); },
  rampOk: () => { D.rampNew = false; save(); draw(); },
  rampClash: (v) => { L.removeStart(D, v); L.rampStart(D, today); save(); draw(); toast('Start removed'); },
  /* Your own wording for a drill or exercise */
  plans: () => go('plans'), planKind: (v) => { F.type = v; draw(); },
  planDrill: (v) => { const was = { F, y: scrollY }; go('planDrill', { type: F.type, i: +v, was }); },
  lplans: () => go('lplans'), liftMove: (v) => { const was = { view: 'lplans', F, y: scrollY }; go('liftMove', { type: F.type, name: v, was }); },
  planBack: () => { const w = F.was; go(w.view || 'plans', w.F); scrollTo(0, w.y); },
  cue: (v, b) => { const was = { view, F, y: scrollY }; go('cue', { key: v, name: b.dataset.name, was }); },
  cueBack: () => { const w = F.was; go(w.view, w.F); scrollTo(0, w.y); },
  cueSave: () => { D.cues[F.key] = { do: F.g.do.trim(), feel: F.g.feel.trim(), watch: F.g.watch.trim() }; if (save()) toast('Cues saved'); acts.cueBack(); },
  cueReset: () => { delete D.cues[F.key]; save(); acts.cueBack(); },
  /* Changing exercises */
  openMoves: (v) => go('moves', { type: v, scope: L.workout(D, v).mine ? 'always' : 'today' }),
  openRoutine: (v) => { if (D.work) return toast('Finish your open workout first'); go('moves', { type: v, scope: 'always' }); },
  newRoutine: () => { if (D.work) return toast('Finish your open workout first'); go('routine', { name: '', from: '' }); },
  renameRoutine: () => go('routine', { edit: F.type, name: L.workout(D, F.type).name }),
  routineBack: () => acts.openMoves(F.edit),
  routineFrom: (v) => { F.from = v; draw(); },
  saveRoutine: () => {
    const name = (F.name || '').trim().replace(/\s+/g, ' ');
    if (!name) return fail('name', 'Give it a name first.');
    if ([...Object.values(L.WORKOUTS), ...D.routines.filter((r) => r.id !== F.edit)].some((r) => r.name.toLowerCase() === name.toLowerCase())) return fail('name', 'You already have a workout with that name.');
    if (F.edit) { D.routines.find((r) => r.id === F.edit).name = name; if (save()) toast('Renamed'); return acts.openMoves(F.edit); }
    if (D.routines.length >= L.MAX_ROUTINES) return fail('name', 'You have 5 routines. Delete one to make room.');
    const r = { id: 'r' + id(), name, list: F.from ? copy(L.planOf(D, F.from)) : [] }; D.routines.push(r); if (save()) toast('Routine created'); acts.openRoutine(r.id);
  },
  dropRoutine: async () => {
    const r = L.workout(D, F.type); if (await ask({ title: `Delete ${esc(r.name)}?`, text: 'Any day you planned it goes back to your normal week. Workouts you already logged stay.', kill: 'Delete routine', no: 'Keep it' }) !== 'kill') return;
    L.dropRoutine(D, F.type); if (save()) toast('Routine deleted'); go('lift');
  },
  scope: (v) => { F.scope = v; draw(); },
  moveCtx: () => ({ type: F.type || D.work.type, scope: F.scope || 'today' }),
  swap: (v) => { const c = acts.moveCtx(), x = (c.scope === 'always' && !D.work ? L.planOf(D, c.type) : D.work ? D.work.list : L.listFor(D, c.type, today)).find((y) => y.name === v); go('swap', { ...c, from: v, sets: x.sets, reps: x.reps, base: x }); },
  addMove: () => go('every', acts.moveCtx()),
  every: () => go('every', { ...F, err: null }), everyBack: () => go('swap', { ...F, err: null }),
  moveBack: () => D.work ? go('workout') : go('moves', { type: F.type, scope: F.scope }),
  pickMove: (v) => {
    const x = moveOf(v), b = F.base, same = b && !!b.boom === !!x.boom && !x.name.match(/^(Jump rope|Side plank|Farmer carry)$/), y = scrollY, stay = view === 'swap';
    const f = { ...F, err: null, to: v, sets: b ? b.sets : x.sets, reps: same ? b.reps : x.reps };
    go('swap', f); if (stay) scrollTo(0, y);
  },
  ownMove: () => go('own', { ...F, err: null, name: '', m: [], track: true, sets: F.base?.sets || 3, reps: F.base?.reps || 8 }),
  zone: (v) => { F.m = F.m.includes(v) ? F.m.filter((x) => x !== v) : [...F.m, v]; F.err = null; draw(); },
  goodDose: () => { F.sets = parseInt(F.sets, 10); F.reps = parseInt(F.reps, 10); if (F.sets >= 1 && F.sets <= 10 && F.reps >= 1 && F.reps <= 100) return true; fail('sets', 'Use 1 to 10 sets and 1 to 100 reps.'); return false; },
  saveOwn: () => {
    const name = (F.name || '').trim().replace(/\s+/g, ' ');
    if (!name) return fail('name', 'Give it a name first.');
    if (name in Object.prototype) return fail('name', 'Pick a different name.');
    const have = [...Object.keys(Moves.ALL), ...Object.keys(D.mine)].find((n) => n.toLowerCase() === name.toLowerCase());
    if (have) return fail('name', `${esc(have)} is already in the list. Tap Cancel to find it.`);
    if (!F.m.length) return fail('m', 'Tap at least one muscle.');
    if (!acts.goodDose()) return;
    D.mine[name] = { name, m: F.m, sets: F.sets, reps: F.reps, alt: [], ...(F.track === false ? { body: true } : {}) }; F.to = name; acts.useMove();
  },
  useMove: async () => {
    if (!acts.goodDose()) return;
    const x = Moves.entry(moveOf(F.to), F.sets, F.reps), W = D.work, always = F.scope === 'always', type = F.type, on = W && W.list[W.i].name;
    const list = W ? W.list : L.listFor(D, type, today);
    if (list.some((y) => y.name === x.name) && !(always && !L.planOf(D, type).some((y) => y.name === x.name))) return toast(`${x.name} is already in this workout`);
    if (F.from && W && (W.sets[F.from] || []).some((s) => s.done) && await ask({ title: `Swap out ${esc(F.from)}?`, text: "The sets you finished on it won't be saved.", yes: 'Swap it', no: 'Keep it' }) !== 'yes') return;
    L.changeList(D, type, today, always, F.from ? L.swapIn(F.from, x) : L.addTo(x));
    if (W) { if (F.from) delete W.sets[F.from]; const i = W.list.findIndex((y) => y.name === (F.from ? x.name : on)); W.i = Math.max(0, i); }
    if (save()) toast(F.from ? `Swapped to ${x.name}` : `${x.name} added`); acts.moveBack();
  },
  dropMove: async (v) => {
    const W = D.work, always = !W && F.scope === 'always', type = W ? W.type : F.type, list = W ? W.list : always ? L.planOf(D, type) : L.listFor(D, type, today);
    if (list.length === 1) return fail('drop', 'Keep at least one exercise.');
    const did = W && (W.sets[v] || []).some((s) => s.done);
    if ((W || always) && await ask({ title: `Remove ${esc(v)}?`, text: did ? "The sets you finished on it won't be saved." : always ? L.workout(D, type).mine ? 'It comes out of this routine. You can add it back.' : `It comes out of every ${L.workout(D, type).name.toLowerCase()} workout. You can add it back.` : 'Just for today. It will be back next time.', kill: 'Remove it', no: 'Keep it' }) !== 'kill') return;
    L.changeList(D, type, today, always, L.dropFrom(v));
    if (W) { delete W.sets[v]; W.i = Math.min(W.i, W.list.length - 1); }
    if (save()) toast(`${v} removed`); if (W) go('workout'); else { const y = scrollY; draw(); scrollTo(0, y); }
  },
  resetMoves: async () => { if (await ask({ title: 'Go back to the original list?', text: L.workout(D, F.type).mine ? "Today's changes go away. Your saved routine stays." : 'Your changes to this workout go away. Your logs stay.', kill: 'Use the original', no: 'Keep my changes' }) !== 'kill') return; delete D.plans[F.type]; if (D.once && D.once.type === F.type) D.once = null; save(); draw(); },
  dropMine: async () => {
    const n = F.to; if (await ask({ title: `Delete ${esc(n)}?`, text: 'It comes off your list. Workouts you already logged with it stay.', kill: 'Delete it', no: 'Keep it' }) !== 'kill') return;
    delete D.mine[n]; delete D.cues[n]; for (const k in D.plans) D.plans[k] = L.dropFrom(n)(D.plans[k]); save(); go('every', { ...F, to: null });
  },
  goLift: (v) => { D.work.i += +v; save(); go('workout'); },
  check: (v) => {
    const x = D.work.list[D.work.i], s = D.work.sets[x.name][+v];
    if (s.done) s.done = false;
    else {
      if (!x.boom && !x.body) { const g = ghost(x, +v), w = s.w === undefined || s.w === '' ? g : parseFloat(String(s.w).replace(',', '.')); if (typeof w !== 'number' || !(w >= 0 && w < 1500)) return fail('w' + v, `Enter the weight you used for set ${+v + 1}.`); s.w = w; }
      const reps = s.r === undefined || s.r === '' ? x.reps : parseInt(s.r, 10);
      if (!(reps > 0)) return fail('r' + v, `Enter your reps for set ${+v + 1}.`);
      s.r = reps; s.done = true; F.pop = +v;
    }
    F.err = null; save(); draw();
  },
  finishLift: async () => {
    const K = D.work, list = K.list, sets = {}; let n = 0; const total = list.reduce((s, x) => s + x.sets, 0);
    for (const x of list) { const ok = (K.sets[x.name] || []).filter((s) => s.done).map((s) => s.w === undefined || x.boom || x.body ? { r: s.r } : { w: s.w, r: s.r }); if (ok.length) { sets[x.name] = ok; n += ok.length; } }
    if (!n) return fail('sets', 'Finish at least one set first. To leave without saving, tap Close.');
    if (n < total && await ask({ title: `Finish with ${n} of ${total} sets done?`, text: 'It still counts for your streak.', yes: 'Save workout', no: 'Keep lifting' }) !== 'yes') return;
    const was = L.liftStreak(D, today);
    L.settleLift(D, K.day, K.type);
    if (K.day < today) D.liftPast[K.day] = K.type;
    const W = L.workout(D, K.type); D.lifts.push({ id: id(), day: K.day, type: K.type, ...(W.mine ? { name: W.name } : {}), sets }); D.work = null; if (D.once && D.once.type === K.type) D.once = null;
    if (save()) toast('Workout saved'); go('lift', { grew: L.liftStreak(D, today) > was });
  },
  leaveLift: async () => {
    if (!Object.values(D.work.sets).flat().some((s) => s.done)) { D.work = null; save(); return go('lift'); }
    const a = await ask({ title: 'Leave this workout?', text: 'You can keep it and pick up where you left off.', yes: 'Keep it for later', kill: 'Discard workout', no: 'Stay here' });
    if (a === 'no') return;
    if (a === 'kill') { D.work = null; if (save()) toast('Workout discarded'); }
    go('lift');
  },
  pickLifts: () => { F.pick = !F.pick; draw(); },
  pickLift: (v) => { if (D.liftPick.includes(v)) D.liftPick = D.liftPick.filter((x) => x !== v); else if (D.liftPick.length < 4) D.liftPick = L.liftNames(D).filter((x) => x === v || D.liftPick.includes(x)); else return fail('pick', 'You can show 4. Tap one to remove it first.'); F.err = null; save(); draw(); }, open: (v) => go(v),
  feel: (v) => { F.feel = +v; F.err = null; draw(); },
  sore: (v) => { F.sore = !v ? [] : F.sore.includes(v) ? F.sore.filter((x) => x !== v) : [...F.sore, v]; draw(); },
  level: (v) => { F.level = v; draw(); },
  step: (v, b) => { const k = b.dataset.k; F[k] = Math.max(0, (parseInt(F[k], 10) || 0) + +v); F.err = null; draw(); },
  lighter: () => { D.changes[today] = 'light'; save(); draw(); toast('Today is now a light day'); },
  filter: (v) => { F.filter = v; draw(); },
  back: () => backTo(),
  /* Opens a saved entry in the same screen that made it. */
  edit: (v, b) => {
    const l = b.dataset.l, e = find(l, v), base = { edit: v, list: l, filter: F.filter, feel: e.feel, sore: [...(e.sore || [])] };
    histY = scrollY;
    if (l === 'logs') return go('log', { ...base, date: e.day, level: e.level, count: e.count, dist: e.dist });
    if (l === 'checks') return go('arm', { ...base, day: e.day });
    if (l === 'games') return go('game', { ...base, date: e.day, g: copy(e) });
    E = copy(e); go(l === 'pens' ? 'penEdit' : 'liftEdit', base);
  },
  saveLog: () => {
    const count = parseInt(F.count, 10), dist = parseInt(F.dist, 10);
    if (!(count >= 1 && count <= 500)) return fail('count', 'Enter how many throws you made, from 1 to 500.');
    if (!(dist >= 0 && dist <= 500)) return fail('dist', 'Enter your longest throw in feet, up to 500.');
    if (needFeel()) return;
    const e = { day: F.date || today, level: F.level, count, dist, feel: F.feel, sore: F.sore };
    if (F.edit) Object.assign(find('logs', F.edit), e); else D.logs.push({ id: id(), ...e });
    if (F.sess) D.sess = null;
    if (save()) toast(F.edit ? 'Changes saved' : 'Throwing saved'); F.edit ? backTo() : go('today');
  },
  saveArm: () => {
    if (needFeel()) return;
    if (F.edit) Object.assign(find('checks', F.edit), { feel: F.feel, sore: F.sore });
    else { D.checks = D.checks.filter((c) => c.day !== today); D.checks.push({ id: id(), day: today, feel: F.feel, sore: F.sore }); }
    if (save()) toast(F.edit ? 'Changes saved' : 'Arm check saved'); F.edit ? backTo() : go('today');
  },
  savePenEdit: () => { if (needFeel()) return; Object.assign(find('pens', E.id), { pitches: E.pitches, feel: F.feel, sore: F.sore }); if (save()) toast('Changes saved'); backTo(); },
  saveLiftEdit: () => {
    const all = Object.values(E.sets);
    for (let a = 0; a < all.length; a++) for (let i = 0; i < all[a].length; i++) {
      const s = all[a][i], k = a + '-' + i;
      if (s.w !== undefined) { const w = parseFloat(String(s.w).replace(',', '.')); if (!(w >= 0 && w < 1500)) return fail('w' + k, 'Enter the weight for this set.'); s.w = w; }
      const r = parseInt(s.r, 10); if (!(r > 0)) return fail('r' + k, 'Enter the reps for this set.'); s.r = r;
    }
    find('lifts', E.id).sets = E.sets; if (save()) toast('Changes saved'); backTo();
  },
  /* Fixing one pitch, in the bullpen you're throwing or a saved one. */
  fix: (v, b) => {
    const src = b.dataset.src, list = src === 'draft' ? D.draft.pitches : E.pitches;
    go('fix', { src, i: +v, p: copy(list[+v]), mode: 'land', many: src === 'draft' || list.length > 1, keep: F });
  },
  fixType: (v) => { F.p.type = v; draw(); }, fixBatter: (v) => { F.p.batter = v; draw(); }, fixMode: (v) => { F.mode = v; draw(); },
  fixBack: () => F.src === 'draft' ? go('pen') : go('penEdit', F.keep),
  fixSave: () => {
    const raw = String(F.p.velo ?? '').trim(), n = +raw;
    if (raw && !(n >= 30 && n <= 110)) return fail('fixmph', 'Enter a speed from 30 to 110 mph.');
    F.p.velo = raw ? n : null; (F.src === 'draft' ? D.draft : E).pitches[F.i] = F.p;
    if (F.src === 'draft') save(); acts.fixBack();
  },
  fixDrop: async () => {
    if (await ask({ title: `Remove pitch ${F.i + 1}?`, kill: 'Remove pitch', no: 'Keep it' }) !== 'kill') return;
    (F.src === 'draft' ? D.draft : E).pitches.splice(F.i, 1); if (F.src === 'draft') save(); acts.fixBack();
  },
  ptype: (v) => { D.draft.type = v; save(); draw(); }, aim: () => { F.aiming = !F.aiming; draw(); },
  box: (v) => { if (view === 'fix') { F.p[F.mode] = +v; return draw(); } const P = D.draft; if (F.aiming) { P.aim = +v; F.aiming = false; } else P.pitches.push({ type: P.type, aim: P.aim, land: +v, batter: P.batter, velo: null }); save(); draw(); },
  pitch: (v) => {
    if (D.arsenal.includes(v)) { if (D.arsenal.length === 1) return fail('arsenal', 'Keep at least one pitch.'); D.arsenal = D.arsenal.filter((x) => x !== v); }
    else D.arsenal = L.ALL_PITCHES.filter((x) => x === v || D.arsenal.includes(x));
    F.err = null; save(); const y = scrollY; draw(); scrollTo(0, y);
  },
  arsenalDone: () => go('pen'),
  undo: () => { D.draft.pitches.pop(); save(); draw(); }, batter: (v) => { D.draft.batter = v; save(); draw(); },
  finishPen: () => { if (D.draft.pitches.length) return go('penDone'); D.draft = null; save(); go(inPen() ? 'session' : 'today'); },
  leavePen: async () => {
    if (!D.draft.pitches.length) return acts.finishPen();
    const a = await ask({ title: 'Leave this bullpen?', text: 'You can keep it and pick up where you left off.', yes: 'Keep it for later', kill: 'Discard bullpen', no: 'Stay here' });
    if (a === 'yes') go(inPen() ? 'session' : 'today'); if (a === 'kill') acts.tossPen();
  },
  dropPen: async () => { if (await ask({ title: 'Discard this bullpen?', text: `${plural(D.draft.pitches.length, 'charted pitch', 'charted pitches')} will be deleted.`, kill: 'Discard bullpen', no: 'Keep it' }) === 'kill') acts.tossPen(); },
  tossPen: () => { D.draft = null; if (save()) toast('Bullpen discarded'); go(inPen() ? 'session' : 'today'); },
  savePen: () => { if (needFeel()) return; D.pens.push({ id: id(), day: D.draft.day, pitches: D.draft.pitches, feel: F.feel, sore: F.sore }); D.draft = null; if (save()) toast('Bullpen saved'); inPen() ? acts.sessMove(D.sess.i + 1) : go('today'); },
  addStart: (v) => { L.addStart(D, F.date, v ? L.aroundStart(D, F.date, today) : []); if (save()) toast('Start added'); go('today'); },
  saveGame: () => {
    const g = { id: F.edit || id(), day: F.date, feel: F.feel, sore: F.sore };
    for (const k of ['pitches', 'strikes', 'hits', 'runs', 'walks', 'k', 'velo', 'ip']) { const n = parseFloat(F.g[k]); if (n >= 0) g[k] = n; }
    for (const k of ['good', 'bad', 'fix']) if (F.g[k]) g[k] = F.g[k];
    if (!g.pitches) return fail('pitches', 'Add your pitch count. Your rest days come from it.');
    if (g.strikes > g.pitches) return fail('strikes', "Strikes can't be more than pitches.");
    if (needFeel()) return;
    if (F.edit) D.games = D.games.map((x) => x.id === F.edit ? g : x); else D.games.push(g);
    save();
    const total = D.games.filter((x) => x.day === g.day).reduce((s, x) => s + (x.pitches || 0), 0), list = L.afterGame(D, g.day, total, today), rest = L.restDays(total);
    toast(total > D.maxPitches ? `Saved. That's over your ${D.maxPitches}-pitch limit.` : 'Game saved');
    if (list.length) go('after', { list, text: `You threw ${total} pitches, so you need ${rest} rest ${rest === 1 ? 'day' : 'days'} before you pitch in a game again. Here's how I'd change your throwing.` }); else F.edit ? backTo() : go('today');
  },
  useAfter: () => { F.list.forEach((c) => { D.changes[c.day] = c.to; }); if (save()) toast('Plan updated'); go('today'); },
  del: async () => {
    const l = F.list, e = find(l, F.edit), name = { logs: 'throwing log', checks: 'arm check', pens: 'bullpen', games: 'game', lifts: 'workout' }[l];
    if (await ask({ title: `Delete the ${mdy(e.day)} ${name}?`, text: "You can't undo this." + (l === 'lifts' ? ' Your streak may change.' : ''), kill: 'Delete ' + name, no: 'Keep it' }) !== 'kill') return;
    D[l] = D[l].filter((x) => x.id !== e.id); if (save()) toast('Deleted'); backTo();
  },
  delStart: async (v) => { if (await ask({ title: `Remove your ${mdy(v)} start?`, text: 'The days around it go back to your normal week.', kill: 'Remove start', no: 'Keep it' }) !== 'kill') return; L.removeStart(D, v); save(); draw(); },
  pick: () => $('#file').click(),
  backup: async () => {
    const before = D.backedUp; D.backedUp = today;
    const name = `baseball-hq-${today}.json`, file = new File([JSON.stringify(D)], name, { type: 'application/json' });
    try {
      if (navigator.canShare && navigator.canShare({ files: [file] })) await navigator.share({ files: [file] });
      else { const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); }
      save(); draw();
    } catch (e) { D.backedUp = before; if (e.name !== 'AbortError') toast("Couldn't save the backup. Try again."); }
  }
};
document.addEventListener('click', (e) => { const b = e.target.closest('[data-act]'); if (b) acts[b.dataset.act](b.dataset.v || '', b); });
document.addEventListener('input', (e) => {
  const t = e.target, d = t.dataset;
  // Fixing a box clears its warning right away.
  if (t.classList.contains('bad')) { t.classList.remove('bad'); document.querySelectorAll('main .err').forEach((x) => { x.hidden = true; }); F.err = null; }
  if (d.g) F.g[d.g] = t.value;
  if (d.n) F[d.n] = t.value;
  if (t.id === 'lb') F.lb = t.value;
  if ('so' in d) { D.sess.n = Math.max(0, parseInt(t.value, 10) || 0); save(); }
  if ('fixmph' in d) F.p.velo = t.value;
  if (d.e) Object.values(E.sets)[+d.e][+d.i][d.f] = t.value;
  if ('mph' in d) { const n = +t.value; D.draft.pitches[D.draft.pitches.length - 1].velo = n >= 30 && n <= 110 ? n : null; $('#mph-err').hidden = true; t.classList.remove('bad'); save(); }
  if (d.set) { const K = D.work, s = K.sets[K.list[K.i].name][+d.set]; s[d.f] = t.value; if (t.value === '') delete s[d.f]; if (s.done) { s.done = false; t.closest('.lift').querySelector('.ck').setAttribute('aria-pressed', 'false'); } save(); }
});
document.addEventListener('change', async (e) => {
  const t = e.target, d = t.dataset;
  if (d.change) { if (d.change === today && D.sess && !D.sess.n) D.sess = null; if (t.value === 'reset') delete D.changes[d.change]; else if (t.value) D.changes[d.change] = t.value; save(); draw(); }
  else if ('date' in d) { if (t.value) F.date = t.value; if (view === 'start' && F.date < today) F.date = today; if (view !== 'start' && F.date > today) F.date = today; draw(); }
  else if (d.pickday) { if (t.value) { if (t.value === 'reset') delete D.liftPicks[d.pickday]; else D.liftPicks[d.pickday] = t.value; save(); F.body = null; draw(); toast(`${d.pickday === today ? 'Today' : wk(d.pickday)}: ${L.workout(D, L.liftPlan(D, d.pickday))?.name || 'Rest'}`); } }
  else if (d.move) { if (t.value) { L.moveLift(D, d.move, t.value); save(); draw(); toast('Moved to ' + (t.value === today ? 'today' : wk(t.value))); } }
  else if ('mph' in d) { if (t.value && !(+t.value >= 30 && +t.value <= 110)) { t.classList.add('bad'); const m = $('#mph-err'); m.textContent = 'Not saved. Enter a speed from 30 to 110 mph.'; m.hidden = false; toast('That mph was not saved'); } }
  else if (d.liftweek) { D.liftWeek[+d.liftweek] = t.value; save(); }
  else if (d.week) { D.week[+d.week] = t.value; save(); }
  else if ('shutdown' in d) { D.shutdown = t.checked; save(); }
  else if ('ramp' in d) { D.ramp = t.checked; if (t.checked) D.shutdown = false; save(); draw(); }
  else if ('track' in d) F.track = t.checked;
  else if ('first' in d) { if (t.value) D.gameTime[today] = t.value; else delete D.gameTime[today]; save(); draw(); }
  else if ('max' in d) { D.maxPitches = +t.value; save(); }
  else if (d.num) { const n = parseInt(t.value, 10); if (n > 0 && n < 200) D[d.num] = n; t.value = D[d.num]; save(); }
  else if (t.id === 'file' && t.files[0]) {
    const next = L.readBackup(await t.files[0].text()); t.value = '';
    if (!next) return toast("That file isn't a backup from this app");
    if (await ask({ title: 'Replace everything with this backup?', text: 'The logs and plan on this phone now will be gone.', kill: 'Replace everything' }) === 'kill') { D = next; L.remember(D, today); L.loadRamp(D, today); Rec.ready(D); if (save()) toast('Backup restored'); go(homeView()); }
  }
});
function wake() {
  const now = L.key(new Date()), changed = now !== today; today = now; L.remember(D, today); L.loadRamp(D, today); Rec.ready(D);
/* The stretching list changed length, so a session left open before that keeps its place. */
if (D.sess && !D.sess.v) { const k = Drills.kindOf(D.sess.type), was = { light: 12, hard: 15, game: 13 }[k], now = { light: 13, hard: 16, game: 12 }[k]; D.sess.i = D.sess.i >= was ? D.sess.i + now - was : 0; D.sess.v = 2; }
/* Rolling out was added in front of the stretching. */
if (D.sess && D.sess.v === 2) { if (D.sess.i) D.sess.i += 5; D.sess.v = 3; }
save();
  if (changed && view === homeView()) draw();
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) { wake(); awake = null; stayAwake(); } });
wake(); draw();
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
