#!/usr/bin/env node
/* =============================================================================
 * validate-data.js — integrity check for data.js (the source of truth)
 * -----------------------------------------------------------------------------
 * data.js is loaded in the browser as `window.PM_DATA = {...}`. A single stray
 * comma or a bad enum value breaks the dashboard SILENTLY (it just renders blank
 * or stale, with no error the user would notice). This script turns that silent
 * failure into a loud one.
 *
 * Usage:   node tools/validate-data.js [path-to-data.js]
 * Exit:    0 = OK (warnings allowed)   1 = errors found (do not commit)
 *
 * It stubs `global.window` so it can `require()` the browser file in Node.
 * No dependencies. Run it before every commit (and later, from a git hook).
 * =========================================================================== */

const path = require('path');
const { SCHEMA_VERSION } = require('./schema');

const DATA_PATH = path.resolve(process.argv[2] || path.join(__dirname, '..', 'data.js'));

const STATUS    = ['active', 'exploring', 'paused', 'done'];
const HEALTH    = ['on_track', 'at_risk', 'blocked', 'unknown'];
const PRIORITY  = ['P0', 'P1', 'P2', 'P3'];
const WS_STATUS = ['active', 'planning', 'blocked', 'paused'];
const AWAY_TYPE = ['traveling', 'ooo', 'limited', 'vacation'];
const EFFORT    = ['S', 'M', 'L'];

const errors = [];
const warns  = [];
const err  = (m) => errors.push(m);
const warn = (m) => warns.push(m);

// ISO YYYY-MM-DD, and a real calendar date (rejects 2026-13-40).
function isISO(d) {
  if (typeof d !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(d)) return false;
  const [y, m, day] = d.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, day));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === day;
}
function checkDate(val, where) {
  if (val == null) return;
  if (!isISO(val)) err(`${where}: "${val}" is not a valid ISO date (YYYY-MM-DD)`);
}
function checkEnum(val, allowed, where, { required = true } = {}) {
  if (val == null) { if (required) err(`${where}: missing (expected one of ${allowed.join('|')})`); return; }
  if (!allowed.includes(val)) err(`${where}: "${val}" not in ${allowed.join('|')}`);
}

// ---- Load (catches syntax errors — the stray-comma case) --------------------
let D;
try {
  global.window = {};
  delete require.cache[DATA_PATH];
  require(DATA_PATH);
  D = global.window.PM_DATA;
} catch (e) {
  console.error(`\n❌ data.js failed to parse — the dashboard would render blank.\n   ${e.message}\n`);
  process.exit(1);
}

if (!D || typeof D !== 'object') { console.error('\n❌ window.PM_DATA is missing or not an object.\n'); process.exit(1); }

// ---- meta -------------------------------------------------------------------
if (!D.meta || typeof D.meta !== 'object') err('meta: missing');
else {
  const sv = D.meta.schemaVersion;
  if (sv == null) warn(`meta.schemaVersion: missing — run 'node tools/migrate.js' to stamp it (assumed 1).`);
  else if (typeof sv !== 'number' || !Number.isInteger(sv) || sv < 1) err('meta.schemaVersion: must be a positive integer');
  else if (sv < SCHEMA_VERSION) warn(`meta.schemaVersion is ${sv} but this code expects ${SCHEMA_VERSION} — run 'node tools/migrate.js' to upgrade.`);
  else if (sv > SCHEMA_VERSION) warn(`meta.schemaVersion is ${sv}, newer than this code (${SCHEMA_VERSION}) — update the app.`);
  checkDate(D.meta.updated, 'meta.updated');
  if (D.meta.weeklyCapacityHours != null && typeof D.meta.weeklyCapacityHours !== 'number')
    err('meta.weeklyCapacityHours: must be a number');
}

// ---- projects ---------------------------------------------------------------
if (!Array.isArray(D.projects)) { console.error('\n❌ PM_DATA.projects is not an array.\n'); process.exit(1); }

const ids = new Set();
let capacitySum = 0;

