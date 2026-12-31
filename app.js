const L = Logic, SAVE = 'baseball-hq-v1';
let D = load(), today = L.key(new Date()), tab = 'throw', view = 'today', F = {};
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
const homeView = () => tab === 'lift' ? 'lift' : 'today';
function go(v, f = {}) { view = v; F = f; draw(); scrollTo(0, 0); }
const btn = (act, text, cls = '', data = '') => `<button class="${cls}" data-act="${act}" ${data}>${text}</button>`;
const top_ = (title, act = 'home', text = 'Cancel') => `<div class="row"><h1>${title}</h1>${btn(act, text, 'link')}</div>`;

function armPicker() {
  const spots = ['Shoulder', 'Bicep', L.ELBOW, 'Forearm', 'Other'];
  return `<div class="stack"><div class="row"><h2>Arm feel</h2><span class="mute small">1 is bad, 10 is great</span></div>
  <div class="g5">${[...Array(10)].map((_, i) => btn('feel', i + 1, F.feel === i + 1 ? 'acton' : '', `data-v="${i + 1}" aria-pressed="${F.feel === i + 1}"`)).join('')}</div></div>
  <div class="stack"><h2>Any soreness?</h2><div class="g3">${btn('sore', 'None', F.sore.length ? '' : 'on', 'data-v=""')}${spots.map((s) => btn('sore', s, F.sore.includes(s) ? 'on' : '', `data-v="${s}" aria-pressed="${F.sore.includes(s)}"`)).join('')}</div>
  ${F.sore.includes(L.ELBOW) ? '<p>Heads up: inner elbow soreness is one to take seriously. Get it checked if it comes back or hurts while you throw. You can still save and keep your plan.</p>' : ''}</div>`;
}
const changeRows = (list) => `<div>${list.map((c) => `<div class="day"><span>${wk(c.day)}</span><span>${L.TYPES[c.to].name}<br><span class="mute small" style="font-weight:400">${c.from === c.to ? 'No change' : 'Was ' + L.TYPES[c.from].name.toLowerCase()}</span></span><span class="mute small">${c.why}</span></div>`).join('')}</div>`;

const flame = (n, small) => { const g = Math.min(1, Math.sqrt(n / 50)), px = Math.round(small ? 18 + 16 * g : 36 + 76 * g); return n ? `<svg viewBox="0 0 24 24" width="${px}" height="${px}" aria-hidden="true" style="flex-shrink:0"><path fill="#2e90ff" d="M13 1.500c.6 4.200 6.500 6.300 6.500 12.700A7.500 7.500 0 0 1 12 22a7.500 7.500 0 0 1-7.500-7.800c0-3.400 2.200-5 2.500-8 1.900.9 2.900 2.300 3 4.300 1.900-2.200 3.100-5.200 3-9z"/><path fill="#bfe0ff" d="M12.300 11c.3 2.200 3 3.200 3 6.300A3.300 3.300 0 0 1 12 20.800a3.300 3.300 0 0 1-3.300-3.500c0-2.500 2.900-3.300 3.600-6.300z"/></svg>` : ''; };
const weighCard = () => D.weights[today] && !F.reweigh ? `<div class="card row"><span>Weighed in: <b>${D.weights[today]} lb</b></span>${btn('reweigh', 'Edit', 'link')}</div>`
  : `<div class="card row"><label for="lb"><b>Morning weight</b></label><span class="row" style="gap:8px"><input class="box" id="lb" inputmode="decimal" maxlength="5" placeholder="lb" value="${D.weights[today] || ''}">${btn('weigh', 'Save', 'acton', 'style="padding:0 16px"')}</span></div>`;
const gear = () => btn('open', '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.500"/><circle cx="8" cy="17" r="2.500"/></svg>', 'link', 'data-v="settings" aria-label="Settings" style="min-width:44px"');
const movePick = (k) => { const to = L.moveTargets(D, k, today); return to.length ? `<select data-move="${k}" aria-label="Move ${wk(k)} workout"><option value="">Move</option>${to.map((t) => `<option value="${t}">To ${t === today ? 'today' : wk(t)}</option>`).join('')}</select>` : ''; };
/* Points for a small line chart. */
const points = (list, w, h, pad) => { const lo = Math.min(...list), hi = Math.max(...list), y = (n) => hi === lo ? h / 2 : pad + (h - 2 * pad) * (hi - n) / (hi - lo); return list.map((n, i) => [pad + (w - 2 * pad) * i / Math.max(1, list.length - 1), y(n)].map((x) => Math.round(x * 10) / 10)); };

