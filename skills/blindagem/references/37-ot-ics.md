# Referência 37 — OT/ICS awareness (Purdue, IEC 62443, IT/OT)

**Nível: Triagem** — esta referência é a triagem da blindagem em OT/ICS: primeira passada com profundidade operacional padrão, limitada ao checklist abaixo. Ela orienta, nomeia limites e manda escalar (bloco final); não é a profundidade completa do domínio, não substitui o especialista nem o processo formal dele, e sozinha não sustenta um `confirmed` fora de AppSec sem evidência reforçada registrada.

## Quando usar
Quando o ambiente toca tecnologia operacional: indústria, energia, água, agroindústria, automação predial, CLP/PLC, SCADA, sensores — rede que comanda processo físico. É ref de **consciência e limite**: em OT, erro de auditoria pode parar produção ou machucar gente. Mapear por documento e entrevista, e saber parar.

## Checklist executável (passivo e documental)
1. **Inventário por documento:** ativos OT por planilha/projeto/diagrama (CLP, IHM/HMI, SCADA, historiador, estação de engenharia, sensores), construído com o responsável do processo — **não** com varredura.
2. **Modelo Purdue — mapear os níveis:** 0/1 (processo físico, CLP, sensores), 2 (supervisão: SCADA/IHM), 3 (operações: historiador, gestão da planta), 3.5 (DMZ industrial), 4/5 (TI/internet). Cada ativo do inventário ganha seu nível no mapa.
3. **Segmentação IT/OT:** existe DMZ industrial (3.5), ou a rede corporativa fala direto com SCADA/CLP? Conexão direta TI→Nível 2/1 = achado mais grave desta ref. Fluxos entre níveis: poucos e nomeados.
4. **Acesso remoto seguro:** fornecedor/integradora só por jump host na DMZ, com MFA, conta nominal, sessão registrada e janela autorizada. VPN direta para dentro da OT ou AnyDesk/TeamViewer sem controle em estação de engenharia = achado.
5. **Passivos que não se escaneiam:** CLP, relé e legado **não** recebem scan ativo, fuzzing nem teste em operação — equipamento antigo pode travar ou atuar o processo físico. Avaliação é por versão/firmware × advisory do fabricante, em documento.
6. **Contas e mídia:** estação de engenharia/SCADA com senha padrão/compartilhada, USB sem controle entre TI e OT, backup de lógica de CLP inexistente/nunca testado = governança.
7. **Patch e janela:** em OT, patch só em parada programada validada pelo fabricante — "sem patch" se julga pelo controle compensatório (segmentação, allowlist, monitoramento), nunca pela régua de TI.

## Mapeamento de frameworks
- **IEC 62443 (âncora):** zonas, conduítes e níveis de segurança (SL) como linguagem do relatório, sem presumir cláusula sem conferir o documento.
- **Modelo Purdue / ISA-95:** arquitetura do mapa de níveis.
- **NIST CSF 2.0:** GV, ID.AM, PR.AA, PR.PS; NIST SP 800-82 (segurança OT) como referência complementar citada sem detalhe presumido.

## Limites de segurança — os mais rígidos da skill
Somente leitura **documental**: diagrama, inventário, entrevista, configuração exportada pelo responsável. **Proibido** scan ativo, probe, teste de credencial ou pacote dirigido a equipamento OT em operação sem autorização formal específica para OT e acompanhamento do responsável pelo processo. Com risco físico, produção crítica ou sem responsável OT: **parar, registrar `needs_validation` e recomendar especialista de segurança OT** — esse é o resultado correto, não uma falha da auditoria.

## No relatório da blindagem
- `confirmed`: fato documental demonstrável (diagrama com TI→CLP direto; fornecedor sem MFA em contrato/configuração).
- `needs_validation`: quase tudo que exigiria tocar o ambiente — com o passo manual e o responsável OT.
- `rejected`: exposição aparente refutada por controle compensatório documentado (fluxo via DMZ, conduíte no mapa 62443).
Card + campo `OT:` (nível Purdue, zona/conduíte, risco ao processo); severidade pelo **impacto físico**.

## Limites desta triagem
- **O que esta triagem prova:** somente fatos documentais: o mapa de níveis Purdue, a segmentação IT/OT e os acessos remotos conforme diagramas, inventário, contratos e entrevistas registrados com o responsável do processo.
- **O que esta triagem NÃO prova:** o estado real de CLP, SCADA e sensores em operação, nem que o processo físico está seguro — nada aqui foi testado no ambiente, de propósito: em OT, testar sem preparo pode parar produção ou machucar gente.
- **Quando parar e escalar:** ao menor sinal de que seria preciso tocar, escanear ou testar equipamento OT, havendo risco físico, produção crítica ou ausência do responsável pelo processo — parar, registrar `needs_validation` e chamar especialista de segurança OT acompanhado desse responsável. Parar aqui é o resultado correto, não uma falha da auditoria.
