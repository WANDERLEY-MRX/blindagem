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
  for (let i = 1; i <= 94; i += 1) {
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

// Coerência de números atuais (trava da auditoria de 2026-12-27): superfície atual
// declara a versão da skill, 94 referências, gate de 26 seções e benchmark de
// 7 alvos. Changelog e linha histórica rotulada (desde/histórico/título de
// versão antiga) são a única exceção. Referências do método e alvos
// sintéticos do benchmark ficam fora: são conteúdo, não declaração atual.
const versionMatch = fs.existsSync(skillPath)
  ? fs.readFileSync(skillPath, 'utf8').match(/version:\s*"(\d+)\.(\d+)\.(\d+)"/)
  : null;
if (!versionMatch) {
  errors.push('versão atual não encontrada no frontmatter da skill');
} else {
  const current = versionMatch.slice(1).map(Number);
  const currentStr = current.join('.');
  const older = (a) => a[0] < current[0]
    || (a[0] === current[0] && (a[1] < current[1]
    || (a[1] === current[1] && a[2] < current[2])));
  const historical = /desde a v|desde v|históric|historico|introduzid|lançad[oa] na v|por exemplo v\d|^#{1,3}\s+v\d+\.\d+\.\d+|^#{1,3}\s+.*\(v\d+\.\d+\.\d+\)\s*$/i;
  const historicalScript = /\(v\d+\.\d+\)|gate v\d+\.\d+\b/i;
  const stalePatterns = [
    [/\b(88|89|90|91|92|93)\s+(?:numbered\s+)?(?:referências|referencias|references)\b/, 'contagem de referências velha'],
    [/\b01\s*[-–]\s*(?:88|89|90|91|92|93)\b/, 'intervalo de referências velho'],
    [/\b(?:21|22|23|24|25)\s+(?:seções|secoes|sections?)\b/, 'gate com número de seções velho'],
    [/\bgate de (?:21|22|23|24|25)\b/, 'gate com número de seções velho'],
    [/\b(?:21|22|23|24|25)-section\b/, 'gate com número de seções velho'],
    [/\b(?:5|6) alvos\b/, 'benchmark com número de alvos velho'],
    [/<b>(?:88|89|90|91|92|93)<\/b>\s*(?:referências|referencias|references)\b/, 'contador de referências velho em negrito'],
    [/<b>(?:21|22|23|24|25)<\/b>\s*(?:seções|secoes|sections?)\b/, 'contador de seções velho em negrito'],
    [/<b>15<\/b>\s*fontes\b/, 'contador de fontes velho em negrito'],
    [/\b15\s+(?:fontes|sources)\b/, 'contagem de fontes velha'],
    [/Refs\. 01[–-](?:5\d|6\d|7\d|8\d|9[0-3])\b(?!\s+e\s+59)/, 'faixa de referências parada no tempo'],
    [/refs 01-(?:5\d|6\d|7\d|8\d|9[0-3])\b(?!\s*,\s*59-94)/, 'faixa de referências parada no tempo (index)'],
    [/fontes 1[–-][0-9]\b(?!\s+e\s+8)/, 'faixa de fontes parada no tempo']
  ];
  const coherenceSkip = (rel) => rel === 'CHANGELOG.md'
    || rel === 'skills/blindagem/CHANGELOG.md'
    || (rel.startsWith('skills/blindagem/references/') && !/^skills\/blindagem\/references\/[^/]+\.md$/.test(rel))
    || rel.startsWith('skills/blindagem/benchmark/targets/')
    || rel.startsWith('skills/blindagem/benchmark/ground-truth/')
    || !/\.(md|txt|html|js|cjs|json|yml|yaml|svg|cff|css)$/.test(rel);
  for (const file of [...new Set(ownFiles)]) {
    const rel = path.relative(root, file).split(path.sep).join('/');
    if (coherenceSkip(rel)) continue;
    let text;
    try { text = fs.readFileSync(file, 'utf8'); } catch { continue; }
    const inScripts = rel.startsWith('skills/blindagem/scripts/');
    // Refs próprias do topo: proveniência histórica é legítima; só as
    // faixas/contagens paradas no tempo (stalePatterns) são cobradas.
    const soFaixas = /^skills\/blindagem\/references\/[^/]+\.md$/.test(rel);
    let secaoHistorica = false;
    text.split('\n').forEach((line, idx) => {
      const tituloVersao = line.match(/^#{1,3}\s+(?:Atualização\s+)?v(\d+)\.(\d+)\.(\d+)\b/);
      if (tituloVersao) secaoHistorica = older(tituloVersao.slice(1).map(Number));
      else if (/^#{1,3}\s/.test(line)) secaoHistorica = false;
      if (secaoHistorica) return;
      const declaraAtual = /\b(hoje|atual|atualmente|current|today)\b/i.test(line);
      if (!declaraAtual && historical.test(line)) return;
      if (!declaraAtual && inScripts && historicalScript.test(line)) return;
      // Igualdade, não só passado: número futuro também é incoerência.
      if (!soFaixas) {
      for (const m of line.matchAll(/\b(\d+)\s+(?:numbered\s+)?(?:referências|referencias|references)\b/g)) {
        if (Number(m[1]) !== 94) errors.push(`contagem de referências divergente (${m[1]}, atual 94) em ${rel}:${idx + 1}`);
      }
      for (const m of line.matchAll(/\b(\d+)\s+(?:seções|secoes|sections)\b/g)) {
        if (Number(m[1]) !== 26) errors.push(`gate com número de seções divergente (${m[1]}, atual 26) em ${rel}:${idx + 1}`);
      }
      for (const m of line.matchAll(/(?<!Fonte )\b(\d+)\s+(?:fontes|sources)\b/g)) {
        if (Number(m[1]) !== 16) errors.push(`número de fontes divergente (${m[1]}, atual 16) em ${rel}:${idx + 1}`);
      }
      for (const m of line.matchAll(/\b(\d+)\s+alvos\b/g)) {
        if (Number(m[1]) !== 7) errors.push(`benchmark com número de alvos divergente (${m[1]}, atual 7) em ${rel}:${idx + 1}`);
      }
      for (const m of line.matchAll(/\bv(\d+)\.(\d+)\.(\d+)\b/g)) {
        const v = [Number(m[1]), Number(m[2]), Number(m[3])];
        if (v.join('.') !== currentStr && !older(v)) {
          errors.push(`versão futura divergente (${m[0]}, atual ${currentStr}) em ${rel}:${idx + 1}`);
        }
      }
      }
      for (const [pattern, label] of stalePatterns) {
        if (pattern.test(line)) errors.push(`${label} em ${rel}:${idx + 1}`);
      }
      if (soFaixas) return;
      for (const m of line.matchAll(/\bv?6\.(\d+)\.(\d+)\b/g)) {
        if (older([6, Number(m[1]), Number(m[2])])) {
          errors.push(`versão anterior à atual (${m[0]}, atual ${currentStr}) em ${rel}:${idx + 1}`);
        }
      }
      for (const m of line.matchAll(/\bv6\.(\d+)\b(?!\.\d)/g)) {
        if (Number(m[1]) < current[1]) {
          errors.push(`versão anterior à atual (${m[0]}, atual ${currentStr}) em ${rel}:${idx + 1}`);
        }
      }
    });
  }
  // Superfícies-chave declaram a versão atual e os números atuais, sem
  // depender de JavaScript nem de leitura humana.
  const mustContain = [
    ['README.md', `alt="Versão ${currentStr}"`],
    ['README.en.md', `alt="Version ${currentStr}"`],
    ['docs/index.html', `"softwareVersion":"${currentStr}"`],
    ['docs/index.html', '<span data-references>94</span>'],
    ['assets/banner.svg', '94 referências'],
    ['docs/assets/banner.svg', '94 referências'],
    ['skills/blindagem/templates/estado-auditoria.json', `"versaoSkill":"${currentStr}"`],
    ['skills/blindagem/benchmark/behavior-cases.json', `"version": "${currentStr}"`],
    ['skills/blindagem/benchmark/trigger-cases.json', `"version": "${currentStr}"`],
    ['llms.txt', `Versão atual: v${currentStr}`],
    ['llms-full.txt', `v${currentStr}`],
    ['docs/llms-full.txt', `v${currentStr}`],
    ['README.md', 'sem segurança seletiva'],
    ['docs/index.html', 'sem segurança seletiva'],
    ['docs/llms.txt', `Versão atual: v${currentStr}`],
    ['SECURITY.md', 'https://github.com/WANDERLEY-MRX/blindagem/security/advisories/new'],
    ['.github/ISSUE_TEMPLATE/config.yml', 'blank_issues_enabled: false']
  ];
  for (const [rel, needle] of mustContain) {
    const file = path.join(root, rel);
    if (!fs.existsSync(file) || !fs.readFileSync(file, 'utf8').includes(needle)) {
      errors.push(`superfície atual sem "${needle}" em ${rel}`);
    }
  }
  for (const rel of ['skills/blindagem/templates/checklist-uso-total.md',
    'skills/blindagem/templates/README.md',
    'skills/blindagem/benchmark/README.md']) {
    const first = fs.readFileSync(path.join(root, rel), 'utf8').split('\n')[0];
    if (!first.includes(`v${currentStr}`)) {
      errors.push(`título sem a versão atual v${currentStr} em ${rel}`);
    }
  }
  // Trava v6.9.0 (nada morto): número gerado do site-data igual ao
  // declarado; arquivo .md de raiz citado por outro arquivo ou na lista
  // de convenção declarada.
  const siteData = fs.readFileSync(path.join(root, 'docs/site-data.js'), 'utf8');
  const sd = (campo) => { const m = siteData.match(new RegExp(`"${campo}":\\s*"?([^",}]+)"?`)); return m && m[1]; };
  if (sd('version') !== currentStr) errors.push(`site-data version divergente (${sd('version')}, atual ${currentStr})`);
  if (sd('sources') !== '16') errors.push(`site-data sources divergente (${sd('sources')}, atual 16)`);
  if (sd('references') !== '94') errors.push(`site-data references divergente (${sd('references')}, atual 94)`);
  if (sd('gateSections') !== '26') errors.push(`site-data gateSections divergente (${sd('gateSections')}, atual 26)`);
  if (sd('benchmarkTargets') !== '7') errors.push(`site-data benchmarkTargets divergente (${sd('benchmarkTargets')}, atual 7)`);
  const convencaoRaiz = new Set(['README.md', 'README.en.md', 'CHANGELOG.md', 'LICENSE.md',
    'SECURITY.md', 'CONTRIBUTING.md', 'CODE_OF_CONDUCT.md', 'SUPPORT.md', 'AGENTS.md']);
  const textosProprios = ownFiles.filter((f) => /\.(md|txt|html|js|cjs|json|yml|yaml)$/.test(f))
    .map((f) => [path.basename(f), fs.readFileSync(f, 'utf8')]);
  for (const entry of fs.readdirSync(root, { withFileTypes: true })) {
    if (!entry.isFile() || !entry.name.endsWith('.md') || convencaoRaiz.has(entry.name)) continue;
    const citado = textosProprios.some(([nome, texto]) => nome !== entry.name && texto.includes(entry.name));
    if (!citado) errors.push(`arquivo de raiz órfão, sem citação nem convenção declarada: ${entry.name}`);
  }

  const security = fs.readFileSync(path.join(root, 'SECURITY.md'), 'utf8');
  if (/se estiver habilitado/i.test(security)) {
    errors.push('SECURITY.md com canal privado condicional ("se estiver habilitado")');
  }

  // Trava da auditoria de 2026-12-28, achado 1 (INV-01): asset publicado
  // nunca é substituído sob a mesma tag. Workflow com --clobber ou upload
  // para release existente reprova; correção sai em tag nova.
  const workflowsDir = path.join(root, '.github/workflows');
  for (const name of fs.readdirSync(workflowsDir).filter((n) => /\.ya?ml$/.test(n))) {
    const text = fs.readFileSync(path.join(workflowsDir, name), 'utf8');
    if (text.includes('--clobber')) {
      errors.push(`workflow ${name} com --clobber: release publicada é imutável (INV-01), correção sai em tag nova`);
    }
    if (/gh release upload/.test(text)) {
      errors.push(`workflow ${name} com "gh release upload": asset de release existente não é substituído (INV-01)`);
    }
  }

  // Trava da auditoria de 2026-12-28, achado 2: template de CI da skill no
  // mesmo padrão dos workflows do repo (Node 22, persist-credentials: false
  // em todo checkout, timeout-minutes em todo job, Actions pinadas por SHA).
  const template = fs.readFileSync(
    path.join(root, 'skills/blindagem/templates/github-actions-security.yml'), 'utf8');
  if (!/node-version:\s*"?22"?/.test(template) || /node-version:\s*"?20"?/.test(template)) {
    errors.push('template de CI sem Node 22 (ou com Node 20 sem suporte)');
  }
  const checkouts = (template.match(/uses:\s*actions\/checkout@/g) || []).length;
  const persists = (template.match(/persist-credentials:\s*false/g) || []).length;
  if (checkouts === 0 || persists < checkouts) {
    errors.push(`template de CI com checkout sem persist-credentials: false (${persists}/${checkouts})`);
  }
  const jobs = (template.match(/^ {2}[a-z][a-z-]*:\n {4}runs-on:/gm) || []).length;
  const timeouts = (template.match(/timeout-minutes:\s*\d+/g) || []).length;
  if (jobs === 0 || timeouts < jobs) {
    errors.push(`template de CI com job sem timeout-minutes (${timeouts}/${jobs})`);
  }
  for (const m of template.matchAll(/uses:\s*([^\s#]+)/g)) {
    if (!/@[0-9a-f]{40}$/.test(m[1])) {
      errors.push(`template de CI com Action sem pin por SHA: ${m[1]}`);
    }
  }

  // Trava da auditoria de 2026-12-28, achado 3: data única da versão atual.
  // A fonte é a primeira entrada do CHANGELOG da raiz; rodapé, JSON-LD, guia,
  // sitemap e CITATION declaram essa mesma data, sem divergência silenciosa.
  const changelog = fs.readFileSync(path.join(root, 'CHANGELOG.md'), 'utf8');
  const releaseEntry = changelog.match(/^## (\d+\.\d+\.\d+) \((\d{4}-\d{2}-\d{2})\)/m);
  if (!releaseEntry) {
    errors.push('CHANGELOG.md sem entrada atual "## X.Y.Z (AAAA-MM-DD)"');
  } else {
    if (releaseEntry[1] !== currentStr) {
      errors.push(`CHANGELOG.md atual ${releaseEntry[1]} diverge da skill ${currentStr}`);
    }
    const releaseDate = releaseEntry[2];
    const [year, month, day] = releaseDate.split('-');
    const dateSurfaces = [
      ['docs/index.html', `"dateModified":"${releaseDate}"`],
      ['docs/index.html', `<time datetime="${releaseDate}">${day}/${month}/${year}</time>`],
      ['docs/guia-auditoria-seguranca-ia.html', `"dateModified":"${releaseDate}"`],
      ['docs/guia-auditoria-seguranca-ia.html', `<time datetime="${releaseDate}">${day}/${month}/${year}</time>`],
      ['CITATION.cff', `date-released: "${releaseDate}"`]
    ];
    for (const [rel, needle] of dateSurfaces) {
      const file = path.join(root, rel);
      if (!fs.existsSync(file) || !fs.readFileSync(file, 'utf8').includes(needle)) {
        errors.push(`data da versão atual (${releaseDate}) ausente ou divergente em ${rel}: esperado "${needle}"`);
      }
    }
    const sitemap = fs.readFileSync(path.join(root, 'docs/sitemap.xml'), 'utf8');
    for (const m of sitemap.matchAll(/<lastmod>([^<]+)<\/lastmod>/g)) {
      if (m[1] !== releaseDate) {
        errors.push(`sitemap lastmod ${m[1]} diverge da data da versão atual ${releaseDate}`);
      }
    }
  }
}

if (errors.length) {
  console.error('FAIL: validate-repo');
  for (const error of errors) console.error(`- ${error}`);
  process.exit(1);
}
console.log('PASS: validate-repo — estrutura, frontmatter, 94 referências, JSON, links, higiene pública e coerência de números atuais conferidos.');
