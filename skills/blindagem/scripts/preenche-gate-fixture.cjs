// helper compartilhado pelos testes: preenche o template real de forma honesta
const fs=require("fs"),path=require("path");
function preencherTemplate(perfil="STANDARD"){
  let t=fs.readFileSync(path.join(__dirname,"..","templates","checklist-uso-total.md"),"utf8");
  // remove bloco do outro perfil
  if(perfil==="DIFF") t=t.replace(/### 19-STANDARD[\s\S]*?(?=## 20\.)/,"");
  else t=t.replace(/### 19-DIFF[\s\S]*?(?=### 19-STANDARD)/,"");
  if(perfil==="STANDARD") t=t.split("\n").filter(l=>!l.includes("(Só DEEP)")).join("\n");
  t=t.replace("- Projeto / repo / commit:","- Projeto / repo / commit: fixture-teste @ 0000000");
  t=t.replace(/- \*\*Perfil USO TOTAL declarado: DIFF \/ STANDARD \/ DEEP\*\* \(sem declaração = STANDARD\):/,
    `- **Perfil USO TOTAL declarado: ${perfil}**`);
  t=t.replace(/- Perímetro \(obrigatório[^)]*\):/,"- Perímetro: projeto fixture inteiro, commit 0000000");
  t=t.replace("- Perfil Cloudflare (onda de caça da Fonte 1): quick / standard / deep / scoped (scoped = declarar o recorte):",
    "- Perfil Cloudflare (onda de caça da Fonte 1): standard");
  t=t.replace("- Modo: auditoria (somente leitura) / correção autorizada (listar autorização):","- Modo: auditoria somente leitura");
  t=t.replace("- Data e auditor:","- Data e auditor: 2026-12-28, auditor fixture");
  t=t.replace(/- Sinais procurados[^:\n]*:/,"- Sinais procurados: package.json e src/ varridos, stack Node sem Supabase nem LLM:");
  t=t.replace("- `node scripts/validate-retrieval.cjs` rodado antes da caça — saída:",
    "- `node scripts/validate-retrieval.cjs` rodado antes da caça — saída: PASS 33 rotas");
  t=t.replace("- Gatilhos disparados e onde foram auditados em STANDARD (seção/linha):",
    "- Gatilhos disparados e onde foram auditados em STANDARD (seção/linha): nenhum, fixture sem superfície de gatilho");
  t=t.replace("**Veredito do gate (mudança):** MUDANÇA COMPLETA / MUDANÇA INCOMPLETA (motivo):",
    "**Veredito do gate (mudança):** MUDANÇA COMPLETA");
  t=t.replace("**Veredito do gate (projeto):** COMPLETA / INCOMPLETA (motivo):",
    "**Veredito do gate (projeto):** COMPLETA");
  let n=0;
  t=t.split("\n").map(l=>{
    if(!l.includes("[ ]")) return l;
    n++;
    l=l.replace("[ ]","[x]");
    l=l.replace(/SIM \/ NÃO/,"NÃO");
    l=l.replace(/TRIAGEM APLICADA \/ N\/A: ____/,"TRIAGEM APLICADA");
    l=l.replace(/APLICADA \/ N\/A: ____/,"APLICADA");
    l=l.replace(/\(ou N\/A justificado[^)]*\)/g,"");
    l=l.replace(/ou N\/A: ____/g,"");
    l=l.replace(/\(APLICADA\/N\/A \+ justificativa\)/g,"");
    l=l.replace(/APLICADA \([^)]*\) ou N\/A[^—]*/g,"APLICADA ");
    // linhas sem veredito ganham APLICADA antes da evidência
    if(!/\bAPLICADA\b/.test(l)&&!/\bN\/A\b/.test(l)&&!/\bNÃO\b/.test(l)){
      l=l.replace(/ — evidência:/," — APLICADA — evidência:");
    }
    // N/A residual sem justificativa vira APLICADA
    if(/\bN\/A\b/.test(l)&&!/\bAPLICADA\b/.test(l)){
      l=l.replace(/N\/A[^—]*/,"APLICADA ");
    }
    l=l.replace(/evidência: ____/,`evidência: src/fixture-${n}.ts:${n} conferido nesta fixture`);
    l=l.replace(/____/g,"lente defensiva registrada");
    return l;
  }).join("\n");
  return t;
}
function preencherMetodologiaWeb(){
  let t=fs.readFileSync(path.join(__dirname,"..","templates","checklist-metodologia-web.md"),"utf8");
  let n=0;
  t=t.split("\n").map(l=>{
    if(!l.includes("[ ]")) return l;
    n++;
    l=l.replace("[ ]","[x]");
    l=l.replace(/veredito: ____/,"veredito: APLICADA");
    l=l.replace(/evidência: ____/,`evidência: src/fixture-wh-${n}.ts:${n} conferido nesta fixture`);
    return l;
  }).join("\n");
  t=t.replace("- Projeto / perímetro / perfil: ____","- Projeto / perímetro / perfil: fixture STANDARD");
  return t;
}
module.exports={preencherTemplate,preencherMetodologiaWeb};
