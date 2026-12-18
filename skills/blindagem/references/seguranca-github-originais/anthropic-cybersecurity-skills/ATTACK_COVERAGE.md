# MITRE ATT&CK Coverage Map

Coverage map for the `mukul975/Anthropic-Cybersecurity-Skills` catalog (Apache-2.0), vendored into the blindagem skill on 2026-12-10 at commit `87435c9b130524649ac81fbc06a886d074600ba5`. The summary, method and limits are here; the technique-to-skill rows are verbatim in the detail files listed at the end.

The map records **291 unique MITRE ATT&CK technique IDs** (across **149 parent techniques**) referenced by the catalog's skills, grouped under the 14 Enterprise ATT&CK tactics (v16) plus an other/cross-tactic bucket. Use it to answer one question: *which catalog skills mention technique Txxxx?* — for spotting coverage gaps, planning detection-engineering priorities, or checking a security program against ATT&CK.

In blindagem this catalog is Fonte 7, a routing reference only (see `../../58-catalogo-818-skills-roteamento.md`): it is not a set of active skills and not authorization to execute anything. Route AppSec work through `index.json` and `SELECAO-APPSEC.md` in this folder first; use this map when the starting point is an ATT&CK technique. Offensive or dual-use skills named here enter only an authorized pentest with written scope.

## Coverage Summary

| Tactic | Techniques referenced |
|:-------|:---------------------:|
| Reconnaissance | 12 |
| Resource Development | 7 |
| Initial Access | 18 |
| Execution | 18 |
| Persistence | 36 |
| Privilege Escalation | 11 |
| Defense Evasion | 48 |
| Credential Access | 27 |
| Discovery | 20 |
| Lateral Movement | 9 |
| Collection | 13 |
| Command and Control | 20 |
| Exfiltration | 12 |
| Impact | 6 |
| Other / cross-tactic | 34 |
| **Total unique techniques** | **291** |

The deepest coverage is Defense Evasion, Persistence and Credential Access; the thinnest is Impact, Resource Development and Lateral Movement. These are raw counts of referenced technique IDs, not percentages of each tactic, so they compare catalog emphasis, not completeness against the ATT&CK matrix.

## How to Read the Detail Rows

Each detail row pairs a technique ID with the catalog skills that teach detection, hunting, exploitation or response for it. Enterprise rows link to the official page, following the pattern `https://attack.mitre.org/techniques/T####/` (sub-techniques: `.../T####/###/`). Skill names are catalog folder names under `skills/<name>/` in the upstream repository; those folders are not vendored here.

Three limits matter before trusting a row:

- **48 rows are truncated** in the original with `+N more` (for example T1059.001 PowerShell lists 5 skills `+29 more`). A truncated row proves coverage exists; it does not list every skill. The full list is not in this vendored copy.
- **The other/cross-tactic bucket** mixes ICS techniques (T08xx), mobile techniques (T14xx), a few Enterprise techniques the generator did not place (T1553.006, T1555, T1578, T1611, T1615, T1620) and odd IDs that look like scan false positives (T0157, T0200, T5577). Treat that bucket as unclassified, not as a fifteenth tactic.
- **Counts are a pinned snapshot, not current upstream.** The original text says 817 skills and generation scanned "753+ SKILL.md and agent.py files", while blindagem's catalog count for the same commit is 818 skills. The discrepancy is in the source; do not quote 817/818 from this file without checking `index.json`.

## How This Was Generated

The upstream map was generated automatically by scanning the catalog's `SKILL.md` and `agent.py` files for technique IDs matching `T####` and `T####.###`, then mapping each ID to its parent tactic using the MITRE ATT&CK Enterprise Matrix v16. Upstream regeneration is `python3 extract_attack.py`; that script is not vendored here, so this copy cannot be regenerated locally — refresh it by re-vendoring from upstream and re-condensing.

Because generation is a text scan, a technique is "covered" when a skill mentions its ID. That is weaker than a reviewed detection or a tested procedure, and it explains the false-positive IDs in the cross-tactic bucket.

## Other Framework Coverage in the Catalog

- **MITRE ATLAS v5.5.0** — 81 skills mapped to adversarial-ML techniques. Key ones: AML.T0051 LLM Prompt Injection (Execution), AML.T0054 LLM Jailbreak (Privilege Escalation), AML.T0088 Generate Deepfakes (AI Attack Staging), AML.T0010 AI Supply Chain Compromise (Initial Access), AML.T0020 Poison Training Data (Resource Development), AML.T0070 RAG Poisoning (Persistence), AML.T0080 AI Agent Context Poisoning (Persistence), AML.T0056 Extract LLM System Prompt (Exfiltration).
- **MITRE D3FEND v1.3** — 11 skills mapped to defensive countermeasures spanning Harden, Detect, Isolate, Deceive, Evict and Restore. Each such skill's `d3fend_techniques` field lists the top 5 countermeasures derived from its ATT&CK tags.
- **NIST AI RMF (AI 100-1)** — 85 skills mapped to subcategories: GOVERN-1.1 and the GenAI-specific GOVERN-6.1, GOVERN-6.2 (responsible deployment policies); MAP-5.1, MAP-5.2, MAP-1.6; MEASURE-2.5, MEASURE-2.7, MEASURE-2.8, MEASURE-2.11; MANAGE-2.4, MANAGE-3.1.

## Detail Files

Open these with `muse.read` only when looking up the skills for a specific technique; each holds the original rows verbatim for its tactics.

- `attack-coverage-detail-1-reconnaissance-to-persistence.md` — Reconnaissance, Resource Development, Initial Access, Execution and Persistence rows.
- `attack-coverage-detail-2-privilege-escalation-to-credential-access.md` — Privilege Escalation, Defense Evasion and Credential Access rows.
- `attack-coverage-detail-3-discovery-to-other.md` — Discovery, Lateral Movement, Collection, Command and Control, Exfiltration, Impact and Other / cross-tactic rows.
