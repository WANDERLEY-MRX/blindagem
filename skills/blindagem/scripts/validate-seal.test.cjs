#!/usr/bin/env node
// validate-seal.test.cjs — Testes do scripts/validate-seal.cjs (blindagem, v5.0.0).
// Cada caso monta uma pasta de auditoria fictícia em diretório temporário, com hashes reais.
"use strict";

const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const os = require("os");
const path = require("path");
const crypto = require("crypto");
const { spawnSync } = require("child_process");

const SCRIPT = path.join(__dirname, "validate-seal.cjs");
const {
  SCHEMA,
  EVIDENCIAS_OBRIGATORIAS,
  FRASE_DIFF,
  LIMITE,
  resolverEvidencia,
  validarSelo,
} = require("./validate-seal.cjs");

const { preencherTemplate, preencherMetodologiaWeb } = require("./preenche-gate-fixture.cjs");
const CHECKLIST = preencherTemplate("STANDARD");

const FINDINGS_BASE = [
  { verdict: "confirmed", fingerprint: "fp-sql", title: "SQL injection no handler de busca", root_cause: "consulta montada com entrada do usuario sem parametrizacao", severity: { overall_severity: "critical" }, trace: [{ kind: "entrypoint", file: "src/busca.ts", line: 10, scope: "GET /busca", description: "entrada chega" }], evidence: [{ file: "src/busca.ts", line: 10, description: "sem parametrizacao" }] },
  { verdict: "confirmed", fingerprint: "fp-idor", title: "IDOR em objeto de outro usuario", root_cause: "handler nao compara dono do objeto com identidade", severity: { overall_severity: "high" }, trace: [{ kind: "entrypoint", file: "src/obj.ts", line: 5, scope: "GET /obj/:id", description: "id trocado" }], evidence: [{ file: "src/obj.ts", line: 5, description: "sem dono" }] },
  { verdict: "confirmed", fingerprint: "fp-cors", title: "CORS permissivo na API publica", root_cause: "origem refletida com credencial na configuracao", severity: { overall_severity: "medium" }, trace: [{ kind: "entrypoint", file: "src/cors.ts", line: 3, scope: "middleware", description: "origem refletida" }], evidence: [{ file: "src/cors.ts", line: 3, description: "reflete origem" }] },
  { verdict: "needs_validation", fingerprint: "fp-hsts", title: "HSTS definido fora do repositorio", blockers: ["Fato fora do repositório."], validation_plan: { local: "revisar config de headers" } },
  { verdict: "rejected", fingerprint: "fp-xss", title: "XSS alegado em texto escapado", reason: "Saída escapada pelo framework, sem sink de HTML." },
];

const LEDGER_BASE = [
  { coverage_id: "fixture::unidade-1", surface: "Rota fictícia", status: "covered", reviewed_paths: ["src/busca.ts"], result_fingerprints: ["fp-sql", "fp-idor", "fp-cors"] },
  { coverage_id: "fixture::unidade-2", surface: "Borda fictícia", status: "candidate", result_fingerprints: ["fp-hsts"] },
];

const LIFECYCLE_BASE = [
  {
    fingerprint: "fp-sql",
    estado: "corrigido_validado",
    historico: [
      { data: "2026-12-18", de: "aberto", para: "em_correcao", ator: "dev" },
      {
        data: "2026-12-19",
        de: "em_correcao",
        para: "corrigido_validado",
        ator: "auditor",
        evidencia: "teste A×B + re-scan PASS",
        reteste: "caso que falhava reexecutado e verde",
        regressao: "escopo afetado retestado por inteiro, verde",
      },
    ],
  },
  {
    fingerprint: "fp-idor",
    estado: "risco_aceito_formal",
    aprovador: "Diretoria de Tecnologia",
    justificativa: "Risco aceito formalmente com compensação na borda.",
    data_revisao: "2027-06-30",
    historico: [{ data: "2026-12-19", de: "aberto", para: "risco_aceito_formal", ator: "dono" }],
  },
  { fingerprint: "fp-cors", estado: "aberto", historico: [] },
  { fingerprint: "fp-hsts", estado: "aberto", historico: [] },
  { fingerprint: "fp-xss", estado: "descartado_nao_e_achado", historico: [] },
];

