/* The Recruiting tab's screens. The rules are in recruit.js. */
const school = () => D.rec.schools.find((s) => s.id === F.id);
const kv = (rows) => rows.filter((r) => r[1]).map(([a, b]) => `<div class="kv"><span>${a}</span><b>${b}</b></div>`).join('');
const out = (url, text, cls = '') => `<a class="btn ${cls}" target="_blank" rel="noopener" href="${esc(url)}">${text}</a>`;
const field = (k, label, o = {}) => `<label class="field sm">${label}<input class="${bad(k)}" data-n="${k}" ${o.mode ? `inputmode="${o.mode}"` : ''} ${o.type ? `type="${o.type}"` : ''} autocapitalize="${o.mode === 'email' || o.mode === 'url' ? 'none' : 'words'}" autocorrect="off" maxlength="${o.max || 80}" placeholder="${o.hint || ''}" value="${esc(F[k] ?? '')}"></label>${err(k)}`;
const pill = (s) => `<span class="pill ${!s.closed && s.stage >= 2 ? 'on' : ''}">${s.closed ? 'Dropped' : Rec.STAGES[s.stage]}</span>`;
const place = (s) => [s.div === 'JUCO' ? 'Junior college' : s.div, [s.city, s.state !== 'FL' ? s.state : ''].filter(Boolean).join(', '), s.reach ? 'reach' : ''].filter(Boolean).join(', ');
const loadCard = (first) => `<div class="card stack"><h2 class="acc">${first ? 'Load your school list' : 'Load a list file'}</h2><p class="${first ? '' : 'mute small'}">${first ? 'Save baseball-hq-schools.json to Files, then pick it here. It stays on this phone.' : 'Adds new schools and updates coaches. Your history stays.'}</p>${btn('pickList', 'Choose the file', first ? 'main' : '')}<input type="file" id="listfile" accept=".json,application/json" hidden></div>`;
const daysCheck = (s) => s.checked ? (L.between(s.checked, today) <= 0 ? 'Today' : Rec.ago(L, s.checked, today).replace(/^y/, 'Y')) : 'Never';
const coachRows = (s) => s.coaches.map((c) => `<div class="kv"><span>${esc(c.role || 'Coach')}</span><b>${esc(c.name)}${c.email ? `<br><span class="small reg">${esc(c.email)}</span>` : '<br><span class="small reg mute">No email listed</span>'}${c.phone ? `<br><a class="small acc" href="tel:${esc(c.phone.replace(/[^\d+]/g, ''))}">${esc(c.phone)}</a>` : ''}</b></div>`).join('') || '<p class="mute">No coaches yet. Tap Edit to add one.</p>';
function openMail(url) { location.href = url; }

