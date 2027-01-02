#!/usr/bin/env node
// check-skill.cjs — regressão da própria skill blindagem (v6.9.0).
// Uso: node scripts/check-skill.cjs
// Confere consistência interna ANTES de publicar uma versão:
//  1. versão igual em SKILL.md (frontmatter), index.json, retrieval-manifest.json e CHANGELOG.md (primeira entrada ##);
//  2. as Refs. 01–94 existem no disco (94 ou 95 arquivos, prefixo 70 pode vir duplicado) e todas estão no index.json;
//  3. contagem de arquivos em references/cloudflare-originais/ bate com o declarado no SKILL.md;
//  4. licenças, NOTICE, índice e MANIFEST das Fontes 5–13 (originais MIT/Apache das Fontes 8–11 e 13 incluídos) e declaração das Fontes 8–16 (Refs. 59–65, 70–72, 74–85, 93–94) existem e o manifesto bate arquivo a arquivo;
//  5. o gate traz os 9 itens da Fonte 8, os 10 domínios da Fonte 9 (F9-01 a F9-10), Fonte 10 (F10-01 a F10-06), Fonte 11 (F11-01 a F11-04), Fonte 12 (F12-01 a F12-30), Fonte 13 (F13-01 a F13-08), Fonte 14 (F14-01 a F14-11), Fonte 15 (F15-01 a F15-18), Fonte 16 (F16-01 a F16-18, seção 26), a seção 20 (prova, frescor e selo), a seção 21 (prova lógica, PL-01 a PL-10), a seção 22 (padrões públicos, PA-01 a PA-10) a seção 23 (reteste, RT-01 a RT-08) a seção 24 (prova Burp, BP-01 a BP-12) e a seção 25 (arquitetura avançada, AR-01 a AR-12);
//  6. index.json cobre todos os arquivos de templates/, scripts/ e benchmark/, e os artefatos da camada de prova existem;
//  7. os 2 validadores Cloudflare PASS sobre os templates; retrieval, freshness e trigger PASS; as suítes de teste internas PASS (freshness, retrieval, lifecycle, seal, gate, invariants, trigger, benchmark); orçamento do SKILL.md (menos de 5.000 tokens estimados, menos de 500 linhas, description até 1024 caracteres).
// Limite declarado: isto prova consistência, formato e testes da skill — não prova que uma
// auditoria feita com ela foi bem feita, nem que qualquer projeto está seguro.
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { spawnSync } = require('child_process');

const root = path.join(__dirname, '..');
const errors = [];
const ok = [];
function read(rel) { return fs.readFileSync(path.join(root, rel), 'utf8'); }

function listarArquivos(dirAbs, base = dirAbs) {
  const saida = [];
  if (!fs.existsSync(dirAbs)) return saida;
  for (const entrada of fs.readdirSync(dirAbs, { withFileTypes: true })) {
    const abs = path.join(dirAbs, entrada.name);
    if (entrada.isDirectory()) saida.push(...listarArquivos(abs, base));
    else if (entrada.isFile()) saida.push(path.relative(base, abs).split(path.sep).join('/'));
  }
  return saida;
}


function checarManifestoCf() {
  const dirAbs = path.join(root, 'references', 'cloudflare-originais');
  const manifesto = path.join(dirAbs, 'MANIFEST.sha256');
  if (!fs.existsSync(manifesto)) { errors.push('Fonte 1: MANIFEST.sha256 ausente'); return; }
  const listados = new Map();
  for (const linha of fs.readFileSync(manifesto, 'utf8').split(/\r?\n/).filter(Boolean)) {
    const m = linha.match(/^([0-9a-f]{64})\s{2}(.+)$/);
    if (!m) { errors.push('Fonte 1: linha inválida no MANIFEST.sha256'); continue; }
    listados.set(m[2], m[1]);
  }
  for (const [rel, hash] of listados) {
    const abs = path.join(dirAbs, rel);
    if (!fs.existsSync(abs)) { errors.push(`Fonte 1: arquivo do manifesto não existe: ${rel}`); continue; }
    if (crypto.createHash('sha256').update(fs.readFileSync(abs)).digest('hex') !== hash) errors.push(`Fonte 1: hash divergente: ${rel}`);
  }
  for (const rel of listarArquivos(dirAbs)) {
    if (rel !== 'MANIFEST.sha256' && !listados.has(rel)) errors.push(`Fonte 1: arquivo fora do manifesto: ${rel}`);
  }
  if (!errors.some(e => e.startsWith('Fonte 1:'))) ok.push(`Fonte 1: manifesto com ${listados.size} hashes conferidos`);
}

