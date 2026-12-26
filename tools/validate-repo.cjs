#!/usr/bin/env node
'use strict';
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const errors = [];
const required = [
  'README.md','README.en.md','SECURITY.md','CONTRIBUTING.md','CODE_OF_CONDUCT.md',
  'SUPPORT.md','CHANGELOG.md','LICENSE.md','NOTICE.md','CITATION.cff','index.json',
  'assets/banner.svg','docs/index.html','docs/styles.css','docs/app.js','docs/site-data.js','docs/assets/banner.svg','docs/assets/favicon.svg','AGENTS.md','tools/sync-site.cjs','.github/workflows/release.yml','docs/INSTALLATION.md','GOVERNANCE.md','docs/PROMESSAS-E-PROVAS.md','.github/CODEOWNERS','docs/USAGE.md','docs/ARCHITECTURE.md',
  'docs/SOURCES-AND-LICENSES.md','docs/VALIDATION.md','skills/blindagem/SKILL.md',
  'skills/blindagem/README.md','skills/blindagem/CHANGELOG.md','skills/blindagem/index.json'
];
for (const rel of required) {
  if (!fs.existsSync(path.join(root, rel))) errors.push(`arquivo obrigatório ausente: ${rel}`);
}

const skillPath = path.join(root, 'skills/blindagem/SKILL.md');
if (fs.existsSync(skillPath)) {
  const skill = fs.readFileSync(skillPath, 'utf8');
  if (!/^---\n[\s\S]*?\n---/.test(skill)) errors.push('SKILL.md sem frontmatter YAML');
  if (!/^name:\s*blindagem\s*$/m.test(skill)) errors.push('SKILL.md sem name: blindagem');
  if (!/version:\s*"\d+\.\d+\.\d+"/.test(skill)) errors.push('SKILL.md sem versão semântica no frontmatter');
}

const refsDir = path.join(root, 'skills/blindagem/references');
if (fs.existsSync(refsDir)) {
  const refs = fs.readdirSync(refsDir).filter((name) => /^\d{2}-.*\.md$/.test(name));
  const numbers = new Set(refs.map((name) => Number(name.slice(0, 2))));
  for (let i = 1; i <= 89; i += 1) {
    if (!numbers.has(i)) errors.push(`referência numerada ausente: ${String(i).padStart(2, '0')}`);
  }
}

for (const rel of ['index.json', 'skills/blindagem/index.json', 'skills/blindagem/retrieval-manifest.json']) {
  try { JSON.parse(fs.readFileSync(path.join(root, rel), 'utf8')); }
  catch (error) { errors.push(`JSON inválido em ${rel}: ${error.message}`); }
}

function walk(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, out);
    else out.push(full);
  }
  return out;
}

const ownRoots = ['', 'docs', 'tools', '.github'];
const ownFiles = [];
for (const rel of ownRoots) {
  const dir = path.join(root, rel);
  if (!fs.existsSync(dir)) continue;
  if (rel === '') {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (entry.isFile()) ownFiles.push(path.join(dir, entry.name));
    }
  } else ownFiles.push(...walk(dir));
}
// Material próprio da skill e originais vendorizados, varridos separadamente:
// vendorizado também é público, então caminho local e segredo real reprovam lá
// também. A diferença é a allowlist de exemplos/fixtures documentada abaixo.
const skillRoot = path.join(root, 'skills/blindagem');
const vendoredFiles = [];
for (const file of walk(skillRoot)) {
  const rel = path.relative(root, file).split(path.sep).join('/');
  if (rel.includes('/cloudflare-originais/') || rel.includes('/trailofbits-originais/') || rel.includes('/seguranca-github-originais/')) vendoredFiles.push(file);
  else ownFiles.push(file);
}

const forbidden = [
  [/\/home\/hatch\b/, 'caminho local do ambiente'],
  [/~\/workspace\//, 'caminho local do workspace'],
  [/\bLouco Burguer\b|\bBarros Cell\b|\bPizzaria Farrancho\b|\bDiário Wanderley\b/, 'nome de projeto pessoal'],
  [/gh[pousr]_[A-Za-z0-9_]{20,}/, 'possível token do GitHub'],
  [/AKIA(?!IOSFODNN7EXAMPLE)[0-9A-Z]{16}/, 'possível chave AWS'],
  [/-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/, 'possível chave privada']
];
for (const file of [...new Set(ownFiles)]) {
  let text;
  try { text = fs.readFileSync(file, 'utf8'); } catch { continue; }
  const rel = path.relative(root, file).split(path.sep).join('/');
  for (const [pattern, label] of forbidden) {
    if (pattern.test(text)) errors.push(`${label} em ${rel}`);
  }
}

// Vendorizados: mesma varredura, linha a linha. Allowlist só para exemplo,
// fixture ou padrão de detecção legítimo de terceiro: linha que se declara
// exemplo/teste/redigida, arquivo de teste, ou o exemplo oficial da AWS.
// Caminho local do nosso ambiente nunca entra na allowlist.
const vendoredAllow = /example|exemplo|fixture|redacted|placeholder|dummy|sample|fake|AKIAIOSFODNN7EXAMPLE/i;
// Padrão de detecção de terceiro (regex/tabela de scanner), PEM truncada com
// reticências e chave sintética sequencial não são segredo vazado.
const detectionPattern = /SEV_|r"-----BEGIN|\|.*-----BEGIN|-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----\.\.\.|AKIA1234567890/;
// Documento de verificação LocalStack do BugHunter usa credencial sintética
// do emulador local (segredo "abcd1234..."), publicada pelo próprio upstream.
const syntheticDocs = ['claude-bughunter/docs/verification/phase2j-cloud-localstack.md'];
for (const file of vendoredFiles) {
  let text;
  try { text = fs.readFileSync(file, 'utf8'); } catch { continue; }
  const rel = path.relative(root, file).split(path.sep).join('/');
  const isTest = /(^|\/)(tests?|__tests__|fixtures?|examples?)(\/|$)/.test(rel) || /test_[^/]*$|[^/]*\.test\.[^/]*$/.test(rel);
  for (const [pattern, label] of forbidden) {
    for (const line of text.split('\n')) {
      if (!pattern.test(line)) continue;
      const localPath = label.startsWith('caminho local');
      if (!localPath && (isTest || vendoredAllow.test(line) || detectionPattern.test(line) || syntheticDocs.some((doc) => rel.endsWith(doc)))) continue;
      errors.push(`${label} em vendorizado ${rel}`);
      break;
    }
  }
}

// Links relativos da documentação pública.
for (const file of ownFiles.filter((name) => name.endsWith('.md'))) {
  const rel = path.relative(root, file).split(path.sep).join('/');
  if (rel.startsWith('skills/blindagem/')) continue;
  const text = fs.readFileSync(file, 'utf8');
  for (const match of text.matchAll(/\[[^\]]*\]\(([^)]+)\)/g)) {
    const target = match[1].trim().replace(/^<|>$/g, '');
    if (/^(https?:|mailto:|#)/.test(target)) continue;
    const clean = decodeURIComponent(target.split('#')[0]);
    if (!clean) continue;
    const resolved = path.resolve(path.dirname(file), clean);
    if (!fs.existsSync(resolved)) errors.push(`link relativo quebrado em ${rel}: ${target}`);
  }
}

if (errors.length) {
  console.error('FAIL: validate-repo');
  for (const error of errors) console.error(`- ${error}`);
  process.exit(1);
}
console.log('PASS: validate-repo — estrutura, frontmatter, 89 referências, JSON, links e higiene pública conferidos.');