Object.assign(views, {
  recruit() {
    const R = D.rec, n = Rec.sent(L, D, today), open = Rec.ordered(D), on = !R.start || today >= R.start, list = Rec.todo(L, D, today), soon = Rec.coming(L, D, today), P = R.pending && R.schools.find((s) => s.id === R.pending.id);
    return `<div class="row"><h2>Recruiting</h2><span class="row" style="gap:6px">${open.length ? `<b class="acc">${on ? `${n} of ${R.goal} emails this week` : `Emails start ${mdy(R.start)}`}</b>` : ''}${btn('open', PIC.gear, 'link', 'data-v="recSet" aria-label="Recruiting settings"')}</span></div>
    ${P ? `<div class="card stack"><p><b>Did you send your email to ${esc(P.name)}?</b></p><div class="g2">${btn('sentYes', 'Yes, log it', 'on')}${btn('sentNo', 'Not yet')}</div></div>` : ''}
    ${R.schools.length ? '' : loadCard(true)}
    ${open.length || R.tasks.length ? `<div class="card"><h2 class="acc" style="margin-bottom:2px">To do</h2>${list.slice(0, F.all ? 99 : 6).map((t) => `<div class="task">${btn('tick', `<i></i>`, 'dot', `data-k="${t.k}" data-v="${esc(t.s ? t.s.id : t.id || '')}" aria-label="Done: ${esc(t.t)}"`)}<span><b>${esc(t.t)}</b><br><span class="mute small">${esc(t.sub)}</span></span>${t.b ? btn('doTask', t.b, ['reply', 'email', 'follow'].includes(t.k) ? 'on' : '', `data-k="${t.k}" data-v="${esc(t.s ? t.s.id : '')}"`) : ''}</div>`).join('') || '<p class="mute" style="padding:10px 0">All caught up.</p>'}${list.length > 6 && !F.all ? btn('allTasks', `Show ${list.length - 6} more`, 'link') : ''}</div>` : ''}
    ${btn('open', 'Add a to-do', '', 'data-v="recTask"')}
    <div class="g2">${btn('open', `School list<br><span class="mute small reg">${plural(open.length, 'school')}</span>`, 'tall', 'data-v="schools"')}${btn('open', `Player profile<br><span class="mute small reg">${Rec.gaps(R.profile).length ? 'Needs a few things' : 'Ready to send'}</span>`, 'tall', 'data-v="profile"')}</div>
    <div class="card"><div class="row"><h2 class="acc">Coming up</h2>${btn('open', 'Add a date', 'link', 'data-v="recDate"')}</div>${soon.map((x) => `<div class="kv"><span>${Rec.day(L, x.day)}</span><b>${esc(x.t)}${x.id ? btn('dropDate', PIC.trash, 'ico', `data-v="${esc(x.id)}" aria-label="Remove ${esc(x.t)}"`) : ''}</b></div>`).join('') || '<p class="mute small">Camps, showcases, visits and starts show up here.</p>'}</div>`;
  },
  schools() {
    const now = F.filter || 'all', hit = (s) => now === 'all' || (now === 'other' ? !['D1', 'D2'].includes(s.div) : s.div === now), open = D.rec.schools.filter((s) => !s.closed && hit(s)), shut = D.rec.schools.filter((s) => s.closed && hit(s));
    const group = (t, l) => l.length ? `<section class="stack"><h2 class="acc">${t}</h2><div class="items">${l.map((s) => btn('openSchool', `<span><b>${esc(s.name)}</b><br><span class="mute small">${esc(place(s))}</span></span>${pill(s)}`, 'item', `data-v="${esc(s.id)}"`)).join('')}</div></section>` : '';
    return `${bar(btn('home', 'Back', 'link'), '<h1>Schools</h1>', btn('newSchool', 'Add', 'link'))}
    ${seg('filter', [['all', 'All'], ['D1', 'D1'], ['D2', 'D2'], ['other', 'Other']], now, 'Show')}
    ${group('Top schools', open.filter((s) => s.top))}${group('Florida', open.filter((s) => !s.top && s.state === 'FL'))}${group('Out of state', open.filter((s) => !s.top && s.state !== 'FL'))}${group('Dropped', shut)}
    ${open.length + shut.length ? '' : '<div class="card">None of these yet.</div>'}
    ${btn('newSchool', 'Add a school', 'main')}${loadCard(false)}`;
  },
  school() {
    const s = school(); if (!s) return views.schools();
    const old = Rec.stale(L, s, today), l = [...s.log].sort((a, b) => a.day < b.day ? 1 : -1), rate = (k) => `<select data-fit="${k}" aria-label="Rate 1 to 5"><option value="0">Rate it</option>${[1, 2, 3, 4, 5].map((n) => `<option value="${n}" ${s.fit[k] === n ? 'selected' : ''}>${n} of 5</option>`).join('')}</select>`;
    return `${bar(btn('toSchools', 'Back', 'link'), `<h1 class="fit">${esc(s.name)}</h1>`, btn('editSchool', 'Edit', 'link'))}
    <p class="mute mid small" style="margin-top:-12px">${esc(place(s))}</p>
    ${s.closed ? `<div class="card stack"><p>You dropped this school. Its history is still here.</p>${btn('reopen', 'Bring it back', 'on')}</div>` : `<div class="stack"><div class="row"><b>${Rec.STAGES[s.stage]}</b><select data-stage aria-label="Change stage"><option value="">Change</option>${Rec.STAGES.map((t, i) => `<option value="${i}">${t}</option>`).join('')}</select></div><div class="steps" aria-hidden="true">${Rec.STAGES.map((_, i) => `<i class="${i <= s.stage ? 'y' : ''}"></i>`).join('')}</div></div>
    ${btn('write', 'Write to coach', 'main')}`}
    <div class="card stack"><h2 class="acc">Coach</h2><div>${coachRows(s)}<div class="kv"><span>Checked</span><b class="${old ? 'late' : ''}">${daysCheck(s)}</b></div></div>
    <div class="g2">${s.staff ? out(s.staff, 'Staff page') : btn('editSchool', 'Add staff page')}${btn('still', 'Still right')}</div></div>
    <div class="card"><h2 class="acc">Fit</h2><div class="kv"><span>Playing early</span>${rate('early')}</div><div class="kv"><span>Pitching development</span>${rate('dev')}</div><label class="kv"><span>Cost for you</span><input class="box wide" data-cost maxlength="80" placeholder="Ask them" value="${esc(s.fit.cost)}"></label><label class="kv"><span>Questionnaire done</span><input class="switch" type="checkbox" role="switch" data-form ${s.formDone ? 'checked' : ''}></label>${s.form ? out(s.form, 'Open questionnaire', 'up') : ''}</div>
    ${s.notes ? `<div class="card"><h2 class="acc" style="margin-bottom:6px">Notes</h2><p>${esc(s.notes)}</p></div>` : ''}
    <div class="card"><h2 class="acc">History</h2>${l.map((e) => `<div class="kv"><span>${mdy(e.day)}</span><b>${Rec.KINDS[e.kind].t}${e.day > today ? ' planned' : ''}${e.note ? `<br><span class="small reg mute">${esc(e.note)}</span>` : ''}${btn('dropLog', PIC.trash, 'ico', `data-v="${esc(e.id)}" aria-label="Delete this entry"`)}</b></div>`).join('') || '<p class="mute small" style="padding-top:6px">Nothing yet.</p>'}</div>
    ${btn('logSchool', 'Log a reply, call, text or visit')}
    ${s.closed ? trash('deleteSchool', 'Delete for good') : `${btn('topSchool', s.top ? 'Take out of top schools' : 'Add to top schools')}${trash('dropSchool', 'Drop this school')}`}`;
  },
  schoolEdit() {
    const c = (i) => `<div class="stack"><h2 class="acc">${i ? 'Second coach' : 'Coach to email'}</h2>${field('cn' + i, 'Name', { hint: 'First and last' })}${field('cr' + i, 'Job', { hint: i ? 'Pitching coach' : 'Recruiting coordinator' })}${field('ce' + i, 'Email', { mode: 'email', max: 100 })}${field('cp' + i, 'Phone', { mode: 'tel' })}</div>`;
    return `${form(F.id ? 'Edit school' : 'Add school', F.id ? 'toSchool' : 'toSchools')}${field('name', 'School', { max: 40, hint: 'Florida Tech' })}
    <div class="stack"><h2>Level</h2>${seg('sdiv', Rec.DIVS.map((d) => [d, d === 'JUCO' ? 'Juco' : d]), F.div, 'Level')}</div>
    <div class="g2">${field('city', 'City', { max: 40 })}${field('state', 'State', { max: 20, hint: 'FL' })}</div>${c(0)}${c(1)}
    ${field('staff', 'Staff page link', { mode: 'url', max: 500, hint: 'https://' })}${field('formurl', 'Questionnaire link', { mode: 'url', max: 500, hint: 'https://' })}
    <label class="card row"><span><b>I checked this today</b><br><span class="mute small">On the school's own staff page</span></span><input class="switch" type="checkbox" role="switch" data-checked ${F.fresh ? 'checked' : ''}></label>
    <label class="note">Notes<textarea data-n="notes" maxlength="600">${esc(F.notes)}</textarea></label>${btn('saveSchool', F.id ? 'Save changes' : 'Add school', 'main')}`;
  },
  recLog() {
    F.kind ??= 'reply'; F.date ??= today;
    return `${form('Log it', 'toSchool')}<p class="mute mid">${esc(school().name)}</p><div class="g3" role="group" aria-label="What happened">${Object.entries(Rec.KINDS).map(([k, x]) => btn('recKind', x.t, F.kind === k ? 'on' : '', `data-v="${k}" aria-pressed="${F.kind === k}"`)).join('')}</div>
    <label class="stack"><h2>Date</h2><input type="date" data-recdate value="${F.date}"></label>${err('date')}${Rec.KINDS[F.kind].date ? '<p class="mute small">Pick a future date and it shows under Coming up.</p>' : ''}
    <label class="note">Notes<textarea data-n="note" maxlength="300" placeholder="What did they say?">${esc(F.note)}</textarea></label>${btn('saveRecLog', 'Save', 'main')}`;
  },
  /* Makes sure the coach still works there before an email goes out. */
  check() {
    const s = school();
    return `${form('Check first', 'toSchool')}<p class="mid">${s.checked ? `You last checked ${esc(s.name)} ${Rec.ago(L, s.checked, today)}.` : `Nobody has checked ${esc(s.name)} yet.`} Coaches change jobs, so make sure these are still right.</p>
    <div class="card">${coachRows(s)}</div>${s.staff ? out(s.staff, 'Open the staff page', 'main') : ''}${btn('stillWrite', 'Still right, write the email', s.staff ? '' : 'main')}${btn('editSchool', 'Something changed')}`;
  },
  mail() {
    const s = school(), m = Rec.email(L, D, s, F.kind, today), left = m.asks.filter((a) => !(F.fill[a] || '').trim()).length, addr = Rec.to(s);
    return `${form(F.kind === 'follow' ? 'Follow up' : F.kind === 'reply' ? 'Reply' : 'Email', 'toSchool')}
    <p class="mute small mid">${addr.length ? 'To ' + addr.map(esc).join(', ') : `No email listed for ${esc(s.name)}. Copy this into their questionnaire, or call the baseball office for the address.`}</p>
    <div class="card mail"><p><b>${esc(m.subject)}</b></p>${m.parts.map((x) => `<div>${x.map((y) => typeof y === 'string' ? esc(y).replace(/\n/g, '<br>') : `<textarea class="fill" data-fill="${y.ask}" rows="2" maxlength="600" aria-label="${Rec.ASK[y.ask]}" placeholder="${Rec.ASK[y.ask]}">${esc(F.fill[y.ask])}</textarea>`).join('')}</div>`).join('')}</div>
    <p class="mute small mid" id="left">${left ? `Fill in the purple parts. ${left} left.` : 'Read it out loud once before you send it.'}</p>${err('mail')}
    ${btn('getPdf', F.pdf ? 'Profile PDF saved. Get it again' : 'Download profile PDF to attach')}
    ${addr.length ? btn('sendMail', 'Open in Mail', 'main') : ''}${btn('copyMail', 'Copy the email', addr.length ? '' : 'main')}
    ${addr.length ? '<p class="mute small mid">Check that it sends from your recruiting address.</p>' : ''}`;
  },
  profile() {
    const p = D.rec.profile, n = Rec.numbers(L, D, today), z = n.season, g = Rec.gaps(p);
    return `${bar(btn('home', 'Back', 'link'), '<h1>Profile</h1>', btn('editProfile', 'Edit', 'link'))}
    ${g.length ? `<div class="card stack"><p>Still missing: ${g.join(', ')}.</p>${btn('editProfile', 'Add them', 'on')}</div>` : ''}
    <div class="card"><h2 class="acc">Pitcher</h2>${kv([['Name', esc(p.name)], ['Throws', esc(p.hand)], ['Size', esc([p.height, n.weight && n.weight + ' lb'].filter(Boolean).join(', '))], ['Class', esc(p.grad)], ['School', esc(p.hs)], ['Top velo', n.top && n.top + ' mph']])}</div>
    <div class="card"><h2 class="acc">Pitches</h2>${kv(D.arsenal.map((t) => [t, esc(n.pitches[t]) || '<span>Add it</span>']))}<p class="mute small" style="padding-top:8px">Updates by itself once you chart 5 with velo in 60 days.</p></div>
    ${z ? `<div class="card"><h2 class="acc">${today.slice(0, 4)} season</h2>${kv([['Games', z.games], ['Innings', z.ip], ['Strikeouts', String(z.k)], ['Walks', String(z.bb)], ['Strikes', z.strikes]])}</div>` : ''}
    <div class="card"><h2 class="acc">Academics</h2>${kv([['GPA', esc(p.gpa)], ['Test', esc(p.test)], ['Interested in', esc(p.major)]]) || '<p class="mute small">Tap Edit to add your grades.</p>'}</div>
    <div class="card"><h2 class="acc">Video</h2>${p.videos.map((v) => `<div class="kv"><a class="acc" target="_blank" rel="noopener" href="${esc(v.url)}">${esc(v.name)}</a><b>${v.day ? mdy(v.day) : ''}${btn('dropVideo', PIC.trash, 'ico', `data-v="${esc(v.id)}" aria-label="Remove ${esc(v.name)}"`)}</b></div>`).join('') || '<p class="mute small" style="padding:6px 0">No links yet.</p>'}${btn('open', 'Add a video link', '', 'data-v="videoAdd" style="width:100%;margin-top:8px"')}</div>
    ${p.refs.some((r) => r.name) ? `<div class="card"><h2 class="acc">References</h2>${kv(p.refs.filter((r) => r.name).map((r) => [esc(r.role || 'Coach'), esc([r.name, r.phone].filter(Boolean).join(', '))]))}</div>` : ''}
    ${btn('getPdf', 'Make the PDF', 'main')}${btn('copyNumbers', 'Copy the numbers')}`;
  },
  profileEdit() {
    return `${form('Edit profile', 'toProfile')}${field('name', 'Full name')}<div class="g2">${field('height', 'Height', { max: 12 })}${field('weight', 'Weight', { mode: 'numeric', max: 3 })}</div><div class="g2">${field('grad', 'Class', { mode: 'numeric', max: 4 })}${field('top', 'Top velo', { mode: 'numeric', max: 3 })}</div>
    ${field('hs', 'High school')}${field('city', 'City')}${field('phone', 'Phone', { mode: 'tel' })}${field('email', 'Recruiting email', { mode: 'email' })}
    <div class="stack"><h2 class="acc">Pitch speeds</h2><div class="g2">${D.arsenal.map((t, i) => field('p' + i, t, { max: 9, hint: '85-86' })).join('')}</div></div>
    <div class="stack"><h2 class="acc">School</h2>${field('gpa', 'GPA', { max: 40 })}${field('test', 'Test scores', { max: 40 })}${field('major', 'Interested in')}</div>
    ${[0, 1].map((i) => `<div class="stack"><h2 class="acc">${i ? 'Second reference' : 'Reference'}</h2>${field('rn' + i, 'Name')}${field('rr' + i, 'Who they are', { hint: 'Head coach' })}${field('rp' + i, 'Phone or email')}</div>`).join('')}
    <p class="mute small">Ask your references before you share their number.</p>${btn('saveProfile', 'Save profile', 'main')}`;
  },
  videoAdd() { return `${form('Add video', 'toProfile')}${field('name', 'Name', { max: 40, hint: 'Feb 20 bullpen' })}${field('url', 'Link', { mode: 'url', max: 500, hint: 'https://' })}${btn('saveVideo', 'Save', 'main')}`; },
  recTask() { return `${form('New to-do')}${field('name', 'What do you need to do?', { max: 100, hint: 'Ask Coach for a reference' })}<label class="stack"><h2>Due, if there is a date</h2><input type="date" data-recdate value="${F.date || ''}"></label>${btn('saveTask', 'Add it', 'main')}`; },
  recDate() { return `${form('Add a date')}${field('name', 'What is it?', { max: 60, hint: 'Perfect Game showcase' })}<label class="stack"><h2>Date</h2><input type="date" data-recdate min="${today}" value="${F.date || ''}"></label>${err('date')}<p class="mute small">For a camp or visit at one school, log it on that school's page.</p>${btn('saveDate', 'Add it', 'main')}`; },
  recSet() { F.goal ??= D.rec.goal; F.date ??= D.rec.start; return `${form('Settings')}${field('goal', 'Emails a week', { mode: 'numeric', max: 2 })}<label class="stack"><h2>Start emailing on</h2><input type="date" data-recdate value="${F.date || ''}"></label><p class="mute small">Email to-dos stay hidden until this day.</p>${btn('saveRecSet', 'Save', 'main')}`; }
});