const views = {
  lift() {
    const type = L.liftPlan(D, today), W = L.WORKOUTS[type], done = L.liftDone(D, today), n = L.liftStreak(D, today), game = D.starts.includes(today), before = D.starts.includes(L.add(today, 1)), after = D.starts.includes(L.add(today, -1));
    const why = { lower: after ? 'you started yesterday, so your legs get the most time to recover before the next one.' : 'legs and hips are where a lot of your velocity comes from.', upper: 'a strong back and shoulders help slow your arm down after release.', full: "it keeps you strong without making you sore." }[type];
    const days = [1, 2, 3, 4, 5, 6].map((x) => L.add(today, x));
    const show = F.body || (W ? type : days.map((k) => L.liftPlan(D, k)).find((t) => t !== 'off') || 'lower');
    return `<div class="row"><h2>${L.date(today).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}</h2><span class="row" style="gap:6px">${flame(n, true)}<b>${n} in a row</b>${gear()}</span></div>
    ${weighCard()}
    <div class="hero"><div class="big">${W ? W.name : 'Rest'}</div><p style="font-size:19px;font-weight:650">${W ? W.level + ' day of the week' : game ? 'Game day' : before ? 'Day before your start' : 'No lifting today'}</p><p style="font-size:15px">Why: ${W ? why : game || before ? 'you want fresh legs on the mound.' : "you get stronger while you recover. Rest days don't break your streak."}</p>${D.work ? btn('open', 'Continue workout', '', 'data-v="workout"') : done ? '<b>Done for today</b>' : W ? btn('startLift', 'Start workout', '', `data-v="${type}"`) : ''}</div>
    ${W && !done && !D.work ? `<div class="card row"><span>Can't lift today? Move it and keep your streak.</span>${movePick(today)}</div>` : ''}
    <div class="card stack"><h2>Muscles worked</h2><div class="g3">${Object.entries(L.WORKOUTS).map(([k, w]) => btn('body', w.name, k === show ? 'on' : 'todo2', `data-v="${k}" aria-pressed="${k === show}"`)).join('')}</div>${Body.draw(show)}<p class="mute small" style="text-align:center">${Body.SAY[show]}</p></div>
    <div class="g2">${btn('open', 'Trends', '', 'data-v="ltrends"')}${btn('open', 'History', '', 'data-v="lhistory"')}</div>
    <div><h2 style="padding-bottom:8px">Next 6 days</h2>${days.map((k) => { const t = L.liftPlan(D, k), s = D.starts.includes(k); return `<div class="day"><span>${wk(k)}</span><span class="${s ? 'acc' : t === 'off' ? 'mute' : ''}">${s ? 'Start' : t === 'off' ? 'Rest' : L.WORKOUTS[t].name}${t !== 'off' ? ` <span class="mute small" style="font-weight:400">${L.WORKOUTS[t].level}</span>` : ''}</span>${t === 'off' ? '' : movePick(k)}</div>`; }).join('')}</div>
    ${D.work ? '' : `<div class="stack"><h2>Do a different workout today</h2><div class="g3">${Object.entries(L.WORKOUTS).map(([k, w]) => btn('startLift', w.name, '', `data-v="${k}"`)).join('')}</div></div>`}`;
  },
  workout() {
    const K = D.work; if (!K) return views.lift();
    const list = L.WORKOUTS[K.type].list, x = list[K.i], weighted = !x.boom && !x.body, sets = K.sets[x.name] ??= [], old = L.lastSets(D, x.name), nx = list[K.i + 1];
    const rows = [...Array(x.sets)].map((_, i) => {
      const s = sets[i] ??= {}, g = ghost(x, i);
      return `<div class="lift"><b>${i + 1}</b>${weighted ? `<input data-set="${i}" data-f="w" inputmode="decimal" maxlength="5" aria-label="Set ${i + 1} weight" placeholder="${g ?? '–'}" value="${esc(s.w)}">` : '<span class="mute small">No weight</span>'}<input data-set="${i}" data-f="r" inputmode="numeric" maxlength="3" aria-label="Set ${i + 1} reps" placeholder="${x.reps}" value="${esc(s.r)}">${btn('check', '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 13l5 5 9-11"/></svg>', s.done ? 'acton' : 'todo', `data-v="${i}" aria-pressed="${!!s.done}" aria-label="Set ${i + 1} done"`)}</div>`;
    }).join('');
    const first = weighted && !old.length && !sets.some((s) => s.done);
    return `<div class="row"><b>${L.WORKOUTS[K.type].name}, ${K.i + 1} of ${list.length}</b>${btn('finishLift', 'Finish', '', 'style="padding:0 18px"')}</div>
    <div class="dots" aria-hidden="true">${list.map((l, i) => `<i class="${i === K.i ? 'now' : (K.sets[l.name] || []).filter((s) => s.done).length >= l.sets ? 'done' : ''}"></i>`).join('')}</div>
    <div class="stack" style="gap:6px"><b class="acc small">${x.boom ? 'Explosive' : 'Strength'}</b><h1>${x.full || x.name}</h1><p class="mute">${x.sets} sets of ${x.reps}${x.each ? ' each side' : ''}</p></div>
    <div class="stack" style="gap:8px"><div class="lift mute small"><span>Set</span><span>${weighted ? 'Weight' : ''}</span><span>Reps</span><span>Done</span></div>${rows}</div>
    <p class="mute" style="font-size:15px">${x.boom ? 'Go all out on every rep and rest fully between sets. Stop if you start slowing down.' : first ? 'First time doing this one. Pick a weight you can control for every rep.' : weighted ? 'Grey numbers are your last weight. Tap the check to use them, or type over them.' : ''}</p>
    <div style="display:grid;grid-template-columns:1fr 2fr;gap:8px">${K.i ? btn('goLift', 'Back', '', 'data-v="-1"') : btn('home', 'Close')}${nx ? btn('goLift', 'Next: ' + nx.name, 'main', 'data-v="1" style="font-size:16px"') : btn('finishLift', 'Finish workout', 'main')}</div>
    ${btn('dropLift', 'Discard workout', 'link')}`;
  },
  ltrends() {
    const n = L.liftStreak(D, today), W = L.weekWeights(D).slice(-8), now = W[W.length - 1], P = W.length > 1 ? points(W.map((w) => w.avg), 350, 90, 9) : null;
    return `${top_('Lift trends', 'home', 'Done')}
    <div class="card row" style="justify-content:flex-start;gap:16px;min-height:140px">${n ? `<span style="width:112px;display:flex;justify-content:center;flex-shrink:0">${flame(n)}</span>` : ''}<div><div class="big" style="font-size:60px">${n}</div><b>${n === 1 ? 'workout' : 'workouts'} in a row</b><br><span class="mute small">Move a workout and you keep it. Miss one and it resets.</span></div></div>
    <div class="stack"><div class="row"><div><h2>Body weight</h2><span class="mute small">${now ? 'Average for each week, in lb' : 'Weigh in each morning to start this'}</span></div>${now ? `<span class="big" style="font-size:46px">${now.avg}</span>` : ''}</div>${P ? `<svg viewBox="0 0 350 110" role="img" aria-label="Weekly average weight from ${W[0].avg} to ${now.avg} pounds"><polyline points="${P.map((p) => p.join()).join(' ')}" fill="none" stroke="#fff" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${P[P.length - 1][0]}" cy="${P[P.length - 1][1]}" r="7" fill="#fff"/><text x="0" y="107" fill="#b4b4b8" font-size="13">Week of ${mdy(W[0].from)}</text><text x="350" y="107" fill="#b4b4b8" font-size="13" text-anchor="end">This week</text></svg>`.replace('This week', now.from === L.add(today, -((L.weekday(today) + 6) % 7)) ? 'This week' : 'Week of ' + mdy(now.from)) : ''}</div>
    <div class="stack"><div class="row"><div><h2>Strength</h2><span class="mute small">${F.pick ? D.liftPick.length + ' of 4 picked' + (D.liftPick.length === 4 ? '. Tap one to remove it.' : '') : 'Best set from each workout'}</span></div>${btn('pickLifts', F.pick ? 'Done' : 'Choose lifts', 'acc', 'style="padding:0 16px"')}</div>
    ${F.pick ? `<div class="g2">${L.LIFT_NAMES.map((t) => btn('pickLift', t, D.liftPick.includes(t) ? 'acton' : '', `data-v="${t}" aria-pressed="${D.liftPick.includes(t)}" style="font-size:15px"`)).join('')}</div>` : D.liftPick.map((t) => {
      const h = L.liftHistory(D, t).slice(-12), a = h[0], b = h[h.length - 1], up = b ? Math.round((b.w - a.w) * 10) / 10 : 0;
      return `<div class="card row"><div style="flex:1;min-width:0"><b>${t}</b><br><span class="mute small">${!b ? 'Not done yet' : h.length < 2 ? 'First one logged' : up > 0 ? 'Up ' + up + ' lb since ' + mdy(a.day) : up < 0 ? 'Down ' + -up + ' lb since ' + mdy(a.day) : 'Same as ' + mdy(a.day)}</span></div>${h.length > 1 ? `<svg viewBox="0 0 84 44" width="84" height="44" aria-hidden="true"><polyline points="${points(h.map((x) => x.w), 84, 44, 5).map((p) => p.join()).join(' ')}" fill="none" stroke="var(--accent)" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/></svg>` : ''}${b ? `<span class="big" style="font-size:26px;text-transform:none">${b.w}x${b.r}</span>` : ''}</div>`;
    }).join('') || '<p class="mute">Choose up to 4 lifts to follow.</p>'}</div>`;
  },
  lhistory() {
    const all = [...D.lifts].reverse().sort((a, b) => a.day < b.day ? 1 : a.day > b.day ? -1 : 0);
    return `${top_('Lifts', 'home', 'Done')}${all.length ? all.map((e) => `<div class="card"><div class="row"><b>${L.WORKOUTS[e.type]?.name || 'Workout'}, ${mdy(e.day)}</b>${btn('del', 'Delete', 'link', `data-l="lifts" data-v="${e.id}" aria-label="Delete workout on ${mdy(e.day)}"`)}</div><span class="mute small">${Object.entries(e.sets).map(([n, s]) => `${esc(n)}: ${s.map((x) => x.w !== undefined ? esc(x.w) + 'x' + esc(x.r) : esc(x.r)).join(', ')}`).join('<br>')}</span></div>`).join('') : '<p class="mute">No workouts yet.</p>'}`;
  },
  today() {
    const type = L.plan(D, today), T = L.TYPES[type], done = L.threw(D, today), next = D.starts.find((s) => s >= today);
    const gap = next && L.between(today, next);
    const short = type === 'bullpen' && next && gap <= 3;
    const days = [1, 2, 3, 4, 5, 6].map((n) => L.add(today, n));
    const main = type === 'start' ? btn('open', 'Log the game', '', 'data-v="game"') : type === 'bullpen' ? btn('open', D.draft ? 'Continue bullpen' : 'Start bullpen', '', 'data-v="pen"') : type === 'off' ? '' : btn('open', 'Log throwing', '', 'data-v="log"');
    const stale = (D.logs.length + D.pens.length + D.games.length >= 5) && (!D.backedUp || L.between(D.backedUp, today) >= 14);
    return `<div class="row"><h2>${L.date(today).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}</h2><span class="row">${next ? `<b class="acc">${gap === 0 ? 'Start today' : gap === 1 ? 'Start tomorrow' : 'Start in ' + gap + ' days'}</b>` : ''}${gear()}</span></div>
    ${L.warnings(D, today).map((w, i) => `<div class="card warn"><p>${esc(w.text)}</p>${w.lighter && i === 0 ? btn('lighter', 'Make today light') : ''}</div>`).join('')}
    ${new Date().getHours() < 12 && !D.weights[today] ? weighCard() : ''}
    ${L.needsCheck(D, today) ? `<div class="card row"><span><b>Arm check</b><br><span class="mute small">How does it feel after yesterday?</span></span>${btn('open', 'Rate it', 'acton', 'data-v="arm" style="padding:0 18px"')}</div>` : ''}
    <div class="hero"><div class="big">${T.name}</div><p style="font-size:19px;font-weight:650">${type === 'bullpen' ? D.penGoal + ' pitches' + (short ? ', easy effort' : '') : T.detail}</p><p style="font-size:15px">Why: ${short ? 'it keeps your command sharp without leaving you tired for your start.' : T.why[0].toLowerCase() + T.why.slice(1)}</p>${done ? '<b>Logged for today</b>' : main}</div>
    <div class="g3">${btn('open', 'Throwing', '', 'data-v="log"')}${btn('open', 'Bullpen', '', 'data-v="pen"')}${btn('open', 'Log a game', '', 'data-v="game"')}${btn('open', 'Arm check', '', 'data-v="arm"')}${btn('open', 'Trends', '', 'data-v="trends"')}${btn('open', 'History', '', 'data-v="history"')}</div>
    <div><div class="row"><h2>Next 6 days</h2>${btn('open', 'Add a start', 'link', 'data-v="start"')}</div>
    ${D.shutdown ? '<p class="mute small" style="padding-bottom:10px">Shutdown is on, so the plan is light throwing only. Turn it off in Settings once you\'ve built back up.</p>' : ''}
    ${days.map((k) => { const t = L.plan(D, k); return `<div class="day"><span>${wk(k)}</span><span class="${t === 'start' ? 'acc' : ''}">${L.TYPES[t].name}</span>${t === 'start' ? '' : `<select data-change="${k}" aria-label="Change ${wk(k)}"><option value="">Change</option>${L.PICKABLE.map((p) => `<option value="${p}">${L.TYPES[p].name}</option>`).join('')}<option value="reset">Normal week</option></select>`}</div>`; }).join('')}</div>
    ${stale ? `<div class="card row"><span>Save a backup. Your logs are only on this phone.</span>${btn('backup', 'Save', 'acton', 'style="padding:0 18px"')}</div>` : ''}`;
  },
  log() {
    F.level ??= { off: 'Light', light: 'Light', medium: 'Medium' }[L.plan(D, today)] || 'High'; F.count ??= 40; F.dist ??= 90; F.sore ??= [];
    const step = (k, name, by, unit) => `<div class="row"><h2>${name}</h2><div class="row" style="gap:4px">${btn('step', '−', 'step', `data-k="${k}" data-v="${-by}" aria-label="Less ${name}"`)}<span class="num">${F[k]}${unit}</span>${btn('step', '+', 'step', `data-k="${k}" data-v="${by}" aria-label="More ${name}"`)}</div></div>`;
    return `${top_('Log throwing')}<div class="stack"><h2>Intensity</h2><div class="g3">${['Light', 'Medium', 'High'].map((v) => btn('level', v, F.level === v ? 'on' : '', `data-v="${v}"`)).join('')}</div></div>
    ${step('count', 'Throws', 5, '')}${step('dist', 'Max distance', 10, ' ft')}${armPicker()}${btn('saveLog', 'Save', 'main')}`;
  },
  arm() { F.sore ??= []; return `${top_('Arm check')}${armPicker()}${btn('saveArm', 'Save', 'main')}`; },
  penDone() { F.sore ??= []; return `${top_('Nice work', 'open', 'Back').replace('data-act="open"', 'data-act="open" data-v="pen"')}<p class="mute">${D.draft.pitches.length} ${D.draft.pitches.length === 1 ? 'pitch' : 'pitches'} charted. How does your arm feel?</p>${armPicker()}${btn('savePen', 'Save bullpen', 'main')}${btn('dropPen', 'Discard bullpen', 'link')}`; },
  pen() {
    D.draft ??= { day: today, type: D.arsenal[0], batter: 'R', aim: 16, pitches: [] };
    if (!D.arsenal.includes(D.draft.type)) D.draft.type = D.arsenal[0];
    const P = D.draft, mine = P.pitches.filter((p) => p.type === P.type), c = L.command(mine), last = P.pitches[P.pitches.length - 1];
    const word = last ? ['hit', 'close'][L.miss(last.aim, last.land)] || 'miss' : '';
    const rows = ['above the zone', 'high', 'middle height', 'low', 'below the zone'], cols = ['way glove side', 'glove side', 'middle', 'arm side', 'way arm side'];
    return `<div class="row"><div><span class="big" style="font-size:44px">${P.pitches.length}</span> <span class="mute">of ${D.penGoal}</span></div><span class="row" style="gap:8px">${btn('open', 'Change arsenal', 'acc', 'data-v="arsenal" style="padding:0 14px;font-size:15px"')}${btn('finishPen', P.pitches.length ? 'Finish' : 'Close', '', 'style="padding:0 16px;font-size:15px"')}</span></div>
    <div class="g4 types">${D.arsenal.map((t) => btn('ptype', t, P.type === t ? 'on' : '', `data-v="${t}" aria-pressed="${P.type === t}"`)).join('')}</div>
    <div class="g2"><div><div class="big acc" style="font-size:34px">${c ? c.hit + '%' : '–'}</div><span class="mute small">${P.type} hit</span></div><div><div class="big" style="font-size:34px">${c ? c.close + '%' : '–'}</div><span class="mute small">${P.type} hit or close</span></div></div>
    <div class="row"><h2>${F.aiming ? 'Tap your new target' : 'Tap where it landed'}</h2>${btn('aim', F.aiming ? 'Cancel' : 'Move target', 'acc', 'style="padding:0 14px"')}</div>
    <div class="zone ${F.aiming ? 'aiming' : ''}">${[...Array(25)].map((_, i) => { const r = Math.floor(i / 5), x = i % 5, n = mine.filter((p) => p.aim === P.aim && p.land === i).length; return btn('box', n || '', (i === P.aim ? 'aim' : r > 0 && r < 4 && x > 0 && x < 4 ? 'in' : ''), `data-v="${i}" aria-label="${rows[r]}, ${cols[x]}${i === P.aim ? ', target' : ''}"`); }).join('')}</div>
    <div class="row mute small"><span>Glove side</span><span>Your view from the mound</span><span>Arm side</span></div>
    <div class="card row" style="padding:8px 8px 8px 14px"><b>${last ? 'Last: ' + last.type + ', ' + word : 'No pitches yet'}</b>${last ? `<input class="box" data-mph inputmode="numeric" maxlength="3" placeholder="mph" aria-label="Velocity of the last pitch in mph" value="${last.velo || ''}">` : ''}</div>
    <div class="g2">${btn('undo', 'Undo pitch')}${btn('batter', 'Batter: ' + (P.batter === 'R' ? 'Righty' : 'Lefty'))}</div>
    ${P.pitches.length ? btn('dropPen', 'Discard bullpen', 'link') : ''}`;
  },
  arsenal() {
    return `${top_('Arsenal', 'arsenalDone', 'Done')}<p class="mute">Tap the pitches you throw. Taking one out keeps its past numbers.</p>
    ${Object.entries(L.PITCHES).map(([group, list]) => `<div class="stack"><h2>${group}</h2><div class="g3">${list.map((t) => btn('pitch', t, D.arsenal.includes(t) ? 'acton' : '', `data-v="${t}" aria-pressed="${D.arsenal.includes(t)}"`)).join('')}</div></div>`).join('')}
    ${btn('arsenalDone', 'Done', 'main')}`;
  },
  start() {
    F.date ??= L.add(today, 1);
    const have = D.starts.includes(F.date), list = L.aroundStart(D, F.date, today);
    return `${top_('Add a start')}<label class="stack"><h2>Start date</h2><input type="date" data-date min="${today}" value="${F.date}"></label>
    ${have ? '<p>You already have a start on this day.</p>' : `<p class="mute">Here's how I'd change the days around it. You can edit any day later.</p>${changeRows(list)}<div class="stack">${btn('addStart', 'Use this plan', 'main', 'data-v="1"')}${btn('addStart', 'Add the start, keep my week')}</div>`}`;
  },
  game() {
    F.sore ??= []; F.date ??= today; F.g ??= {};
    const f = [['ip', 'Innings'], ['pitches', 'Pitches'], ['strikes', 'Strikes'], ['hits', 'Hits'], ['runs', 'Runs'], ['walks', 'Walks'], ['k', 'Strikeouts'], ['velo', 'Top velo']];
    const n = [['good', 'What worked', 'Slider to righties'], ['bad', "What didn't", 'Fell behind early'], ['fix', 'What to fix', 'First-pitch strikes']];
    return `${top_('Log a game')}<label class="stack"><h2>Date</h2><input type="date" data-date max="${today}" value="${F.date}"></label>
    <div class="g3">${f.map(([k, t]) => `<label class="field">${t}<input data-g="${k}" inputmode="decimal" placeholder="0" value="${esc(F.g[k])}"></label>`).join('')}</div>
    ${n.map(([k, t, h]) => `<label class="note">${t}<textarea data-g="${k}" placeholder="${h}">${esc(F.g[k])}</textarea></label>`).join('')}${armPicker()}${btn('saveGame', 'Save game', 'main')}`;
  },
  after() { return `${top_('Easier days', 'home', 'Skip')}<p>${F.text}</p>${changeRows(F.list)}<div class="stack">${btn('useAfter', 'Use this plan', 'main')}${btn('home', 'Keep my week')}</div>`; },
  trends() {
    const v = L.velos(D).slice(-12), best = v.length ? Math.max(...v.map((x) => x.velo)) : null, W = L.weeks(D, today, 6), max = Math.max(1, ...W.map((w) => w.n));
    const since = L.add(today, -30), all = D.pens.filter((p) => p.day >= since).flatMap((p) => p.pitches);
    let chart = '';
    if (v.length > 1) {
      const lo = Math.min(...v.map((x) => x.velo)) - 1, hi = Math.max(D.veloGoal, best) + 1, y = (n) => 10 + 90 * (hi - n) / (hi - lo), x = (i) => 8 + 294 * i / (v.length - 1);
      chart = `<svg viewBox="0 0 350 124" role="img" aria-label="Top velocity from ${v[0].velo} to ${v[v.length - 1].velo} mph, goal ${D.veloGoal}"><line x1="0" x2="308" y1="${y(D.veloGoal)}" y2="${y(D.veloGoal)}" stroke="#8a8a90" stroke-width="2" stroke-dasharray="5 5"/><text x="314" y="${y(D.veloGoal) + 5}" fill="#c8c8cc" font-size="14">Goal</text><polyline points="${v.map((p, i) => x(i) + ',' + y(p.velo)).join(' ')}" fill="none" stroke="var(--accent)" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/><circle cx="302" cy="${y(v[v.length - 1].velo)}" r="7" fill="var(--accent)"/><text x="0" y="121" fill="#b4b4b8" font-size="13">${mdy(v[0].day)}</text><text x="302" y="121" fill="#b4b4b8" font-size="13" text-anchor="middle">${mdy(v[v.length - 1].day)}</text></svg>`;
    }
    const left = best ? D.veloGoal - best : 0, n = L.onPlan(D, today);
    return `${top_('Trends', 'home', 'Done')}
    <div class="stack"><div class="row"><div><h2>Top velo</h2><span class="mute small">${best ? left > 0 ? left + ' mph from your goal of ' + D.veloGoal : 'You hit your goal of ' + D.veloGoal : 'Add velo in a bullpen or game to start this'}</span></div>${best ? `<span class="big acc" style="font-size:56px">${best}</span>` : ''}</div>${chart}</div>
    <div class="stack"><div class="row"><h2>Command</h2><span class="mute small"><b class="acc">Hit</b> / hit or close, last 30 days</span></div>${all.length ? L.ALL_PITCHES.map((t) => { const c = L.command(all.filter((p) => p.type === t)); return c ? `<div><div class="row"><b>${t} <span class="mute small" style="font-weight:400">${c.n} ${c.n === 1 ? 'pitch' : 'pitches'}</span></b><b><span class="acc">${c.hit}%</span> / ${c.close}%</b></div><div class="bar" style="margin:5px 0"><i style="width:${c.close}%"></i><i style="width:${c.hit}%"></i></div><span class="mute small">${c.way}</span></div>` : ''; }).join('') : '<p class="mute">Chart a bullpen to see this.</p>'}</div>
    <div class="stack"><div><h2>Workload and arm feel</h2><span class="mute small">Throws each week, with your average arm feel on top</span></div>${W.some((w) => w.n) ? `<div class="weeks">${W.map((w) => `<div><b class="acc">${w.feel ?? ''}</b><i style="height:${Math.round(90 * w.n / max)}px"></i><b>${w.n}</b><br><span class="mute small">${mdy(w.from)}</span></div>`).join('')}</div>` : '<p class="mute">Log some throwing to see this.</p>'}</div>
    <div class="card row"><div><h2>On plan</h2><span class="mute small">Rest days count too</span></div><span class="big" style="font-size:40px">${n} ${n === 1 ? 'day' : 'days'}</span></div>`;
  },
  history() {
    const arm = (e) => `Arm ${e.feel}/10, ${e.sore.length ? 'sore: ' + e.sore.join(', ').toLowerCase() : 'no soreness'}`;
    const all = [
      ...D.logs.map((e) => ({ e, l: 'logs', t: `${e.level} throwing`, s: `${e.count} throws, ${e.dist} ft. ${arm(e)}` })),
      ...D.checks.map((e) => ({ e, l: 'checks', t: 'Arm check', s: arm(e) })),
      ...D.pens.map((e) => { const c = L.command(e.pitches); return { e, l: 'pens', t: 'Bullpen', s: `${e.pitches.length} pitches, ${c.hit}% hit, ${c.close}% hit or close. ${arm(e)}` }; }),
      ...D.games.map((e) => ({ e, l: 'games', t: 'Game', s: `${e.ip || 0} IP, ${e.pitches || 0} pitches, ${e.hits || 0} H, ${e.runs || 0} R, ${e.walks || 0} BB, ${e.k || 0} K${e.velo ? ', top ' + e.velo : ''}. ${arm(e)}${['good', 'bad', 'fix'].filter((k) => e[k]).map((k) => `<br>${{ good: 'Worked', bad: "Didn't work", fix: 'Fix' }[k]}: ${esc(e[k])}`).join('')}` }))
    ].sort((a, b) => a.e.day < b.e.day ? 1 : a.e.day > b.e.day ? -1 : 0);
    return `${top_('History', 'home', 'Done')}${all.length ? all.map((x) => `<div class="card row"><div><b>${x.t}, ${mdy(x.e.day)}</b><br><span class="mute small">${x.s}</span></div>${btn('del', 'Delete', 'link', `data-l="${x.l}" data-v="${x.e.id}" aria-label="Delete ${x.t} on ${mdy(x.e.day)}"`)}</div>`).join('') : '<p class="mute">Nothing logged yet.</p>'}`;
  },
  settings() {
    const names = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const num = (k, t) => `<label class="set">${t}<input type="number" inputmode="numeric" data-num="${k}" value="${D[k]}"></label>`;
    return `${top_('Settings', 'home', 'Done')}
    <div class="card"><label class="set"><span><b>Shutdown</b><br><span class="mute small">Light throwing Monday, Wednesday and Friday only. Turning it off goes straight to your full week, so build up first.</span></span><input type="checkbox" data-shutdown ${D.shutdown ? 'checked' : ''}></label></div>
    <div class="stack"><h2>Normal week</h2><div class="card">${[1, 2, 3, 4, 5, 6, 0].map((i) => `<label class="set">${names[i]}<select data-week="${i}">${L.PICKABLE.map((p) => `<option value="${p}" ${D.week[i] === p ? 'selected' : ''}>${L.TYPES[p].name}</option>`).join('')}</select></label>`).join('')}</div></div>
    <div class="stack"><h2>Normal lifting week</h2><p class="mute small">Used when no start is close. Around a start, the app sets it: lower the day after, upper 3 days after, full body 5 days after, and nothing the day before.</p><div class="card">${[1, 2, 3, 4, 5, 6, 0].map((i) => `<label class="set">${names[i]}<select data-liftweek="${i}"><option value="off">Rest</option>${Object.entries(L.WORKOUTS).map(([k, w]) => `<option value="${k}" ${D.liftWeek[i] === k ? 'selected' : ''}>${w.name}</option>`).join('')}</select></label>`).join('')}</div></div>
    <div class="stack"><h2>Starts</h2><div class="card">${D.starts.filter((s) => s >= today).map((s) => `<div class="set">${L.short(s)}${btn('delStart', 'Remove', 'link', `data-v="${s}"`)}</div>`).join('') || '<span class="mute">No starts coming up</span>'}</div></div>
    <div class="stack"><h2>Numbers</h2><div class="card">${num('penGoal', 'Pitches in a bullpen')}${num('veloGoal', 'Velo goal')}<label class="set"><span>Game pitch limit<br><span class="mute small">95 at ages 15-16, 105 at 17 and up</span></span><select data-max><option ${D.maxPitches === 95 ? 'selected' : ''}>95</option><option ${D.maxPitches === 105 ? 'selected' : ''}>105</option></select></label></div></div>
    <div class="stack"><h2>Backup</h2><p class="mute small">Your logs are only on this phone. Save a backup to Files every week or so.${D.backedUp ? ' Last one: ' + mdy(D.backedUp) + '.' : ''}</p><div class="g2">${btn('backup', 'Save a backup')}${btn('pick', 'Restore a backup')}</div><input type="file" id="file" accept=".json,application/json" hidden></div>`;
  }
};

const ICON = { home: '<path d="M3 11l9-8 9 8v10H3z"/>', throw: '<circle cx="12" cy="12" r="9"/><path d="M6 5.500c3 4 3 9 0 13M18 5.500c-3 4-3 9 0 13"/>', lift: '<path d="M2 12h20M6 6v12M18 6v12"/>', recruit: '<path d="M3 6h18v13H3zM3 7l9 7 9-7"/>' };
const TABS = [['home', 'Home'], ['throw', 'Throwing'], ['lift', 'Lifting'], ['recruit', 'Recruiting']];
function draw() {
  const live = tab === 'throw' || tab === 'lift', root = live && view === homeView();
  document.body.dataset.tab = tab;
  $('main').className = !live || root ? '' : 'full';
  $('main').innerHTML = live ? views[view]() : `<h1>${TABS.find((t) => t[0] === tab)[1]}</h1><p class="mute">Not designed yet.</p>`;
  $('nav').style.display = !live || root ? '' : 'none';
  $('nav').innerHTML = TABS.map(([k, t]) => `<button data-act="tab" data-v="${k}" class="${k === tab ? 'sel' : ''}" ${k === tab ? 'aria-current="page"' : ''}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">${ICON[k]}</svg>${t}</button>`).join('');
}

/* The grey number: your last finished set today, or the same set last time. */
function ghost(x, i) {
  const now = (D.work.sets[x.name] || []).slice(0, i).filter((s) => s.done && s.w !== undefined).pop(), old = L.lastSets(D, x.name);
  return now ? now.w : old.length ? (old[i] || old[old.length - 1]).w : null;
}
const needFeel = () => { if (F.feel) return false; toast('Rate your arm from 1 to 10 first'); return true; };
const acts = {
  tab: (v) => { tab = v; go(homeView()); }, home: () => go(homeView()),
  weigh: () => { const n = parseFloat($('#lb').value.replace(',', '.')); if (!(n >= 70 && n <= 450)) return toast('Enter your weight in pounds'); D.weights[today] = Math.round(n * 10) / 10; F.reweigh = false; if (save()) toast('Weight saved'); draw(); },
  body: (v) => { F.body = v; draw(); },
  reweigh: () => { F.reweigh = true; draw(); },
  startLift: (v) => { D.work ??= { day: today, type: v, i: 0, sets: {} }; save(); go('workout'); },
  goLift: (v) => { D.work.i += +v; save(); go('workout'); },
  check: (v) => {
    const x = L.WORKOUTS[D.work.type].list[D.work.i], s = D.work.sets[x.name][+v];
    if (s.done) s.done = false;
    else {
      if (!x.boom && !x.body) { const g = ghost(x, +v), w = s.w === undefined || s.w === '' ? g : parseFloat(String(s.w).replace(',', '.')); if (typeof w !== 'number' || !(w >= 0 && w < 1500)) return toast('Enter the weight you used'); s.w = w; }
      const reps = s.r === undefined || s.r === '' ? x.reps : parseInt(s.r, 10);
      if (!(reps > 0)) return toast('Enter your reps');
      s.r = reps; s.done = true;
    }
    save(); draw();
  },
  finishLift: () => {
    const K = D.work, list = L.WORKOUTS[K.type].list, sets = {}; let n = 0; const total = list.reduce((s, x) => s + x.sets, 0);
    for (const x of list) { const ok = (K.sets[x.name] || []).filter((s) => s.done).map((s) => s.w === undefined || x.boom || x.body ? { r: s.r } : { w: s.w, r: s.r }); if (ok.length) { sets[x.name] = ok; n += ok.length; } }
    if (!n) return toast('Check off a set first, or discard the workout');
    if (n < total && !confirm(`You finished ${n} of ${total} sets. Save it as done?`)) return;
    L.settleLift(D, K.day, K.type);
    if (K.day < today) D.liftPast[K.day] = K.type;
    D.lifts.push({ id: id(), day: K.day, type: K.type, sets }); D.work = null;
    if (save()) toast('Workout saved'); go('lift');
  },
  dropLift: () => { if (!confirm("Discard this workout? You can't undo it.")) return; D.work = null; save(); go('lift'); },
  pickLifts: () => { F.pick = !F.pick; draw(); },
  pickLift: (v) => { if (D.liftPick.includes(v)) D.liftPick = D.liftPick.filter((x) => x !== v); else if (D.liftPick.length < 4) D.liftPick = L.LIFT_NAMES.filter((x) => x === v || D.liftPick.includes(x)); else return toast('Remove one first. You can show 4.'); save(); draw(); }, open: (v) => go(v),
  feel: (v) => { F.feel = +v; draw(); },
  sore: (v) => { F.sore = !v ? [] : F.sore.includes(v) ? F.sore.filter((x) => x !== v) : [...F.sore, v]; draw(); },
  level: (v) => { F.level = v; draw(); },
  step: (v, b) => { const k = b.dataset.k; F[k] = Math.max(0, F[k] + +v); draw(); },
  lighter: () => { D.changes[today] = 'light'; save(); draw(); toast('Today is now a light day'); },
  saveLog: () => { if (needFeel()) return; D.logs.push({ id: id(), day: today, level: F.level, count: F.count, dist: F.dist, feel: F.feel, sore: F.sore }); if (save()) toast('Saved'); go('today'); },
  saveArm: () => { if (needFeel()) return; D.checks = D.checks.filter((c) => c.day !== today); D.checks.push({ id: id(), day: today, feel: F.feel, sore: F.sore }); if (save()) toast('Saved'); go('today'); },
  ptype: (v) => { D.draft.type = v; save(); draw(); }, aim: () => { F.aiming = !F.aiming; draw(); },
  box: (v) => { const P = D.draft; if (F.aiming) { P.aim = +v; F.aiming = false; } else P.pitches.push({ type: P.type, aim: P.aim, land: +v, batter: P.batter, velo: null }); save(); draw(); },
  pitch: (v) => {
    if (D.arsenal.includes(v)) { if (D.arsenal.length === 1) return toast('Keep at least one pitch'); D.arsenal = D.arsenal.filter((x) => x !== v); }
    else D.arsenal = L.ALL_PITCHES.filter((x) => x === v || D.arsenal.includes(x));
    save(); const y = scrollY; draw(); scrollTo(0, y);
  },
  arsenalDone: () => go('pen'),
  undo: () => { D.draft.pitches.pop(); save(); draw(); }, batter: () => { D.draft.batter = D.draft.batter === 'R' ? 'L' : 'R'; save(); draw(); },
  finishPen: () => { if (D.draft.pitches.length) return go('penDone'); D.draft = null; save(); go('today'); },
  dropPen: () => {
    const n = D.draft.pitches.length;
    if (!confirm(`Discard this bullpen? ${n === 1 ? 'The pitch' : 'All ' + n + ' pitches'} you charted will be deleted.`)) return;
    D.draft = null; if (save()) toast('Bullpen discarded'); go('today');
  },
  savePen: () => { if (needFeel()) return; D.pens.push({ id: id(), day: D.draft.day, pitches: D.draft.pitches, feel: F.feel, sore: F.sore }); D.draft = null; if (save()) toast('Bullpen saved'); go('today'); },
  addStart: (v) => { L.addStart(D, F.date, v ? L.aroundStart(D, F.date, today) : []); if (save()) toast('Start added'); go('today'); },
  saveGame: () => {
    if (needFeel()) return;
    const g = { id: id(), day: F.date, feel: F.feel, sore: F.sore };
    for (const k of ['pitches', 'strikes', 'hits', 'runs', 'walks', 'k', 'velo', 'ip']) { const n = parseFloat(F.g[k]); if (n >= 0) g[k] = n; }
    for (const k of ['good', 'bad', 'fix']) if (F.g[k]) g[k] = F.g[k];
    if (!g.pitches) return toast('Add your pitch count. The rest days come from it.');
    if (g.strikes > g.pitches) return toast("Strikes can't be more than pitches");
    D.games.push(g); save();
    const total = D.games.filter((x) => x.day === g.day).reduce((s, x) => s + (x.pitches || 0), 0), list = L.afterGame(D, g.day, total, today), rest = L.restDays(total);
    toast(total > D.maxPitches ? `Saved. That's over your ${D.maxPitches}-pitch limit.` : 'Game saved');
    if (list.length) go('after', { list, text: `You threw ${total} pitches, so you need ${rest} rest ${rest === 1 ? 'day' : 'days'} before you pitch in a game again. Here's how I'd change your throwing.` }); else go('today');
  },
  useAfter: () => { F.list.forEach((c) => { D.changes[c.day] = c.to; }); if (save()) toast('Plan updated'); go('today'); },
  del: (v, b) => { if (!confirm("Delete this? You can't undo it.")) return; D[b.dataset.l] = D[b.dataset.l].filter((e) => e.id !== v); save(); draw(); },
  delStart: (v) => { if (!confirm('Remove this start?')) return; L.removeStart(D, v); save(); draw(); },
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
document.addEventListener('input', (e) => { const k = e.target.dataset.g; if (k) F.g[k] = e.target.value;
  if ('mph' in e.target.dataset) { const n = +e.target.value; D.draft.pitches[D.draft.pitches.length - 1].velo = n >= 30 && n <= 110 ? n : null; save(); }
  if (e.target.dataset.set) { const K = D.work, s = K.sets[L.WORKOUTS[K.type].list[K.i].name][+e.target.dataset.set]; s[e.target.dataset.f] = e.target.value; if (e.target.value === '') delete s[e.target.dataset.f]; if (s.done) { s.done = false; const b = e.target.closest('.lift').querySelector('button'); b.className = 'todo'; b.setAttribute('aria-pressed', 'false'); } save(); }
});
document.addEventListener('change', async (e) => {
  const t = e.target, d = t.dataset;
  if (d.change) { if (t.value === 'reset') delete D.changes[d.change]; else if (t.value) D.changes[d.change] = t.value; save(); draw(); }
  else if ('date' in d) { if (t.value) F.date = t.value; if (view === 'start' && F.date < today) F.date = today; if (view === 'game' && F.date > today) F.date = today; draw(); }
  else if (d.move) { if (t.value) { L.moveLift(D, d.move, t.value); save(); draw(); toast('Moved to ' + (t.value === today ? 'today' : wk(t.value))); } }
  else if ('mph' in d) { if (t.value && !(+t.value >= 30 && +t.value <= 110)) toast('Enter a speed from 30 to 110 mph'); }
  else if (d.liftweek) { D.liftWeek[+d.liftweek] = t.value; save(); }
  else if (d.week) { D.week[+d.week] = t.value; save(); }
  else if ('shutdown' in d) { D.shutdown = t.checked; save(); }
  else if ('max' in d) { D.maxPitches = +t.value; save(); }
  else if (d.num) { const n = parseInt(t.value, 10); if (n > 0 && n < 200) D[d.num] = n; save(); draw(); }
  else if (t.id === 'file' && t.files[0]) {
    const next = L.readBackup(await t.files[0].text()); t.value = '';
    if (!next) return toast("That file isn't a backup from this app");
    if (confirm('Replace everything in the app with this backup?')) { D = next; L.remember(D, today); if (save()) toast('Backup restored'); go(homeView()); }
  }
});
function wake() {
  const now = L.key(new Date()), changed = now !== today; today = now; L.remember(D, today); save();
  if (changed && view === homeView()) draw();
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) wake(); });
wake(); draw();
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
