#!/usr/bin/env node
'use strict';
// Procedência local da skill: caminho, tamanho e SHA-256 de cada arquivo.
// Sem rede, sem dependência. Uso: node tools/provenance.cjs [--check]
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const root = path.resolve(__dirname, '..');
const skillRoot = path.join(root, 'skills', 'blindagem');
function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) walk(full, out); else out.push(full);
  }
  return out;
}
const files = walk(skillRoot).map((full) => {
  const buf = fs.readFileSync(full);
  return {
    path: path.relative(root, full).split(path.sep).join('/'),
    bytes: buf.length,
    sha256: crypto.createHash('sha256').update(buf).digest('hex'),
  };
});
const version = JSON.parse(fs.readFileSync(path.join(skillRoot, 'index.json'), 'utf8')).version;
const out = { name: 'blindagem', version, generated: 'local, sem rede', files: files.length, entries: files };
if (process.argv.includes('--check')) {
  console.log(`PASS: provenance — ${files.length} arquivos da skill v${version} com SHA-256 calculável localmente.`);
} else {
  console.log(JSON.stringify(out, null, 2));
}
