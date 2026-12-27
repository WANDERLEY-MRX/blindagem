#!/usr/bin/env node

/**
 * validate-gate.test.cjs — Testes do scripts/validate-gate.cjs (blindagem, v6.2.0).
 *
 * Uso: node scripts/validate-gate.test.cjs   (ou: node --test scripts/validate-gate.test.cjs)
 *
 * Cada caso monta uma pasta de auditoria fictícia em diretório temporário
 * (fs.mkdtempSync em os.tmpdir()) e roda o validador como processo filho,
 * conferindo a saída e o código de saída. Nenhum dado real é usado.
 */

const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const os = require("os");
const path = require("path");
const { spawnSync } = require("child_process");

const VALIDADOR = path.join(__dirname, "validate-gate.cjs");

const CHECKLIST_COMPLETO = [
  "# Checklist USO TOTAL — fixture fictícia",
  "",
  "## 0. Identificação",
  "- Projeto / repo / commit: fixture-teste @ 0000000",
  "- **Perfil USO TOTAL declarado: STANDARD**",
  "",
  "## 1. Fonte 1",
  "- [x] Ref. 01 lida e aplicada (ledger, caça por cobertura, validação adversarial)",
  "- [x] `node validate-findings.cjs findings.json` rodado — saída colada no relatório: PASS",
  "- [x] Ref. 17 Supabase a fundo — N/A: sem Supabase, nenhum pacote @supabase no package.json nem import no código",
  "",
  "## 6. Fonte 5 — Trail of Bits",
  "- [x] Ref. 43 SAST — rodado: semgrep ausente, limitação registrada no relatório",
  "",
  "## 7. Fonte 6 — revisão de código/PR/arquitetura",
  "- [x] Ref. 56 autorização por objeto — N/A: fixture sem endpoint com dado de usuário",
  "",
  "## 8. Fonte 7 — catálogo",
  "- [x] `index.json` — N/A: nenhuma classe fora das Refs. 01–57",
  "",
  "## 9. Fonte 8 — Top 9 da Snyk",
  "- [x] Item #1 Trail of Bits Code Audit — APLICADA via Fonte 5, seção 6 desta fixture",
  "- [x] Item #2 Trail of Bits YARA authoring — N/A: sem detecção de malware nesta fixture",
  "- [x] Item #3 Snyk Fix / correção validada em lote (Ref. 60) — N/A: modo auditoria sem autorização de correção",
  "- [x] Item #4 SecSkills / pentest autorizado (Ref. 61) — N/A: sem escopo ofensivo autorizado nesta fixture",
  "- [x] Item #5 Claude Code OWASP / lente OWASP-ASVS (Ref. 62) — APLICADA: categorias varridas nesta fixture",
  "- [x] Item #6 Trail of Bits Building Secure Contracts — N/A: sem contrato inteligente nesta fixture",
  "- [x] Item #7 Snyk Learning Path (Ref. 63) — N/A: pedido é auditoria, trilha não emite veredito",
  "- [x] Item #8 Awesome/SecLists, bug bounty e CTF (Ref. 64) — N/A: sem escopo autorizado nesta fixture",
  "- [x] Item #9 Agentic Framework / threat model e IAM (Ref. 65) — N/A: sem mudança de arquitetura nesta fixture",
  "",
  "## 10. Fonte 9 — segurança ofensiva (Refs. 70–72)",
  "- [x] F9-01 bug-hunting — APLICADA: classe IDOR consultada nesta fixture",
  "- [x] F9-02 penetration-testing — N/A: sem infraestrutura ou cloud nesta fixture",
  "- [x] F9-03 ai-red-teaming — N/A: sem LLM ou agente nesta fixture",
  "- [x] F9-04 red-teaming — N/A: sem operação ofensiva autorizada nesta fixture",
  "- [x] F9-05 incident-response — N/A: sem incidente nesta fixture",
  "- [x] F9-06 exploit-development — N/A: sem binário nativo nesta fixture",
  "- [x] F9-07 forensics-ir — N/A: sem análise de memória nesta fixture",
  "- [x] F9-08 malware-analysis — N/A: sem arquivo suspeito nesta fixture",
  "- [x] F9-09 osint — N/A: sem reconhecimento externo autorizado nesta fixture",
  "- [x] F9-10 reconnaissance — N/A: sem reconhecimento externo autorizado nesta fixture",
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
  "- [x] 33 Gestão de vulnerabilidades — TRIAGEM APLICADA: fixture de teste",
  "",
  "## 12. Fechamento",
  "- [x] Todo `needs_validation` tem: fato exato que falta + plano seguro (sem severidade)",
  "- [x] Nunca afirmar \"completamente seguro / anti qualquer ataque\": registrar risco residual",
  "",
  "## 13. Fechamento por perfil",
  "",
  "**Veredito do gate (projeto):** COMPLETA",
  "",
  "## 20. Prova, frescor e selo (v5.0.0)",
  "- [x] Ref. 66 cânone lido e aplicado — N/A: fixture sintética sem lente de cânone; perímetro só de teste",
  "- [x] Ref. 67 estado da arte 2026 e `node scripts/freshness.cjs --date 2026-12-18` rodado — saída: total 27, atual 27, revisar 0, vencido 0",
  "- [x] Ref. 68 prova e ciclo de vida: `node scripts/validate-lifecycle.cjs` rodado — PASS (achado low aberto, nenhum high/critical)",
  "- [x] Ref. 69 sandbox — N/A: nenhum código do alvo executado nesta fixture; tudo que dependia de execução está como needs_validation",
  "- [x] Selo: `node scripts/validate-seal.cjs` — N/A: relatório da fixture não afirma selo/selado",
  "",
  "## 21. Prova lógica (Refs. 86–87)",
  "- [x] PL-01 Ref. 86 regra formal escrita por achado de autorização — APLICADA: regra registrada junto ao fingerprint nesta fixture",
  "- [x] PL-02 Modelo usado por achado: invariante — APLICADA nesta fixture",
  "- [x] PL-03 Contraexemplo procurado por achado — APLICADA: nenhum contraexemplo encontrado, procura registrada nesta fixture",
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

const FINDINGS_OK = JSON.stringify(
  [
    {
      verdict: "confirmed",
      fingerprint: "fixture-confirmado",
      title: "Exemplo fictício confirmado",
      severity: { overall_severity: "low" },
    },
    {
      verdict: "needs_validation",
      fingerprint: "fixture-a-validar",
      title: "Exemplo fictício a validar",
      blockers: ["Fato fora do repositório não disponível nesta fixture."],
    },
  ],
  null,
  2
);

const LEDGER_OK = JSON.stringify(
  [
    {
      coverage_id: "fixture::unidade-1",
      surface: "Rota fictícia",
      status: "covered",
    },
  ],
  null,
  2
);

function montarPasta({ checklist = CHECKLIST_COMPLETO, findings = FINDINGS_OK, ledger = LEDGER_OK } = {}) {
  const pasta = fs.mkdtempSync(path.join(os.tmpdir(), "blindagem-gate-"));
  if (checklist !== null) fs.writeFileSync(path.join(pasta, "checklist-uso-total.md"), checklist, "utf8");
  if (findings !== null) fs.writeFileSync(path.join(pasta, "findings.json"), findings, "utf8");
  if (ledger !== null) fs.writeFileSync(path.join(pasta, "coverage-ledger.json"), ledger, "utf8");
  return pasta;
}

function rodarValidador(pasta) {
  const resultado = spawnSync(process.execPath, [VALIDADOR, pasta], { encoding: "utf8" });
  return {
    status: resultado.status,
    saida: `${resultado.stdout || ""}${resultado.stderr || ""}`,
  };
}

test("(a) fixture completa → PASS (exit 0)", () => {
  const pasta = montarPasta();
  const r = rodarValidador(pasta);
  assert.equal(r.status, 0, `esperava exit 0, saída: ${r.saida}`);
  assert.match(r.saida, /PASS/);
  assert.match(r.saida, /Limite:/);
});

test("(b) N/A sem justificativa → FAIL (exit 1)", () => {
  const checklist = CHECKLIST_COMPLETO.replace(
    "- [x] Ref. 17 Supabase a fundo — N/A: sem Supabase, nenhum pacote @supabase no package.json nem import no código",
    "- [x] Ref. 17 Supabase a fundo (ou N/A justificado)"
  );
  const pasta = montarPasta({ checklist });
  const r = rodarValidador(pasta);
  assert.equal(r.status, 1, `esperava exit 1, saída: ${r.saida}`);
  assert.match(r.saida, /FAIL/);
  assert.match(r.saida, /N\/A sem justificativa/);
});

test("(c) checkbox em branco → FAIL (exit 1)", () => {
  const checklist = CHECKLIST_COMPLETO.replace(
    "- [x] Ref. 01 lida e aplicada (ledger, caça por cobertura, validação adversarial)",
    "- [ ] Ref. 01 lida e aplicada (ledger, caça por cobertura, validação adversarial)"
  );
  const pasta = montarPasta({ checklist });
  const r = rodarValidador(pasta);
  assert.equal(r.status, 1, `esperava exit 1, saída: ${r.saida}`);
  assert.match(r.saida, /FAIL/);
  assert.match(r.saida, /checkbox não marcado/);
});

test("(d) needs_validation com severity → FAIL (exit 1)", () => {
  const findings = JSON.stringify(
    [
      {
        verdict: "needs_validation",
        fingerprint: "fixture-a-validar-com-severidade",
        title: "Exemplo fictício a validar",
        severity: { overall_severity: "high" },
        blockers: ["Fato fora do repositório não disponível nesta fixture."],
      },
    ],
    null,
    2
  );
  const pasta = montarPasta({ findings });
  const r = rodarValidador(pasta);
  assert.equal(r.status, 1, `esperava exit 1, saída: ${r.saida}`);
  assert.match(r.saida, /FAIL/);
  assert.match(r.saida, /needs_validation/);
  assert.match(r.saida, /severity/);
});

test("(extra) findings.json ausente → FAIL (exit 1)", () => {
  const pasta = montarPasta({ findings: null });
  const r = rodarValidador(pasta);
  assert.equal(r.status, 1, `esperava exit 1, saída: ${r.saida}`);
  assert.match(r.saida, /Arquivo ausente: findings\.json/);
});

test("(extra) coverage-ledger.json que não é array → FAIL (exit 1)", () => {
  const pasta = montarPasta({ ledger: JSON.stringify({ unidades: [] }) });
  const r = rodarValidador(pasta);
  assert.equal(r.status, 1, `esperava exit 1, saída: ${r.saida}`);
  assert.match(r.saida, /coverage-ledger\.json: o topo do arquivo deve ser um array/);
});

test("(extra) checklist sem a seção da Fonte 7 → FAIL (exit 1)", () => {
  const checklist = CHECKLIST_COMPLETO.replace(
    "## 8. Fonte 7 — catálogo\n- [x] `index.json` — N/A: nenhuma classe fora das Refs. 01–57\n",
    ""
  );
  const pasta = montarPasta({ checklist });
  const r = rodarValidador(pasta);
  assert.equal(r.status, 1, `esperava exit 1, saída: ${r.saida}`);
  assert.match(r.saida, /seção obrigatória ausente — Fonte 7/);
});

test("(extra) checklist sem a seção da Fonte 8 → FAIL (exit 1)", () => {
  const checklist = CHECKLIST_COMPLETO.replace(/## 9\. Fonte 8[\s\S]*?(?=## 10\. Fonte 9)/, "");
  const pasta = montarPasta({ checklist });
  const r = rodarValidador(pasta);
  assert.equal(r.status, 1, `esperava exit 1, saída: ${r.saida}`);
  assert.match(r.saida, /seção obrigatória ausente — Fonte 8/);
});

test("(extra) Fonte 8 com item faltando → FAIL (exit 1)", () => {
  const checklist = CHECKLIST_COMPLETO.replace(/- \[x\] Item #4[^\n]*\n/, "");
  const pasta = montarPasta({ checklist });
  const r = rodarValidador(pasta);
  assert.equal(r.status, 1, `esperava exit 1, saída: ${r.saida}`);
  assert.match(r.saida, /Fonte 8 item #4/);
});

test("(extra) Fonte 8 com N/A sem justificativa → FAIL (exit 1)", () => {
  const checklist = CHECKLIST_COMPLETO.replace(
    "- [x] Item #3 Snyk Fix / correção validada em lote (Ref. 60) — N/A: modo auditoria sem autorização de correção",
    "- [x] Item #3 Snyk Fix / correção validada em lote (Ref. 60) — N/A"
  );
  const pasta = montarPasta({ checklist });
  const r = rodarValidador(pasta);
  assert.equal(r.status, 1, `esperava exit 1, saída: ${r.saida}`);
  assert.match(r.saida, /N\/A sem justificativa/);
});

test("(v5.0) checklist sem a seção 20 (prova, frescor e selo) → FAIL", () => {
  const checklist = CHECKLIST_COMPLETO.replace(/## 20\. Prova, frescor e selo[\s\S]*$/, "");
  const pasta = montarPasta({ checklist });
  const r = rodarValidador(pasta);
  assert.equal(r.status, 1, `esperava exit 1, saída: ${r.saida}`);
  assert.match(r.saida, /seção obrigatória ausente — Prova, frescor e selo/);
});

test("(v5.0) seção 20 sem a linha Ref. 66 → FAIL", () => {
  const checklist = CHECKLIST_COMPLETO.replace(/- \[x\] Ref\. 66[^\n]*\n/, "");
  const pasta = montarPasta({ checklist });
  const r = rodarValidador(pasta);
  assert.equal(r.status, 1, `esperava exit 1, saída: ${r.saida}`);
  assert.match(r.saida, /seção 20 sem a linha obrigatória — Ref\. 66/);
});

test("(v5.0) seção 20 sem a linha Ref. 67 → FAIL", () => {
  const checklist = CHECKLIST_COMPLETO.replace(/- \[x\] Ref\. 67[^\n]*\n/, "");
  const pasta = montarPasta({ checklist });
  const r = rodarValidador(pasta);
  assert.equal(r.status, 1, `esperava exit 1, saída: ${r.saida}`);
  assert.match(r.saida, /seção 20 sem a linha obrigatória — Ref\. 67/);
});

test("(v5.0) seção 20 sem a linha Ref. 68 → FAIL", () => {
  const checklist = CHECKLIST_COMPLETO.replace(/- \[x\] Ref\. 68[^\n]*\n/, "");
  const pasta = montarPasta({ checklist });
  const r = rodarValidador(pasta);
  assert.equal(r.status, 1, `esperava exit 1, saída: ${r.saida}`);
  assert.match(r.saida, /seção 20 sem a linha obrigatória — Ref\. 68/);
});

test("(v5.0) seção 20 sem a linha Ref. 69 → FAIL", () => {
  const checklist = CHECKLIST_COMPLETO.replace(/- \[x\] Ref\. 69[^\n]*\n/, "");
  const pasta = montarPasta({ checklist });
  const r = rodarValidador(pasta);
  assert.equal(r.status, 1, `esperava exit 1, saída: ${r.saida}`);
  assert.match(r.saida, /seção 20 sem a linha obrigatória — Ref\. 69/);
});

test("(v5.0) seção 20 sem freshness.cjs, validate-lifecycle.cjs ou validate-seal.cjs → FAIL", () => {
  const semFresh = CHECKLIST_COMPLETO.replace(/`node scripts\/freshness\.cjs[^`]*`/g, "verificação manual de datas");
  let r = rodarValidador(montarPasta({ checklist: semFresh }));
  assert.equal(r.status, 1, r.saida);
  assert.match(r.saida, /seção 20 sem a linha obrigatória — frescor executável/);
  const semLife = CHECKLIST_COMPLETO.replace(/`node scripts\/validate-lifecycle\.cjs`/g, "conferência manual");
  r = rodarValidador(montarPasta({ checklist: semLife }));
  assert.equal(r.status, 1, r.saida);
  assert.match(r.saida, /seção 20 sem a linha obrigatória — ciclo de vida executável/);
  const semValidateSeal = CHECKLIST_COMPLETO.replace(/`node scripts\/validate-seal\.cjs`/g, "conferência manual");
  r = rodarValidador(montarPasta({ checklist: semValidateSeal }));
  assert.equal(r.status, 1, r.saida);
  assert.match(r.saida, /seção 20 sem a linha obrigatória — validador do selo/);
});

test("(v5.1) checklist sem a seção da Fonte 9 → FAIL (exit 1)", () => {
  const checklist = CHECKLIST_COMPLETO.replace(/## 10\. Fonte 9[\s\S]*?(?=## 11\. Fonte 10)/, "");
  const pasta = montarPasta({ checklist });
  const r = rodarValidador(pasta);
  assert.equal(r.status, 1, `esperava exit 1, saída: ${r.saida}`);
  assert.match(r.saida, /seção obrigatória ausente — Fonte 9/);
});

test("(v5.1) Fonte 9 com domínio faltando → FAIL (exit 1)", () => {
  const checklist = CHECKLIST_COMPLETO.replace(/- \[x\] F9-04[^\n]*\n/, "");
  const pasta = montarPasta({ checklist });
  const r = rodarValidador(pasta);
  assert.equal(r.status, 1, `esperava exit 1, saída: ${r.saida}`);
  assert.match(r.saida, /Fonte 9 F9-04/);
});

test("(v5.1) Fonte 9 com N/A sem justificativa → FAIL (exit 1)", () => {
  const checklist = CHECKLIST_COMPLETO.replace(
    "- [x] F9-03 ai-red-teaming — N/A: sem LLM ou agente nesta fixture",
    "- [x] F9-03 ai-red-teaming — N/A"
  );
  const pasta = montarPasta({ checklist });
  const r = rodarValidador(pasta);
  assert.equal(r.status, 1, `esperava exit 1, saída: ${r.saida}`);
  assert.match(r.saida, /N\/A sem justificativa/);
});

test("reprova linha da Fonte 12 ausente (F12-26)", () => {
  const checklist = CHECKLIST_COMPLETO.replace(/- \[x\] F12-26.*\n/, "");
  const r = rodarValidador(montarPasta({ checklist }));
  assert.equal(r.status, 1, r.saida);
  assert.match(r.saida, /Fonte 12 F12-26/);
});
test("reprova ponto da Fonte 13 ausente (F13-08)", () => {
  const checklist = CHECKLIST_COMPLETO.replace(/- \[x\] F13-08.*\n/, "");
  const r = rodarValidador(montarPasta({ checklist }));
  assert.equal(r.status, 1);
  assert.match(r.saida, /Fonte 13 F13-08/);
});
test("reprova livro da Fonte 14 ausente (F14-10)", () => {
  const checklist = CHECKLIST_COMPLETO.replace(/- \[x\] F14-10.*\n/, "");
  const r = rodarValidador(montarPasta({ checklist }));
  assert.equal(r.status, 1);
  assert.match(r.saida, /Fonte 14 F14-10/);
});


test("reprova seção da Fonte 10 ausente", () => {
  const checklist = CHECKLIST_COMPLETO.replace("## 11. Fonte 10", "## 11. Outra");
  const r = rodarValidador(montarPasta({ checklist }));
  assert.equal(r.status, 1, r.saida);
  assert.match(r.saida, /Fonte 10/);
});

test("reprova linha da Fonte 15 ausente (F15-18)", () => {
  const checklist = CHECKLIST_COMPLETO.replace(/- \[x\] F15-18.*\n/, "");
  const r = rodarValidador(montarPasta({ checklist }));
  assert.equal(r.status, 1);
  assert.match(r.saida, /Fonte 15 F15-18/);
});
test("reprova Fonte 15 com N/A sem justificativa", () => {
  const checklist = CHECKLIST_COMPLETO.replace("- [x] F15-11 APLICADA", "- [x] F15-11 N/A");
  const r = rodarValidador(montarPasta({ checklist }));
  assert.equal(r.status, 1);
  assert.match(r.saida, /N\/A sem justificativa/);
});
test("reprova seção da Fonte 15 ausente", () => {
  const checklist = CHECKLIST_COMPLETO.replace("## 16. Fonte 15 — Web Security Review", "## 16. Outra");
  const r = rodarValidador(montarPasta({ checklist }));
  assert.equal(r.status, 1, r.saida);
  assert.match(r.saida, /Fonte 15/);
});

test("(v6.2) gate completo com a seção 21 (prova lógica) → PASS (exit 0)", () => {
  assert.match(CHECKLIST_COMPLETO, /^## 21\. Prova lógica/m);
  const r = rodarValidador(montarPasta());
  assert.equal(r.status, 0, `esperava exit 0, saída: ${r.saida}`);
  assert.match(r.saida, /PASS/);
});

test("(v6.2) checklist sem a seção 21 (prova lógica) → FAIL (exit 1)", () => {
  const checklist = CHECKLIST_COMPLETO.replace(/## 21\. Prova lógica[\s\S]*$/, "");
  const r = rodarValidador(montarPasta({ checklist }));
  assert.equal(r.status, 1, `esperava exit 1, saída: ${r.saida}`);
  assert.match(r.saida, /seção obrigatória ausente — Prova lógica \(seção 21\)/);
});

test("(v6.2) seção 21 com marcador ausente (PL-05) → FAIL (exit 1)", () => {
  const checklist = CHECKLIST_COMPLETO.replace(/- \[x\] PL-05[^\n]*\n/, "");
  const r = rodarValidador(montarPasta({ checklist }));
  assert.equal(r.status, 1, `esperava exit 1, saída: ${r.saida}`);
  assert.match(r.saida, /seção 21 sem o marcador obrigatório — prova lógica PL-05/);
});

test("(v6.2) seção 21 sem a linha validate-invariants.cjs → FAIL (exit 1)", () => {
  const checklist = CHECKLIST_COMPLETO.replace(/`node scripts\/validate-invariants\.cjs`/g, "conferência manual");
  const r = rodarValidador(montarPasta({ checklist }));
  assert.equal(r.status, 1, `esperava exit 1, saída: ${r.saida}`);
  assert.match(r.saida, /seção 21 sem a linha obrigatória — validador de invariantes/);
});

test("(v6.2) seção 21 com N/A sem justificativa → FAIL (exit 1)", () => {
  const checklist = CHECKLIST_COMPLETO.replace(
    "- [x] PL-08 Ref. 87 receita de fuzz — N/A: sem parser ou fronteira de entrada nesta fixture",
    "- [x] PL-08 Ref. 87 receita de fuzz — N/A"
  );
  const r = rodarValidador(montarPasta({ checklist }));
  assert.equal(r.status, 1, `esperava exit 1, saída: ${r.saida}`);
  assert.match(r.saida, /N\/A sem justificativa/);
});