const RELATORIO_BASE = [
  "# Relatório técnico — fixture STANDARD",
  "",
  "Auditoria STANDARD do projeto fixture, perímetro inteiro no commit abc1234.",
  "Achados confirmados: fp-sql (critical, corrigido e retestado), fp-idor (high, risco aceito formal com revisão em 2027-06-30) e fp-cors (medium, aberto).",
  "fp-hsts ficou needs_validation porque o fato mora fora do repositório; plano de validação registrado.",
  "fp-xss foi rejeitado com motivo: saída escapada pelo framework, sem sink de HTML no caminho.",
  "Limites: snapshot e perímetro declarados, evidências com hash, risco residual registrado e próximo passo nomeado para cada achado aberto.",
  "",
].join("\n");

function sha256Arquivo(abs) {
  return crypto.createHash("sha256").update(fs.readFileSync(abs)).digest("hex");
}

function criarPasta(opcoes = {}) {
  const pasta = fs.mkdtempSync(path.join(os.tmpdir(), "blindagem-selo-"));
  const conteudo = {
    "checklist-uso-total.md": opcoes.checklist !== undefined ? opcoes.checklist : CHECKLIST,
    "checklist-metodologia-web.md": opcoes.metodologia !== undefined ? opcoes.metodologia : preencherMetodologiaWeb(),
    "findings.json": opcoes.findings !== undefined ? opcoes.findings : FINDINGS_BASE,
    "coverage-ledger.json": opcoes.ledger !== undefined ? opcoes.ledger : LEDGER_BASE,
    "achados-lifecycle.json": opcoes.lifecycle !== undefined ? opcoes.lifecycle : LIFECYCLE_BASE,
    "relatorio.md": opcoes.relatorio !== undefined ? opcoes.relatorio : RELATORIO_BASE,
    "estado-auditoria.json": opcoes.estado !== undefined ? opcoes.estado : {
      perfil: "STANDARD", versaoSkill: "6.9.0",
      fontesPassadas: [1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16], pendencias: [],
      escopo: { perimetro: "projeto fixture inteiro commit abc1234" },
    },
    "invariantes.json": opcoes.invariantes !== undefined ? opcoes.invariantes : { regras: [] },
  };
  for (const [nome, valor] of Object.entries(conteudo)) {
    if (valor === null) continue;
    fs.writeFileSync(path.join(pasta, nome), typeof valor === "string" ? valor : JSON.stringify(valor, null, 2), "utf8");
  }
  const hashes = {};
  for (const nome of EVIDENCIAS_OBRIGATORIAS) {
    if (fs.existsSync(path.join(pasta, nome))) hashes[nome] = sha256Arquivo(path.join(pasta, nome));
  }
  const seloPadrao = {
    schema: SCHEMA,
    auditoria: {
      projeto: "projeto-fixture",
      commit: "abc1234",
      perfil: "STANDARD",
      data: "2026-12-18",
      auditor: "Auditora A",
    },
    revisao_independente: {
      revisor: "Revisor B",
      independente: true,
      data: "2026-12-19",
      metodo: "releitura adversarial de findings + conferência de hashes",
      resultado: "aprovado",
      hash_findings_revisados: hashes["findings.json"] || "0".repeat(64),
    },
    evidencias: EVIDENCIAS_OBRIGATORIAS.filter((n) => hashes[n]).map((n) => ({ arquivo: n, sha256: hashes[n] })),
  };
  let selo = seloPadrao;
  if (typeof opcoes.selo === "function") selo = opcoes.selo({ hashes, pasta, seloPadrao, sha256Arquivo });
  else if (opcoes.selo !== undefined) selo = opcoes.selo;
  if (selo !== null) {
    fs.writeFileSync(
      path.join(pasta, "selo.json"),
      typeof selo === "string" ? selo : JSON.stringify(selo, null, 2),
      "utf8"
    );
  }
  return { pasta, hashes, selo: seloPadrao };
}

