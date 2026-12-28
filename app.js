/* AGAA Softball — Volunteer Sign-Up (DEMO)
 * Front-end only. All data lives in localStorage so the board can click through it.
 * In production the same screens talk to a small backend (see HANDOFF.md).
 */
(() => {
'use strict';

const STORE_KEY = 'agso-volunteer-demo-v3';
const SLOTS = {
  conc:  { label: 'Concession Stand', short: 'Concessions' },
  field: { label: 'Field Prep + Close', short: 'Field Prep/Close' },
};

/* ---------------- Seed data ---------------- */
function seed() {
  const teams = [
    ['6U-R','6U','6U Red'], ['6U-B','6U','6U Black'],
    ['8U-R','8U','8U Red'], ['8U-B','8U','8U Black'], ['8U-S','8U','8U Silver'],
    ['10U-R','10U','10U Red'], ['10U-B','10U','10U Black'], ['10U-S','10U','10U Silver'],
    ['12U-R','12U','12U Red'],
    ['15U-R','15U','15U Red'],
  ].map(([id,div,name]) => ({ id, div, name }));

  const locations = [
    { id: 'A', name: 'Hellfrich',
      concessionGuide:
`Arrive 30 min before first pitch. Key code is posted in the board's group chat each week.
• Unlock stand, turn on hot-dog roller + popcorn machine (switches behind the counter).
• Cash box is in the locked drawer; count it against the start sheet.
• Stock cooler from the storage closet (drinks top shelf, ice from the chest freezer).
• Close: wipe counters, unplug machines, empty trash to the dumpster by the lot, count cash and drop it in the lockbox.
Typical shift: about 2.5 hours. Two adults recommended for doubleheaders.`,
      fieldGuide:
`PREP (45 min before first pitch): drag the infield, line baselines + batter's boxes with the chalker, set bases, rake the mound/circle, put out the trash cans.
CLOSE (right after the last out): pull bases, drag infield, rake low spots, cover the mound, lock the shed and the gate.
Tools are in the green shed; combo is posted in the board chat.` },
    { id: 'B', name: 'Ohio Twp',
      concessionGuide:
`Smaller pop-up stand — snacks and drinks only (no hot food).
• Folding table + canopy live in the Ohio Twp shed.
• Snack bins, cooler and cash box are in the locked cabinet in the shed.
• Close: return bins, cooler and cash box to the cabinet and lock the shed.
Typical shift: about 2 hours.`,
      fieldGuide:
`PREP: rake the infield, set bases (40 ft pitching rubber for 10U, 43 ft for 12U), chalk lines.
CLOSE: pull bases, rake the infield, lock the shed. No dragging needed on this field.` },
    { id: 'C', name: 'Emsworth',
      concessionGuide:
`No permanent stand — this is a "snack cart" shift.
• Wagon with snacks/drinks is stored in the equipment bin by the gate.
• Sell from the wagon behind the backstop. Return everything after the game.
Typical shift: about 1.5 hours. Great first volunteer job for new families!`,
      fieldGuide:
`PREP: set throw-down bases and the 6U/8U pitching mat, put out the tee and ball bucket, check the field for debris.
CLOSE: collect bases and equipment and return them to the bin by the gate.` },
  ];

  const lastNames = ['Anderson','Baker','Carter','Davis','Evans','Fischer','Garcia','Harris','Irwin','Jackson','Kelly','Lopez','Miller','Nguyen','Owens','Patel','Quinn','Russo','Schmidt','Thompson','Ulrich','Vasquez','Walsh','Young','Zimmer','Brooks','Coleman','Dunn','Ellis','Foster','Grant','Hayes','Jensen','Klein','Lambert','Murphy','Novak','Olsen','Price','Reed'];
  const firsts = ['Amy','Brian','Carla','Dan','Erin','Frank','Gina','Hank','Ivy','Jeff','Kara','Luis','Megan','Nate','Olivia','Paul','Quinn','Rosa','Steve','Tina'];
  const families = lastNames.map((last, i) => {
    const p1 = firsts[i % firsts.length], p2 = firsts[(i + 7) % firsts.length];
    const team = teams[i % teams.length].id;
    const parents = [{ name: `${p1} ${last}`, email: `${p1}.${last}@example.com`.toLowerCase() }];
    if (i % 3 === 0) parents.push({ name: `${p2} ${last}`, email: `${p2[0]}${last}@example.org`.toLowerCase() });
    const teamsFor = [team];
    if (i % 11 === 0) teamsFor.push(teams[(i + 3) % teams.length].id); // a few families w/ 2 players
    return { id: 'F' + (i + 1), last, parents, teams: teamsFor };
  });

  // Spring 2027 season: each team gets one home game per week for 8 weeks.
  const opps = ['North Hills','Shaler','Quaker Valley','Hampton','Moon','Sewickley','Northgate','Pine-Richland','Keystone Oaks','Montour'];
  const locByDiv = { '6U':'C', '8U':'C', '10U':'B', '12U':'B', '15U':'A' };
  const games = [];
  const start = new Date('2027-04-05T00:00:00'); // Monday
  let gid = 1;
  for (let w = 0; w < 8; w++) {
    teams.forEach((t, ti) => {
      const dayOff = [0,1,2,3,5][ti % 5];              // Mon–Thu or Sat
      const d = new Date(start); d.setDate(d.getDate() + w * 7 + dayOff);
      const isSat = dayOff === 5;
      const time = isSat ? ['09:00','11:00','13:00'][ti % 3] : (ti % 2 ? '18:00' : '17:30');
      games.push({ id: 'G' + (gid++), date: ymd(d), time, teamId: t.id,
        opp: opps[(ti + w) % opps.length], locId: locByDiv[t.div] });
    });
  }
  games.sort(cmpGame);

  // Pre-fill sign-ups so the demo looks lived-in.
  const demoNow = '2027-04-24T12:00';
  const signups = [];
  let sid = 1;
  games.forEach((g, gi) => {
    const past = new Date(g.date + 'T' + g.time) < new Date(demoNow);
    const teamFams = families.filter(f => f.teams.includes(g.teamId));
    ['conc','field'].forEach((slot, si) => {
      const fill = past ? (gi + si) % 7 !== 0 : (gi + si) % 3 === 0;
      if (!fill || !teamFams.length) return;
      const f = teamFams[(gi + si * 2) % teamFams.length];
      const p = f.parents[0];
      signups.push({ id: 'S' + (sid++), gameId: g.id, slot, name: p.name, email: p.email,
        familyId: f.id, flagged: false,
        status: past ? ((gi + si) % 9 === 0 ? 'noshow' : ((gi + si) % 4 === 0 ? 'signed' : 'completed')) : 'signed',
        created: g.date });
    });
  });
  // A couple of unmatched sign-ups for the Flags screen.
  const futureOpen = games.filter(g => g.date > '2027-04-26');
  const addFlag = (g, slot, name, email) => {
    if (signups.some(s => s.gameId === g.id && s.slot === slot)) signups.splice(signups.findIndex(s => s.gameId === g.id && s.slot === slot), 1);
    signups.push({ id: 'S' + (sid++), gameId: g.id, slot, name, email, familyId: null, flagged: true, status: 'signed', created: '2027-04-20' });
  };
  addFlag(futureOpen[2], 'conc', 'Jamie Russo-Bell', 'jrsoftballmom@example.net');
  addFlag(futureOpen[5], 'field', 'Grandpa Mike', 'mikeyb1952@example.net');

  return {
    settings: {
      seasonName: 'Spring 2027',
      creditsRequired: 2,
      deadline: '2027-06-01',
      closeRule: 'start',      // 'start' = closes at first pitch, 'midnight' = closes at 12:00 AM game day
      reminders: [24, 4],
      admins: ['president@example.org', 'vp@example.org', 'concessions@example.org', 'fields@example.org'],
      icalUrl: '',
    },
    demoNow,
    teams, locations, families, games, signups,
    adminEmail: null,
  };
}

/* ---------------- State ---------------- */
let S = load();
function load() {
  try { const raw = localStorage.getItem(STORE_KEY); if (raw) return JSON.parse(raw); } catch (e) {}
  return seed();
}
function save() { localStorage.setItem(STORE_KEY, JSON.stringify(S)); }

/* ---------------- Helpers ---------------- */
function ymd(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
function cmpGame(a, b) { return (a.date + a.time).localeCompare(b.date + b.time); }
const now = () => new Date(S.demoNow);
const gameStart = g => new Date(g.date + 'T' + g.time);
function isClosed(g) {
  const cutoff = S.settings.closeRule === 'midnight' ? new Date(g.date + 'T00:00') : gameStart(g);
  return now() >= cutoff;
}
const isPast = g => now() >= gameStart(g);
const team = id => S.teams.find(t => t.id === id) || { name: id, div: '' };
const loc = id => S.locations.find(l => l.id === id) || { name: id };
const game = id => S.games.find(g => g.id === id);
const family = id => S.families.find(f => f.id === id);
const signupFor = (gid, slot) => S.signups.find(s => s.gameId === gid && s.slot === slot);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));
const fmtDate = d => new Date(d + 'T12:00').toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' });
const fmtShort = d => new Date(d + 'T12:00').toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
const fmtTime = t => { const [h, m] = t.split(':').map(Number); return ((h + 11) % 12 + 1) + ':' + String(m).padStart(2, '0') + (h < 12 ? ' AM' : ' PM'); };
const fmtDT = d => d.toLocaleString(undefined, { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
const firstName = n => String(n).trim().split(/\s+/)[0];
const lastName = n => { const p = String(n).trim().split(/\s+/); return p[p.length - 1]; };
const uid = p => p + Math.random().toString(36).slice(2, 8);

function familyByEmail(email) {
  const e = email.trim().toLowerCase();
  return S.families.find(f => f.parents.some(p => p.email.toLowerCase() === e));
}
function familiesByLast(name) {
  const l = lastName(name).toLowerCase();
  return S.families.filter(f => f.last.toLowerCase() === l || l.split('-').includes(f.last.toLowerCase()));
}
function creditsFor(fid) { return S.signups.filter(s => s.familyId === fid && s.status === 'completed').length; }
function pendingFor(fid) { return S.signups.filter(s => s.familyId === fid && s.status === 'signed').length; }

function toast(msg) {
  const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg;
  document.body.appendChild(t); setTimeout(() => t.remove(), 2600);
}
function modal(html, onMount) {
  const root = document.getElementById('modal-root');
  root.innerHTML = `<div class="overlay"><div class="modal">${html}</div></div>`;
  const ov = root.firstElementChild;
  ov.addEventListener('click', e => { if (e.target === ov || e.target.closest('[data-close]')) closeModal(); });
  onMount && onMount(ov.querySelector('.modal'));
}
function closeModal() { document.getElementById('modal-root').innerHTML = ''; }
function download(name, text) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], { type: 'text/csv' }));
  a.download = name; a.click(); URL.revokeObjectURL(a.href);
}
const csvCell = v => /[",\n]/.test(String(v)) ? '"' + String(v).replace(/"/g, '""') + '"' : String(v);
const toCSV = rows => rows.map(r => r.map(csvCell).join(',')).join('\n');
function parseCSV(text) {
  const rows = []; let row = [], cell = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; } else if (c === '"') q = false; else cell += c; }
    else if (c === '"') q = true;
    else if (c === ',') { row.push(cell); cell = ''; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(cell); rows.push(row); row = []; cell = ''; }
    else cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows.filter(r => r.some(x => x.trim()));
}

