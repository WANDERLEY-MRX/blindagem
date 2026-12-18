# OWASP Security Best Practices 2025–2026

Index to the four current OWASP standards used in reviews: Top 10:2025, ASVS 5.0.0, Top 10 for LLM Applications 2026, and Top 10 for Agentic Applications 2026. This file holds the names, numbers, and traps that are easy to get wrong from memory; per-item attack vectors, code examples, and mitigations live in the detail files listed at the end — open the one the task needs.

Last verified against upstream sources: July 2026. Category names, ASVS chapter structure, and ASVS requirement IDs/levels were checked directly against the OWASP repositories in Sources below.

## OWASP Top 10:2025

Category names are verbatim from [owasp.org/Top10/2025](https://owasp.org/Top10/2025/). Three categories were **renamed** from 2021 — using the old names is a common tell that a reference is out of date — and two are new (A03, A10).

| Rank | Category | Change from 2021 | Core check |
|------|----------|------------------|------------|
| A01 | Broken Access Control | Unchanged #1 | Deny by default; enforce ownership server-side, including POST/PUT/DELETE; watch IDOR, privilege escalation, CORS |
| A02 | Security Misconfiguration | Up from #5 | Hardening present, no default credentials or unnecessary features, no stack traces, cloud storage not public, CSP/HSTS/X-Frame-Options sent |
| A03 | Software Supply Chain Failures | **NEW** (expanded from A06:2021) | Lockfiles with integrity hashes, SBOM, monitored dependencies, no dependency confusion/typosquatting, controlled CI/CD |
| A04 | Cryptographic Failures | Down from #2 | TLS 1.2+ in transit, encryption at rest, AES-256-GCM/Argon2/bcrypt, no MD5/SHA1/DES/ECB, keys in HSM/vault |
| A05 | Injection | Down from #3 | Parameterized queries and safe APIs only; allowlist validation; type-check NoSQL inputs; no shell concatenation |
| A06 | Insecure Design | Down from #4 | Threat model done; rate limits, account lockout, tenant isolation, fraud controls designed in, not bolted on |
| A07 | Authentication Failures | **Renamed** from "Identification and Authentication Failures" | MFA, breached-password checks, NIST 800-63b policy, no enumeration, server-side sessions regenerated after login and killed on logout |
| A08 | Software or Data Integrity Failures | **Renamed** — "or", not "and" | Signed/verified updates and packages, SRI on CDN scripts, no unsafe deserialization (pickle), segregated CI/CD |
| A09 | Security Logging and Alerting Failures | **Renamed** from "...and Monitoring Failures" | Logins, access-control and validation failures logged in consumable format, shipped off-box, alerting thresholds set, incident plan (NIST 800-61r2) |
| A10 | Mishandling of Exceptional Conditions | **NEW** | Fail-closed on error, generic errors to users with detail only in logs, graceful degradation, error paths tested |

## OWASP ASVS 5.0.0

Released May 2025. **5.0 renumbered everything**: it is a structural rewrite, not an increment. Chapters were reordered, split, and renamed, so **4.0 requirement IDs do not carry over**. In 4.0, `V2` was Authentication and `V2.1.1` was the password-length rule; in 5.0, `V2` is Validation and Business Logic and authentication lives in `V6`. Any reference still citing `V2.1.1` for passwords is describing 4.0. Chapter list and requirement text are taken from [github.com/OWASP/ASVS](https://github.com/OWASP/ASVS/tree/master/5.0/en).

Levels are defined by the proportion of requirements they cover, not by fixed application categories. Organizations should tailor their own profile — omitting irrelevant chapters (GraphQL, WebRTC, SOAP if unused) — starting from L1 and advancing based on risk.

| Level | Share of requirements | Intent |
|-------|----------------------|--------|
| L1 | ~20% | Minimum bar; deliberately kept small to lower the barrier to entry. Not necessarily verifiable by pure black-box testing. |
| L2 | ~50% (≈70% cumulative) | What most applications should be striving for. |
| L3 | remaining ~30% | Highest assurance, for systems that must demonstrate it. |

| # | Chapter | # | Chapter |
|---|---------|---|---------|
| V1 | Encoding and Sanitization | V10 | OAuth and OIDC |
| V2 | Validation and Business Logic | V11 | Cryptography |
| V3 | Web Frontend Security | V12 | Secure Communication |
| V4 | API and Web Service | V13 | Configuration |
| V5 | File Handling | V14 | Data Protection |
| V6 | Authentication | V15 | Secure Coding and Architecture |
| V7 | Session Management | V16 | Security Logging and Error Handling |
| V8 | Authorization | V17 | WebRTC |
| V9 | Self-contained Tokens | | |

Key points that contradict common assumptions:

- **ASVS 5.0 has no Level 1 logging requirements.** The entire V16 chapter begins at L2, so an L1-only application is not required to log security events at all.
- Passwords (V6): at least 8 characters, minimum of 15 strongly recommended (6.2.1); checked against at least the top 3000 most common passwords (6.2.4) and, at L2, a breached-password set (6.2.12); any composition permitted, no character-class rules (6.2.5); paste, browser helpers, and password managers permitted (6.2.7); verified exactly as received, no truncation or case transformation (6.2.8); no forced periodic rotation at L2 (6.2.10).
- MFA, or a documented combination of single factors, at L2 (6.3.3); **at L3 one factor must be hardware-based and phishing-resistant** (e.g. a FIDO key requiring a user-initiated action). Credential-stuffing/brute-force controls and no default accounts (`root`, `admin`, `sa`) are L1 (6.3.1, 6.3.2).
- Sessions (V7): verified in a trusted backend; reference tokens unique, CSPRNG-generated, at least 128 bits of entropy; new token on authentication/re-authentication; unusable after logout/expiry; all sessions end when an account is disabled or deleted.
- Authorization (V8): function-level and per-data-item access restricted to explicit permissions (mitigates IDOR/BOLA), enforced at a trusted service layer the client cannot manipulate.
- Logging (V16, all L2): when/where/who/what metadata on synchronized clocks; authentication operations and failed authorization logged (**at L3, all authorization decisions**); log-injection encoding; logs protected and shipped to a separate system; generic error message to the consumer (16.5.1).

## OWASP Top 10 for LLM Applications 2026

Applies to any application that calls a model — chatbots, RAG pipelines, copilots, summarizers, and function-calling tools. The Agentic list builds on this one; if a system has autonomy, tools, or memory, review it against **both**.

The 2026 edition reordered the list. Much material still cites 2025 IDs; translate them, and always write the risk name with the ID:

| 2025 ID | Risk | 2026 ID |
|---|---|---|
| LLM03 | Supply Chain | LLM04 |
| LLM04 | Data and Model Poisoning | LLM05 |
| LLM05 | Improper Output Handling | LLM10 |
| LLM06 | Excessive Agency | LLM03 |
| LLM07 | System Prompt Leakage, now Hidden Context Exposure | LLM08 |
| LLM08 | Vector and Embedding Weaknesses | LLM09 |
| LLM09 | Misinformation | LLM07 |
| LLM10 | Unbounded Consumption | LLM06 |

LLM01 and LLM02 are unchanged.

| # | Risk | Core failure |
|---|------|--------------|
| LLM01 | Prompt Injection | Instructions and data share one untrusted channel, including images, audio, and tool output; no parameterized-query equivalent exists, so defense in depth only |
| LLM02 | Sensitive Information Disclosure | Model reveals data it should never have been able to reach; enforce access control at retrieval, not after generation |
| LLM03 | Excessive Agency | Model can do more than the task requires; scope tools/credentials to the acting user, gate irreversible actions |
| LLM04 | Supply Chain | Model, adapter, or dataset provenance unverified; pin versions, verify signatures, avoid pickle-backed weights |
| LLM05 | Data and Model Poisoning | Training or fine-tuning corpus manipulated; track provenance, review continuously-updated indexes |
| LLM06 | Unbounded Consumption | No ceiling on tokens, calls, or cost; reserve budget atomically before the call, cap depth, hard timeouts |
| LLM07 | Misinformation | Ungrounded output consumed as fact; hallucinated packages enable slopsquatting — verify before install |
| LLM08 | Hidden Context Exposure | Secrets or security logic placed in the system prompt or other hidden context; assume all of it is extractable |
| LLM09 | Vector and Embedding Weaknesses | Retrieval crosses tenant or trust boundaries; isolate at index/namespace level, ACL chunks at index time |
| LLM10 | Improper Output Handling | Model output, including generated code, trusted by a downstream sink; validate like a raw request body |

## OWASP Top 10 for Agentic Applications 2026

Published by the OWASP GenAI Security Project for AI agents, multi-agent systems, and autonomous applications — systems that plan, use tools, and persist state rather than just generating text. It extends the LLM Top 10 rather than replacing it.

| ID | Risk | Description |
|----|------|-------------|
| ASI01 | Agent Goal Hijack | Prompt injection alters agent's core objectives |
| ASI02 | Tool Misuse & Exploitation | Legitimate tools used in unintended/unsafe ways |
| ASI03 | Identity & Privilege Abuse | Credential escalation across agent interactions |
| ASI04 | Agentic Supply Chain Vulnerabilities | Compromised plugins, MCP servers, or dependencies |
| ASI05 | Unexpected Code Execution | Unsafe code generation or execution by agents |
| ASI06 | Memory & Context Poisoning | Manipulation of RAG systems or agent memory |
| ASI07 | Insecure Inter-Agent Communication | Spoofing or tampering between agent systems |
| ASI08 | Cascading Failures | Error propagation across interconnected systems |
| ASI09 | Human-Agent Trust Exploitation | Social engineering through AI-generated content |
| ASI10 | Rogue Agents | Compromised or malicious agents within systems |

## Sources and References

- [OWASP Top 10:2025](https://owasp.org/Top10/2025/) — primary source for category names
- [OWASP ASVS 5.0](https://github.com/OWASP/ASVS/tree/master/5.0/en) — chapter files, one per V-number
- [OWASP Top 10 for LLM Applications 2026](https://genai.owasp.org/resource/owasp-genai-llm-top-10-2026/)
- [OWASP GenAI Security Project](https://genai.owasp.org/) — home of the LLM and Agentic lists
- [OWASP Cheat Sheet Series](https://cheatsheetseries.owasp.org/)
- [NIST SP 800-63 Digital Identity Guidelines](https://pages.nist.gov/800-63-4/) — revision 4
- [NIST SP 800-61r2: Incident Handling Guide](https://csrc.nist.gov/publications/detail/sp/800-61/rev-2/final)
- [CWE Top 25 Most Dangerous Software Weaknesses](https://cwe.mitre.org/top25/)

## Detail Files

Open with `muse.read` only the file the task needs:

- [`owasp-top10-2025-detail.md`](owasp-top10-2025-detail.md) — A01–A10 in full: description, common vulnerabilities, unsafe/safe code examples, mitigation lists. Open when auditing or fixing a specific Top 10 category.
- [`owasp-asvs-5-detail.md`](owasp-asvs-5-detail.md) — ASVS 5.0 key requirements for V1, V2, V6, V7, V8, V11, V12, V14, V16 with IDs and levels. Open when citing or checking a specific requirement.
- [`owasp-llm-2026-detail.md`](owasp-llm-2026-detail.md) — LLM01–LLM10 in full: attack vectors, examples (random-tag fencing, scoped retrieval, atomic budget reservation), mitigations, LLM08 severity tiers. Open when reviewing a model-calling feature.
- [`owasp-agentic-2026-detail.md`](owasp-agentic-2026-detail.md) — ASI01–ASI10 in full: attack vectors and prevention per risk. Open when reviewing an agent system.
- [`config-and-supply-chain.md`](config-and-supply-chain.md) — A02/A03 where they live: Dockerfiles, Kubernetes, Terraform, framework config, security headers, per-ecosystem lockfile enforcement, dependency confusion, install scripts, CI/CD attacks. Open when the change touches config, IaC, dependencies, or pipelines.