function ajustarSelo(pasta, fn) {
  const arq = path.join(pasta, "selo.json");
  const selo = JSON.parse(fs.readFileSync(arq, "utf8"));
  fn(selo);
  fs.writeFileSync(arq, JSON.stringify(selo, null, 2), "utf8");
}

function rodar(args) {
  const r = spawnSync(process.execPath, [SCRIPT, ...args], { encoding: "utf8" });
  return { status: r.status, stdout: r.stdout || "", stderr: r.stderr || "", saida: `${r.stdout || ""}${r.stderr || ""}` };
}

test("pasta válida (STANDARD) → PASS, exit 0, --json e resumo corretos", () => {
  const { pasta } = criarPasta();
  const r = validarSelo(pasta);
  assert.equal(r.ok, true, r.erros.join("\n"));
  assert.equal(r.resumo.perfil, "STANDARD");
  assert.equal(r.resumo.evidencias, 7);
  assert.equal(r.resumo.findings, 5);
  assert.equal(r.resumo.registrosLifecycle, 5);
  assert.ok(r.resumo.checkboxesMarcados > 0);

  const cli = rodar([pasta]);
  assert.equal(cli.status, 0, cli.saida);
  assert.match(cli.stdout, /PASS: selo concedido — projeto-fixture \(STANDARD, snapshot abc1234\)/);
  assert.match(cli.stdout, /zero critical\/high confirmed em aberto/);
  assert.match(cli.stdout, /Limite:/);

  const cliJson = rodar([pasta, "--json"]);
  assert.equal(cliJson.status, 0, cliJson.saida);
  const j = JSON.parse(cliJson.stdout);
  assert.equal(j.ok, true);
  assert.deepEqual(j.erros, []);
  assert.equal(j.resumo.projeto, "projeto-fixture");
  assert.equal(j.pasta, pasta);
});

test("perfil DIFF exige a frase obrigatória; com a frase → PASS", () => {
  const { pasta } = criarPasta();
  ajustarSelo(pasta, (s) => {
    s.auditoria.perfil = "DIFF";
  });
  let r = validarSelo(pasta);
  assert.equal(r.ok, false);
  assert.ok(r.erros.some((e) => e.includes("perfil DIFF exige a frase obrigatória")));
  const cli = rodar([pasta]);
  assert.equal(cli.status, 1, cli.saida);
  assert.match(cli.saida, /FAIL: selo negado — \d+ problema\(s\)/);
  assert.match(cli.saida, /Limite:/);

  const comFrase = criarPasta({
    checklist: preencherTemplate("DIFF"),
    estado: { perfil: "DIFF", versaoSkill: "6.9.0", fontesPassadas: [1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16], pendencias: [], escopo: { perimetro: "mudanca fixture commit abc1234" } },
    relatorio: `${RELATORIO_BASE.replaceAll("STANDARD", "DIFF")}\n${FRASE_DIFF}\n`,
    selo: ({ seloPadrao }) => {
      seloPadrao.auditoria.perfil = "DIFF";
      return seloPadrao;
    },
  });
  r = validarSelo(comFrase.pasta);
  assert.equal(r.ok, true, r.erros.join("\n"));
  assert.equal(r.resumo.perfil, "DIFF");
});

test("relatório com afirmação proibida (completamente seguro / anti qualquer ataque) → FAIL", () => {
  for (const frase of [
    "Conclusão: o sistema está completamente seguro.",
    "Conclusão: COMPLETAMENTE\n  SEGURO.",
    "Esta auditoria deixa o app anti qualquer ataque.",
    "Solução ANTI   QUALQUER ATAQUE garantida.",
  ]) {
    const { pasta } = criarPasta({ relatorio: `# Relatório\n\n${frase}\n` });
    const r = validarSelo(pasta);
    assert.equal(r.ok, false, `esperava FAIL para: ${frase}`);
    assert.ok(
      r.erros.some((e) => e.includes("afirmação absoluta proibida")),
      `faltou erro de afirmação absoluta proibida para: ${frase}\n${r.erros.join("\n")}`
    );
  }
});

