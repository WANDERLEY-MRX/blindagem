#!/usr/bin/env node

/**
 * preflight.cjs — Preflight de ferramentas da blindagem (v4.0.0, Ref. 19).
 *
 * Uso: node scripts/preflight.cjs
 * Imprime um bloco pronto para colar no relatório da auditoria, com a
 * presença/ausência de gitleaks, trufflehog, semgrep, osv-scanner, codeql,
 * actionlint e trivy.
 *
 * Segurança do próprio script: ele NÃO instala nada, NÃO acessa rede,
 * NÃO executa o alvo e NÃO executa binário nenhum — nem mesmo com
 * --version. A presença é verificada apenas lendo os diretórios listados
 * em process.env.PATH com fs. Por isso a versão de cada ferramenta fica
 * registrada como "não verificada": quem audita roda `<ferramenta>
 * --version` manualmente e registra a saída no relatório. Ausência de
 * ferramenta vira limitação registrada com o passo manual equivalente —
 * nunca um resultado simulado.
 */

const fs = require("fs");
const path = require("path");

const FERRAMENTAS = [
  {
    nome: "gitleaks",
    uso: "Segredos no código e no histórico do Git: `gitleaks detect --redact` / `gitleaks git`",
    passoManualAusente:
      "grep dirigido pelos padrões das Refs. 09 e 03 (Lei 11) + `git ls-files` para `.env*` versionados; registrar a limitação no relatório.",
  },
  {
    nome: "trufflehog",
    uso: "Segredos com verificação de credencial: `trufflehog git file://. --only-verified=false` (nunca validar credencial contra o provedor sem autorização)",
    passoManualAusente:
      "cobrir a caça de segredos com gitleaks/grep dirigido (Refs. 09 e 03) e registrar a limitação no relatório.",
  },
  {
    nome: "semgrep",
    uso: "SAST: `semgrep scan --config auto` e regras `p/owasp-top-ten`, `p/javascript`, `p/typescript`, `p/react`, `p/nextjs` conforme a stack",
    passoManualAusente:
      "revisão manual pelos checklists das Refs. 02 e 08 + ESLint com `eslint-plugin-security` apenas se o projeto já o tiver; registrar a limitação no relatório.",
  },
  {
    nome: "osv-scanner",
    uso: "Dependências/SCA multi-ecossistema: `osv-scanner -r .` (confira a política de rede do ambiente antes de rodar)",
    passoManualAusente:
      "usar o audit do ecossistema do projeto (`npm audit --omit=dev`, `pnpm audit`, `pip-audit`, `cargo audit` etc. — ver tabela da Ref. 19) e registrar a limitação no relatório.",
  },
  {
    nome: "codeql",
    uso: "SAST com banco de dados semântico: `codeql database create` + `codeql database analyze` (Refs. 43/45)",
    passoManualAusente:
      "revisão manual dirigida por fonte (Refs. 02, 08 e 43) + Semgrep, se presente; registrar a limitação no relatório.",
  },
  {
    nome: "actionlint",
    uso: "Lint de GitHub Actions: `actionlint` no repositório (Refs. 49/54)",
    passoManualAusente:
      "revisão manual dos workflows contra as classes da Ref. 54 (pwn request, expression injection, permissões, checkout de PR) e registrar a limitação.",
  },
  {
    nome: "trivy",
    uso: "SCA/container/IaC: `trivy fs .` / `trivy image <imagem>` (Refs. 46/57; nunca baixar base sem autorização)",
    passoManualAusente:
      "SCA pelo lockfile (Ref. 57) + revisão de Dockerfile/IaC pelas Refs. 46 e 54; registrar a limitação.",
  },
];

function extensoesExecutaveis() {
  if (process.platform === "win32") return [".exe", ".cmd", ".bat", ""];
  return [""];
}

function procurarNoPath(nome) {
  const diretorios = (process.env.PATH || "").split(path.delimiter).filter(Boolean);
  const extensoes = extensoesExecutaveis();
  for (const diretorio of diretorios) {
    for (const ext of extensoes) {
      const candidato = path.join(diretorio, nome + ext);
      try {
        const st = fs.statSync(candidato);
        if (!st.isFile()) continue;
        if (process.platform !== "win32") {
          try {
            fs.accessSync(candidato, fs.constants.X_OK);
          } catch {
            continue;
          }
        }
        return candidato;
      } catch {
        // não está neste diretório — segue procurando
      }
    }
  }
  return null;
}

function main() {
  const linhas = [];
  linhas.push("## Preflight de ferramentas (Ref. 19 — scripts/preflight.cjs)");
  linhas.push("");
  linhas.push(
    "Presença verificada lendo os diretórios do PATH (nenhum binário foi executado; nenhum alvo foi executado; nada foi instalado; nenhuma rede foi acessada)."
  );
  linhas.push("");
  for (const ferramenta of FERRAMENTAS) {
    const encontrado = procurarNoPath(ferramenta.nome);
    if (encontrado) {
      linhas.push(`- **${ferramenta.nome}:** PRESENTE — caminho: ${encontrado}`);
      linhas.push(
        `  - Versão: não verificada por este script — rode \`${ferramenta.nome} --version\` e registre a saída aqui.`
      );
      linhas.push(`  - Uso previsto: ${ferramenta.uso}`);
    } else {
      linhas.push(`- **${ferramenta.nome}:** AUSENTE — não encontrado no PATH deste ambiente`);
      linhas.push(`  - Uso que fica sem a ferramenta: ${ferramenta.uso}`);
      linhas.push(`  - Passo manual equivalente (registrar como limitação, nunca como resultado simulado): ${ferramenta.passoManualAusente}`);
    }
  }
  linhas.push("");
  linhas.push(
    "Limite: o preflight só inventaria a presença das ferramentas no PATH. Saída de ferramenta é pista, não achado — " +
      "todo apontamento passa pela validação adversarial (Refs. 01/10) antes de virar `confirmed`. " +
      "Ferramenta ausente entra no relatório como limitação, com o passo manual acima."
  );
  console.log(linhas.join("\n"));
}

main();