/* ---------------- Schedule sync ----------------
 * SportsConnect exports the whole league schedule, home and away. We only keep games
 * played on OUR fields (Hellfrich, Ohio Twp, Emsworth); everything else is an away game.
 * On re-import, games are matched to what we already have so sign-ups follow the game,
 * and any game that moved or disappeared is flagged for the board.
 */
const norm = s => String(s || '').toLowerCase().replace(/township/g, 'twp').replace(/[^a-z0-9]/g, '');
function matchField(fieldStr) {
  const s = norm(fieldStr); if (!s) return null;
  return S.locations.find(l => [l.name, ...(l.aliases || [])].some(a => norm(a) && s.includes(norm(a)))) || null;
}
const findTeam = name => S.teams.find(t => norm(t.name) === norm(name));
const activeGames = () => S.games.filter(g => g.status !== 'removed');
function parseTime(t) {
  const m = String(t || '').trim().match(/(\d{1,2}):(\d{2})\s*(am|pm|a|p)?/i); if (!m) return null;
  let h = +m[1]; const ap = (m[3] || '').toLowerCase();
  if (ap.startsWith('p') && h < 12) h += 12; if (ap.startsWith('a') && h === 12) h = 0;
  return String(h).padStart(2, '0') + ':' + m[2];
}
function parseDate(d) {
  d = String(d || '').trim();
  let m = d.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/); if (m) return `${m[1]}-${m[2].padStart(2, '0')}-${m[3].padStart(2, '0')}`;
  m = d.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2,4})/); if (m) return `${m[3].length === 2 ? '20' + m[3] : m[3]}-${m[1].padStart(2, '0')}-${m[2].padStart(2, '0')}`;
  return null;
}

function importSchedule(rows) {
  const head = rows[0].map(h => h.trim().toLowerCase());
  const c = (...ns) => head.findIndex(h => ns.some(n => h.includes(n)));
  const ix = { id: c('game id', 'event id', 'game #'), d: c('date'), t: c('time'), h: c('home'), a: c('away', 'visitor'), f: c('field', 'location', 'venue') };
  const rep = { total: 0, added: [], unchanged: 0, rescheduled: [], removed: [], away: 0, unknown: [], bad: 0 };
  if (ix.d < 0 || ix.h < 0 || ix.a < 0 || ix.f < 0) { rep.error = 'Missing a Date, Home Team, Away Team or Field column.'; return rep; }

  // 1. Parse and keep only games on our fields.
  const incoming = [];
  rows.slice(1).forEach(r => {
    rep.total++;
    const cell = i => (i >= 0 ? (r[i] || '').trim() : '');
    const date = parseDate(cell(ix.d)), time = parseTime(cell(ix.t)) || '00:00';
    if (!date) { rep.bad++; return; }
    const l = matchField(cell(ix.f));
    if (!l) { rep.away++; incoming.push({ extId: cell(ix.id), awayOnly: true }); return; }
    const home = findTeam(cell(ix.h)), away = findTeam(cell(ix.a));
    const ours = home || away;
    if (!ours) { rep.unknown.push(`${cell(ix.h)} vs ${cell(ix.a)} (${cell(ix.d)})`); return; }
    incoming.push({ extId: cell(ix.id), date, time, teamId: ours.id, opp: home ? cell(ix.a) : cell(ix.h), locId: l.id });
  });

  // 2. Match against existing games. Past games are history and are never changed.
  const teamsInFile = new Set(incoming.filter(x => !x.awayOnly).map(x => x.teamId));
  const pool = activeGames().filter(g => !isPast(g));
  const matched = new Set();
  const same = (g, x) => g.date === x.date && g.time === x.time && g.locId === x.locId;
  const flagChange = (g, type, x) => {
    const from = g.change && !g.change.resolved ? g.change.from : { date: g.date, time: g.time, locId: g.locId };
    g.change = { type, from, detected: S.demoNow, resolved: false };
    const vols = S.signups.filter(s => s.gameId === g.id);
    vols.forEach(s => { s.changeAck = false; });
    if (!vols.length) g.change.resolved = true;   // nobody affected: log it, no action needed
  };
  const apply = (g, x) => {
    matched.add(g.id); x.done = true;
    if (x.awayOnly) { g.status = 'removed'; flagChange(g, 'removed'); rep.removed.push(g); return; }
    g.extId = x.extId || g.extId;
    if (same(g, x) && g.opp === x.opp) { rep.unchanged++; return; }
    if (same(g, x)) { g.opp = x.opp; rep.unchanged++; return; }
    flagChange(g, 'rescheduled', x);
    Object.assign(g, { date: x.date, time: x.time, locId: x.locId, opp: x.opp });
    rep.rescheduled.push(g);
  };
  // a) by SportsConnect game ID when the export has one
  incoming.filter(x => x.extId).forEach(x => { const g = pool.find(g => g.extId === x.extId && !matched.has(g.id)); if (g) apply(g, x); });
  // b) exact date/time/field/team
  incoming.filter(x => !x.done && !x.awayOnly).forEach(x => {
    const g = pool.find(g => !matched.has(g.id) && g.teamId === x.teamId && same(g, x)); if (g) apply(g, x);
  });
  // c) same team + same opponent at a different date/time/field = reschedule (closest date wins)
  incoming.filter(x => !x.done && !x.awayOnly).forEach(x => {
    const cands = pool.filter(g => !matched.has(g.id) && g.teamId === x.teamId && norm(g.opp) === norm(x.opp));
    if (!cands.length) return;
    cands.sort((a, b) => Math.abs(new Date(a.date) - new Date(x.date)) - Math.abs(new Date(b.date) - new Date(x.date)));
    apply(cands[0], x);
  });
  // d) anything left in the file is a new game
  incoming.filter(x => !x.done && !x.awayOnly).forEach(x => {
    if (isPast({ date: x.date, time: x.time })) { rep.unchanged++; return; }
    const g = { id: uid('G'), extId: x.extId, date: x.date, time: x.time, teamId: x.teamId, opp: x.opp, locId: x.locId };
    S.games.push(g); rep.added.push(g);
  });
  // e) our upcoming games missing from the file were cancelled or moved off our fields
  //    (only for teams that appear in the file, so a single-team export doesn't wipe the rest)
  pool.filter(g => !matched.has(g.id) && teamsInFile.has(g.teamId)).forEach(g => {
    g.status = 'removed'; flagChange(g, 'removed'); rep.removed.push(g);
  });
  S.games.sort(cmpGame); save();
  return rep;
}
const openChanges = () => S.games.filter(g => g.change && !g.change.resolved);