test("revisão independente: mesmo revisor, independente falso, resultado não aprovado, hash errado, metodo/data → FAIL", () => {
  const casos = [
    [(s) => (s.revisao_independente.revisor = "  auditora   a "), /diferente do auditor/],
    [(s) => (s.revisao_independente.independente = false), /independente deve ser true/],
    [(s) => (s.revisao_independente.resultado = "rejeitado"), /resultado deve ser "aprovado"/],
    [(s) => (s.revisao_independente.hash_findings_revisados = "0".repeat(64)), /não bate com findings\.json/],
    [(s) => (s.revisao_independente.hash_findings_revisados = "abc"), /hash_findings_revisados ausente ou inválido/],
    [(s) => (s.revisao_independente.metodo = "<...>"), /revisao_independente\.metodo ausente\/placeholder/],
    [(s) => (s.revisao_independente.data = "2026-02-30"), /revisao_independente\.data ausente\/inválida/],
    [(s) => (s.revisao_independente.revisor = ""), /revisor ausente\/placeholder/],
  ];
  for (const [mutar, regex] of casos) {
    const { pasta } = criarPasta();
    ajustarSelo(pasta, mutar);
    const r = validarSelo(pasta);
    assert.equal(r.ok, false, `esperava FAIL para ${regex}`);
    assert.ok(r.erros.some((e) => regex.test(e)), `faltou ${regex}:\n${r.erros.join("\n")}`);
  }
});

test("metadados do selo: schema, perfil, auditor, projeto, commit, data e JSON inválido → FAIL", () => {
  const casos = [
    [(s) => (s.schema = "outro"), /schema deve ser "blindagem-selo-v1"/],
    [(s) => (s.auditoria.perfil = "QUICK"), /auditoria\.perfil deve ser DIFF, STANDARD ou DEEP/],
    [(s) => (s.auditoria.auditor = "<quem>"), /auditoria\.auditor ausente\/placeholder/],
    [(s) => (s.auditoria.projeto = ""), /auditoria\.projeto ausente\/placeholder/],
    [(s) => (s.auditoria.commit = "  "), /auditoria\.commit ausente\/placeholder/],
    [(s) => (s.auditoria.data = "18/12/2026"), /auditoria\.data ausente\/inválida/],
    [(s) => delete s.auditoria, /auditoria ausente ou inválida/],
    [(s) => delete s.revisao_independente, /revisao_independente ausente ou inválida/],
  ];
  for (const [mutar, regex] of casos) {
    const { pasta } = criarPasta();
    ajustarSelo(pasta, mutar);
    const r = validarSelo(pasta);
    assert.equal(r.ok, false, `esperava FAIL para ${regex}`);
    assert.ok(r.erros.some((e) => regex.test(e)), `faltou ${regex}:\n${r.erros.join("\n")}`);
  }
  const quebrado = criarPasta({ selo: "{ quebrado" });
  let r = validarSelo(quebrado.pasta);
  assert.ok(r.erros.some((e) => e.includes("selo.json: JSON inválido")));
  const array = criarPasta({ selo: [] });
  r = validarSelo(array.pasta);
  assert.ok(r.erros.some((e) => e.includes("o topo deve ser um objeto JSON")));
});