const toSchool = (id) => go('school', { id, filter: F.filter });
const addLog = (s, kind, day = today, note = '') => { s.log.push({ id: Rec.uid(), day, kind, note }); if (kind === 'email') s.draft = null; Rec.bump(s, today); };
const mailText = () => { const m = Rec.email(L, D, school(), F.kind, today); return [m, Rec.plainText(m, F.fill)]; };
const kindFor = (s) => { const l = Rec.past(s, today), last = l[l.length - 1]; return last && last.kind === 'reply' ? 'reply' : l.some((e) => e.kind === 'reply') ? 'follow' : l.some((e) => e.kind === 'email') ? 'follow' : 'intro'; };
const write = (s, kind = kindFor(s)) => Rec.stale(L, s, today) && kind !== 'reply' ? go('check', { id: s.id, kind, filter: F.filter }) : go('mail', { id: s.id, kind, fill: s.draft && s.draft.kind === kind ? { ...s.draft.fill } : {}, filter: F.filter });
async function getPdf() {
  const file = new File([Rec.pdf(L, D, today)], `${(D.rec.profile.name || 'Pitcher').replace(/[^\p{L}\d]+/gu, ' ').trim().replace(/ /g, '-')}-profile.pdf`, { type: 'application/pdf' });
  try {
    if (navigator.canShare && navigator.canShare({ files: [file] })) await navigator.share({ files: [file] });
    else { const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = file.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); }
    return true;
  } catch (e) { if (e.name !== 'AbortError') toast("Couldn't make the PDF. Try again."); return false; }
}
async function copyText(t, done) { try { await navigator.clipboard.writeText(t); toast(done); return true; } catch (e) { toast("Couldn't copy it. Try again."); return false; } }

