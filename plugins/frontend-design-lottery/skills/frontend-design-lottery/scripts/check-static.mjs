#!/usr/bin/env node
/* Frontend Design Lottery — zero-dependency static triage.
   Usage: node scripts/check-static.mjs [root]
   This is a fast structural lint, not a substitute for browser QA. */
import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';

const root = path.resolve(process.argv[2] || process.cwd());
const skipDirs = new Set(['.git', 'node_modules', '_site', '.next', 'dist']);
const skipFiles = new Set(['.DS_Store']);
const errors = [];
const stats = { html: 0, css: 0, localRefs: 0, anchorRefs: 0, ids: 0 };

function walk(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (skipFiles.has(entry.name) || skipDirs.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, out);
    else if (entry.isFile()) out.push(full);
  }
  return out;
}

function rel(file) { return path.relative(root, file).split(path.sep).join('/'); }
function stripComments(source) { return source.replace(/<!--[\s\S]*?-->/g, ''); }
function decodeEntities(value) {
  return value.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');
}
function isExternal(value) { return /^(?:https?:|mailto:|tel:|data:|blob:)/i.test(value); }

function localTarget(raw, fromFile) {
  let value = decodeEntities(raw.trim());
  if (!value || value.startsWith('{{') || value.includes('${')) return null;
  value = value.split('#')[0].split('?')[0];
  if (!value) return null;
  if (value.startsWith('/')) return { display: value, file: path.join(root, value) };
  return { display: value, file: path.resolve(path.dirname(fromFile), decodeURIComponent(value)) };
}

function existsTarget(file, raw) {
  try {
    const stat = fs.statSync(file);
    if (stat.isDirectory()) return fs.existsSync(path.join(file, 'index.html'));
    return true;
  } catch {
    errors.push(`${rel(currentFile)}: missing local target "${raw}" → ${rel(file)}`);
    return false;
  }
}

/* Prefer the site allow-list when a deploy manifest exists. This keeps the
   check scoped to the site when the repo is mirrored inside a larger workspace. */
function collectFiles() {
  const manifestPath = path.join(root, 'deploy.json');
  if (fs.existsSync(manifestPath)) {
    try {
      const include = JSON.parse(fs.readFileSync(manifestPath, 'utf8')).include;
      if (Array.isArray(include) && include.length) {
        const out = [];
        for (const item of include) {
          const full = path.resolve(root, item);
          if (!fs.existsSync(full)) continue;
          if (fs.statSync(full).isDirectory()) walk(full, out);
          else if (fs.statSync(full).isFile()) out.push(full);
        }
        if (out.length) return Array.from(new Set(out));
      }
    } catch (error) {
      errors.push(`deploy.json: could not read include list (${error.message})`);
    }
  }
  return walk(root);
}

const files = collectFiles();
const htmlFiles = files.filter((file) => file.endsWith('.html'));
const cssFiles = files.filter((file) => file.endsWith('.css'));
let currentFile = '';

/* --------------------------------------------------------------------------
   HTML: tags, source refs, anchors, IDs, leftover template markers
   -------------------------------------------------------------------------- */
for (const file of htmlFiles) {
  currentFile = file;
  stats.html += 1;
  const raw = fs.readFileSync(file, 'utf8');
  const html = stripComments(raw);

  if (/lorem ipsum|@@NEXT@@|\bTODO\b|\bFIXME\b/.test(html)) {
    errors.push(`${rel(file)}: unfinished copy / template marker found`);
  }

  const ids = new Set();
  for (const match of html.matchAll(/\bid\s*=\s*(["'])(.*?)\1/g)) {
    const id = match[2];
    if (ids.has(id)) errors.push(`${rel(file)}: duplicate id "${id}"`);
    ids.add(id);
  }
  stats.ids += ids.size;

  // A tolerant tag scanner: quoted attribute values may contain > without ending the tag.
  const tagPattern = /<([a-zA-Z][\w:-]*)((?:"[^"]*"|'[^']*'|[^'">])*)>/g;
  for (const tag of html.matchAll(tagPattern)) {
    const name = tag[1].toLowerCase();
    const attrs = tag[2];
    const attrPattern = /\b(?:href|src|poster)\s*=\s*(["'])(.*?)\1/gis;
    for (const attr of attrs.matchAll(attrPattern)) {
      const rawValue = attr[2].trim();
      if (!rawValue) {
        errors.push(`${rel(file)}: empty ${name} URL`);
        continue;
      }
      if (/^javascript:/i.test(rawValue)) {
        errors.push(`${rel(file)}: javascript: URL is not allowed`);
        continue;
      }
      if (isExternal(rawValue)) continue;

      if (rawValue.startsWith('#')) {
        stats.anchorRefs += 1;
        const id = decodeURIComponent(rawValue.slice(1));
        if (!id) errors.push(`${rel(file)}: dead link href="#"`);
        else if (!ids.has(id)) errors.push(`${rel(file)}: dead same-page anchor "${rawValue}"`);
        continue;
      }

      const target = localTarget(rawValue, file);
      if (!target) continue;
      stats.localRefs += 1;
      existsTarget(target.file, rawValue);
    }
  }
}

/* --------------------------------------------------------------------------
   CSS: local url(...) references
   -------------------------------------------------------------------------- */
for (const file of cssFiles) {
  currentFile = file;
  stats.css += 1;
  const css = fs.readFileSync(file, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  for (const match of css.matchAll(/url\(\s*(["']?)(.*?)\1\s*\)/g)) {
    const value = decodeEntities(match[2].trim());
    if (!value || value.startsWith('#') || isExternal(value)) continue;
    stats.localRefs += 1;
    const target = localTarget(value, file);
    if (target) existsTarget(target.file, value);
  }
}

if (!htmlFiles.length) errors.push('No HTML files found at ' + root);
if (errors.length) {
  console.error(`\n✗ check-static: ${errors.length} problem(s)\n`);
  for (const error of errors) console.error('  · ' + error);
  process.exit(1);
}
console.log(`✓ check-static: ${stats.html} HTML, ${stats.css} CSS, ${stats.ids} IDs, ${stats.localRefs} local refs, ${stats.anchorRefs} same-page anchors — all clean.`);
