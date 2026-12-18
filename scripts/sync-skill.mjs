#!/usr/bin/env node
/* Keep the Claude Code plugin's skill copy identical to the root skill files.
   Usage: node scripts/sync-skill.mjs [--check] */
import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const pluginSkills = path.join(root, 'plugins', 'frontend-design-lottery', 'skills', 'frontend-design-lottery');
const check = process.argv.includes('--check');
const sources = [
  'SKILL.md',
  ...fs.readdirSync(path.join(root, 'references')).filter((name) => name.endsWith('.md')).sort().map((name) => `references/${name}`),
  'scripts/check-static.mjs',
  'scripts/validate-data.mjs'
];
const targetSet = new Set(sources.map((rel) => path.join(pluginSkills, ...rel.split('/'))));
let changed = 0;
let problems = 0;

if (check) {
  for (const rel of sources) {
    const source = path.join(root, ...rel.split('/'));
    const target = path.join(pluginSkills, ...rel.split('/'));
    if (!fs.existsSync(target)) { console.error(`missing plugin copy: ${rel}`); problems += 1; continue; }
    if (!fs.readFileSync(source).equals(fs.readFileSync(target))) { console.error(`out of sync: ${rel}`); problems += 1; }
  }
  const walk = (dir) => {
    if (!fs.existsSync(dir)) return [];
    const out = [];
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) out.push(...walk(full));
      else out.push(full);
    }
    return out;
  };
  for (const file of walk(pluginSkills)) {
    if (!targetSet.has(file)) { console.error(`extra file in plugin skill: ${path.relative(root, file)}`); problems += 1; }
  }
  if (problems) process.exit(1);
  console.log(`✓ sync-skill: ${sources.length} files in sync`);
  process.exit(0);
}

for (const rel of sources) {
  const source = path.join(root, ...rel.split('/'));
  const target = path.join(pluginSkills, ...rel.split('/'));
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.copyFileSync(source, target);
  changed += 1;
}
console.log(`✓ sync-skill: copied ${changed} files into plugins/frontend-design-lottery/skills/frontend-design-lottery/`);
console.log('  Next: git diff --stat; commit root and plugin copies together.');