test("arquivos obrigatórios ausentes, selo ausente e relatório vazio → FAIL", () => {
  for (const nome of [...EVIDENCIAS_OBRIGATORIAS, "selo.json"]) {
    const { pasta } = criarPasta();
    fs.unlinkSync(path.join(pasta, nome));
    const r = validarSelo(pasta);
    assert.equal(r.ok, false, `esperava FAIL sem ${nome}`);
    assert.ok(
      r.erros.some((e) => e.includes(`Arquivo ausente: ${nome}`)),
      `faltou erro de arquivo ausente para ${nome}:\n${r.erros.join("\n")}`
    );
  }
  const vazio = criarPasta({ relatorio: "  \n\t\n" });
  const r = validarSelo(vazio.pasta);
  assert.equal(r.ok, false);
  assert.ok(r.erros.some((e) => e.includes("relatorio.md: arquivo vazio")));
});

test("evidência com arquivo alterado depois do selo → SHA-256 divergente e FAIL", () => {
  const { pasta } = criarPasta();
  fs.appendFileSync(path.join(pasta, "relatorio.md"), "\nlinha adicionada depois do selo.\n", "utf8");
  const r = validarSelo(pasta);
  assert.equal(r.ok, false);
  assert.ok(r.erros.some((e) => e.includes('evidência "relatorio.md" com SHA-256 divergente')));
});

test("findings.json alterado depois da revisão → hash_findings_revisados divergente e FAIL", () => {
  const { pasta } = criarPasta();
  const findings = JSON.parse(fs.readFileSync(path.join(pasta, "findings.json"), "utf8"));
  findings.push({
    verdict: "confirmed",
    fingerprint: "fp-novo-low",
    title: "Novo achado low",
    severity: { overall_severity: "low" },
  });
  fs.writeFileSync(path.join(pasta, "findings.json"), JSON.stringify(findings, null, 2), "utf8");
  const r = validarSelo(pasta);
  assert.equal(r.ok, false);
  assert.ok(r.erros.some((e) => e.includes("hash_findings_revisados não bate com findings.json")));
  assert.ok(r.erros.some((e) => e.includes('evidência "findings.json" com SHA-256 divergente')));
});

test("evidências: vazia, obrigatória faltando, duplicada, paths inválidos, arquivo inexistente e pasta → FAIL; extra válido → PASS", () => {
  const vazia = criarPasta({
    selo: ({ seloPadrao }) => ({ ...seloPadrao, evidencias: [] }),
  });
  let r = validarSelo(vazia.pasta);
  assert.ok(r.erros.some((e) => e.includes("evidencias deve ser uma lista não vazia")));

  const faltando = criarPasta({
    selo: ({ seloPadrao }) => ({
      ...seloPadrao,
      evidencias: seloPadrao.evidencias.filter((e) => e.arquivo !== "coverage-ledger.json"),
    }),
  });
  r = validarSelo(faltando.pasta);
  assert.ok(r.erros.some((e) => e.includes('não lista o arquivo obrigatório "coverage-ledger.json"')));

  const duplicada = criarPasta({
    selo: ({ seloPadrao, hashes }) => ({
      ...seloPadrao,
      evidencias: [
        ...seloPadrao.evidencias,
        ...seloPadrao.evidencias.map((e) => ({ arquivo: `./${e.arquivo}`, sha256: hashes[e.arquivo] })),
      ],
    }),
  });
  r = validarSelo(duplicada.pasta);
  assert.equal(r.erros.filter((e) => e.includes("evidência duplicada")).length, 7);

  const invalidas = criarPasta({
    selo: ({ seloPadrao, pasta }) => {
      fs.mkdirSync(path.join(pasta, "subpasta"));
      return {
        ...seloPadrao,
        evidencias: [
          ...seloPadrao.evidencias,
          { arquivo: "../fora.txt", sha256: "a".repeat(64) },
          { arquivo: "/etc/passwd", sha256: "a".repeat(64) },
          { arquivo: "C:/Windows/win.ini", sha256: "a".repeat(64) },
          { arquivo: "nao-existe.txt", sha256: "a".repeat(64) },
          { arquivo: "subpasta", sha256: "a".repeat(64) },
          { arquivo: "relatorio.md", sha256: "xyz" },
        ],
      };
    },
  });
  r = validarSelo(invalidas.pasta);
  const txt = r.erros.join("\n");
  assert.match(txt, /path traversal não permitido: \.\.\/fora\.txt/);
  assert.match(txt, /caminho absoluto não permitido: \/etc\/passwd/);
  assert.match(txt, /caminho absoluto não permitido: C:\/Windows\/win\.ini/);
  assert.match(txt, /arquivo de evidência não existe: nao-existe\.txt/);
  assert.match(txt, /evidência não é arquivo: subpasta/);
  assert.match(txt, /evidência "relatorio\.md" com sha256 ausente\/inválido/);

  const extra = criarPasta({
    selo: ({ seloPadrao, pasta, sha256Arquivo: sha }) => {
      fs.mkdirSync(path.join(pasta, "extras"));
      const rel = "extras/nota.txt";
      fs.writeFileSync(path.join(pasta, rel), "nota de suporte\n", "utf8");
      return {
        ...seloPadrao,
        evidencias: [...seloPadrao.evidencias, { arquivo: rel, sha256: sha(path.join(pasta, rel)) }],
      };
    },
  });
  r = validarSelo(extra.pasta);
  assert.equal(r.ok, true, r.erros.join("\n"));
  assert.equal(r.resumo.evidencias, 8);
});