D.projects.forEach((p, i) => {
  const tag = `projects[${i}]${p && p.id ? ` (${p.id})` : ''}`;

  if (!p.id) err(`${tag}: missing id`);
  else if (ids.has(p.id)) err(`${tag}: duplicate id "${p.id}"`);
  else ids.add(p.id);

  if (!p.name) err(`${tag}: missing name`);
  if (!p.oneLiner) warn(`${tag}: missing oneLiner`);

  checkEnum(p.status,   STATUS,   `${tag}.status`);
  checkEnum(p.health,   HEALTH,   `${tag}.health`);
  checkEnum(p.priority, PRIORITY, `${tag}.priority`);

  if (p.progress != null && (typeof p.progress !== 'number' || p.progress < 0 || p.progress > 100))
    err(`${tag}.progress: ${p.progress} (expected number 0–100 or null)`);

  if (p.timeTargetPct != null) {
    if (typeof p.timeTargetPct !== 'number') err(`${tag}.timeTargetPct: must be a number or null`);
    else capacitySum += p.timeTargetPct;
  }

  checkDate(p.lastTouched, `${tag}.lastTouched`);
  if (p.status === 'active' && p.health === 'unknown') warn(`${tag}: status active but health unknown`);

  (p.nextActions || []).forEach((a, j) => {
    const at = `${tag}.nextActions[${j}]`;
    if (!a.title) err(`${at}: missing title`);
    if (a.done != null && typeof a.done !== 'boolean')   err(`${at}.done: must be boolean`);
    if (a.focus != null && typeof a.focus !== 'boolean') err(`${at}.focus: must be boolean`);
    if (a.done === true && a.focus === true) warn(`${at}: done:true AND focus:true — finished item still pinned to "This Week"`);
    if (a.today != null && typeof a.today !== 'boolean') err(`${at}.today: must be boolean`);
    if (a.today === true && a.focus !== true) warn(`${at}: today:true but focus not true — won't render in "Focus for Today"`);
    if (a.done === true && a.today === true) warn(`${at}: done:true AND today:true — finished item still pulled into "Today"`);
    if (a.nextWeek === true) warn(`${at}: legacy 'nextWeek:true' — the model now uses 'today'/'focus'; remove it`);
    if (a.nextWeek != null && typeof a.nextWeek !== 'boolean') err(`${at}.nextWeek: must be boolean`);
    checkDate(a.due, `${at}.due`);
    if (a.priority != null) checkEnum(a.priority, PRIORITY, `${at}.priority`, { required: false });
    if (a.effort != null && !EFFORT.includes(a.effort)) warn(`${at}.effort: "${a.effort}" not in ${EFFORT.join('|')}`);
    if (a.estMinutes != null && (typeof a.estMinutes !== 'number' || a.estMinutes < 0)) err(`${at}.estMinutes: must be a non-negative number (minutes) or absent`);
    if (a.doneDate != null) { checkDate(a.doneDate, `${at}.doneDate`); if (a.done !== true) warn(`${at}: doneDate set but done is not true`); }
  });

  (p.workstreams || []).forEach((w, j) => {
    if (!w.name) err(`${tag}.workstreams[${j}]: missing name`);
    if (w.status != null) checkEnum(w.status, WS_STATUS, `${tag}.workstreams[${j}].status`, { required: false });
  });

  (p.milestones || []).forEach((m, j) => {
    if (!m.title) err(`${tag}.milestones[${j}]: missing title`);
    checkDate(m.target, `${tag}.milestones[${j}].target`);
  });

  (p.log || []).forEach((l, j) => {
    if (!l.date || !l.note) err(`${tag}.log[${j}]: log entries need both date and note`);
    checkDate(l.date, `${tag}.log[${j}].date`);
  });
});

// ---- team -------------------------------------------------------------------
(D.team || []).forEach((t, i) => {
  if (!t.name) err(`team[${i}]: missing name`);
  (t.away || []).forEach((a, j) => {
    const at = `team[${i}].away[${j}]`;
    checkDate(a.from, `${at}.from`);
    checkDate(a.to,   `${at}.to`);
    if (a.type != null) checkEnum(a.type, AWAY_TYPE, `${at}.type`, { required: false });
    if (isISO(a.from) && isISO(a.to) && a.to < a.from) err(`${at}: 'to' (${a.to}) is before 'from' (${a.from})`);
  });
});

// ---- contacts (touch-base follow-ups) ---------------------------------------
(D.contacts || []).forEach((c, i) => {
  const ct = `contacts[${i}]${c && c.name ? ` (${c.name})` : ''}`;
  if (!c.name) err(`${ct}: missing name`);
  checkDate(c.added,     `${ct}.added`);
  checkDate(c.touchBase, `${ct}.touchBase`);
  if (c.done != null && typeof c.done !== 'boolean') err(`${ct}.done: must be boolean`);
  if (isISO(c.added) && isISO(c.touchBase) && c.touchBase < c.added)
    err(`${ct}: touchBase (${c.touchBase}) is before added (${c.added})`);
});

if (capacitySum > 100) warn(`timeTargetPct across projects sums to ${capacitySum}% (> 100% of weekly capacity)`);

// ---- report -----------------------------------------------------------------
const n = D.projects.length;
if (warns.length) { console.log(`\n⚠  ${warns.length} warning(s):`); warns.forEach(w => console.log(`   • ${w}`)); }
if (errors.length) {
  console.error(`\n❌ ${errors.length} error(s) in data.js:`);
  errors.forEach(e => console.error(`   • ${e}`));
  console.error(`\n   Fix these before committing — the dashboard relies on data.js.\n`);
  process.exit(1);
}
console.log(`\n✅ data.js valid — ${n} project(s), ${ids.size} unique id(s)${warns.length ? `, ${warns.length} warning(s)` : ''}.\n`);
process.exit(0);
