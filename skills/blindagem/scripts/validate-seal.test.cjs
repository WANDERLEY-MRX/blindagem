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

const CHECKLIST = [
  "# Checklist USO TOTAL — fixture fictícia",
  "",
  "## 1. Fonte 1",
  "- [x] Ref. 01 lida e aplicada",
  "",
  "## 6. Fonte 5 — Trail of Bits",
  "- [x] Ref. 43 SAST — N/A: fixture sem SAST instalado",
  "",
  "## 7. Fonte 6 — revisão de código/PR/arquitetura",
  "- [x] Ref. 56 autorização por objeto — N/A: fixture sem endpoint com dado de usuário",
  "",
  "## 8. Fonte 7 — catálogo",
  "- [x] `index.json` — N/A: nenhuma classe fora do catálogo nesta fixture",
  "",
  "## 9. Fonte 8 — Top 9 da Snyk",
  "- [x] Item #1 Trail of Bits Code Audit — N/A: fixture sintética sem código real",
  "- [x] Item #2 Trail of Bits YARA authoring — N/A: fixture sem detecção de malware",
  "- [x] Item #3 Snyk Fix / correção validada em lote — N/A: fixture sem correção em lote",
  "- [x] Item #4 SecSkills / pentest autorizado — N/A: fixture sem escopo ofensivo",
  "- [x] Item #5 Claude Code OWASP / lente OWASP-ASVS — N/A: fixture sem código real",
  "- [x] Item #6 Trail of Bits Building Secure Contracts — N/A: fixture sem contrato inteligente",
  "- [x] Item #7 Snyk Learning Path — N/A: fixture não é pedido de trilha",
  "- [x] Item #8 Awesome/SecLists, bug bounty e CTF — N/A: fixture sem escopo autorizado",
  "- [x] Item #9 Agentic Framework / threat model e IAM — N/A: fixture sem mudança de arquitetura",
  "",
  "## 10. Fonte 9 — segurança ofensiva (Refs. 70–72)",
  "- [x] F9-01 bug-hunting — N/A: fixture sintética sem superfície web real",
  "- [x] F9-02 penetration-testing — N/A: fixture sem infraestrutura",
  "- [x] F9-03 ai-red-teaming — N/A: fixture sem LLM ou agente",
  "- [x] F9-04 red-teaming — N/A: fixture sem operação ofensiva autorizada",
  "- [x] F9-05 incident-response — N/A: fixture sem incidente",
  "- [x] F9-06 exploit-development — N/A: fixture sem binário nativo",
  "- [x] F9-07 forensics-ir — N/A: fixture sem análise de memória",
  "- [x] F9-08 malware-analysis — N/A: fixture sem arquivo suspeito",
  "- [x] F9-09 osint — N/A: fixture sem reconhecimento externo autorizado",
  "- [x] F9-10 reconnaissance — N/A: fixture sem reconhecimento externo autorizado",
  "",
  "## 11. Fonte 10",
  "- [x] F10-01 APLICADA",
  "- [x] F10-02 APLICADA",
  "- [x] F10-03 APLICADA",
  "- [x] F10-04 APLICADA",
  "- [x] F10-05 APLICADA",
  "- [x] F10-06 APLICADA",
  "- [x] F11-01 APLICADA",
  "- [x] F11-02 APLICADA",
  "- [x] F11-03 APLICADA",
  "- [x] F11-04 APLICADA",
  "- [x] F12-01 APLICADA",
  "- [x] F12-02 APLICADA",
  "- [x] F12-03 APLICADA",
  "- [x] F12-04 APLICADA",
  "- [x] F12-05 APLICADA",
  "- [x] F12-06 APLICADA",
  "- [x] F12-07 APLICADA",
  "- [x] F12-08 APLICADA",
  "- [x] F12-09 APLICADA",
  "- [x] F12-10 APLICADA",
  "- [x] F12-11 APLICADA",
  "- [x] F12-12 APLICADA",
  "- [x] F12-13 APLICADA",
  "- [x] F12-14 APLICADA",
  "- [x] F12-15 APLICADA",
  "- [x] F12-16 APLICADA",
  "- [x] F12-17 APLICADA",
  "- [x] F12-18 APLICADA",
  "- [x] F12-19 APLICADA",
  "- [x] F12-20 APLICADA",
  "- [x] F12-21 APLICADA",
  "- [x] F12-22 APLICADA",
  "- [x] F12-23 APLICADA",
  "- [x] F12-24 APLICADA",
  "- [x] F12-25 APLICADA",
  "- [x] F12-26 APLICADA",
  "- [x] F13-01 APLICADA",
  "- [x] F13-02 APLICADA",
  "- [x] F13-03 APLICADA",
  "- [x] F13-04 APLICADA",
  "- [x] F13-05 APLICADA",
  "- [x] F13-06 APLICADA",
  "- [x] F13-07 APLICADA",
  "- [x] F13-08 APLICADA",
  "- [x] F14-01 APLICADA",
  "- [x] F14-02 APLICADA",
  "- [x] F14-03 APLICADA",
  "- [x] F14-04 APLICADA",
  "- [x] F14-05 APLICADA",
  "- [x] F14-06 APLICADA",
  "- [x] F14-07 APLICADA",
  "- [x] F14-08 APLICADA",
  "- [x] F14-09 APLICADA",
  "- [x] F14-10 APLICADA",
  "- [x] F15-01 APLICADA",
  "- [x] F15-02 APLICADA",
  "- [x] F15-03 APLICADA",
  "- [x] F15-04 APLICADA",
  "- [x] F15-05 APLICADA",
  "- [x] F15-06 APLICADA",
  "- [x] F15-07 APLICADA",
  "- [x] F15-08 APLICADA",
  "- [x] F15-09 APLICADA",
  "- [x] F15-10 APLICADA",
  "- [x] F15-11 APLICADA",
  "- [x] F15-12 APLICADA",
  "- [x] F15-13 APLICADA",
  "- [x] F15-14 APLICADA",
  "- [x] F15-15 APLICADA",
  "- [x] F15-16 APLICADA",
  "- [x] F15-17 APLICADA",
  "- [x] F15-18 APLICADA",
  "## 12. Fonte 11",
  "## 13. Fonte 12",
  "## 14. Fonte 13",
  "## 15. Fonte 14",
  "## 16. Fonte 15 — Web Security Review",
  "## 17. Triagens Refs. 24–40",
  "- [x] 33 Gestão de vulnerabilidades — N/A: fixture sintética sem projeto real",
  "",
  "## 12. Fechamento",
  "- [x] Todo `needs_validation` tem fato exato e plano seguro",
  "- [x] Nunca afirmar \"completamente seguro / anti qualquer ataque\": registrar risco residual",
  "",
  "## 13. Fechamento por perfil",
  "",
  "**Veredito do gate (projeto):** COMPLETA",
  "",
  "## 20. Prova, frescor e selo (v5.0.0)",
  "- [x] Ref. 66 cânone lido e aplicado — N/A: fixture sintética sem lente de cânone",
  "- [x] Ref. 67 estado da arte 2026 e `node scripts/freshness.cjs --date 2026-12-18` rodado — saída: 27 atuais",
  "- [x] Ref. 68 prova e ciclo de vida: `node scripts/validate-lifecycle.cjs` rodado — PASS",
  "- [x] Ref. 69 sandbox — N/A: nenhum código do alvo executado nesta fixture",
  "- [x] Selo: `node scripts/validate-seal.cjs` — APLICADA: PASS colado no relatório da fixture",
  "",
  "## 21. Prova lógica (Refs. 86–87)",
  "- [x] PL-01 Ref. 86 regra formal escrita por achado de autorização — APLICADA: regra registrada junto ao fingerprint nesta fixture",
  "- [x] PL-02 Modelo usado por achado: grafo de permissão — APLICADA nesta fixture",
  "- [x] PL-03 Contraexemplo procurado por achado — APLICADA: contraexemplo e resultado registrados nesta fixture",
  "- [x] PL-04 Teste executado por achado — APLICADA: caso e saída registrados nesta fixture",
  "- [x] PL-05 Regra dura: nenhum confirmed sem regra formal escrita; sem regra formal fica needs_validation com o motivo — APLICADA nesta fixture",
  "- [x] PL-06 Invariantes: `node scripts/validate-invariants.cjs` — N/A: sem invariantes.json nesta fixture, nenhuma invariante formalizada",
  "- [x] PL-07 Ref. 87 receita de propriedade — N/A: sem propriedade formalizável nesta fixture",
  "- [x] PL-08 Ref. 87 receita de fuzz — N/A: sem parser ou fronteira de entrada nesta fixture",
  "- [x] PL-09 Ref. 87 receita de concorrência — N/A: sem recurso disputado nesta fixture",
  "- [x] PL-10 Ref. 87 receita diferencial — N/A: sem segunda implementação ou oráculo nesta fixture",
  "## 22. Padrões públicos de agências (Ref. 89)",
  "- [x] PA-01 padrão conferido — APLICADA",
  "- [x] PA-02 padrão conferido — APLICADA",
  "- [x] PA-03 padrão conferido — APLICADA",
  "- [x] PA-04 padrão conferido — APLICADA",
  "- [x] PA-05 padrão conferido — APLICADA",
  "- [x] PA-06 padrão conferido — APLICADA",
  "- [x] PA-07 padrão conferido — APLICADA",
  "- [x] PA-08 padrão conferido — APLICADA",
  "- [x] PA-09 padrão conferido — APLICADA",
  "- [x] PA-10 padrão conferido — APLICADA",
  "## 23. Reteste e fechamento (Ref. 90)",
  "- [x] RT-01 Ref. 90 causa raiz nomeada — APLICADA",
  "- [x] RT-02 caso que falhava reexecutado com saida registrada — APLICADA",
  "- [x] RT-03 conferido — APLICADA",
  "- [x] RT-04 regressão completa do escopo afetado executada — APLICADA",
  "- [x] RT-05 conferido — APLICADA",
  "- [x] RT-06 nada apenas tirado de vista, teste ativo — APLICADA",
  "- [x] RT-07 conferido — APLICADA",
  "- [x] RT-08 conferido — APLICADA",
  "- [x] nenhum corrigido_validado sem reteste verde e evidencia — APLICADA",
  "## 24. Prova contra Burp Suite e pentester profissional (Ref. 91)",
  "- [x] BP-01 Ref. 91 recon e mapa de superficie — APLICADA",
  "- [x] BP-02 conferido — APLICADA",
  "- [x] BP-03 IDOR BOLA BFLA testados — APLICADA",
  "- [x] BP-04 conferido — APLICADA",
  "- [x] BP-05 conferido — APLICADA",
  "- [x] BP-06 conferido — APLICADA",
  "- [x] BP-07 conferido — APLICADA",
  "- [x] BP-08 conferido — APLICADA",
  "- [x] BP-09 OOB collaborator declarado — APLICADA",
  "- [x] BP-10 conferido — APLICADA",
  "- [x] BP-11 invariante e matriz de autorizacao — APLICADA",
  "- [x] BP-12 reteste do payload original verde — APLICADA",
  "## 25. Arquitetura de segurança avançada (Ref. 92)",
  "- [x] AR-01 Ref. 92 governanca e inventario — APLICADA",
  "- [x] AR-02 Zero Trust MFA resistente a phishing — APLICADA",
  "- [x] AR-03 conferido — APLICADA",
  "- [x] AR-04 conferido — APLICADA",
  "- [x] AR-05 supply chain SLSA SBOM — APLICADA",
  "- [x] AR-06 backup imutavel restauração testada — APLICADA",
  "- [x] AR-07 conferido — APLICADA",
  "- [x] AR-08 conferido — APLICADA",
  "- [x] AR-09 conferido — APLICADA",
  "- [x] AR-10 invariante exercitado property-based — APLICADA",
  "- [x] AR-11 conferido — APLICADA",
  "- [x] AR-12 conferido — APLICADA",
  "",
].join("\n");