test("zero critical/high confirmed em aberto: item omitido ou em estado aberto → FAIL; corrigido_validado/risco_aceito_formal → PASS", () => {
  // Omitido do ciclo de vida (aberto por omissão)
  const semRegistro = criarPasta({ lifecycle: LIFECYCLE_BASE.filter((x) => x.fingerprint !== "fp-sql") });
  let r = validarSelo(semRegistro.pasta);
  assert.equal(r.ok, false);
  assert.ok(r.erros.some((e) => e.includes('confirmed critical "fp-sql" sem registro em achados-lifecycle.json')));

  // Em estados não fechados
  for (const [fingerprint, severidade, estado, historico] of [
    ["fp-sql", "critical", "aberto", []],
    [
      "fp-sql",
      "critical",
      "em_correcao",
      [{ data: "2026-12-18", de: "aberto", para: "em_correcao", ator: "dev" }],
    ],
    [
      "fp-idor",
      "high",
      "corrigido_nao_validado",
      [{ data: "2026-12-18", de: "aberto", para: "corrigido_nao_validado", ator: "dev" }],
    ],
  ]) {
    const lifecycle = LIFECYCLE_BASE.map((x) => (x.fingerprint === fingerprint ? { fingerprint, estado, historico } : x));
    const { pasta } = criarPasta({ lifecycle });
    r = validarSelo(pasta);
    assert.equal(r.ok, false, `esperava FAIL para ${fingerprint} em ${estado}`);
    assert.ok(
      r.erros.some((e) => e.includes(`confirmed ${severidade} "${fingerprint}" está com estado "${estado}"`)),
      r.erros.join("\n")
    );
  }

  // Severidade inválida/ausente em confirmed impede provar zero critical/high
  const semSeveridade = FINDINGS_BASE.map((f) =>
    f.fingerprint === "fp-cors" ? { verdict: "confirmed", fingerprint: "fp-cors", title: "CORS" } : f
  );
  const semSev = criarPasta({ findings: semSeveridade });
  r = validarSelo(semSev.pasta);
  assert.equal(r.ok, false);
  assert.ok(r.erros.some((e) => e.includes('confirmed "fp-cors" sem severity.overall_severity válida')));

  // Medium aberto, needs_validation aberto e rejected descartado não bloqueiam (base já prova).
  const base = criarPasta();
  r = validarSelo(base.pasta);
  assert.equal(r.ok, true, r.erros.join("\n"));
});

