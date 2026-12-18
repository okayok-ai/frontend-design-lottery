#!/usr/bin/env node
/* Validate data/arena-data.js and its local references.
   Usage: node scripts/validate-data.mjs [root] */
import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import vm from 'node:vm';

const root = path.resolve(process.argv[2] || process.cwd());
const dataFile = path.join(root, 'data', 'arena-data.js');
const errors = [];
const warnings = [];

function fail(message) { errors.push(message); }
function warn(message) { warnings.push(message); }
function isObject(value) { return value && typeof value === 'object' && !Array.isArray(value); }
function nonEmpty(value) { return typeof value === 'string' && value.trim().length > 0; }
function isDate(value) { return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value); }
function isUrl(value) { return typeof value === 'string' && /^https?:\/\//i.test(value); }
function existsInRepo(relative) {
  if (!nonEmpty(relative)) return false;
  if (isUrl(relative)) return true;
  const clean = relative.split('#')[0].split('?')[0];
  if (clean.startsWith('/') || clean.includes('..')) return false;
  return fs.existsSync(path.join(root, clean));
}
function existsFile(relative) {
  if (!nonEmpty(relative)) return false;
  if (isUrl(relative)) return true;
  const clean = relative.split('#')[0].split('?')[0];
  if (clean.startsWith('/') || clean.includes('..')) return false;
  const file = path.join(root, clean);
  try { return fs.statSync(file).isFile(); } catch { return false; }
}

if (!fs.existsSync(dataFile)) {
  console.error('✗ data file not found:', dataFile);
  process.exit(1);
}

let data;
try {
  const sandbox = { window: {} };
  vm.runInNewContext(fs.readFileSync(dataFile, 'utf8'), sandbox, { timeout: 1000, filename: 'arena-data.js' });
  data = sandbox.window.LOTTERY_ARENA;
} catch (error) {
  console.error('✗ could not evaluate data/arena-data.js:', error.message);
  process.exit(1);
}
if (!isObject(data)) {
  console.error('✗ window.LOTTERY_ARENA is missing');
  process.exit(1);
}

const meta = data.meta || {};
if (!isUrl(meta.repo)) fail('meta.repo must be an https URL');
if (!isUrl(meta.pages)) fail('meta.pages must be an https URL');
if (!isDate(meta.updated)) fail('meta.updated must be YYYY-MM-DD');
if (!nonEmpty(meta.season)) fail('meta.season is required');

const editions = Array.isArray(data.editions) ? data.editions : [];
const rubric = Array.isArray(data.rubric) ? data.rubric : [];
const runs = Array.isArray(data.runs) ? data.runs : [];
if (!editions.length) fail('at least one edition is required');
if (!rubric.length) fail('rubric is required');
if (!runs.length) warn('no runs yet — the league section will show its empty state');

const editionIds = new Set();
const worldIds = new Set();
for (const [ei, edition] of editions.entries()) {
  const label = `edition[${ei}] (${edition && edition.id})`;
  if (!isObject(edition)) { fail(`${label} is not an object`); continue; }
  for (const key of ['id', 'no', 'title', 'titleEn', 'date', 'label', 'href', 'brief', 'headlineA', 'headlineB', 'summary', 'thesis']) {
    if (!nonEmpty(edition[key])) fail(`${label}.${key} is required`);
  }
  if (editionIds.has(edition.id)) fail(`duplicate edition id "${edition.id}"`);
  editionIds.add(edition.id);
  if (!isDate(edition.date)) fail(`${label}.date must be YYYY-MM-DD`);
  if (!existsFile(edition.href)) fail(`${label}.href does not exist: ${edition.href}`);
  if (!existsInRepo(edition.brief)) fail(`${label}.brief does not exist: ${edition.brief}`);
  if (!Array.isArray(edition.worlds) || !edition.worlds.length) fail(`${label}.worlds must be a non-empty array`);
  for (const [wi, world] of (edition.worlds || []).entries()) {
    const wl = `${label}.worlds[${wi}] (${world && world.id})`;
    if (!isObject(world)) { fail(`${wl} is not an object`); continue; }
    const key = `${edition.id}::${world.id}`;
    if (worldIds.has(key)) fail(`${wl} has a duplicate id within the edition`);
    worldIds.add(key);
    for (const field of ['id', 'no', 'name', 'en', 'role', 'line', 'href', 'image', 'alt', 'accent', 'accentInk', 'surface', 'ink']) {
      if (!nonEmpty(world[field])) fail(`${wl}.${field} is required`);
    }
    for (const field of ['accent', 'accentInk', 'surface', 'ink']) {
      if (nonEmpty(world[field]) && !/^#[0-9a-f]{3,8}$/i.test(world[field])) fail(`${wl}.${field} must be a hex colour`);
    }
    if (!Array.isArray(world.tags) || !world.tags.length) fail(`${wl}.tags must be a non-empty array`);
    if (!existsFile(world.href)) fail(`${wl}.href does not exist: ${world.href}`);
    if (!existsFile(world.image)) fail(`${wl}.image does not exist: ${world.image}`);
  }
}

const rubricIds = [];
let weightSum = 0;
for (const [ri, item] of rubric.entries()) {
  const label = `rubric[${ri}] (${item && item.id})`;
  if (!isObject(item)) { fail(`${label} is not an object`); continue; }
  if (!nonEmpty(item.id) || !nonEmpty(item.no) || !nonEmpty(item.name) || !nonEmpty(item.en) || !nonEmpty(item.question)) fail(`${label} is missing a required field`);
  if (rubricIds.includes(item.id)) fail(`duplicate rubric id "${item.id}"`);
  rubricIds.push(item.id);
  const weight = Number(item.weight);
  if (!Number.isFinite(weight) || weight <= 0) fail(`${label}.weight must be a positive number`);
  else weightSum += weight;
}
if (Math.abs(weightSum - 100) > 0.001) fail(`rubric weights must sum to 100 (got ${weightSum})`);

const runIds = new Set();
const validStatuses = new Set(['provisional', 'reviewed', 'unrated']);
for (const [ri, run] of runs.entries()) {
  const label = `run[${ri}] (${run && run.id})`;
  if (!isObject(run)) { fail(`${label} is not an object`); continue; }
  for (const key of ['id', 'edition', 'date', 'model', 'provider', 'harness', 'artifact']) {
    if (!nonEmpty(run[key])) fail(`${label}.${key} is required`);
  }
  if (runIds.has(run.id)) fail(`duplicate run id "${run.id}"`);
  runIds.add(run.id);
  if (!editionIds.has(run.edition)) fail(`${label}.edition references an unknown edition "${run.edition}"`);
  if (!isDate(run.date)) fail(`${label}.date must be YYYY-MM-DD`);
  if (!existsFile(run.artifact)) fail(`${label}.artifact does not exist: ${run.artifact}`);
  if (run.status != null && !validStatuses.has(run.status)) fail(`${label}.status must be one of ${[...validStatuses].join(', ')}`);
  if (run.qa != null) {
    const passed = Number(run.qa.passed); const total = Number(run.qa.total);
    if (!Number.isFinite(passed) || !Number.isFinite(total) || total <= 0 || passed < 0 || passed > total) fail(`${label}.qa must be {passed,total} with 0 <= passed <= total`);
  }
  if (run.scores != null) {
    if (!isObject(run.scores)) fail(`${label}.scores must be an object or null`);
    else {
      for (const id of rubricIds) {
        const value = Number(run.scores[id]);
        if (!Number.isFinite(value) || value < 0 || value > 5) fail(`${label}.scores.${id} must be a number 0–5`);
      }
      for (const id of Object.keys(run.scores)) {
        if (!rubricIds.includes(id)) fail(`${label}.scores.${id} is not a rubric id`);
      }
    }
  }
  if (run.status === 'reviewed' && run.scores == null) warn(`${label} is "reviewed" but has no scores`);
  if (run.status === 'provisional' && run.scores == null) warn(`${label} is "provisional" without scores — it will read as awaiting review`);
}

function score(run) {
  if (!run.scores) return null;
  let sum = 0;
  for (const criterion of rubric) sum += Number(run.scores[criterion.id]) * Number(criterion.weight);
  return sum / 5;
}

if (warnings.length) {
  console.log(`! validate-data: ${warnings.length} warning(s)`);
  for (const warning of warnings) console.log('  · ' + warning);
}
if (errors.length) {
  console.error(`\n✗ validate-data: ${errors.length} problem(s)\n`);
  for (const error of errors) console.error('  · ' + error);
  process.exit(1);
}
console.log(`✓ validate-data: ${editions.length} edition(s), ${editionIds.size} hall(s), ${worldIds.size} world(s), ${rubricIds.length} criteria (${weightSum} pts), ${runs.length} run(s).`);
for (const run of runs) {
  const total = score(run);
  console.log(`  · ${run.id} — ${run.model} · ${run.status || 'unrated'}${total == null ? '' : ' · ' + total.toFixed(1) + '/100'}`);
}
console.log('  Published runs remain the source of truth; no score is inferred for unscored runs.');