// Demo only: export the current schedule the way SportsConnect would (with away games mixed in),
// then apply a few realistic changes, i.e. what the next export after a rainout might look like.
function demoExportRows(withChanges) {
  const rows = [['Date', 'Start Time', 'Home Team', 'Away Team', 'Field']];
  const awayFields = ['Shaler North Park Field 2', 'Hampton Community Park', 'Moon Park Field 3', 'Sewickley Heights Field'];
  let games = activeGames().map(g => ({ ...g }));
  if (withChanges) {
    const future = games.filter(g => !isPast(g));
    const withVols = future.filter(g => S.signups.some(s => s.gameId === g.id));
    const shift = (g, days, time, locId) => { const d = new Date(g.date + 'T12:00'); d.setDate(d.getDate() + days); g.date = ymd(d); if (time) g.time = time; if (locId) g.locId = locId; };
    if (withVols[0]) shift(withVols[0], 2, '18:00');          // rainout -> moved 2 days later
    if (withVols[3]) shift(withVols[3], 0, '19:30', 'A');     // same day, new time + field
    const gone = withVols[6]; if (gone) games = games.filter(g => g !== gone);  // cancelled
    const t = S.teams[5], d = new Date(now()); d.setDate(d.getDate() + 10);
    games.push({ date: ymd(d), time: '17:30', teamId: t.id, opp: 'Northgate', locId: 'B' }); // added makeup game
  }
  games.forEach(g => rows.push([g.date, fmtTime(g.time), team(g.teamId).name, g.opp, loc(g.locId).name]));
  S.teams.forEach((t, i) => rows.push([ymd(new Date(new Date('2027-04-08T12:00').getTime() + i * 5 * 864e5)), '6:00 PM', ['Shaler', 'Hampton', 'Moon', 'Sewickley'][i % 4], t.name, awayFields[i % 4]]));
  return rows;
}

/* ---------------- Router ---------------- */
const view = { team: 'all', field: 'all', openOnly: false, showPast: false, adminTab: 'approvals' };
function route() {
  const [r, sub] = (location.hash.slice(1) || 'schedule').split('/');
  document.querySelectorAll('#nav a').forEach(a => a.classList.toggle('active', a.dataset.r === r));
  const app = document.getElementById('app');
  if (r === 'guides') app.innerHTML = renderGuides();
  else if (r === 'mine') renderMine(app);
  else if (r === 'admin') { if (sub) view.adminTab = sub; renderAdmin(app); }
  else renderSchedule(app);
}
window.addEventListener('hashchange', route);

/* ================= PUBLIC: SCHEDULE ================= */
function renderSchedule(app) {
  const divs = [...new Set(S.teams.map(t => t.div))];
  let games = activeGames().sort(cmpGame);
  if (view.team !== 'all') games = games.filter(g => g.teamId === view.team || team(g.teamId).div === view.team);
  if (view.field !== 'all') games = games.filter(g => g.locId === view.field);
  if (!view.showPast) games = games.filter(g => !isClosed(g) || g.date === ymd(now()));
  if (view.openOnly) games = games.filter(g => !isClosed(g) && (!signupFor(g.id, 'conc') || !signupFor(g.id, 'field')));

  const openCount = activeGames().filter(g => !isClosed(g)).reduce((n, g) => n + (!signupFor(g.id,'conc')) + (!signupFor(g.id,'field')), 0);
  const byDay = {};
  games.forEach(g => (byDay[g.date] = byDay[g.date] || []).push(g));

  app.innerHTML = `
    <h1>${esc(S.settings.seasonName)} Volunteer Schedule</h1>
    <p class="sub">Every family needs <b>${S.settings.creditsRequired} volunteer credits</b> by <b>${fmtDate(S.settings.deadline)}</b>.
      Each home game has one <b>Concession Stand</b> slot and one <b>Field Prep + Close</b> slot. Click a red "+ Sign up" slot to sign up — no account or password needed.
      <a href="#guides">What's involved?</a></p>
    <div class="filters">
      <button class="chip ${view.team === 'all' ? 'active' : ''}" data-team="all">All teams</button>
      ${divs.map(d => `<button class="chip div ${view.team === d ? 'active' : ''}" data-team="${d}">${d}</button>`).join('')}
    </div>
    <div class="filters">
      ${S.teams.map(t => `<button class="chip ${view.team === t.id ? 'active' : ''}" data-team="${t.id}">${esc(t.name)}</button>`).join('')}
    </div>
    <div class="filters">
      <span class="filter-label">Field</span>
      <button class="chip ${view.field === 'all' ? 'active' : ''}" data-field="all">All fields</button>
      ${S.locations.map(l => `<button class="chip field ${view.field === l.id ? 'active' : ''}" data-field="${l.id}">📍 ${esc(l.name)}</button>`).join('')}
    </div>
    <div class="toolbar">
      <label class="row small"><input type="checkbox" id="openOnly" ${view.openOnly ? 'checked' : ''}> Only show games with open slots</label>
      <label class="row small"><input type="checkbox" id="showPast" ${view.showPast ? 'checked' : ''}> Show past games</label>
      <span class="spacer" style="flex:1"></span>
      <span class="pill brand">${openCount} open slots this season</span>
    </div>
    ${Object.keys(byDay).length ? Object.entries(byDay).map(([d, gs]) => `
      <section class="day">
        <div class="day-h"><b>${fmtDate(d)}</b><span class="muted small">${gs.length} game${gs.length > 1 ? 's' : ''}</span></div>
        ${gs.map(gameRow).join('')}
      </section>`).join('') : '<div class="card empty">No games match these filters.</div>'}
  `;
  app.querySelectorAll('[data-team]').forEach(b => b.onclick = () => { view.team = b.dataset.team; route(); });
  app.querySelectorAll('[data-field]').forEach(b => b.onclick = () => { view.field = b.dataset.field; route(); });
  app.querySelector('#openOnly').onchange = e => { view.openOnly = e.target.checked; route(); };
  app.querySelector('#showPast').onchange = e => { view.showPast = e.target.checked; route(); };
  app.querySelectorAll('.slot.open').forEach(el => el.onclick = () => openSignup(el.dataset.g, el.dataset.s));
}

function gameRow(g) {
  const closed = isClosed(g), t = team(g.teamId);
  const slot = k => {
    const s = signupFor(g.id, k);
    if (s) {
      const st = s.status === 'completed' ? '<span class="pill ok">✓ Credit</span>' : s.status === 'noshow' ? '<span class="pill bad">No-show</span>' : '';
      return `<div class="slot taken"><span class="k">${SLOTS[k].short}</span><span class="v">${esc(firstName(s.name))} ${esc(lastName(s.name)[0] || '')}. ${st}</span></div>`;
    }
    if (closed) return `<div class="slot closed-empty"><span class="k">${SLOTS[k].short}</span><span class="v muted">Closed</span></div>`;
    return `<div class="slot open" data-g="${g.id}" data-s="${k}" role="button" tabindex="0"><span class="k">${SLOTS[k].short}</span><span class="v">+ Sign up</span></div>`;
  };
  return `<div class="game ${closed ? 'closed' : ''}">
    <div class="time">${fmtTime(g.time)}</div>
    <div class="match"><b><span class="divtag">${t.div}</span>${esc(t.name)} vs ${esc(g.opp)}</b><span>${esc(loc(g.locId).name)}</span>${g.change && g.change.type === 'rescheduled' && !isPast(g) ? `<span class="pill warn" style="margin-top:4px">⚠ Rescheduled. Was ${fmtShort(g.change.from.date)} ${fmtTime(g.change.from.time)}${g.change.from.locId !== g.locId ? ' @ ' + esc(loc(g.change.from.locId).name) : ''}</span>` : ''}</div>
    ${slot('conc')}${slot('field')}
  </div>`;
}