test("gate formal inválido e ciclo de vida inválido são propagados como FAIL", () => {
  const checklistRuim = CHECKLIST.replace("- [x] Item #1", "- [ ] Item #1");
  const g = criarPasta({ checklist: checklistRuim });
  let r = validarSelo(g.pasta);
  assert.equal(r.ok, false);
  assert.ok(r.erros.some((e) => e.startsWith("gate formal: ") && e.includes("checkbox não marcado")));

  const lifecycleRuim = LIFECYCLE_BASE.map((x) =>
    x.fingerprint === "fp-cors" ? { fingerprint: "fp-cors", estado: "em_correcao", historico: [] } : x
  );
  const l = criarPasta({ lifecycle: lifecycleRuim });
  r = validarSelo(l.pasta);
  assert.equal(r.ok, false);
  assert.ok(r.erros.some((e) => e.startsWith("ciclo de vida: ") && e.includes("exige histórico não vazio")));
});

test("CLI: erros de argumento, pasta inexistente e --json de falha", () => {
  const semArgs = rodar([]);
  assert.equal(semArgs.status, 1);
  assert.match(semArgs.saida, /Uso:/);
  const extra = rodar(["a", "b"]);
  assert.equal(extra.status, 1);
  const desconhecido = rodar(["--x"]);
  assert.equal(desconhecido.status, 1);
  const inexistente = rodar([path.join(os.tmpdir(), "blindagem-pasta-que-nao-existe-12345")]);
  assert.equal(inexistente.status, 1);
  assert.match(inexistente.saida, /FAIL: a pasta indicada não existe/);
  assert.match(inexistente.saida, /Limite:/);
  const ajuda = rodar(["--help"]);
  assert.equal(ajuda.status, 0);
  assert.match(ajuda.stdout, /Uso: node scripts\/validate-seal\.cjs/);

  const { pasta } = criarPasta();
  ajustarSelo(pasta, (s) => {
    s.schema = "errado";
  });
  const falhaJson = rodar([pasta, "--json"]);
  assert.equal(falhaJson.status, 1);
  const j = JSON.parse(falhaJson.stdout);
  assert.equal(j.ok, false);
  assert.ok(j.erros.length > 0);
});

test("resolverEvidencia: relativo com ./, absoluto, traversal, vazio, inexistente e pasta", () => {
  const { pasta } = criarPasta();
  let r = resolverEvidencia(pasta, "./relatorio.md");
  assert.equal(r.ok, true);
  assert.equal(r.norm, "relatorio.md");
  r = resolverEvidencia(pasta, "relatorio.md");
  assert.equal(r.ok, true);
  for (const [valor, regex] of [
    ["", /vazio/],
    ["../fora.txt", /path traversal/],
    ["/etc/passwd", /absoluto/],
    ["C:\\Windows\\win.ini", /absoluto/],
    ["nao-existe.txt", /não existe/],
  ]) {
    r = resolverEvidencia(pasta, valor);
    assert.equal(r.ok, false, `esperava falha para ${JSON.stringify(valor)}`);
    assert.match(r.motivo, regex);
  }
  fs.mkdirSync(path.join(pasta, "dir"));
  r = resolverEvidencia(pasta, "dir");
  assert.equal(r.ok, false);
  assert.match(r.motivo, /não é arquivo/);
});

test("higiene estática: validate-seal.cjs e validate-lifecycle.cjs sem rede, exec, eval ou env", () => {
  for (const arquivo of ["validate-seal.cjs", "validate-lifecycle.cjs"]) {
    const fonte = fs.readFileSync(path.join(__dirname, arquivo), "utf8");
    assert.doesNotMatch(fonte, /require\s*\(\s*["'](child_process|http|https|net|dgram|tls|dns)["']\s*\)/, arquivo);
    assert.doesNotMatch(fonte, /\beval\s*\(/, arquivo);
    assert.doesNotMatch(fonte, /new\s+Function\s*\(/, arquivo);
    assert.doesNotMatch(fonte, /process\.env/, arquivo);
    assert.doesNotMatch(fonte, /import\s*\(/, arquivo);
  }
  assert.equal(LIMITE.startsWith("Limite:"), true);
});