Object.assign(acts, {
  toSchools: () => go('schools', { filter: F.filter }), toSchool: () => toSchool(F.id), toProfile: () => go('profile'),
  openSchool: (v) => toSchool(F.id = v), allTasks: () => { F.all = true; draw(); }, pickList: () => $('#listfile').click(),
  doTask: (v, b) => {
    const k = b.dataset.k, s = D.rec.schools.find((x) => x.id === v);
    if (k === 'profile') return go('profile'); if (k === 'video') return go('videoAdd');
    if (k === 'form' || k === 'stuck') return toSchool(v);
    write(s, { reply: 'reply', follow: 'follow' }[k] || 'intro');
  },
  tick: async (v, b) => {
    const k = b.dataset.k, s = D.rec.schools.find((x) => x.id === v);
    if (k === 'own') { const i = D.rec.tasks.findIndex((t) => t.id === v); D.rec.tasks.splice(i, 1); if (save()) toast('Done'); return draw(); }
    if (k === 'form') { s.formDone = true; if (save()) toast('Checked off'); return draw(); }
    if (k === 'profile') return acts.editProfile(); if (k === 'video') return go('videoAdd'); if (k === 'stuck') return toSchool(v);
    if (await ask({ title: `Did you email ${esc(s.name)}?`, text: 'This logs it for today.', yes: 'Yes, log it', no: 'Not yet' }) === 'yes') { addLog(s, 'email'); if (save()) toast('Email logged'); draw(); }
  },
  sentYes: () => { const s = D.rec.schools.find((x) => x.id === D.rec.pending.id); if (s) addLog(s, 'email'); D.rec.pending = null; if (save()) toast('Email logged'); draw(); },
  sentNo: () => { D.rec.pending = null; save(); draw(); },
  saveTask: () => { const t = (F.name || '').trim(); if (!t) return fail('name', 'Write what you need to do.'); D.rec.tasks.push({ id: Rec.uid(), text: t, due: F.date || '' }); if (save()) toast('Added'); go('recruit'); },
  saveDate: () => { const t = (F.name || '').trim(); if (!t) return fail('name', 'Give it a name.'); if (!F.date || F.date < today) return fail('date', 'Pick a date from today on.'); D.rec.dates.push({ id: Rec.uid(), name: t, day: F.date }); if (save()) toast('Added'); go('recruit'); },
  dropDate: async (v) => { const d = D.rec.dates.find((x) => x.id === v); if (await ask({ title: `Remove ${esc(d.name)}?`, kill: 'Remove it', no: 'Keep it' }) !== 'kill') return; D.rec.dates = D.rec.dates.filter((x) => x.id !== v); save(); draw(); },
  saveRecSet: () => { const n = parseInt(F.goal, 10); if (!(n >= 1 && n <= 20)) return fail('goal', 'Use 1 to 20.'); D.rec.goal = n; D.rec.start = F.date || ''; if (save()) toast('Saved'); go('recruit'); },
  newSchool: () => go('schoolEdit', { div: 'D1', state: 'FL', fresh: true, filter: F.filter }),
  editSchool: () => { const s = school(), o = { id: s.id, filter: F.filter, name: s.name, div: s.div, city: s.city, state: s.state, staff: s.staff, formurl: s.form, notes: s.notes, fresh: false }; [0, 1].forEach((i) => { const c = s.coaches[i] || {}; o['cn' + i] = c.name || ''; o['cr' + i] = c.role || ''; o['ce' + i] = c.email || ''; o['cp' + i] = c.phone || ''; }); go('schoolEdit', o); },
  sdiv: (v) => { F.div = v; draw(); },
  saveSchool: () => {
    const name = (F.name || '').trim(); if (!name) return fail('name', 'Enter the school.');
    const twin = D.rec.schools.find((s) => s.id !== F.id && s.name.toLowerCase() === name.toLowerCase()); if (twin) return fail('name', twin.closed ? 'You dropped this one. Open it under Dropped to bring it back.' : 'This school is already on your list.');
    for (const i of [0, 1]) { const e = (F['ce' + i] || '').trim(); if (e && !/^[^\s@,]+@[^\s@,]+\.[^\s@,]+$/.test(e)) return fail('ce' + i, "That email doesn't look right."); }
    for (const k of ['staff', 'formurl']) { let u = (F[k] || '').trim(); if (u && !/^https?:/i.test(u)) u = 'https://' + u; if (u && !Rec.link(u)) return fail(k, "That link doesn't look right."); F[k] = u; }
    const old = F.id && school(), st = (F.state || 'FL').trim(), s = Rec.cleanSchool({ ...(old || {}), name, div: F.div, city: (F.city || '').trim(), state: /^(fl|florida)$/i.test(st) ? 'FL' : st, staff: F.staff, form: F.formurl, notes: (F.notes || '').trim(), checked: F.fresh ? today : old ? old.checked : null, coaches: [0, 1].map((i) => ({ name: F['cn' + i], role: F['cr' + i], email: F['ce' + i], phone: F['cp' + i] })) });
    if (old) D.rec.schools[D.rec.schools.indexOf(old)] = s; else D.rec.schools.push(s);
    if (save()) toast(old ? 'Changes saved' : `${s.name} added`); toSchool(s.id);
  },
  dropSchool: async () => { const s = school(); if (await ask({ title: `Drop ${esc(s.name)}?`, text: 'It leaves your list and to-dos. Its history stays under Dropped, and you can bring it back.', kill: 'Drop it', no: 'Keep it' }) !== 'kill') return; s.closed = true; if (save()) toast(`${s.name} dropped`); go('schools', { filter: F.filter }); },
  reopen: () => { school().closed = false; if (save()) toast('Back on your list'); draw(); },
  deleteSchool: async () => { const s = school(); if (await ask({ title: `Delete ${esc(s.name)} for good?`, text: "Its coaches and history go too. You can't undo this.", kill: 'Delete it', no: 'Keep it' }) !== 'kill') return; D.rec.schools = D.rec.schools.filter((x) => x !== s); if (save()) toast('Deleted'); go('schools', { filter: F.filter }); },
  topSchool: () => { const s = school(); s.top = !s.top; if (save()) toast(s.top ? 'Added to top schools' : 'Moved out of top schools'); draw(); },
  still: () => { school().checked = today; if (save()) toast('Marked as checked today'); draw(); },
  stillWrite: () => { const s = school(), k = F.kind; s.checked = today; save(); write(s, k); },
  write: () => write(school()),
  logSchool: () => go('recLog', { id: F.id, filter: F.filter }), recKind: (v) => { F.kind = v; draw(); },
  saveRecLog: () => { if (F.date > today && !Rec.KINDS[F.kind].date) return fail('date', 'Only camps, showcases and visits can be in the future.'); const s = school(); addLog(s, F.kind, F.date, (F.note || '').trim()); if (save()) toast('Saved'); toSchool(s.id); },
  dropLog: async (v) => { if (await ask({ title: 'Delete this entry?', text: "The school's stage stays where it is. You can change it above.", kill: 'Delete it', no: 'Keep it' }) !== 'kill') return; const s = school(); s.log = s.log.filter((e) => e.id !== v); save(); draw(); },
  getPdf: async () => { if (await getPdf() && view === 'mail') { F.pdf = true; draw(); } },
  sendMail: async () => {
    const [m, body] = mailText(), left = m.asks.filter((a) => !(F.fill[a] || '').trim()).length; if (left) return fail('mail', `Fill in ${plural(left, 'more purple part')} first. A generic email is easy to ignore.`);
    if (!F.pdf) { const a = await ask({ title: 'Attach your profile?', text: 'Download the PDF first, then attach it in Mail.', yes: 'Download the PDF', kill: 'Send without it', no: 'Go back' }); if (a === 'no') return; if (a === 'yes') { if (await getPdf()) { F.pdf = true; draw(); toast('Now tap Open in Mail and attach it'); } return; } }
    D.rec.pending = { id: F.id, kind: F.kind }; save(); const url = Rec.mailto(school(), m.subject, body); go('recruit'); openMail(url);
  },
  copyMail: async () => { const [m, body] = mailText(), left = m.asks.filter((a) => !(F.fill[a] || '').trim()).length; if (left) return fail('mail', `Fill in ${plural(left, 'more purple part')} first.`); if (await copyText(m.subject + '\n\n' + body, 'Email copied')) { D.rec.pending = { id: F.id, kind: F.kind }; save(); } },
  editProfile: () => { const p = D.rec.profile, o = { ...p }; D.arsenal.forEach((t, i) => { o['p' + i] = p.pitches[t] || ''; }); [0, 1].forEach((i) => { const r = p.refs[i] || {}; o['rn' + i] = r.name || ''; o['rr' + i] = r.role || ''; o['rp' + i] = r.phone || ''; }); go('profileEdit', o); },
  saveProfile: () => {
    const p = D.rec.profile, e = (F.email || '').trim(); if (e && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)) return fail('email', "That email doesn't look right.");
    for (const k of ['name', 'height', 'weight', 'grad', 'top', 'hs', 'city', 'phone', 'email', 'gpa', 'test', 'major']) p[k] = (F[k] || '').trim();
    D.arsenal.forEach((t, i) => { p.pitches[t] = (F['p' + i] || '').trim(); }); p.refs = [0, 1].map((i) => ({ name: (F['rn' + i] || '').trim(), role: (F['rr' + i] || '').trim(), phone: (F['rp' + i] || '').trim() })).filter((r) => r.name);
    if (save()) toast('Profile saved'); go('profile');
  },
  saveVideo: () => { let u = (F.url || '').trim(); if (u && !/^https?:/i.test(u)) u = 'https://' + u; if (!Rec.link(u)) return fail('url', 'Paste the full link to the video.'); D.rec.profile.videos.unshift({ id: Rec.uid(), name: (F.name || '').trim() || 'Video', url: u, day: today }); if (save()) toast('Video added'); go('profile'); },
  dropVideo: async (v) => { if (await ask({ title: 'Remove this video?', kill: 'Remove it', no: 'Keep it' }) !== 'kill') return; D.rec.profile.videos = D.rec.profile.videos.filter((x) => x.id !== v); save(); draw(); },
  copyNumbers: () => { const p = D.rec.profile, n = Rec.numbers(L, D, today); return copyText([[p.name, `${p.grad} ${/left/i.test(p.hand) ? 'LHP' : 'RHP'}`, p.height, n.weight && n.weight + ' lb'].filter(Boolean).join(', '), D.arsenal.filter((t) => n.pitches[t]).map((t) => `${t} ${n.pitches[t]}`).join(', '), p.gpa && `GPA ${p.gpa}`, ...p.videos.slice(0, 1).map((v) => v.url)].filter(Boolean).join('\n'), 'Numbers copied'); }
});
document.addEventListener('input', (e) => {
  const d = e.target.dataset;
  if (d.fill) { F.fill[d.fill] = e.target.value; school().draft = { kind: F.kind, fill: { ...F.fill } }; save(); const n = Rec.email(L, D, school(), F.kind, today).asks.filter((a) => !(F.fill[a] || '').trim()).length; $('#left').textContent = n ? `Fill in the purple parts. ${n} left.` : 'Read it out loud once before you send it.'; document.querySelectorAll('main .err').forEach((x) => { x.hidden = true; }); }
  if ('cost' in d) { school().fit.cost = e.target.value; save(); }
});
document.addEventListener('change', async (e) => {
  const t = e.target, d = t.dataset;
  if ('recdate' in d) F.date = t.value;
  else if (d.fit) { school().fit[d.fit] = +t.value; save(); }
  else if ('stage' in d) { if (t.value !== '') { school().stage = +t.value; save(); draw(); } }
  else if ('form' in d) { school().formDone = t.checked; save(); }
  else if ('checked' in d) F.fresh = t.checked;
  else if (t.id === 'listfile' && t.files[0]) { const r = Rec.load(D, await t.files[0].text()); t.value = ''; if (!r) return toast("That file isn't a school list"); if (save()) toast(`${plural(r.added, 'school')} added${r.updated ? `, ${r.updated} already there` : ''}`); draw(); }
});