const FINDINGS_BASE = [
  { verdict: "confirmed", fingerprint: "fp-sql", title: "SQLi", severity: { overall_severity: "critical" } },
  { verdict: "confirmed", fingerprint: "fp-idor", title: "IDOR", severity: { overall_severity: "high" } },
  { verdict: "confirmed", fingerprint: "fp-cors", title: "CORS", severity: { overall_severity: "medium" } },
  { verdict: "needs_validation", fingerprint: "fp-hsts", title: "HSTS", blockers: ["Fato fora do repositório."] },
  { verdict: "rejected", fingerprint: "fp-xss", title: "XSS", reason: "Saída escapada." },
];

const LEDGER_BASE = [{ coverage_id: "fixture::unidade-1", surface: "Rota fictícia", status: "covered" }];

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
  "# Relatório técnico — fixture",
  "",
  "Achados confirmados com evidências e limites declarados. Risco residual registrado.",
  "",
].join("\n");

function sha256Arquivo(abs) {
  return crypto.createHash("sha256").update(fs.readFileSync(abs)).digest("hex");
}

function criarPasta(opcoes = {}) {
  const pasta = fs.mkdtempSync(path.join(os.tmpdir(), "blindagem-selo-"));
  const conteudo = {
    "checklist-uso-total.md": opcoes.checklist !== undefined ? opcoes.checklist : CHECKLIST,
    "findings.json": opcoes.findings !== undefined ? opcoes.findings : FINDINGS_BASE,
    "coverage-ledger.json": opcoes.ledger !== undefined ? opcoes.ledger : LEDGER_BASE,
    "achados-lifecycle.json": opcoes.lifecycle !== undefined ? opcoes.lifecycle : LIFECYCLE_BASE,
    "relatorio.md": opcoes.relatorio !== undefined ? opcoes.relatorio : RELATORIO_BASE,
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
  assert.equal(r.resumo.evidencias, 5);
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
    relatorio: `${RELATORIO_BASE}\n${FRASE_DIFF}\n`,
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
      r.erros.some((e) => e.includes("afirmação proibida")),
      `faltou erro de afirmação proibida para: ${frase}\n${r.erros.join("\n")}`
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
  assert.equal(r.erros.filter((e) => e.includes("evidência duplicada")).length, 5);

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
  assert.equal(r.resumo.evidencias, 6);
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
