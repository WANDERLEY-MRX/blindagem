#!/usr/bin/env node
// cloudflare-validate.cjs — executa os validadores ORIGINAIS da Cloudflare
// com o shim de compatibilidade de plataforma (Windows) sem modificá-los.
//
// Uso:
//   node scripts/cloudflare-validate.cjs findings <findings.json> [report-schema.json]
//   node scripts/cloudflare-validate.cjs ledger   <coverage-ledger.json>
//
// Os originais ficam em references/cloudflare-originais/. O exit code e a
// saída são os do validador; este wrapper só carrega o shim antes.
const path = require("path");
const { spawnSync } = require("child_process");

const root = path.join(__dirname, "..");
const shim = path.join(__dirname, "cloudflare-validator-shim.cjs");
const originais = path.join(root, "references", "cloudflare-originais");

const tipos = {
  findings: "validate-findings.cjs",
  ledger: "validate-coverage-ledger.cjs",
  "coverage-ledger": "validate-coverage-ledger.cjs",
};

function main() {
  const tipo = process.argv[2];
  const arquivo = process.argv[3];
  const extra = process.argv[4];
  if (process.argv.length > 5) {
    console.error("FAIL: argumento extra não aceito — nada é ignorado em silêncio.");
    process.exit(1);
  }
  if (extra && tipo !== "findings") {
    console.error("FAIL: schema extra só vale para findings; para ledger ele seria ignorado em silêncio.");
    process.exit(1);
  }
  if (extra && !require("fs").existsSync(path.resolve(extra))) {
    console.error(`FAIL: schema informado não existe: ${extra}`);
    process.exit(1);
  }
  const validador = tipos[tipo];
  if (!validador || !arquivo) {
    console.error("Uso: node scripts/cloudflare-validate.cjs <findings|ledger> <arquivo> [schema]");
    console.error("Ex.: node scripts/cloudflare-validate.cjs findings findings.json");
    console.error("     node scripts/cloudflare-validate.cjs ledger coverage-ledger.json");
    process.exit(1);
  }
  const args = ["--require", shim, path.join(originais, validador), path.resolve(arquivo)];
  if (extra) args.push(path.resolve(extra));
  const resultado = spawnSync(process.execPath, args, { stdio: "inherit" });
  if (resultado.error) {
    console.error(`FAIL: não foi possível executar o validador: ${resultado.error.message}`);
    process.exit(1);
  }
  process.exit(resultado.status === null ? 1 : resultado.status);
}

main();