function openSignup(gid, slotKey) {
  const g = game(gid), t = team(g.teamId), l = loc(g.locId);
  modal(`
    <h2>Sign up: ${SLOTS[slotKey].label}</h2>
    <div class="summary"><b>${esc(t.name)} vs ${esc(g.opp)}</b><br>${fmtDate(g.date)} · ${fmtTime(g.time)}<br>${esc(l.name)}</div>
    <details style="margin-top:10px"><summary class="small"><b>What's involved at this field?</b></summary>
      <div class="guide small" style="margin-top:6px">${esc(slotKey === 'conc' ? l.concessionGuide : l.fieldGuide)}</div></details>
    <form id="suf">
      <label class="f">Your name</label><input class="input" name="name" required placeholder="First and last name">
      <label class="f">Email</label><input class="input" name="email" type="email" required placeholder="Use the email from your registration">
      <div class="hint">Use the same email you registered with so the credit lands on your family. Reminders go out ${S.settings.reminders.map(h => h + 'h').join(' and ')} before.</div>
      <div id="matchMsg"></div>
      <div class="foot"><button type="button" class="btn" data-close>Cancel</button><button class="btn primary">Confirm sign-up</button></div>
    </form>`, m => {
    const f = m.querySelector('#suf'), msg = m.querySelector('#matchMsg');
    const check = () => {
      const email = f.email.value.trim(); if (!email.includes('@')) { msg.innerHTML = ''; return; }
      const fam = familyByEmail(email);
      msg.innerHTML = fam ? `<div class="notice ok">✓ Matched to the <b>${esc(fam.last)}</b> family (${fam.teams.map(id => esc(team(id).name)).join(', ')}).</div>`
        : `<div class="notice warn">We don't recognize that email. You can still sign up — a board member will link it to your family.</div>`;
    };
    f.email.addEventListener('blur', check);
    f.onsubmit = e => {
      e.preventDefault();
      if (isClosed(g)) { toast('Sign-ups for this game are closed.'); closeModal(); return; }
      if (signupFor(gid, slotKey)) { toast('Someone just took this slot.'); closeModal(); route(); return; }
      const name = f.name.value.trim(), email = f.email.value.trim().toLowerCase();
      let fam = familyByEmail(email);
      const s = { id: uid('S'), gameId: gid, slot: slotKey, name, email, familyId: fam ? fam.id : null,
        flagged: !fam, status: 'signed', created: ymd(now()) };
      S.signups.push(s); save();
      const rem = S.settings.reminders.map(h => fmtDT(new Date(gameStart(g) - h * 3600e3))).join(' and ');
      modal(`<h2>You're signed up! 🥎</h2>
        <div class="summary"><b>${SLOTS[slotKey].label}</b><br>${esc(t.name)} vs ${esc(g.opp)}<br>${fmtDate(g.date)} · ${fmtTime(g.time)} · ${esc(l.name)}</div>
        ${fam ? `<div class="notice ok">This will count toward the <b>${esc(fam.last)}</b> family once a board member marks it complete.</div>`
              : `<div class="notice warn">Your email didn't match our registration list, so a board member will link this sign-up to your family before credit is given.</div>`}
        <p class="small">A confirmation goes to <b>${esc(email)}</b>, with reminders on ${rem}.</p>
        <div class="foot"><button class="btn primary" data-close>Done</button></div>`);
      route();
    };
  });
}

/* ================= PUBLIC: GUIDES ================= */
function renderGuides() {
  return `
    <h1>What's Involved</h1>
    <p class="sub">Every field runs a little differently. Read the guide for your field before your shift.</p>
    <div class="grid cols-3">
      ${S.locations.map(l => `
        <div class="card guide-card">
          <h3>${esc(l.name)}</h3>
          <h4 style="margin:12px 0 4px;color:var(--brand-dark)">Concession Stand</h4>
          <div class="guide small">${esc(l.concessionGuide)}</div>
          <h4 style="margin:14px 0 4px;color:var(--brand-dark)">Field Prep + Close</h4>
          <div class="guide small">${esc(l.fieldGuide)}</div>
        </div>`).join('')}
    </div>
    <h2>How credits work</h2>
    <div class="card small">
      <ol style="margin:0;padding-left:18px">
        <li>Sign up for any open slot on the schedule, for any team. Your own team is easiest.</li>
        <li>Show up and do the job. A board member marks it <b>complete</b>, and your family gets 1 credit.</li>
        <li>Each family needs <b>${S.settings.creditsRequired} credits</b> by <b>${fmtDate(S.settings.deadline)}</b>. Families short on credits are billed the volunteer fee outside this site.</li>
        <li>Sign-ups close at ${S.settings.closeRule === 'midnight' ? 'midnight before game day' : 'first pitch'}, so you can't sign up after the fact. Need to cancel? Use <a href="#mine">My Sign-Ups</a>.</li>
      </ol>
    </div>`;
}

/* ================= PUBLIC: MY SIGN-UPS ================= */
let mineEmail = '';
function renderMine(app) {
  const fam = mineEmail ? familyByEmail(mineEmail) : null;
  const mine = mineEmail ? S.signups.filter(s => s.email === mineEmail || (fam && s.familyId === fam.id)) : [];
  mine.sort((a, b) => cmpGame(game(a.gameId), game(b.gameId)));
  const req = S.settings.creditsRequired;
  app.innerHTML = `
    <h1>My Sign-Ups</h1>
    <p class="sub">Enter your email to see your family's sign-ups and credits. No password needed.</p>
    <form class="row" id="mf" style="max-width:520px">
      <input class="input" style="flex:1" type="email" name="email" placeholder="you@example.com" value="${esc(mineEmail)}" required>
      <button class="btn primary">Look up</button>
    </form>
    <p class="hint">Try a demo family: <button class="linkbtn" data-try="${S.families[0].parents[0].email}">${S.families[0].parents[0].email}</button></p>
    ${mineEmail ? `
      ${fam ? `<div class="grid cols-4" style="margin:18px 0">
        <div class="card stat"><div class="n">${creditsFor(fam.id)} / ${req}</div><div class="l">Credits earned · ${esc(fam.last)} family</div></div>
        <div class="card stat"><div class="n">${pendingFor(fam.id)}</div><div class="l">Upcoming / awaiting approval</div></div>
        <div class="card stat"><div class="n">${fmtShort(S.settings.deadline)}</div><div class="l">Credit deadline</div></div>
      </div>` : `<div class="notice warn">This email isn't on our registration list yet. Any sign-ups below are waiting for a board member to link them to your family.</div>`}
      ${mine.length ? `<table class="t"><thead><tr><th>Game</th><th>Job</th><th>Volunteer</th><th>Status</th><th></th></tr></thead><tbody>
        ${mine.map(s => { const g = game(s.gameId);
          return `<tr><td>${fmtShort(g.date)} ${fmtTime(g.time)}<br><span class="small muted">${esc(team(g.teamId).name)} vs ${esc(g.opp)} · ${esc(loc(g.locId).name)}</span></td>
            <td>${SLOTS[s.slot].label}</td><td>${esc(s.name)}</td><td>${statusPill(s)}</td>
            <td>${s.status === 'signed' && !isClosed(g) ? `<button class="btn sm danger" data-cancel="${s.id}">Cancel</button>` : ''}</td></tr>`; }).join('')}
      </tbody></table>` : '<div class="card empty">No sign-ups yet. <a href="#schedule">Find an open slot →</a></div>'}
    ` : ''}`;
  app.querySelector('#mf').onsubmit = e => { e.preventDefault(); mineEmail = e.target.email.value.trim().toLowerCase(); route(); };
  app.querySelectorAll('[data-try]').forEach(b => b.onclick = () => { mineEmail = b.dataset.try; route(); });
  app.querySelectorAll('[data-cancel]').forEach(b => b.onclick = () => {
    if (!confirm('Cancel this sign-up? The slot will reopen for other families.')) return;
    S.signups = S.signups.filter(s => s.id !== b.dataset.cancel); save(); toast('Sign-up cancelled'); route();
  });
}
function statusPill(s) {
  const g = game(s.gameId);
  if (g.status === 'removed') return '<span class="pill bad">Game cancelled/moved</span>';
  if (s.status === 'completed') return '<span class="pill ok">✓ Credit earned</span>';
  if (g.change && g.change.type === 'rescheduled' && !g.change.resolved && !s.changeAck) return '<span class="pill warn">⚠ Rescheduled: new time above</span>';
  if (s.status === 'noshow') return '<span class="pill bad">No-show</span>';
  if (isPast(g)) return '<span class="pill warn">Awaiting approval</span>';
  return '<span class="pill brand">Upcoming</span>';
}

/* ================= ADMIN ================= */
const ADMIN_TABS = [
  ['approvals', 'Approve Credits'], ['families', 'Families & Credits'], ['invoice', 'Invoice Log'],
  ['flags', 'Flagged Emails'], ['changes', 'Schedule Changes'], ['reminders', 'Email Reminders'], ['import', 'Import Data'],
  ['guides', 'Fields & Guides'], ['settings', 'Settings'],
];
function renderAdmin(app) {
  if (!S.adminEmail) {
    app.innerHTML = `
      <div class="card" style="max-width:460px;margin:30px auto">
        <h2 style="margin-top:0">Board sign-in</h2>
        <p class="small muted">Only emails on the board list can approve credits. In production we email you a one-time sign-in link, so there is still no password.</p>
        <form id="af"><label class="f">Board email</label><input class="input" type="email" name="email" required>
          <div id="aerr"></div>
          <div class="foot" style="display:flex;justify-content:space-between;margin-top:14px">
            <button type="button" class="linkbtn" id="demoAdmin">Use demo admin</button>
            <button class="btn primary">Send sign-in link</button></div></form>
      </div>`;
    const go = email => {
      if (!S.settings.admins.includes(email)) { app.querySelector('#aerr').innerHTML = '<div class="notice bad">That email is not on the board list.</div>'; return; }
      S.adminEmail = email; save(); toast('Signed in (demo: link skipped)'); route();
    };
    app.querySelector('#af').onsubmit = e => { e.preventDefault(); go(e.target.email.value.trim().toLowerCase()); };
    app.querySelector('#demoAdmin').onclick = () => go(S.settings.admins[0]);
    return;
  }
  const flags = S.signups.filter(s => s.flagged && !s.familyId).length;
  const toApprove = S.signups.filter(s => s.status === 'signed' && game(s.gameId).status !== 'removed' && isPast(game(s.gameId))).length;
  const badge = { flags, approvals: toApprove, changes: openChanges().length };
  app.innerHTML = `
    <div class="row" style="justify-content:space-between;margin-bottom:16px">
      <div><h1>Board Admin</h1><div class="small muted">Signed in as ${esc(S.adminEmail)} · <button class="linkbtn" id="signout">Sign out</button></div></div>
    </div>
    <div class="admin-wrap">
      <nav class="side">${ADMIN_TABS.map(([k, l]) => `<a href="#admin/${k}" class="${view.adminTab === k ? 'active' : ''}">${l}${badge[k] ? `<span class="badge">${badge[k]}</span>` : ''}</a>`).join('')}</nav>
      <section id="pane"></section>
    </div>`;
  app.querySelector('#signout').onclick = () => { S.adminEmail = null; save(); route(); };
  const pane = app.querySelector('#pane');
  ({ approvals: aApprovals, families: aFamilies, invoice: aInvoice, flags: aFlags, changes: aChanges, reminders: aReminders,
     import: aImport, guides: aGuides, settings: aSettings }[view.adminTab] || aApprovals)(pane);
}

/* ----- Approvals ----- */
let apFilter = 'pending';
function aApprovals(p) {
  let list = S.signups.filter(s => game(s.gameId).status !== 'removed' && isPast(game(s.gameId)));
  if (apFilter === 'pending') list = list.filter(s => s.status === 'signed');
  list.sort((a, b) => cmpGame(game(b.gameId), game(a.gameId)));
  p.innerHTML = `
    <h2 style="margin-top:0">Approve Credits</h2>
    <p class="small muted">Games that have been played. Mark each job <b>Completed</b> to give that family a credit, or <b>No-show</b>.</p>
    <div class="toolbar">
      <button class="chip ${apFilter === 'pending' ? 'active' : ''}" data-f="pending">Needs review</button>
      <button class="chip ${apFilter === 'all' ? 'active' : ''}" data-f="all">All past</button>
      ${apFilter === 'pending' && list.length ? `<button class="btn sm ok" id="approveAll" style="margin-left:auto">Mark all ${list.length} completed</button>` : ''}
    </div>
    ${list.length ? `<table class="t"><thead><tr><th>Game</th><th>Job</th><th>Volunteer</th><th>Family</th><th>Status</th><th>Action</th></tr></thead><tbody>
      ${list.map(s => { const g = game(s.gameId), f = family(s.familyId);
        return `<tr><td>${fmtShort(g.date)} ${fmtTime(g.time)}<br><span class="small muted">${esc(team(g.teamId).name)} · ${esc(loc(g.locId).name)}</span></td>
          <td>${SLOTS[s.slot].short}</td><td>${esc(s.name)}<br><span class="small muted">${esc(s.email)}</span></td>
          <td>${f ? esc(f.last) : '<span class="pill bad">Unlinked</span>'}</td><td>${statusPill(s)}</td>
          <td class="row"><button class="btn sm ok" data-set="completed" data-id="${s.id}" ${s.status === 'completed' ? 'disabled' : ''}>Completed</button>
            <button class="btn sm danger" data-set="noshow" data-id="${s.id}" ${s.status === 'noshow' ? 'disabled' : ''}>No-show</button>
            ${s.status !== 'signed' ? `<button class="btn sm" data-set="signed" data-id="${s.id}">Undo</button>` : ''}</td></tr>`; }).join('')}
    </tbody></table>` : '<div class="card empty">Nothing waiting for review. 🎉</div>'}`;
  p.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { apFilter = b.dataset.f; route(); });
  p.querySelectorAll('[data-set]').forEach(b => b.onclick = () => {
    const s = S.signups.find(x => x.id === b.dataset.id); s.status = b.dataset.set;
    s.reviewedBy = S.adminEmail; save(); route();
  });
  const all = p.querySelector('#approveAll');
  if (all) all.onclick = () => { list.forEach(s => { s.status = 'completed'; s.reviewedBy = S.adminEmail; }); save(); toast(list.length + ' credits approved'); route(); };
}

/* ----- Families ----- */
let famQ = '', famTeam = 'all';
function aFamilies(p) {
  const req = S.settings.creditsRequired;
  let fams = S.families.slice().sort((a, b) => a.last.localeCompare(b.last));
  if (famTeam !== 'all') fams = fams.filter(f => f.teams.includes(famTeam));
  if (famQ) fams = fams.filter(f => (f.last + ' ' + f.parents.map(x => x.name + ' ' + x.email).join(' ')).toLowerCase().includes(famQ));
  const met = S.families.filter(f => creditsFor(f.id) >= req).length;
  p.innerHTML = `
    <h2 style="margin-top:0">Families &amp; Credits</h2>
    <div class="grid cols-4" style="margin-bottom:14px">
      <div class="card stat"><div class="n">${S.families.length}</div><div class="l">Registered families</div></div>
      <div class="card stat"><div class="n">${met}</div><div class="l">Met ${req}-credit requirement</div></div>
      <div class="card stat"><div class="n">${S.families.length - met}</div><div class="l">Still short</div></div>
      <div class="card stat"><div class="n">${S.signups.filter(s => s.status === 'completed').length}</div><div class="l">Credits approved</div></div>
    </div>
    <div class="toolbar">
      <input class="input" style="max-width:260px" id="fq" placeholder="Search name or email" value="${esc(famQ)}">
      <select class="input" style="max-width:220px" id="ft"><option value="all">All teams</option>${S.teams.map(t => `<option value="${t.id}" ${famTeam === t.id ? 'selected' : ''}>${esc(t.name)}</option>`).join('')}</select>
    </div>
    <table class="t"><thead><tr><th>Family</th><th>Parents / emails</th><th>Team(s)</th><th>Credits</th><th>Upcoming</th></tr></thead><tbody>
      ${fams.map(f => { const c = creditsFor(f.id);
        return `<tr><td><b>${esc(f.last)}</b></td>
          <td class="small">${f.parents.map(x => `${esc(x.name)} <span class="muted">${esc(x.email)}</span>`).join('<br>')}</td>
          <td class="small">${f.teams.map(id => esc(team(id).name)).join('<br>')}</td>
          <td><span class="credits">${Array.from({ length: Math.max(req, c) }, (_, i) => `<i class="${i < c ? 'on' : ''}"></i>`).join('')}</span> <span class="small">${c}/${req}</span></td>
          <td>${pendingFor(f.id) || '—'}</td></tr>`; }).join('')}
    </tbody></table>`;
  const fq = p.querySelector('#fq');
  fq.oninput = () => { famQ = fq.value.toLowerCase(); route(); const n = document.getElementById('fq'); n.focus(); n.setSelectionRange(n.value.length, n.value.length); };
  p.querySelector('#ft').onchange = e => { famTeam = e.target.value; route(); };
}

/* ----- Invoice log ----- */
function shortFamilies() {
  const req = S.settings.creditsRequired;
  return S.families.map(f => ({ f, c: creditsFor(f.id), pend: pendingFor(f.id) }))
    .filter(x => x.c < req).sort((a, b) => a.f.last.localeCompare(b.f.last));
}
function aInvoice(p) {
  const req = S.settings.creditsRequired;
  const passed = now() > new Date(S.settings.deadline + 'T23:59');
  const rows = shortFamilies();
  p.innerHTML = `
    <h2 style="margin-top:0">Invoice Log</h2>
    ${passed ? `<div class="notice bad">The credit deadline (${fmtDate(S.settings.deadline)}) has passed. These families did not reach ${req} credits. Bill them through your normal process; no payment runs through this site.</div>`
             : `<div class="notice warn"><b>Preview:</b> the deadline is ${fmtDate(S.settings.deadline)}. This list is final after that date. Families with upcoming sign-ups may still get there.</div>`}
    <div class="toolbar"><span class="pill bad">${rows.length} families short</span>
      <span class="pill">${rows.reduce((n, x) => n + (req - x.c), 0)} missing credits total</span>
      <button class="btn primary" id="exp" style="margin-left:auto">Export CSV for invoicing</button></div>
    <table class="t"><thead><tr><th>Family</th><th>Contact emails</th><th>Team(s)</th><th>Earned</th><th>Missing</th><th>Upcoming</th></tr></thead><tbody>
      ${rows.map(({ f, c, pend }) => `<tr><td><b>${esc(f.last)}</b><br><span class="small muted">${esc(f.parents.map(x => x.name).join(', '))}</span></td>
        <td class="small">${f.parents.map(x => esc(x.email)).join('<br>')}</td><td class="small">${f.teams.map(id => esc(team(id).name)).join('<br>')}</td>
        <td>${c}</td><td><b>${req - c}</b></td><td>${pend ? `<span class="pill warn">${pend} pending</span>` : '—'}</td></tr>`).join('')}
    </tbody></table>`;
  p.querySelector('#exp').onclick = () => {
    download(`volunteer-shortfall-${ymd(now())}.csv`, toCSV([
      ['Family', 'Parent names', 'Emails', 'Teams', 'Credits earned', 'Credits missing', 'Pending sign-ups'],
      ...rows.map(({ f, c, pend }) => [f.last, f.parents.map(x => x.name).join('; '), f.parents.map(x => x.email).join('; '),
        f.teams.map(id => team(id).name).join('; '), c, req - c, pend])]));
  };
}

/* ----- Flags ----- */
function aFlags(p) {
  const list = S.signups.filter(s => s.flagged);
  p.innerHTML = `
    <h2 style="margin-top:0">Flagged Emails</h2>
    <p class="small muted">These sign-ups used an email that isn't on the registration list. Link each one to a family so the credit counts. The email is added to that family for next time.</p>
    ${list.length ? `<table class="t"><thead><tr><th>Volunteer</th><th>Game / job</th><th>Suggested match</th><th>Link to family</th></tr></thead><tbody>
      ${list.map(s => { const g = game(s.gameId), sug = familiesByLast(s.name), linked = family(s.familyId);
        return `<tr><td><b>${esc(s.name)}</b><br><span class="small muted">${esc(s.email)}</span></td>
          <td class="small">${fmtShort(g.date)} · ${SLOTS[s.slot].short}<br>${esc(team(g.teamId).name)}</td>
          <td class="small">${sug.length ? sug.map(f => `<span class="pill brand">${esc(f.last)}</span>`).join(' ') : '<span class="muted">No last-name match</span>'}</td>
          <td>${linked ? `<span class="pill ok">✓ ${esc(linked.last)}</span>` : `<div class="row">
            <select class="input" style="max-width:220px" data-sel="${s.id}"><option value="">Choose family…</option>
              ${[...sug, ...S.families.filter(f => !sug.includes(f)).sort((a, b) => a.last.localeCompare(b.last))].map(f => `<option value="${f.id}">${esc(f.last)} — ${esc(f.parents[0].name)}</option>`).join('')}
            </select><button class="btn sm primary" data-link="${s.id}">Link</button></div>`}</td></tr>`; }).join('')}
    </tbody></table>` : '<div class="card empty">No flagged sign-ups.</div>'}`;
  p.querySelectorAll('[data-link]').forEach(b => b.onclick = () => {
    const sel = p.querySelector(`[data-sel="${b.dataset.link}"]`); if (!sel.value) return toast('Pick a family first');
    const s = S.signups.find(x => x.id === b.dataset.link), f = family(sel.value);
    s.familyId = f.id;
    if (!f.parents.some(x => x.email === s.email)) f.parents.push({ name: s.name, email: s.email });
    S.signups.forEach(o => { if (o.email === s.email && !o.familyId) o.familyId = f.id; });
    save(); toast(`Linked to ${f.last}`); route();
  });
}

/* ----- Schedule changes ----- */
function aChanges(p) {
  const open = openChanges().sort(cmpGame);
  const history = S.games.filter(g => g.change && g.change.resolved).sort((a, b) => String(b.change.detected).localeCompare(a.change.detected));
  const was = g => `${fmtShort(g.change.from.date)} ${fmtTime(g.change.from.time)} @ ${esc(loc(g.change.from.locId).name)}`;
  const nowTxt = g => g.status === 'removed' ? '<b style="color:var(--bad)">No longer on our fields</b> (cancelled or moved away)'
    : `<b>${fmtShort(g.date)} ${fmtTime(g.time)} @ ${esc(loc(g.locId).name)}</b>`;
  const card = g => {
    const vols = S.signups.filter(s => s.gameId === g.id);
    return `<div class="card" style="margin-bottom:12px;border-left:4px solid ${g.status === 'removed' ? 'var(--bad)' : 'var(--warn)'}">
      <div class="row" style="justify-content:space-between">
        <div><span class="pill ${g.status === 'removed' ? 'bad' : 'warn'}">${g.status === 'removed' ? 'Removed' : 'Rescheduled'}</span>
          <b style="margin-left:6px">${esc(team(g.teamId).name)} vs ${esc(g.opp)}</b></div>
        <span class="small muted">Detected ${fmtDT(new Date(g.change.detected))}</span></div>
      <div class="small" style="margin:8px 0">Was: <s>${was(g)}</s><br>Now: ${nowTxt(g)}</div>
      <table class="t"><thead><tr><th>Job</th><th>Volunteer</th><th>Status</th><th></th></tr></thead><tbody>
        ${vols.map(s => `<tr><td>${SLOTS[s.slot].short}</td><td>${esc(s.name)}<br><span class="small muted">${esc(s.email)}</span></td>
          <td class="small">${s.changeAck ? '<span class="pill ok">Confirmed for new time</span>' : 'Change notice emailed. Waiting on reply.'}</td>
          <td class="row">${g.status !== 'removed' && !s.changeAck ? `<button class="btn sm ok" data-ack="${s.id}">Still coming</button>` : ''}
            <button class="btn sm danger" data-rel="${s.id}">${g.status === 'removed' ? 'Clear sign-up' : 'Release slot'}</button></td></tr>`).join('')}
      </tbody></table>
      <div class="row" style="margin-top:10px;justify-content:flex-end"><button class="btn sm" data-res="${g.id}">Mark resolved</button></div>
    </div>`;
  };
  p.innerHTML = `
    <h2 style="margin-top:0">Schedule Changes</h2>
    <p class="small muted">When a new SportsConnect schedule is imported, any upcoming game on our fields that moved, or disappeared, is flagged here if volunteers had already signed up.
      Volunteers get an automatic change email (in production it has "Still coming" and "Can't make it" links). Confirm or release each one so the slot can be refilled.</p>
    ${open.length ? open.map(card).join('') : '<div class="card empty">No open schedule changes. Run an import or the demo sync on <a href="#admin/import">Import Data</a> to see this in action.</div>'}
    ${history.length ? `<h2>Change log</h2><table class="t"><thead><tr><th>Game</th><th>Was</th><th>Now</th></tr></thead><tbody>
      ${history.map(g => `<tr><td>${esc(team(g.teamId).name)} vs ${esc(g.opp)}</td><td class="small">${was(g)}</td><td class="small">${nowTxt(g)}</td></tr>`).join('')}</tbody></table>` : ''}`;
  const autoResolve = g => { if (S.signups.filter(s => s.gameId === g.id).every(s => s.changeAck)) g.change.resolved = true; };
  p.querySelectorAll('[data-ack]').forEach(b => b.onclick = () => {
    const s = S.signups.find(x => x.id === b.dataset.ack); s.changeAck = true; autoResolve(game(s.gameId)); save(); route();
  });
  p.querySelectorAll('[data-rel]').forEach(b => b.onclick = () => {
    const s = S.signups.find(x => x.id === b.dataset.rel), g = game(s.gameId);
    S.signups = S.signups.filter(x => x !== s); autoResolve(g); save();
    toast(g.status === 'removed' ? 'Sign-up cleared' : 'Slot reopened on the schedule'); route();
  });
  p.querySelectorAll('[data-res]').forEach(b => b.onclick = () => { game(b.dataset.res).change.resolved = true; save(); route(); });
}

/* ----- Reminders ----- */
function aReminders(p) {
  const n = now();
  const rows = [];
  S.signups.filter(s => s.status === 'signed').forEach(s => {
    const g = game(s.gameId); if (isPast(g) || g.status === 'removed') return;
    S.settings.reminders.forEach(h => rows.push({ s, g, h, at: new Date(gameStart(g) - h * 3600e3) }));
  });
  rows.sort((a, b) => a.at - b.at);
  const upcoming = rows.filter(r => r.at > n), sent = rows.filter(r => r.at <= n);
  const ex = upcoming[0];
  p.innerHTML = `
    <h2 style="margin-top:0">Email Reminders</h2>
    <p class="small muted">Sent automatically to the person who signed up, ${S.settings.reminders.map(h => h + ' hours').join(' and ')} before the game. Only first name, game, field and the field guide are included.</p>
    <div class="grid cols-4" style="margin-bottom:14px">
      <div class="card stat"><div class="n">${upcoming.length}</div><div class="l">Scheduled</div></div>
      <div class="card stat"><div class="n">${sent.length}</div><div class="l">Sent (for games not yet played)</div></div>
    </div>
    ${ex ? `<div class="card" style="margin-bottom:14px"><div class="small muted">Preview of next email · to ${esc(ex.s.email)} · ${fmtDT(ex.at)}</div>
      <div style="border-top:1px solid var(--line);margin-top:8px;padding-top:8px" class="small">
      <b>Subject: Reminder: ${SLOTS[ex.s.slot].label} ${ex.h === 24 ? 'tomorrow' : 'today'} at ${fmtTime(ex.g.time)}</b><br><br>
      Hi ${esc(firstName(ex.s.name))},<br>Thanks for volunteering! You're signed up for <b>${SLOTS[ex.s.slot].label}</b> at ${esc(loc(ex.g.locId).name)},
      ${fmtDate(ex.g.date)} at ${fmtTime(ex.g.time)} (${esc(team(ex.g.teamId).name)} vs ${esc(ex.g.opp)}).<br><br>
      <i>What's involved:</i><div class="guide">${esc(ex.s.slot === 'conc' ? loc(ex.g.locId).concessionGuide : loc(ex.g.locId).fieldGuide)}</div><br>
      Can't make it? Cancel at My Sign-Ups so another family can take the slot.<br>— AGAA Softball</div></div>` : ''}
    <table class="t"><thead><tr><th>Send at</th><th>Type</th><th>To</th><th>Game / job</th><th>Status</th></tr></thead><tbody>
      ${rows.slice(0, 60).map(r => `<tr><td>${fmtDT(r.at)}</td><td>${r.h}h</td><td class="small">${esc(r.s.email)}</td>
        <td class="small">${fmtShort(r.g.date)} ${fmtTime(r.g.time)} · ${SLOTS[r.s.slot].short}</td>
        <td>${r.at <= n ? '<span class="pill ok">Sent</span>' : '<span class="pill">Scheduled</span>'}</td></tr>`).join('')}
    </tbody></table>`;
}

/* ----- Import ----- */
let lastSchedReport = null;
function aImport(p) {
  p.innerHTML = `
    <h2 style="margin-top:0">Import Data</h2>
    <div class="grid cols-3">
      <div class="card">
        <h3>Registration CSV (SportsConnect)</h3>
        <p class="small muted">Export the registration report from SportsConnect and upload it. We keep only <b>parent names, emails, family last name and team</b>; every other column is dropped.</p>
        <input type="file" accept=".csv" id="regFile">
        <p class="hint">Recognized columns: Player Last Name, Parent 1 / Parent 2 First Name, Last Name, Email, Division, Team Name. <button class="linkbtn" id="regSample">Download sample</button></p>
        <div id="regOut"></div>
      </div>
      <div class="card">
        <h3>Game Schedule</h3>
        <p class="small muted">Upload the full league schedule exported from SportsConnect. Only games on <b>${S.locations.map(l => esc(l.name)).join(', ')}</b> get volunteer slots, and away games are ignored. Re-upload whenever the schedule changes: moved or cancelled games are flagged under <a href="#admin/changes">Schedule Changes</a>, and sign-ups stay with their game.</p>
        <input type="file" accept=".csv" id="schFile">
        <p class="hint">Columns: Date, Start Time, Home Team, Away Team, Field (Game ID used if present). <button class="linkbtn" id="schSample">Download sample with changes</button></p>
        <div class="row" style="margin-top:8px"><button class="btn sm primary" id="demoSync">Run demo sync (rainout + makeup game)</button></div>
        <div id="schOut"></div>
      </div>
      <div class="card">
        <h3>Live sync (production)</h3>
        <p class="small muted">Paste each team's <b>GameChanger</b> calendar link (team gear icon → Schedule Sync → Sync Schedule to Your Calendar). Sports Connect pushes schedule changes to GameChanger, and the hosted version re-checks these links every night, adding, moving or flagging games automatically.</p>
        <label class="f">GameChanger calendar link</label>
        <input class="input" id="ical" placeholder="https://…/calendar.ics" value="${esc(S.settings.icalUrl)}">
        <div class="row" style="margin-top:10px"><button class="btn" id="icalSave">Save</button><span class="small muted">Demo: saved only, not fetched.</span></div>
      </div>
    </div>
    <h2>Teams</h2>
    <p class="small muted">Rename teams once they're set in February and March.</p>
    <table class="t"><thead><tr><th>Division</th><th>Team name</th><th>Families</th><th>Home games</th></tr></thead><tbody>
      ${S.teams.map(t => `<tr><td>${t.div}</td><td><input class="input" data-tn="${t.id}" value="${esc(t.name)}"></td>
        <td>${S.families.filter(f => f.teams.includes(t.id)).length}</td><td>${activeGames().filter(g => g.teamId === t.id).length}</td></tr>`).join('')}
    </tbody></table>`;

  p.querySelectorAll('[data-tn]').forEach(i => i.onchange = () => { team(i.dataset.tn).name = i.value; save(); toast('Team renamed'); });
  p.querySelector('#icalSave').onclick = () => { S.settings.icalUrl = p.querySelector('#ical').value.trim(); save(); toast('Feed URL saved'); };
  p.querySelector('#regSample').onclick = () => download('sample-registration.csv', toCSV([
    ['Player First Name','Player Last Name','Player DOB','Division','Team Name','Parent 1 First Name','Parent 1 Last Name','Parent 1 Email','Parent 1 Phone','Parent 2 First Name','Parent 2 Last Name','Parent 2 Email'],
    ['Ella','Morgan','2017-05-02','10U',S.teams[5].name,'Dana','Morgan','dana.morgan@example.com','555-0100','Chris','Morgan','chris.m@example.com'],
    ['Sophie','Tran','2019-08-14','8U',S.teams[2].name,'Lynn','Tran','lynn.tran@example.com','555-0101','','',''],
  ]));
  p.querySelector('#schSample').onclick = () => download('sample-schedule-update.csv', toCSV(demoExportRows(true)));
  const showReport = rep => {
    const out = p.querySelector('#schOut');
    if (rep.error) { out.innerHTML = `<div class="notice bad">${esc(rep.error)}</div>`; return; }
    const li = (g, extra = '') => `<li>${fmtShort(g.date)} ${fmtTime(g.time)} · ${esc(team(g.teamId).name)} vs ${esc(g.opp)} @ ${esc(loc(g.locId).name)}${extra}</li>`;
    out.innerHTML = `<div class="notice ${rep.rescheduled.length || rep.removed.length ? 'warn' : 'ok'}">
      <b>Read ${rep.total} rows.</b> ${rep.away} away games ignored · ${rep.unchanged} unchanged · ${rep.added.length} added ·
      <b>${rep.rescheduled.length} rescheduled · ${rep.removed.length} removed</b>${rep.bad ? ` · ${rep.bad} unreadable` : ''}
      ${rep.rescheduled.length ? `<div style="margin-top:6px"><b>Rescheduled:</b><ul style="margin:2px 0 0 18px;padding:0">${rep.rescheduled.map(g => li(g)).join('')}</ul></div>` : ''}
      ${rep.removed.length ? `<div style="margin-top:6px"><b>Removed (cancelled or moved off our fields):</b><ul style="margin:2px 0 0 18px;padding:0">${rep.removed.map(g => li(g)).join('')}</ul></div>` : ''}
      ${rep.added.length ? `<div style="margin-top:6px"><b>New games:</b><ul style="margin:2px 0 0 18px;padding:0">${rep.added.map(g => li(g)).join('')}</ul></div>` : ''}
      ${rep.unknown.length ? `<div style="margin-top:6px"><b>On our fields but team not recognized</b> (rename teams below to match SportsConnect):<ul style="margin:2px 0 0 18px;padding:0">${rep.unknown.map(u => `<li>${esc(u)}</li>`).join('')}</ul></div>` : ''}
      ${rep.rescheduled.length || rep.removed.length ? `<div style="margin-top:8px"><a href="#admin/changes">Review flagged changes →</a></div>` : ''}
    </div>`;
  };
  if (lastSchedReport) showReport(lastSchedReport);
  p.querySelector('#demoSync').onclick = () => { lastSchedReport = importSchedule(demoExportRows(true)); route(); };

  p.querySelector('#regFile').onchange = async e => {
    const file = e.target.files[0]; if (!file) return;
    const rows = parseCSV(await file.text()), head = rows.shift().map(h => h.trim().toLowerCase());
    const col = (...names) => head.findIndex(h => names.some(n => h === n));
    const ix = { pl: col('player last name','last name'), div: col('division'), tn: col('team name','team'),
      p1f: col('parent 1 first name','parent first name'), p1l: col('parent 1 last name','parent last name'), p1e: col('parent 1 email','parent email','email'),
      p2f: col('parent 2 first name'), p2l: col('parent 2 last name'), p2e: col('parent 2 email') };
    if (ix.p1e < 0) { p.querySelector('#regOut').innerHTML = '<div class="notice bad">Could not find a Parent Email column.</div>'; return; }
    let added = 0, updated = 0;
    rows.forEach(r => {
      const g = i => (i >= 0 ? (r[i] || '').trim() : '');
      const parents = [[g(ix.p1f) + ' ' + g(ix.p1l), g(ix.p1e)], [g(ix.p2f) + ' ' + g(ix.p2l), g(ix.p2e)]]
        .filter(([, e]) => e).map(([n, e]) => ({ name: n.trim() || e, email: e.toLowerCase() }));
      if (!parents.length) return;
      const tName = g(ix.tn), tm = S.teams.find(t => t.name.toLowerCase() === tName.toLowerCase())
        || S.teams.find(t => t.div.toLowerCase() === g(ix.div).toLowerCase());
      let fam = parents.map(x => familyByEmail(x.email)).find(Boolean);
      if (fam) {
        parents.forEach(x => { if (!fam.parents.some(y => y.email === x.email)) fam.parents.push(x); });
        if (tm && !fam.teams.includes(tm.id)) fam.teams.push(tm.id); updated++;
      } else {
        S.families.push({ id: uid('F'), last: g(ix.pl) || lastName(parents[0].name), parents, teams: tm ? [tm.id] : [] }); added++;
      }
    });
    save();
    p.querySelector('#regOut').innerHTML = `<div class="notice ok">Imported ${rows.length} rows: ${added} new families, ${updated} updated. Other columns (DOB, phone, etc.) were discarded.</div>`;
  };

  p.querySelector('#schFile').onchange = async e => {
    const file = e.target.files[0]; if (!file) return;
    lastSchedReport = importSchedule(parseCSV(await file.text()));
    route();
  };
}

/* ----- Guides editor ----- */
function aGuides(p) {
  p.innerHTML = `
    <h2 style="margin-top:0">Fields &amp; Guides</h2>
    <p class="small muted">Only games on these fields get volunteer slots when the schedule is imported; any field name containing the name or one of its other names counts. Each field has its own concession and field prep instructions. They appear on the sign-up form and in reminder emails. Don't put lock codes here, since the page is public.</p>
    ${S.locations.map(l => `<div class="card" style="margin-bottom:14px">
      <div class="grid" style="grid-template-columns:1fr 2fr">
        <div><label class="f">Field name</label><input class="input" data-lf="${l.id}" data-k="name" value="${esc(l.name)}"></div>
        <div><label class="f">Other names SportsConnect uses (comma-separated)</label><input class="input" data-lf="${l.id}" data-k="aliases" value="${esc((l.aliases || []).join(', '))}" placeholder="e.g. ${esc(l.name)} Park, ${esc(l.name)} Field 1"></div>
      </div>
      <div class="grid cols-3" style="grid-template-columns:1fr 1fr">
        <div><label class="f">Concession Stand</label><textarea class="input" data-lf="${l.id}" data-k="concessionGuide">${esc(l.concessionGuide)}</textarea></div>
        <div><label class="f">Field Prep + Close</label><textarea class="input" data-lf="${l.id}" data-k="fieldGuide">${esc(l.fieldGuide)}</textarea></div>
      </div></div>`).join('')}
    <div class="row"><button class="btn primary" id="gs">Save guides</button><button class="btn" id="ga">+ Add field</button></div>`;
  p.querySelector('#gs').onclick = () => {
    p.querySelectorAll('[data-lf]').forEach(i => { loc(i.dataset.lf)[i.dataset.k] = i.dataset.k === 'aliases' ? i.value.split(',').map(x => x.trim()).filter(Boolean) : i.value; }); save(); toast('Fields saved');
  };
  p.querySelector('#ga').onclick = () => {
    S.locations.push({ id: uid('L'), name: 'New field', concessionGuide: '', fieldGuide: '' }); save(); route();
  };
}

/* ----- Settings ----- */
function aSettings(p) {
  const st = S.settings;
  p.innerHTML = `
    <h2 style="margin-top:0">Settings</h2>
    <div class="card" style="max-width:640px">
      <label class="f">Season name</label><input class="input" id="sn" value="${esc(st.seasonName)}">
      <div class="grid" style="grid-template-columns:1fr 1fr">
        <div><label class="f">Credits required per family</label><input class="input" id="cr" type="number" min="1" value="${st.creditsRequired}"></div>
        <div><label class="f">Credit deadline</label><input class="input" id="dl" type="date" value="${st.deadline}"></div>
      </div>
      <label class="f">Sign-ups close</label>
      <select class="input" id="cl"><option value="start" ${st.closeRule === 'start' ? 'selected' : ''}>At first pitch (no sign-ups after a game starts)</option>
        <option value="midnight" ${st.closeRule === 'midnight' ? 'selected' : ''}>At midnight before game day</option></select>
      <label class="f">Reminder emails (hours before game)</label><input class="input" id="rm" value="${st.reminders.join(', ')}">
      <label class="f">Board emails with admin access (one per line)</label>
      <textarea class="input" id="ad">${esc(st.admins.join('\n'))}</textarea>
      <div class="hint">These people can approve credits, link flagged emails and export the invoice log. They sign in with an emailed link, not a password.</div>
      <div class="row" style="margin-top:16px"><button class="btn primary" id="ss">Save settings</button></div>
    </div>`;
  p.querySelector('#ss').onclick = () => {
    st.seasonName = p.querySelector('#sn').value.trim() || st.seasonName;
    st.creditsRequired = Math.max(1, +p.querySelector('#cr').value || 2);
    st.deadline = p.querySelector('#dl').value || st.deadline;
    st.closeRule = p.querySelector('#cl').value;
    st.reminders = p.querySelector('#rm').value.split(',').map(x => +x.trim()).filter(x => x > 0);
    st.admins = p.querySelector('#ad').value.split(/\s+/).map(x => x.trim().toLowerCase()).filter(x => x.includes('@'));
    save(); toast('Settings saved');
  };
}

/* ---------------- Boot ---------------- */
const dn = document.getElementById('demoNow');
dn.value = S.demoNow;
dn.onchange = () => { if (dn.value) { S.demoNow = dn.value; save(); route(); } };
document.getElementById('resetDemo').onclick = () => {
  if (!confirm('Reset all demo data back to the starting sample?')) return;
  localStorage.removeItem(STORE_KEY); S = seed(); save(); dn.value = S.demoNow; mineEmail = ''; route(); toast('Demo data reset');
};
route();
})();
