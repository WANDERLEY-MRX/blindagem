#!/usr/bin/env node
'use strict';
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const checkOnly = process.argv.includes('--check');

function read(rel) {
  return fs.readFileSync(path.join(root, rel), 'utf8');
}
function countFiles(rel) {
  const dir = path.join(root, rel);
  if (!fs.existsSync(dir)) return 0;
  let total = 0;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) total += countFiles(path.join(rel, entry.name));
    else total += 1;
  }
  return total;
}

const skill = read('skills/blindagem/SKILL.md');
const versionMatch = skill.match(/version:\s*"([^"]+)"/);
if (!versionMatch) throw new Error('versão não encontrada em skills/blindagem/SKILL.md');
const version = versionMatch[1];
// Referências são prefixos numerados distintos (01–94); o prefixo 70 tem
// dois arquivos e não conta duas vezes no número público.
const refs = new Set(fs.readdirSync(path.join(root, 'skills/blindagem/references'))
  .map((name) => (name.match(/^(\d{2})-.*\.md$/) || [])[1])
  .filter(Boolean)).size;
const freshness = JSON.parse(read('skills/blindagem/references/freshness-matrix.json'));
const anchors = Array.isArray(freshness) ? freshness.length : (freshness.anchors || freshness.items || []).length;

const data = {
  name: 'blindagem',
  version,
  repository: 'WANDERLEY-MRX/blindagem',
  repositoryUrl: 'https://github.com/WANDERLEY-MRX/blindagem',
  landingUrl: 'https://wanderley-mrx.github.io/blindagem/',
  installCommand: 'npx skills add WANDERLEY-MRX/blindagem --skill blindagem',
  sources: 16,
  references: refs,
  gateSections: 26,
  benchmarkTargets: fs.readdirSync(path.join(root, 'skills/blindagem/benchmark/targets'), { withFileTypes: true }).filter((e) => e.isDirectory() && /^target-\d{2}-/.test(e.name)).length,
  freshnessAnchors: anchors,
  templates: countFiles('skills/blindagem/templates'),
  scripts: countFiles('skills/blindagem/scripts'),
  examples: countFiles('skills/blindagem/examples'),
  benchmarkFiles: countFiles('skills/blindagem/benchmark')
};

const outputs = new Map();
outputs.set('docs/site-data.js',
  `// Gerado por tools/sync-site.cjs. Não edite manualmente.\nwindow.BLINDAGEM_DATA = ${JSON.stringify(data, null, 2)};\n`);

const rootIndex = JSON.parse(read('index.json'));
rootIndex.version = version;
rootIndex.repository = data.repositoryUrl;
rootIndex.landing = data.landingUrl;
rootIndex.skills = [{ name: 'blindagem', path: 'skills/blindagem', entry: 'skills/blindagem/SKILL.md', version }];
outputs.set('index.json', `${JSON.stringify(rootIndex, null, 2)}\n`);

let readme = read('README.md');
readme = readme.replace(/vers%C3%A3o-[0-9]+\.[0-9]+\.[0-9]+/g, `vers%C3%A3o-${version}`);
readme = readme.replace(/badge\/vers%C3%A3o-[^\"\s]+/, `badge/vers%C3%A3o-${version}-0a1f44?style=for-the-badge`);
outputs.set('README.md', readme);

let citation = read('CITATION.cff');
citation = citation.replace(/^version:\s*".*"$/m, `version: "${version}"`);
// Data única da versão atual: a fonte é a primeira entrada do CHANGELOG.
const releaseEntry = read('CHANGELOG.md').match(/^## (\d+\.\d+\.\d+) \((\d{4}-\d{2}-\d{2})\)/m);
if (!releaseEntry || releaseEntry[1] !== version) {
  throw new Error(`CHANGELOG.md sem entrada atual da v${version} com data`);
}
citation = citation.replace(/^date-released:\s*".*"$/m, `date-released: "${releaseEntry[2]}"`);
outputs.set('CITATION.cff', citation);

const stale = [];
for (const [rel, content] of outputs) {
  const file = path.join(root, rel);
  const current = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : null;
  if (current !== content) {
    stale.push(rel);
    if (!checkOnly) fs.writeFileSync(file, content);
  }
}

if (checkOnly && stale.length) {
  console.error(`FAIL: sync-site — arquivos desatualizados: ${stale.join(', ')}`);
  console.error('Rode: node tools/sync-site.cjs');
  process.exit(1);
}
console.log(checkOnly
  ? `PASS: sync-site — landing, README, CITATION e index coerentes com a skill v${version}.`
  : `OK: sync-site — dados da skill v${version} sincronizados${stale.length ? ` (${stale.join(', ')})` : ''}.`);