function rodarNode(rel, args) {
  const r = spawnSync(process.execPath, [path.join(root, rel), ...args], { encoding: 'utf8' });
  return { status: r.status, saida: `${r.stdout || ''}${r.stderr || ''}` };
}

// 1. Versão consistente
const skill = read('SKILL.md');
const mSkill = skill.match(/version:\s*"(\d+\.\d+\.\d+)"/);
const index = JSON.parse(read('index.json'));
const retrieval = JSON.parse(read('retrieval-manifest.json'));
const changelog = read('CHANGELOG.md');
const mChange = changelog.match(/^## (\d+\.\d+\.\d+)/m);
if (!mSkill) errors.push('SKILL.md: version não encontrada no frontmatter');
if (!mChange) errors.push('CHANGELOG.md: nenhuma entrada ## X.Y.Z encontrada');
if (mSkill && index.version !== mSkill[1]) errors.push(`versão divergente: SKILL.md=${mSkill[1]} index.json=${index.version}`);
if (mSkill && retrieval.version !== mSkill[1]) errors.push(`versão divergente: SKILL.md=${mSkill[1]} retrieval-manifest.json=${retrieval.version}`);
if (mSkill && mChange && mChange[1] !== mSkill[1]) errors.push(`versão divergente: SKILL.md=${mSkill[1]} CHANGELOG=${mChange[1]}`);
if (errors.length === 0) ok.push(`versão consistente: ${mSkill[1]} (SKILL.md = index.json = retrieval-manifest.json = CHANGELOG.md)`);

// 2. Refs no disco × index.json (01–94, prefixos distintos; o prefixo 70 pode ter dois arquivos)
const refFiles = fs.readdirSync(path.join(root, 'references')).filter(f => /^\d+-.*\.md$/.test(f)).sort();
const indexed = new Set((index.references || []).map(r => path.basename(r.file)));
for (const f of refFiles) if (!indexed.has(f)) errors.push(`referência fora do index.json: references/${f}`);
for (const f of indexed) if (f.endsWith('.md') && !refFiles.includes(f)) errors.push(`index.json aponta referência inexistente: ${f}`);
const prefixos = new Set(refFiles.map(f => f.slice(0, 2)));
for (let n = 1; n <= 94; n++) {
  const p = String(n).padStart(2, '0');
  if (!prefixos.has(p)) errors.push(`referência numerada ausente: references/${p}-*.md`);
}
if (prefixos.size !== 94) errors.push(`esperados 94 prefixos distintos de referência (01–94), encontrados ${prefixos.size}`);
if (refFiles.length < 94 || refFiles.length > 95) errors.push(`esperados 94 ou 95 arquivos numerados (01–94, prefixo 70 pode vir duplicado), encontrados ${refFiles.length}`);
if (!errors.some(e => e.includes('index.json') || e.includes('referência'))) ok.push(`referências consistentes: ${refFiles.length} arquivos numerados, prefixos 01–94${refFiles.length === 95 ? ' (70 duplicado)' : ''}, todos no index.json`);

// 3. Contagem Cloudflare
const cfCount = listarArquivos(path.join(root, 'references', 'cloudflare-originais')).filter(f => f !== 'MANIFEST.sha256').length;
if (!skill.includes(`${cfCount} arquivos`)) errors.push(`contagem Cloudflare divergente: disco=${cfCount}, SKILL.md não declara "${cfCount} arquivos"`);
else ok.push(`originais Cloudflare: ${cfCount} arquivos, contagem bate com o SKILL.md`);
checarManifestoCf();

// 4. Fontes 5–13: atribuição, licenças e integridade dos manifestos
function checarManifesto(relDir, nome) {
  const dirAbs = path.join(root, relDir);
  for (const obrigatorio of ['NOTICE.md', 'INDICE-ORIGINAIS.md', 'MANIFEST.sha256']) {
    if (!fs.existsSync(path.join(dirAbs, obrigatorio))) errors.push(`${nome}: ${relDir}/${obrigatorio} ausente`);
  }
  const manifesto = path.join(dirAbs, 'MANIFEST.sha256');
  if (!fs.existsSync(manifesto)) return;
  const linhas = fs.readFileSync(manifesto, 'utf8').split(/\r?\n/).filter(Boolean);
  const listados = new Map();
  for (const linha of linhas) {
    const m = linha.match(/^([0-9a-f]{64})\s{2}(.+)$/);
    if (!m) { errors.push(`${nome}: linha inválida no MANIFEST.sha256: "${linha.slice(0, 80)}"`); continue; }
    listados.set(m[2], m[1]);
  }
  for (const [rel, hash] of listados) {
    const abs = path.join(dirAbs, rel);
    if (!fs.existsSync(abs)) { errors.push(`${nome}: arquivo listado no manifesto não existe: ${rel}`); continue; }
    const real = crypto.createHash('sha256').update(fs.readFileSync(abs)).digest('hex');
    if (real !== hash) errors.push(`${nome}: hash divergente: ${rel}`);
  }
  for (const rel of listarArquivos(dirAbs)) {
    if (rel === 'MANIFEST.sha256') continue;
    if (!listados.has(rel)) errors.push(`${nome}: arquivo fora do manifesto: ${rel}`);
  }
  if (!errors.some(e => e.startsWith(nome))) ok.push(`${nome}: ${linhas.length} arquivos com hash SHA-256 conferido`);
}

checarManifesto('references/trailofbits-originais', 'Fonte 5 (Trail of Bits)');
if (!fs.existsSync(path.join(root, 'references/trailofbits-originais/LICENSE-CC-BY-SA-4.0.txt'))) {
  errors.push('Fonte 5: LICENSE-CC-BY-SA-4.0.txt ausente');
}
if (fs.existsSync(path.join(root, 'references/trailofbits-originais/AGENTS.md'))) {
  errors.push('Fonte 5: AGENTS.md não renomeado para AGENTS-original.md (seria auto-carregado)');
}
if (fs.existsSync(path.join(root, 'references/trailofbits-originais/CLAUDE.md'))) {
  errors.push('Fonte 5: CLAUDE.md não renomeado para CLAUDE-original.md (seria auto-carregado)');
}
checarManifesto('references/seguranca-github-originais', 'Fontes 6–13');
for (const licenca of [
  'getsentry-skills/LICENSE',
  'claude-code-security-review/LICENSE',
  'vibe-security-skill/LICENSE',
  'secfoo/LICENSE',
  'anthropic-cybersecurity-skills/LICENSE',
  'snyk-studio-recipes/LICENSE',
  'secskills/LICENSE',
  'claude-code-owasp/LICENSE',
  'awesome-offensive-security-skills/LICENSE',
  'claude-bughunter/LICENSE',
  'claude-bughunter/LICENSE-CONTENT',
  'supabase-agent-skills/LICENSE',
  'audit-code-quality/LICENSE',
]) {
  if (!fs.existsSync(path.join(root, 'references/seguranca-github-originais', licenca))) {
    errors.push(`Fontes 6–13: licença ausente: ${licenca}`);
  }
}
if (fs.existsSync(path.join(root, 'references/seguranca-github-originais/AGENTS.md'))) {
  errors.push('Fontes 6–13: AGENTS.md na raiz da pasta vendorizada (seria auto-carregado)');
}
if (fs.existsSync(path.join(root, 'references/seguranca-github-originais/CLAUDE.md'))) {
  errors.push('Fontes 6–13: CLAUDE.md na raiz da pasta vendorizada (seria auto-carregado)');
}
// Fonte 8 vendorizada (v4.1.1 + atualização de 11 arquivos OWASP na v5.0.0): contagens exatas MIT/Apache
for (const [pasta, esperado] of [['snyk-studio-recipes', 4], ['secskills', 111], ['claude-code-owasp', 11]]) {
  const dir = path.join(root, 'references/seguranca-github-originais', pasta);
  const n = fs.existsSync(dir) ? listarArquivos(dir).length : 0;
  if (n !== esperado) errors.push(`Fonte 8: ${pasta}/ com ${n} arquivos, esperado ${esperado}`);
}
if (!errors.some(e => e.startsWith('Fonte 8:'))) ok.push('Fonte 8 originais vendorizados: snyk-studio-recipes 4, secskills 111, claude-code-owasp 11 arquivos');
for (let n = 1; n <= 16; n++) { const fonte = `Fonte ${n}`;
  if (!skill.includes(fonte)) errors.push(`SKILL.md não declara a ${fonte}`);
}
// Fonte 8: gate com os 9 itens e nenhum arquivo solto de detalhe na raiz da skill
const gate = read('templates/checklist-uso-total.md');
for (let item = 1; item <= 9; item++) {
  if (!gate.includes(`Item #${item}`)) errors.push(`gate sem o item #${item} da Fonte 8`);
}
if (!errors.some(e => e.includes('Fonte 8'))) ok.push('Fonte 8 declarada no SKILL.md e os 9 itens presentes no gate');
// Fonte 9 vendorizada completa (desde a v5.1.0): 578 arquivos, 191 skills, licença Apache-2.0
const fonte9Dir = path.join(root, 'references/seguranca-github-originais/awesome-offensive-security-skills');
const fonte9Arquivos = fs.existsSync(fonte9Dir) ? listarArquivos(fonte9Dir) : [];
if (fonte9Arquivos.length !== 578) errors.push(`Fonte 9: awesome-offensive-security-skills/ com ${fonte9Arquivos.length} arquivos, esperado 578`);
const fonte9Skills = fonte9Arquivos.filter(f => /^skills\/.+\/SKILL\.md$/.test(f)).length;
if (fonte9Skills !== 191) errors.push(`Fonte 9: ${fonte9Skills} SKILL.md em skills/, esperado 191`);
for (let dominio = 1; dominio <= 10; dominio++) {
  const codigo = `F9-${String(dominio).padStart(2, '0')}`;
  if (!gate.includes(codigo)) errors.push(`gate sem o domínio ${codigo} da Fonte 9`);
}
if (!errors.some(e => e.startsWith('Fonte 9:') || e.includes('domínio F9'))) ok.push('Fonte 9 completa vendorizada: 578 arquivos, 191 skills, 10 domínios F9-01 a F9-10 presentes no gate');
// Fontes 10 e 11 vendorizadas completas (desde a v6.0.0); Fonte 12 é síntese+catálogo
for (const [nome, dirRel, esperado, skillsEsperadas] of [
  ['Fonte 10', 'references/seguranca-github-originais/claude-bughunter', 483, 88],
  ['Fonte 11', 'references/seguranca-github-originais/supabase-agent-skills', 61, 2],
]) {
  const dirAbs = path.join(root, dirRel);
  const arquivos = fs.existsSync(dirAbs) ? listarArquivos(dirAbs) : [];
  const esperadoOk = Array.isArray(esperado) ? esperado.includes(arquivos.length) : arquivos.length === esperado;
  if (!esperadoOk) errors.push(`${nome}: ${arquivos.length} arquivos, esperado ${esperado}`);
  const skills = arquivos.filter(f => /^skills\/.+\/SKILL\.md$/.test(f)).length;
  if (skills !== skillsEsperadas) errors.push(`${nome}: ${skills} SKILL.md em skills/, esperado ${skillsEsperadas}`);
}
for (const [prefixo, total] of [['F10', 6], ['F11', 4], ['F12', 30], ['F13', 8], ['F14', 11], ['F15', 18], ['F16', 18]]) {
  for (let n = 1; n <= total; n++) {
    const codigo = `${prefixo}-${String(n).padStart(2, '0')}`;
    if (!gate.includes(codigo)) errors.push(`gate sem a linha ${codigo}`);
  }
}
if (!errors.some(e => e.startsWith('Fonte 10:') || e.startsWith('Fonte 11:') || e.includes('linha F1'))) ok.push('Fontes 10 (483 arquivos, 88 skills, manifesto com hash conferido) e 11 (61 arquivos (60 do original + symlink CLAUDE.md materializado), 2 skills) completas; linhas F10/F11/F12/F13/F14/F15/F16 presentes no gate');
// Fonte 13 vendorizada completa (desde a v6.0.0): 3 arquivos, 1 skill, licença MIT
const fonte13Dir = path.join(root, 'references/seguranca-github-originais/audit-code-quality');
const fonte13Arquivos = fs.existsSync(fonte13Dir) ? listarArquivos(fonte13Dir) : [];
if (fonte13Arquivos.length !== 3) errors.push(`Fonte 13: audit-code-quality/ com ${fonte13Arquivos.length} arquivos, esperado 3`);
if (!errors.some(e => e.startsWith('Fonte 13:'))) ok.push('Fonte 13 completa vendorizada: 3 arquivos, 1 skill, 8 pontos F13-01 a F13-08 presentes no gate');
if (!errors.some(e => e.includes('linha F14'))) ok.push('Fonte 14 fontes primárias e conceitos: linhas F14-01 a F14-11 presentes no gate (Refs. 81–83)');
if (!errors.some(e => e.includes('linha F15'))) ok.push('Fonte 15 Web Security Review (MIT, síntese própria): 18 linhas F15-01 a F15-18 presentes no gate (Refs. 84–85)');
if (!errors.some(e => e.includes('linha F16'))) ok.push('Fonte 16 compliance determinístico (MIT, síntese própria): 18 linhas F16-01 a F16-18 presentes no gate seção 26 (Refs. 93–94)');
for (const solto of fs.readdirSync(root).filter(f => /^attack-coverage-detail-.*\.md$/.test(f))) {
  errors.push(`arquivo solto na raiz da skill (deve ficar em references/seguranca-github-originais/anthropic-cybersecurity-skills/): ${solto}`);
}

// 5. Gate v6.2: seção 20 (prova, frescor e selo) e seção 21 (prova lógica, PL-01 a PL-10)
for (const marcador of [
  '## 20. Prova, frescor e selo',
  'Ref. 66',
  'Ref. 67',
  'Ref. 68',
  'Ref. 69',
  'freshness.cjs',
  'validate-lifecycle.cjs',
  'validate-seal.cjs',
]) {
  if (!gate.includes(marcador)) errors.push(`gate v6.2 sem marcador obrigatório da seção 20: ${marcador}`);
}
if (!errors.some(e => e.startsWith('gate v6.2'))) ok.push('gate v6.2: seção 20 presente com Refs. 66–69, freshness.cjs, validate-lifecycle.cjs e validate-seal.cjs');

// 5b. Gate v6.2: seção 21 (prova lógica) com PL-01 a PL-10 e templates novos
for (const marcador of ['## 21. Prova lógica', 'Ref. 86', 'Ref. 87', 'validate-invariants.cjs', 'invariantes.json']) {
  if (!gate.includes(marcador)) errors.push(`gate v6.2 sem marcador obrigatório da seção 21: ${marcador}`);
}
for (let n = 1; n <= 10; n++) {
  const codigo = `PL-${String(n).padStart(2, '0')}`;
  if (!gate.includes(codigo)) errors.push(`gate v6.2 sem o marcador ${codigo} da seção 21`);
}
for (const [rel, teste] of [
  ['templates/invariantes.json', (j) => j && j.schema === 'blindagem-invariantes-v1' && Array.isArray(j.regras) && j.regras.length > 0],
  ['templates/estado-auditoria.json', (j) => j && typeof j.perfil === 'string' && Array.isArray(j.achados) && typeof j.proximoPasso === 'string'],
  ['benchmark/trigger-cases.json', (j) => j && Array.isArray(j.devemAcordar) && j.devemAcordar.length >= 15 && Array.isArray(j.naoDevemAcordar) && j.naoDevemAcordar.length >= 10],
  ['benchmark/behavior-cases.json', (j) => j && Array.isArray(j.casos) && j.casos.length >= 6 && j.casos.every(c => c.passa && c.falha)],
]) {
  try {
    const j = JSON.parse(read(rel));
    if (!teste(j)) errors.push(`${rel}: formato inesperado (v6.2)`);
  } catch (e) {
    errors.push(`${rel}: ausente ou JSON inválido — ${e.message}`);
  }
}
if (!errors.some(e => e.includes('seção 21') || e.includes('PL-') || e.includes('(v6.2)'))) {
  ok.push('gate v6.2: seção 21 presente com PL-01 a PL-10; templates invariantes e estado, trigger-cases e behavior-cases presentes e válidos');
}

// 5d. Anti-seletiva (v6.7): marcador ancorado em linha de checkbox, pisos do
// gate iguais ao validador, evidência em toda linha, COBERTURA e index com schema.
{
  const linhasGate = gate.split('\n');
  const ancorado = (codigo) => linhasGate.some(l => /^\s*- \[ \]/.test(l) && new RegExp(codigo.replace('#', '#') + '\\b').test(l));
  for (const [prefixo, total] of [['F9',10],['F10',6],['F11',4],['F12',26],['F13',8],['F14',11],['F15',18],['F16',18],['PL',10],['PA',10],['RT',8],['BP',12],['AR',12]]) {
    for (let n = 1; n <= total; n++) {
      const codigo = `${prefixo}-${String(n).padStart(2, '0')}`;
      if (!ancorado(codigo)) errors.push(`gate sem marcador ancorado em checkbox: ${codigo} (prosa/comentário não conta)`);
    }
  }
  for (let item = 1; item <= 9; item++) {
    if (!ancorado(`Item #${item}`)) errors.push(`gate sem marcador ancorado em checkbox: Item #${item}`);
  }
  const { MINIMOS_POR_SECAO } = require('./validate-gate.cjs');
  let secaoAtual = null;
  const contagem = {};
  for (const l of linhasGate) {
    const m = l.match(/^##\s+(\d+(?:\.\d+)?)(?:\.|\s)/);
    if (m) secaoAtual = m[1];
    if (secaoAtual && /^\s*- \[ \]/.test(l)) contagem[secaoAtual] = (contagem[secaoAtual] || 0) + 1;
    if (/^\s*- \[ \]/.test(l) && !l.includes('evidência: ____')) {
      errors.push(`gate: linha de checkbox sem evidência: ____ — ${l.trim().slice(0, 80)}`);
    }
  }
  for (const [secao, minimo] of Object.entries(MINIMOS_POR_SECAO)) {
    if ((contagem[secao] || 0) !== minimo) {
      errors.push(`gate: seção ${secao} com ${contagem[secao] || 0} linhas, piso do validador é ${minimo} — template e validador divergiram`);
    }
  }
  const cobertura = read('COBERTURA.md');
  for (let ref = 1; ref <= 94; ref++) {
    const re = new RegExp(`Ref\\.\\s*0?${ref}\\b`);
    const faixa = [...cobertura.matchAll(/Refs\.\s*(\d+)\s*[–-]\s*(\d+)/g)]
      .some(m => ref >= Number(m[1]) && ref <= Number(m[2]));
    if (!faixa && !re.test(cobertura)) errors.push(`COBERTURA.md sem a Ref. ${String(ref).padStart(2, '0')}`);
  }
  const vistos = new Set();
  for (const r of index.references || []) {
    if (!r.file || vistos.has(r.file)) errors.push(`index.json: referência duplicada ou sem file: ${r.file}`);
    vistos.add(r.file);
    if (r.file && !r.file.endsWith('/') && !fs.existsSync(path.join(root, r.file))) {
      errors.push(`index.json aponta caminho exato inexistente: ${r.file}`);
    }
    if (!r.when || !r.gate) errors.push(`index.json: referência sem when/gate: ${r.file}`);
  }
  if (!errors.some(e => e.includes('ancorado') || e.includes('piso do validador') || e.includes('COBERTURA') || e.includes('when/gate') || e.includes('sem evidência'))) {
    ok.push('anti-seletiva: marcadores ancorados em checkbox, pisos do gate iguais ao validador, evidência em toda linha, COBERTURA com Refs. 01–94 e index com when/gate');
  }
}


// 5e. Metodologia web WH-1 a WH-13 (v6.9.0): template com os 87 itens do
// validador, gate cobrando na F14-08 e BP-01 apontando a ordem.
{
  const { WH_ITENS, DP_ITENS } = require('./validate-gate.cjs');
  const tpl = read('templates/checklist-metodologia-web.md');
  const noTemplate = [...tpl.matchAll(/^- \[ \] (WH-\d+\.\d+)\b/gm)].map(m => m[1]);
  if (WH_ITENS.length !== 87) errors.push(`metodologia web: WH_ITENS com ${WH_ITENS.length} itens, esperado 87`);
  if (noTemplate.length !== WH_ITENS.length || WH_ITENS.some((item, i) => noTemplate[i] !== item)) {
    errors.push(`metodologia web: template com ${noTemplate.length} itens WH divergentes da lista do validador (omissão ou ordem trocada)`);
  }
  for (const l of tpl.split('\n').filter(l => /^- \[ \] WH-/.test(l))) {
    if (!l.includes('veredito: ____') || !l.includes('evidência: ____')) {
      errors.push(`metodologia web: item sem campo veredito/evidência — ${l.trim().slice(0, 80)}`);
    }
  }
  const dpTemplate = [...tpl.matchAll(/^- \[ \] (DP-\d+)\b/gm)].map(m => m[1]);
  if (!DP_ITENS || DP_ITENS.length !== 6 || dpTemplate.length !== 6 || DP_ITENS.some((item, i) => dpTemplate[i] !== item)) {
    errors.push(`metodologia web: anexo DP-1 a DP-6 divergente entre template (${dpTemplate.length}) e validador`);
  }
  for (const l of tpl.split('\n').filter(l => /^- \[ \] DP-/.test(l))) {
    if (!l.includes('veredito: ____') || !l.includes('evidência: ____')) {
      errors.push(`metodologia web: item DP sem campo veredito/evidência — ${l.trim().slice(0, 80)}`);
    }
  }
  if (!gate.includes('F14-08') || !gate.includes('checklist-metodologia-web.md')) {
    errors.push('gate sem a cobrança do checklist-metodologia-web.md na linha F14-08');
  }
  const bp01 = gate.split('\n').find(l => /^- \[ \] BP-01\b/.test(l)) || '';
  if (!bp01.includes('checklist-metodologia-web.md')) errors.push('gate: BP-01 sem apontar para o checklist-metodologia-web.md como ordem de execução');
  if (!errors.some(e => e.startsWith('metodologia web') || e.includes('checklist-metodologia-web'))) {
    ok.push('metodologia web: template com 87 itens WH-1 a WH-13 e anexo DP-1 a DP-6 iguais aos do validador, veredito e evidência por item, F14-08 cobrando e BP-01 apontando a ordem');
  }
}

// 5c. Orçamento do SKILL.md: corpo enxuto para agente (chars/4 abaixo de 5.000 tokens)
const skillChars = skill.length;
const skillLinhas = skill.split('\n').length;
const skillTokens = Math.ceil(skillChars / 4);
const mDesc = skill.match(/^description:\s*"([\s\S]*?)"\s*$/m);
if (skillTokens > 5000) errors.push(`SKILL.md acima do orçamento: ${skillTokens} tokens estimados (chars/4), limite 5000; mova detalhe para references/`);
if (skillLinhas > 500) errors.push(`SKILL.md acima do orçamento: ${skillLinhas} linhas, limite 500`);
if (!mDesc) errors.push('SKILL.md: description não encontrada no frontmatter');
else if (mDesc[1].length > 1024) errors.push(`SKILL.md: description com ${mDesc[1].length} caracteres, limite 1024`);
if (!errors.some(e => e.startsWith('SKILL.md acima') || e.startsWith('SKILL.md: description'))) {
  ok.push(`orçamento do SKILL.md: ${skillLinhas} linhas, ${skillChars} caracteres, ${skillTokens} tokens estimados (limite 5000), description com ${mDesc[1].length} caracteres (limite 1024)`);
}

// 6. index.json cobre templates/, scripts/ e benchmark/; artefatos da camada de prova existem
for (const chave of ['templates', 'scripts', 'benchmark', 'data', 'examples']) {
  if (!Array.isArray(index[chave]) || index[chave].length === 0) {
    errors.push(`index.json: chave "${chave}" ausente ou vazia`);
    continue;
  }
  for (const rel of index[chave]) {
    if (!fs.existsSync(path.join(root, rel))) errors.push(`index.json (${chave}) aponta arquivo inexistente: ${rel}`);
  }
}
for (const [chave, dirRel] of [['templates', 'templates'], ['scripts', 'scripts'], ['benchmark', 'benchmark'], ['examples', 'examples']]) {
  if (!Array.isArray(index[chave])) continue;
  const noIndice = new Set(index[chave]);
  for (const rel of listarArquivos(path.join(root, dirRel)).map(f => `${dirRel}/${f}`)) {
    if (!noIndice.has(rel)) errors.push(`index.json (${chave}) não lista arquivo do disco: ${rel}`);
  }
}
if (!fs.existsSync(path.join(root, 'retrieval-manifest.json'))) errors.push('retrieval-manifest.json ausente');
if (!fs.existsSync(path.join(root, 'references/freshness-matrix.json'))) errors.push('references/freshness-matrix.json ausente');
const matriz = JSON.parse(read('references/freshness-matrix.json'));
if (!Array.isArray(matriz.items) || matriz.items.length === 0) errors.push('references/freshness-matrix.json: items ausente/vazio');
for (const [rel, teste] of [
  ['templates/selo.json', (j) => j && j.schema === 'blindagem-selo-v1' && Array.isArray(j.evidencias)],
  ['templates/achados-lifecycle.json', (j) => Array.isArray(j) && j.length > 0],
]) {
  try {
    const j = JSON.parse(read(rel));
    if (!teste(j)) errors.push(`${rel}: formato inesperado do placeholder`);
  } catch (e) {
    errors.push(`${rel}: JSON inválido — ${e.message}`);
  }
}
if (!errors.some(e => e.startsWith('index.json') || e.startsWith('retrieval-manifest') || e.startsWith('references/freshness') || e.includes('placeholder'))) {
  ok.push(`index.json cobre ${refFiles.length} refs numeradas, ${index.templates.length} templates, ${index.scripts.length} scripts, ${index.benchmark.length} arquivos de benchmark e ${index.examples.length} exemplos; artefatos da camada de prova presentes`);
}

// 7a. Validadores originais da Cloudflare sobre os templates
for (const [tipo, tpl] of [['findings', 'templates/findings.json'], ['ledger', 'templates/coverage-ledger.json']]) {
  const r = spawnSync(process.execPath, [path.join(root, 'scripts', 'cloudflare-validate.cjs'), tipo, path.join(root, tpl)], { encoding: 'utf8' });
  const out = (r.stdout || '') + (r.stderr || '');
  if (r.status === 0 && out.includes('PASS')) ok.push(`validador Cloudflare (${tipo}) sobre ${tpl}: PASS`);
  else errors.push(`validador Cloudflare (${tipo}) sobre ${tpl}: FALHOU — ${out.trim().split('\n')[0] || 'sem saída'}`);
}

// 7b. Validadores próprios: retrieval e freshness
for (const [rel, args, rotulo] of [
  ['scripts/validate-retrieval.cjs', [], 'manifesto de recuperação'],
  ['scripts/check-trigger.cjs', [], 'cobertura de gatilho da description'],
  ['scripts/freshness.cjs', ['--json'], 'matriz de frescor'],
]) {
  const r = rodarNode(rel, args);
  if (r.status !== 0) {
    errors.push(`${rotulo}: ${rel} falhou (exit ${r.status}) — ${r.saida.trim().split('\n')[0] || 'sem saída'}`);
    continue;
  }
  if (rel.includes('freshness')) {
    let j;
    try { j = JSON.parse(r.saida); } catch { errors.push(`${rotulo}: saída JSON inválida de ${rel}`); continue; }
    if (!j.ok) errors.push(`${rotulo}: ${rel} retornou ok=false — ${(j.erros || []).join('; ')}`);
    else ok.push(`matriz de frescor válida: ${j.resumo.total} âncoras (atual ${j.resumo.atual}, revisar ${j.resumo.revisar}, vencido ${j.resumo.vencido}) em ${j.data_ref}`);
  } else if (r.saida.includes('PASS')) {
    ok.push(`${rotulo}: ${r.saida.split('\n')[0].replace(/^PASS:\s*/, 'PASS — ')}`);
  } else {
    errors.push(`${rotulo}: ${rel} não retornou PASS — ${r.saida.trim().split('\n')[0] || 'sem saída'}`);
  }
}

// 7c. Suítes de teste internas (prova executável da camada v5.0.0)
for (const teste of [
  'scripts/freshness.test.cjs',
  'scripts/validate-retrieval.test.cjs',
  'scripts/validate-lifecycle.test.cjs',
  'scripts/validate-seal.test.cjs',
  'scripts/validate-gate.test.cjs',
  'scripts/validate-invariants.test.cjs',
  'scripts/check-trigger.test.cjs',
  'benchmark/run-benchmark.test.cjs',
]) {
  const r = rodarNode(teste, []);
  const mPass = [...r.saida.matchAll(/\bpass\s+(\d+)/g)].pop();
  const mFail = [...r.saida.matchAll(/\bfail\s+(\d+)/g)].pop();
  const pass = mPass ? Number(mPass[1]) : -1;
  const fail = mFail ? Number(mFail[1]) : -1;
  if (r.status === 0 && pass > 0 && fail === 0) ok.push(`testes ${teste}: ${pass}/${pass} PASS`);
  else errors.push(`testes ${teste}: FALHOU (exit ${r.status}; pass=${pass}; fail=${fail})`);
}

for (const line of ok) console.log('OK  ' + line);
if (errors.length) {
  for (const line of errors) console.log('ERRO ' + line);
  console.log(`FAIL: check-skill encontrou ${errors.length} problema(s). Não publique esta versão.`);
  process.exit(1);
}
console.log('PASS: check-skill — a skill está internamente consistente e testada (isto não prova que um projeto auditado com ela está seguro).');
