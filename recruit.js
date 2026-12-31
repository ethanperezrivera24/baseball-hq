/* Recruiting rules: to-dos, stages, emails and the one-page PDF. No schools or personal details live in this file. */
const Rec = (() => {
  const STAGES = ['Not contacted', 'Emailed', 'Replied', 'Talking', 'Visited or camp', 'Offer'];
  const DIVS = ['D1', 'D2', 'D3', 'JUCO', 'NAIA'];
  /* What can be logged. out means it came from you. */
  const KINDS = { email: { t: 'You emailed', out: true }, reply: { t: 'They replied' }, call: { t: 'Call', out: true }, text: { t: 'Text', out: true }, camp: { t: 'Camp', date: true }, showcase: { t: 'Showcase', date: true }, visit: { t: 'Visit', date: true }, offer: { t: 'Offer' } };
  const STALE = 30, WAIT = 14;
  const plain = (o) => o && typeof o === 'object' && !Array.isArray(o);
  const str = (v, n = 300) => typeof v === 'string' ? v.slice(0, n) : typeof v === 'number' ? String(v) : '';
  const isDay = (v) => typeof v === 'string' && /^\d{4}-\d\d-\d\d$/.test(v);
  const link = (v) => { const s = str(v, 500).trim(); return /^https?:\/\/[\w-]+(\.[\w-]+)*\.[a-z]{2,}(:\d+)?([\/?#][^\s"<>]*)?$/i.test(s) ? s : ''; };
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

  function cleanSchool(s) {
    if (!plain(s) || !str(s.name).trim()) return null;
    const c = (Array.isArray(s.coaches) ? s.coaches : []).filter(plain).map((x) => ({ name: str(x.name, 60).trim(), role: str(x.role, 60).trim(), email: str(x.email, 100).trim(), phone: str(x.phone, 30).trim() })).filter((x) => x.name || x.email).slice(0, 3);
    const n = (v) => v >= 1 && v <= 5 ? Math.round(v) : 0, f = plain(s.fit) ? s.fit : {};
    return { id: str(s.id, 40) || uid(), name: str(s.name, 40).trim(), div: DIVS.includes(s.div) ? s.div : 'D1', city: str(s.city, 40), state: str(s.state, 20) || 'FL', top: !!s.top, reach: !!s.reach, coaches: c, staff: link(s.staff), checked: isDay(s.checked) ? s.checked : null, form: link(s.form), formDone: !!s.formDone, fit: { early: n(f.early), dev: n(f.dev), cost: str(f.cost, 80) }, stage: Math.min(5, Math.max(0, parseInt(s.stage, 10) || 0)), closed: !!s.closed, notes: str(s.notes, 600), draft: plain(s.draft) && plain(s.draft.fill) ? { kind: str(s.draft.kind, 10), fill: Object.fromEntries(Object.entries(s.draft.fill).map(([k, v]) => [k, str(v, 600)])) } : null, log: (Array.isArray(s.log) ? s.log : []).filter((e) => plain(e) && KINDS[e.kind] && isDay(e.day)).map((e) => ({ id: str(e.id, 40) || uid(), day: e.day, kind: e.kind, note: str(e.note, 300) })) };
  }
  const cleanProfile = (p) => { p = plain(p) ? p : {}; const o = {}; for (const k of ['name', 'hs', 'city', 'grad', 'hand', 'height', 'weight', 'top', 'gpa', 'test', 'major', 'phone', 'email']) o[k] = str(p[k], 80); o.pitches = {}; if (plain(p.pitches)) for (const k in p.pitches) o.pitches[k.slice(0, 30)] = str(p.pitches[k], 20); o.refs = (Array.isArray(p.refs) ? p.refs : []).filter(plain).slice(0, 2).map((r) => ({ name: str(r.name, 60), role: str(r.role, 60), phone: str(r.phone, 60) })); o.videos = (Array.isArray(p.videos) ? p.videos : []).filter((v) => plain(v) && link(v.url)).slice(0, 10).map((v) => ({ id: str(v.id, 40) || uid(), name: str(v.name, 40) || 'Video', url: link(v.url), day: isDay(v.day) ? v.day : '' })); return o; };
  /* Fixes up whatever is saved, so the screens can trust it. */
  function ready(D) {
    const r = plain(D.rec) ? D.rec : {};
    D.rec = { schools: (Array.isArray(r.schools) ? r.schools : []).map(cleanSchool).filter(Boolean), tasks: (Array.isArray(r.tasks) ? r.tasks : []).filter((t) => plain(t) && str(t.text)).map((t) => ({ id: str(t.id, 40) || uid(), text: str(t.text, 100), due: isDay(t.due) ? t.due : '' })), dates: (Array.isArray(r.dates) ? r.dates : []).filter((t) => plain(t) && isDay(t.day) && str(t.name)).map((t) => ({ id: str(t.id, 40) || uid(), name: str(t.name, 60), day: t.day })), profile: cleanProfile(r.profile), goal: r.goal >= 1 && r.goal <= 20 ? Math.round(r.goal) : 4, start: isDay(r.start) ? r.start : '', pending: plain(r.pending) ? { id: str(r.pending.id), kind: str(r.pending.kind) } : null };
    return D.rec;
  }
  /* Reads a private school list file. Keeps your history on schools you already have. */
  function load(D, text) {
    let f; try { f = JSON.parse(text); } catch (e) { return null; }
    if (!plain(f) || f.kind !== 'baseball-hq-schools' || !Array.isArray(f.schools)) return null;
    const R = D.rec; let added = 0, updated = 0;
    for (const raw of f.schools) {
      const s = cleanSchool(raw); if (!s) continue;
      const old = R.schools.find((x) => x.id === s.id || x.name.toLowerCase() === s.name.toLowerCase());
      if (!old) { R.schools.push(s); added++; continue; }
      if (!old.checked || (s.checked && s.checked > old.checked)) Object.assign(old, { coaches: s.coaches, staff: s.staff || old.staff, checked: s.checked, form: s.form || old.form, notes: s.notes || old.notes });
      updated++;
    }
    const p = cleanProfile(f.profile), mine = R.profile;
    for (const k in p) if (typeof p[k] === 'string' && !mine[k]) mine[k] = p[k];
    for (const k in p.pitches) if (!mine.pitches[k]) mine.pitches[k] = p.pitches[k];
    if (!R.start && isDay(f.start)) R.start = f.start;
    return { added, updated };
  }

  const byDay = (a, b) => a.day < b.day ? -1 : a.day > b.day ? 1 : 0;
  const past = (s, today) => [...s.log].sort(byDay).filter((e) => e.day <= today);
  /* The furthest stage your history shows. Never moves a school backward. */
  function bump(s, today) {
    const l = past(s, today); let n = 0, replied = false;
    for (const e of l) { if (e.kind === 'reply') { replied = true; n = Math.max(n, 2); } else if (KINDS[e.kind].out) n = Math.max(n, replied ? 3 : 1); else if (KINDS[e.kind].date) n = Math.max(n, 4); else if (e.kind === 'offer') n = 5; }
    s.stage = Math.max(s.stage, n);
  }
  const stale = (L, s, today) => !s.checked || L.between(s.checked, today) > STALE;
  const monday = (L, today) => L.add(today, -((L.weekday(today) + 6) % 7));
  const sent = (L, D, today) => { const m = monday(L, today); return D.rec.schools.reduce((n, s) => n + s.log.filter((e) => e.kind === 'email' && e.day >= m && e.day <= today).length, 0); };
  const ordered = (D) => { const open = D.rec.schools.filter((s) => !s.closed); return [...open.filter((s) => s.top), ...open.filter((s) => !s.top && s.state === 'FL'), ...open.filter((s) => !s.top && s.state !== 'FL')]; };

  /* Real things that happened since a day, for follow-ups. */
  function news(L, D, since) {
    const v = L.velos(D), before = Math.max(0, parseInt(D.rec.profile.top, 10) || 0, ...v.filter((x) => x.day <= since).map((x) => x.velo)), after = v.filter((x) => x.day > since).sort((a, b) => b.velo - a.velo)[0], out = [];
    if (after && after.velo > before) out.push(`I topped ${after.velo}`);
    const g = D.games.filter((x) => x.day > since && x.ip >= 3 && (x.runs || 0) <= 2).sort((a, b) => a.day < b.day ? 1 : -1)[0];
    if (g) out.push(`I threw ${g.ip} innings with ${g.k || 0} ${g.k === 1 ? 'strikeout' : 'strikeouts'} and ${g.runs || 0} ${g.runs === 1 ? 'run' : 'runs'} on ${L.date(g.day).toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}`);
    return out;
  }
  function gaps(p) { return [[!/\S+\s+\S+/.test(p.name), 'full name'], [!p.hs, 'high school'], [!p.phone, 'phone'], [!p.email, 'email'], [!p.refs.some((r) => r.name), 'a coach reference']].filter((x) => x[0]).map((x) => x[1]); }

  function todo(L, D, today) {
    const R = D.rec, list = ordered(D), out = [], on = !R.start || today >= R.start;
    const waiting = [];
    for (const s of list) {
      const l = past(s, today), last = l[l.length - 1]; if (!last) continue;
      if (last.kind === 'reply') { out.push({ k: 'reply', s, t: `Reply to ${s.name}`, sub: `They wrote back ${ago(L, last.day, today)}`, b: 'Reply' }); continue; }
      const back = l.map((e) => e.kind).lastIndexOf('reply'), mails = l.slice(back + 1).filter((e) => e.kind === 'email');
      if (last.kind === 'email' && L.between(last.day, today) >= WAIT) {
        if (mails.length >= 3) waiting.push({ k: 'stuck', s, t: `Call or drop ${s.name}`, sub: '3 emails, no answer', b: 'Open' });
        else { const n = news(L, D, last.day); waiting.push({ k: 'follow', s, t: `Follow up with ${s.name}`, sub: n.length ? `No answer in ${L.between(last.day, today)} days. New: ${n[0].replace(/^I /, 'you ')}` : `No answer in ${L.between(last.day, today)} days. Find something new to tell them`, b: 'Write' }); }
      }
    }
    const mine = [...R.tasks].sort((a, b) => (a.due || '9') < (b.due || '9') ? -1 : 1).map((t) => ({ k: 'own', id: t.id, t: t.text, sub: t.due ? (t.due < today ? 'Was due ' : 'Due ') + day(L, t.due) : 'Added by you' }));
    out.push(...mine, ...waiting);
    if (on) {
      const room = Math.max(0, R.goal - sent(L, D, today) - waiting.filter((x) => x.k === 'follow').length);
      list.filter((s) => s.stage === 0 && !s.log.some((e) => KINDS[e.kind].out && e.day <= today)).slice(0, room).forEach((s) => out.push(stale(L, s, today) ? { k: 'check', s, t: `Email ${s.name}`, sub: s.checked ? `Check the coach first. Last checked ${L.between(s.checked, today)} days ago` : 'Check the coach first', b: 'Check' } : { k: 'email', s, t: `Email ${s.name}`, sub: 'Not contacted yet', b: 'Write' }));
    }
    list.filter((s) => s.top && !s.formDone).forEach((s) => out.push({ k: 'form', s, t: `${s.name} questionnaire`, sub: s.form ? 'Fill it out, then check it off' : 'Find it on their baseball page', b: 'Open' }));
    if (list.length) {
      const g = gaps(R.profile); if (g.length) out.push({ k: 'profile', t: 'Finish your profile', sub: `Missing: ${g.slice(0, 2).join(', ')}${g.length > 2 ? ` and ${g.length - 2} more` : ''}`, b: 'Open' });
      if (!R.profile.videos.length && (!R.start || L.between(today, R.start) <= 21)) out.push({ k: 'video', t: 'Add a video link', sub: 'Coaches want to see you throw before they answer', b: 'Add' });
    }
    return out;
  }
  const day = (L, k) => L.date(k).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  const ago = (L, k, today) => { const n = L.between(k, today); return n <= 0 ? 'today' : n === 1 ? 'yesterday' : n + ' days ago'; };
  function coming(L, D, today) {
    return [...D.rec.dates.filter((d) => d.day >= today).map((d) => ({ day: d.day, t: d.name, id: d.id })), ...D.rec.schools.filter((s) => !s.closed).flatMap((s) => s.log.filter((e) => KINDS[e.kind].date && e.day >= today).map((e) => ({ day: e.day, t: `${s.name} ${KINDS[e.kind].t.toLowerCase()}`, s }))), ...D.starts.filter((s) => s >= today).slice(0, 2).map((s) => ({ day: s, t: 'Your start' }))].sort(byDay).slice(0, 6);
  }

  /* ---------- Numbers for the profile, from what you've logged when there's enough ---------- */
  function numbers(L, D, today) {
    const p = D.rec.profile, v = L.velos(D), top = Math.max(parseInt(p.top, 10) || 0, ...v.map((x) => x.velo)), w = L.weekWeights(D), since = L.add(today, -60), by = {};
    D.pens.filter((x) => x.day >= since).forEach((x) => x.pitches.forEach((q) => { if (q.velo) (by[q.type] ??= []).push(q.velo); }));
    const pitches = {};
    D.arsenal.forEach((t) => { const a = (by[t] || []).sort((x, y) => x - y); pitches[t] = a.length >= 5 ? (a[Math.floor((a.length - 1) / 2)] === a[a.length - 1] ? String(a[a.length - 1]) : `${a[Math.floor((a.length - 1) / 2)]}-${a[a.length - 1]}`) : p.pitches[t] || ''; });
    const g = D.games.filter((x) => x.day.slice(0, 4) === today.slice(0, 4)), sum = (k) => g.reduce((n, x) => n + (x[k] || 0), 0);
    const outs = g.reduce((n, x) => n + Math.floor(x.ip || 0) * 3 + Math.round(((x.ip || 0) % 1) * 10), 0), withS = g.filter((x) => x.strikes), sp = withS.reduce((n, x) => n + x.pitches, 0);
    return { top: top || '', weight: w.length ? String(Math.round(w[w.length - 1].avg)) : p.weight, pitches, season: g.length ? { games: g.length, ip: `${Math.floor(outs / 3)}${outs % 3 ? '.' + outs % 3 : ''}`, k: sum('k'), bb: sum('walks'), h: sum('hits'), strikes: sp ? Math.round(100 * withS.reduce((n, x) => n + x.strikes, 0) / sp) + '%' : '' } : null };
  }

  /* ---------- Emails ---------- */
  const last = (n) => n.trim().split(/\s+/).pop();
  const greet = (s) => { const c = s.coaches.filter((x) => x.name), m = c.filter((x) => x.email), w = (m.length ? m : c).slice(0, 2).map((x) => 'Coach ' + last(x.name)); return w.length ? w.join(' and ') : 'Coach'; };
  const to = (s) => [...new Set(s.coaches.map((x) => x.email).filter(Boolean))];
  const ASK = { why: 'Why this school? One real reason', best: 'Best moment from your last start or bullpen', where: 'Where and what time', ask: 'One question for the coach', fresh: 'What else is new, or why you want to play there', answer: 'Answer what they asked' };
  /* Pieces of text and prompts. A prompt looks like { ask: 'why' }. */
  function email(L, D, s, kind, today) {
    const p = D.rec.profile, n = numbers(L, D, today), next = D.starts.find((x) => x > today), hand = /left/i.test(p.hand) ? 'left' : 'right', short = hand === 'left' ? 'LHP' : 'RHP', vid = [...p.videos].sort((a, b) => a.day < b.day ? 1 : -1)[0];
    const others = D.arsenal.filter((t) => !/^(4-Seam|2-Seam)$/.test(t)).slice(0, 4).map((t) => t.toLowerCase()), fb = n.pitches['4-Seam'] || n.pitches['2-Seam'] || '';
    const list = (w) => w.length < 2 ? w.join('') : w.slice(0, -1).join(', ') + ' and ' + w[w.length - 1];
    const sub = [p.name, `${p.grad || ''} ${short}`.trim(), p.height, n.top ? n.top + ' mph' : '', p.city].filter(Boolean).join(', ');
    const extra = []; if (vid) extra.push([`Video: ${vid.url}`]); if (next) extra.push([`I'm scheduled to pitch on ${L.date(next).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}: `, { ask: 'where' }]);
    const sign = ['Thank you,', p.name, [p.phone, p.email].filter(Boolean).join(', '), p.gpa ? `GPA: ${p.gpa}${p.test ? ', ' + p.test : ''}` : '', ...p.refs.filter((r) => r.name).slice(0, 1).map((r) => `Reference: ${[r.name, r.role, r.phone].filter(Boolean).join(', ')}`)].filter(Boolean).join('\n');
    const hi = [greet(s) + ','];
    let parts;
    if (kind === 'reply') parts = [hi, ['Thank you for getting back to me.'], [{ ask: 'answer' }], ...extra, [sign]];
    else if (kind === 'follow') {
      const prev = past(s, today).filter((e) => e.kind === 'email').pop(), w = prev ? news(L, D, prev.day) : [];
      parts = [hi, [`I'm ${p.name || 'a pitcher'}, the ${p.grad || ''} ${short} from ${p.city || 'Florida'} who wrote to you${prev ? ' on ' + L.date(prev.day).toLocaleDateString('en-US', { month: 'long', day: 'numeric' }) : ' before'}.${w.length ? ` Since then, ${w.join(', and ')}.` : ''}`], [{ ask: 'fresh' }], ...extra, [{ ask: 'ask' }], [sign]];
    } else parts = [hi, [`I'm ${p.name || 'a pitcher'}, a ${hand}-handed pitcher in the class of ${p.grad || ''}${p.hs ? ` at ${p.hs}` : ''}${p.city ? ` in ${p.city}` : ''}. `, { ask: 'why' }], [`${p.height ? `I'm ${p.height}${n.weight ? `, ${n.weight} lb` : ''}. ` : ''}${fb ? `My fastball is ${fb}${others.length ? ` and I throw a ${list(others)}` : ''}. ` : ''}`, { ask: 'best' }], ...extra, [{ ask: 'ask' }], [sign]];
    return { subject: kind === 'reply' ? 'Re: ' + sub : sub, parts, asks: parts.flat().filter((x) => x.ask).map((x) => x.ask) };
  }
  const plainText = (m, fill) => m.parts.map((x) => x.map((y) => typeof y === 'string' ? y : (fill[y.ask] || '').trim()).join('')).join('\n\n');
  const mailto = (s, subject, body) => `mailto:${to(s).map((x) => encodeURIComponent(x).replace('%40', '@')).join(',')}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body.replace(/\n/g, '\r\n'))}`;

  /* ---------- A one-page PDF, written by hand so nothing leaves the phone ---------- */
  function pdf(L, D, today) {
    const p = D.rec.profile, n = numbers(L, D, today), ops = [], links = [];
    const safe = (t) => [...String(t).replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/[–—]/g, '-')].map((c) => c.charCodeAt(0) < 256 ? c : '?').join('').replace(/([\\()])/g, '\\$1');
    const text = (x, y, t, size = 11, bold = false, color = '0 0 0') => ops.push(`BT ${color} rg /F${bold ? 2 : 1} ${size} Tf ${x} ${y} Td (${safe(t)}) Tj ET`);
    let y = 730; text(48, y, p.name || 'Name', 30, true); y -= 24;
    text(48, y, [/left/i.test(p.hand) ? 'LHP' : 'RHP', p.grad && 'Class of ' + p.grad, p.hs, p.city].filter(Boolean).join('  |  '), 12, false, '.3 .3 .3'); y -= 17;
    const reach = [p.phone, p.email].filter(Boolean).join('  |  '); if (reach) { text(48, y, reach, 12, false, '.3 .3 .3'); y -= 12; }
    const boxes = [['Top velo', n.top && n.top + ' mph'], ['Height', p.height], ['Weight', n.weight && n.weight + ' lb']].filter((b) => b[1]);
    y -= 54; boxes.forEach((b, i) => { const x = 48 + i * 174; ops.push(`.95 .93 .99 rg ${x} ${y} 166 52 re f`); text(x + 12, y + 26, b[1], 19, true); text(x + 12, y + 10, b[0], 10, false, '.35 .35 .35'); }); y -= 28;
    const section = (title, rows) => { rows = rows.filter((r) => r[1]); if (!rows.length || y < 80) return; text(48, y, title, 12, true, '.42 .25 .82'); ops.push(`.42 .25 .82 RG 1.2 w 48 ${y - 6} m 564 ${y - 6} l S`); y -= 23; for (const [a, b, url] of rows) { if (y < 44) return; const v = String(b).length > 62 ? String(b).slice(0, 60) + '...' : b; text(48, y, a, 11, false, '.3 .3 .3'); text(210, y, v, 11, true, url ? '.15 .3 .75' : '0 0 0'); if (url) links.push([210, y - 3, 564, y + 11, url]); y -= 18; } y -= 9; };
    section('Pitches', D.arsenal.map((t) => [t, n.pitches[t] && n.pitches[t] + ' mph']));
    if (n.season) section(`${today.slice(0, 4)} season`, [['Games', String(n.season.games)], ['Innings', n.season.ip], ['Strikeouts', String(n.season.k)], ['Walks', String(n.season.bb)], ['Hits', String(n.season.h)], ['Strikes', n.season.strikes]]);
    section('Academics', [['GPA', p.gpa], ['Test', p.test], ['Interested in', p.major]]);
    section('Video', [...p.videos].sort((a, b) => a.day < b.day ? 1 : -1).slice(0, 3).map((v) => [v.name.slice(0, 26), v.url, v.url]));
    section('Upcoming starts', D.starts.filter((s) => s >= today).slice(0, 3).map((s, i) => [i ? '' : 'Dates', day(L, s)]));
    section('References', p.refs.filter((r) => r.name).map((r) => [r.role.slice(0, 26) || 'Coach', [r.name, r.phone].filter(Boolean).join(', ')]));
    text(48, 28, `Updated ${L.date(today).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}`, 9, false, '.45 .45 .45');
    const body = ops.join('\n'), objs = ['<< /Type /Catalog /Pages 2 0 R >>', '<< /Type /Pages /Kids [3 0 R] /Count 1 >>', `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R /F2 6 0 R >> >> /Annots [${links.map((_, i) => `${8 + i} 0 R`).join(' ')}] >>`, `<< /Length ${body.length} >>\nstream\n${body}\nendstream`, '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>', '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>', `<< /Title (${safe((p.name || 'Pitcher') + ' profile')}) >>`, ...links.map((l) => `<< /Type /Annot /Subtype /Link /Rect [${l.slice(0, 4).join(' ')}] /Border [0 0 0] /A << /S /URI /URI (${safe(l[4])}) >> >>`)];
    let out = '%PDF-1.4\n'; const at = objs.map((o, i) => { const k = out.length; out += `${i + 1} 0 obj\n${o}\nendobj\n`; return k; }), x = out.length;
    out += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n${at.map((k) => String(k).padStart(10, '0') + ' 00000 n \n').join('')}trailer\n<< /Size ${objs.length + 1} /Root 1 0 R /Info 7 0 R >>\nstartxref\n${x}\n%%EOF`;
    return Uint8Array.from(out, (c) => c.charCodeAt(0));
  }
  return { STAGES, DIVS, KINDS, STALE, ASK, ready, load, cleanSchool, bump, stale, sent, ordered, news, gaps, todo, coming, numbers, email, plainText, mailto, to, greet, pdf, day, ago, link, uid, past };
})();
if (typeof module !== 'undefined') module.exports = Rec;
