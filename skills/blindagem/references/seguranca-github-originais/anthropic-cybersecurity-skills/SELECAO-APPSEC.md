# Selecao AppSec do catalogo de 818 skills

Gerado a partir de `index.json` (commit `87435c9b130524649ac81fbc06a886d074600ba5`) em 2026-12-10. O catalogo completo tem 818 skills; esta e a selecao de roteamento para app, site, frontend e backend.

Isto **nao** e uma importacao: cada skill continua no repositorio original, sob Apache-2.0. O nome serve para localizar o `SKILL.md` em `skills/<nome>/`; leia-o como procedimento de referencia. Skills ofensivas/dual-use so entram em pentest autorizado com escopo escrito (Ref. 34).

## Web, API e frontend

| Skill | Descricao (trecho) |
|---|---|
| `conducting-api-security-testing` | Conducts security testing of REST, GraphQL, and gRPC APIs to identify vulnerabilities in authentication, authorization, rate limiting, input valida... |
| `performing-api-inventory-and-discovery` | Performs API inventory and discovery to identify all API endpoints in an organization's environment including documented, undocumented, shadow, zom... |
| `performing-api-security-testing-with-postman` | Uses Postman to build structured API security test collections covering the OWASP API Security Top 10—authentication bypass, authorization flaws, i... |
| `performing-security-headers-audit` | Auditing HTTP security headers including CSP, HSTS, X-Frame-Options, and cookie attributes to identify missing or misconfigured browser-level prote... |
| `performing-web-application-vulnerability-triage` | Triages web application vulnerability findings from DAST/SAST scanners such as Burp Suite and ZAP, using the OWASP Risk Rating Methodology to confi... |
| `testing-api-authentication-weaknesses` | Tests API authentication mechanisms for weaknesses including broken token validation, missing authentication on endpoints, weak password policies, ... |
| `testing-api-for-broken-object-level-authorization` | Tests REST and GraphQL APIs for Broken Object Level Authorization (BOLA/IDOR, OWASP API1:2023) by intercepting API calls, identifying object ID par... |
| `testing-api-for-mass-assignment-vulnerability` | Tests APIs for mass assignment (auto-binding), OWASP API3:2023, by identifying writable endpoints, adding undocumented fields to request bodies (ro... |
| `testing-api-security-with-owasp-top-10` | Systematically assesses REST, GraphQL, and gRPC API endpoints against the OWASP API Security Top 10 (2023) using Burp Suite and Postman for automat... |
| `testing-cors-misconfiguration` | Identifying and exploiting Cross-Origin Resource Sharing misconfigurations that allow unauthorized cross-domain data access and credential theft du... |
| `testing-for-broken-access-control` | Systematically tests web applications and APIs for broken access control (OWASP A01:2021), including privilege escalation, missing function-level c... |
| `testing-for-business-logic-vulnerabilities` | Manually identifies flaws in application business logic - price manipulation, multi-step workflow bypass, and privilege escalation - by interceptin... |
| `testing-for-email-header-injection` | Tests web application email functionality (contact forms, password reset, newsletter subscriptions) for CRLF/SMTP header injection using Burp Suite... |
| `testing-for-host-header-injection` | Test web applications for HTTP Host header injection vulnerabilities to identify password reset poisoning, web cache poisoning, SSRF, and virtual h... |
| `testing-for-json-web-token-vulnerabilities` | Tests JWT implementations for algorithm confusion, "none" algorithm bypass, kid/jku parameter injection, and weak secret exploitation using jwt_too... |
| `testing-for-open-redirect-vulnerabilities` | Identifies and exploits open redirect vulnerabilities by analyzing URL redirection parameters (next, url, redirect, return, goto), applying bypass ... |
| `testing-for-sensitive-data-exposure` | Identifying sensitive data exposure vulnerabilities including API key leakage, PII in responses, insecure storage, and unprotected data transmissio... |
| `testing-for-xml-injection-vulnerabilities` | Test web applications for XML injection vulnerabilities including XXE, XPath injection, and XML entity attacks to identify data exposure and server... |
| `testing-for-xss-vulnerabilities` | Tests web applications for reflected, stored, and DOM-based Cross-Site Scripting by injecting JavaScript payloads with Burp Suite (XSS extensions, ... |
| `testing-for-xxe-injection-vulnerabilities` | Discovering and exploiting XML External Entity injection vulnerabilities to read server files, perform SSRF, and exfiltrate data during authorized ... |
| `testing-jwt-token-security` | Assessing JSON Web Token implementations for cryptographic weaknesses, algorithm confusion attacks, and authorization bypass vulnerabilities during... |
| `testing-oauth2-implementation-flaws` | Tests OAuth 2.0 and OpenID Connect implementations for authorization code interception, redirect URI manipulation, CSRF in OAuth flows, token leaka... |
| `testing-websocket-api-security` | Tests WebSocket API implementations for missing upgrade-handshake authentication, Cross-Site WebSocket Hijacking (CSWSH), message injection, insuff... |
| `implementing-api-abuse-detection-with-rate-limiting` | Implements API abuse detection using token bucket, sliding window, and fixed window rate-limiting algorithms backed by Redis, including adaptive li... |
| `implementing-api-gateway-security-controls` | Configures API gateways such as Kong, AWS API Gateway, Azure APIM, or Apigee as a centralized security enforcement point, covering authentication e... |
| `implementing-api-key-security-controls` | Implements secure API key generation with sufficient entropy, server-side hashing (SHA-256/bcrypt) instead of plaintext storage, per-key scoping to... |
| `implementing-api-rate-limiting-and-throttling` | Implements API rate limiting and throttling with token bucket, sliding window, and fixed window algorithms, configuring per-user, per-IP, and per-e... |
| `implementing-api-schema-validation-security` | Implements API schema validation using OpenAPI Specification and JSON Schema documents, enforced both at the API gateway (runtime) and during devel... |
| `implementing-api-security-posture-management` | Implements API Security Posture Management (API-SPM) to continuously discover, classify, and risk-score APIs -- including internal, external, partn... |
| `implementing-jwt-signing-and-verification` | Implements secure JWT (RFC 7519) signing and verification using HMAC-SHA256, RSA-PSS, ES256, and EdDSA, including token expiration, claims validati... |
| `configuring-oauth2-authorization-flow` | Configures secure OAuth 2.0 authorization flows, including Authorization Code with PKCE, Client Credentials, and Device Authorization Grant, coveri... |
| `detecting-broken-object-property-level-authorization` | Detect and test for OWASP API3:2023 Broken Object Property Level Authorization (BOPLA), covering excessive data exposure in API responses and mass ... |
| `detecting-shadow-api-endpoints` | Discover and inventory shadow API endpoints that operate outside documented OpenAPI/Swagger specs, using traffic analysis against API gateways (Kon... |
| `detecting-serverless-function-injection` | Detects and prevents code injection attacks targeting serverless functions (AWS Lambda, Azure Functions, Google Cloud Functions) through event sour... |
| `detecting-sql-injection-via-waf-logs` | Analyze WAF (ModSecurity/AWS WAF/Cloudflare) logs to detect SQL injection attack campaigns. Parses ModSecurity audit logs and JSON WAF event logs t... |

## Backend, cloud, containers e serverless

| Skill | Descricao (trecho) |
|---|---|
| `securing-serverless-functions` | Hardens serverless compute platforms (AWS Lambda, Azure Functions, Google Cloud Functions): least-privilege IAM roles, dependency vulnerability sca... |
| `securing-aws-lambda-execution-roles` | Hardens AWS Lambda execution roles by writing least-privilege IAM policies, applying permission boundaries, restricting resource-based policies, va... |
| `auditing-aws-s3-bucket-permissions` | Systematically audit AWS S3 bucket permissions to identify publicly accessible buckets, overly permissive ACLs, misconfigured bucket policies, and ... |
| `auditing-terraform-infrastructure-for-security` | Auditing Terraform infrastructure-as-code for security misconfigurations using Checkov, tfsec, Terrascan, and OPA/Rego policies to detect overly pe... |
| `auditing-kubernetes-cluster-rbac` | Auditing Kubernetes cluster RBAC configurations to identify overly permissive roles, wildcard permissions, dangerous ClusterRoleBindings, service a... |
| `implementing-cloud-security-posture-management` | Continuously monitor multi-cloud environments (AWS, Azure, GCP) for misconfigurations, compliance violations, and security risks using Prowler, Sco... |
| `implementing-cloud-waf-rules` | Deploys and tunes Web Application Firewall rules on AWS WAF, Azure WAF, and Cloudflare, covering managed rule sets, custom business-logic rules, ra... |
| `implementing-container-image-minimal-base-with-distroless` | Reduces container attack surface by building application images on Google distroless base images that ship only the application runtime - no shell,... |
| `implementing-kubernetes-pod-security-standards` | Chooses and applies the correct Kubernetes Pod Security Standard (Privileged, Baseline, Restricted) for a workload: what each profile forbids, how ... |
| `securing-container-registry-images` | Secures container registry images (ECR, ACR, GCR, Docker Hub) by scanning with Trivy and Grype, signing with Cosign and Sigstore, configuring regis... |
| `securing-kubernetes-on-cloud` | Hardens managed Kubernetes clusters on EKS, AKS, and GKE by implementing Pod Security Standards, network policies, workload identity (IRSA for EKS,... |
| `hardening-docker-containers-for-production` | Hardens Dockerfiles, images, and per-container runtime settings against the CIS Docker Benchmark v1.8.0: non-root users, dropped capabilities, read... |
| `scanning-container-images-with-grype` | Scans container images, filesystems, and SBOMs for known CVEs with Anchore Grype, matching Syft-generated SBOM packages against NVD, GitHub Advisor... |
| `scanning-docker-images-with-trivy` | Scans a Docker image with Trivy for vulnerabilities in OS packages and language dependencies, misconfiguration, exposed secrets, and licence violat... |
| `scanning-kubernetes-manifests-with-kubesec` | Scores Kubernetes resource manifests with Kubesec to flag misconfiguration and privilege-escalation risk before deployment, mapping each finding ba... |
| `scanning-iac-and-images-with-trivy` | Scans container images, Infrastructure-as-Code (Terraform, CloudFormation, Kubernetes manifests, Dockerfile, Helm), filesystems, git repos, and SBO... |

## Supply chain, CI-CD e segredos

| Skill | Descricao (trecho) |
|---|---|
| `analyzing-sbom-for-supply-chain-vulnerabilities` | Parses Software Bill of Materials (SBOM) in CycloneDX and SPDX JSON formats to identify supply chain vulnerabilities by correlating components agai... |
| `generating-and-analyzing-sboms` | Generate CycloneDX and SPDX SBOMs from container images and filesystems with Syft, correlate them to CVEs with Grype, and sign/attest them with Cos... |
| `detecting-dependency-confusion` | Detect and prevent dependency confusion (public-over-private package name resolution) in npm, PyPI, and Maven by enumerating claimable internal pac... |
| `implementing-devsecops-security-scanning` | Integrates SAST, DAST, and SCA into CI/CD pipelines using Semgrep for SAST, Trivy for SCA and container scanning, OWASP ZAP for DAST, and Gitleaks ... |
| `implementing-infrastructure-as-code-security-scanning` | Implements automated security scanning for Infrastructure as Code using Checkov, tfsec, and KICS to detect misconfigurations in Terraform, CloudFor... |
| `implementing-semgrep-for-custom-sast-rules` | Write custom Semgrep SAST rules in YAML to detect application-specific vulnerabilities, enforce coding standards, and integrate into CI/CD pipelines. |
| `implementing-secret-scanning-with-gitleaks` | This skill covers implementing Gitleaks for detecting and preventing hardcoded secrets in git repositories. It addresses configuring pre-commit hoo... |
| `implementing-secrets-scanning-in-ci-cd` | Integrate gitleaks and trufflehog into CI/CD pipelines to detect leaked secrets before deployment |
| `implementing-supply-chain-security-with-in-toto` | Implements supply chain integrity verification for container builds with the in-toto framework: generating signing keys, defining a supply chain la... |
| `implementing-code-signing-for-artifacts` | Implements code signing for build artifacts (binaries, packages, containers) using GPG, Sigstore, and platform-specific signing tools, establishing... |
| `implementing-image-provenance-verification-with-cosign` | Signs and verifies container image provenance with Sigstore Cosign, covering key-based and keyless OIDC signing (Fulcio, Rekor transparency log), S... |
| `integrating-dast-with-owasp-zap-in-pipeline` | Integrates OWASP ZAP (Zed Attack Proxy) into GitHub Actions and GitLab CI pipelines, covering baseline, full, and API scan configuration against ru... |
| `integrating-sast-into-github-actions-pipeline` | Integrates CodeQL and Semgrep SAST scanning into GitHub Actions, covering scans on pull requests/pushes, rule tuning to cut false positives, SARIF ... |
| `securing-github-actions-workflows` | Hardens GitHub Actions workflows against supply chain attacks, credential theft, and privilege escalation: pinning actions to SHA digests, minimizi... |

## IA, LLM e agentes

| Skill | Descricao (trecho) |
|---|---|
| `testing-for-system-prompt-leakage` | Extracts LLM system prompts using direct requests, jailbreak/instruction-override framing, translation/encoding tricks, and few-shot replay, combin... |
| `testing-prompt-injection-in-rag-pipelines` | Probes Retrieval-Augmented Generation pipelines for indirect prompt injection via poisoned retrieved documents and embedding-space manipulation, us... |
| `implementing-llm-guardrails-for-security` | Implements input/output validation guardrails for LLM applications using NVIDIA NeMo Guardrails (Colang), custom Python validators for PII detectio... |
| `securing-agentic-ai-tool-invocation` | Implements defense-in-depth controls at an AI agent's tool-invocation boundary using tool allowlisting, least-privilege identity binding, NeMo Guar... |
| `auditing-mcp-servers-for-tool-poisoning` | Audit MCP servers for tool poisoning, tool shadowing, rug pulls, SSRF, and unauthenticated exposure using Invariant Labs' mcp-scan for static/runti... |

## Threat modeling, risco e vulnerabilidades

| Skill | Descricao (trecho) |
|---|---|
| `performing-threat-modeling-with-owasp-threat-dragon` | Uses OWASP Threat Dragon (web or desktop) to build data flow diagrams, identify threats with STRIDE, LINDDUN, CIA, DIE, or PLOT4ai methodologies vi... |
| `prioritizing-vulnerabilities-with-cvss-scoring` | The Common Vulnerability Scoring System (CVSS) is the industry standard framework maintained by FIRST (Forum of Incident Response and Security Team... |
| `triaging-vulnerabilities-with-ssvc-framework` | Triages and prioritizes vulnerabilities with CISA's Stakeholder-Specific Vulnerability Categorization (SSVC) decision tree, weighing exploitation s... |
| `implementing-epss-score-for-vulnerability-prioritization` | Queries FIRST's Exploit Prediction Scoring System (EPSS) API to fetch exploitation-probability and percentile scores for CVEs, then uses those scor... |
| `building-vulnerability-aging-and-sla-tracking` | Implement a vulnerability aging dashboard and SLA tracking system that measures time-to-remediation against severity-based deadlines (e.g. 14 days ... |
| `building-vulnerability-exception-tracking-system` | Build a vulnerability exception and risk acceptance tracking system covering approval workflows, compensating controls documentation, and automatic... |

## Deteccao, resposta e operacao

| Skill | Descricao (trecho) |
|---|---|
| `analyzing-api-gateway-access-logs` | Parses API Gateway access logs (AWS API Gateway, Kong, Nginx) to detect BOLA/IDOR attacks, rate limit bypass, credential scanning, and injection at... |
| `detecting-oauth-token-theft` | Detect and respond to OAuth token theft and replay in Microsoft Entra ID (Azure AD), covering access token theft, refresh token replay, Primary Ref... |
| `detecting-shadow-it-cloud-usage` | Detect unauthorized SaaS and cloud service usage (shadow IT) by parsing proxy access logs, DNS query logs, and firewall/netflow data with Python pa... |
| `implementing-web-application-logging-with-modsecurity` | Configure ModSecurity WAF with the OWASP Core Rule Set (CRS) for web application audit logging, tuning SecRuleEngine, SecAuditEngine, and CRS paran... |
| `implementing-security-monitoring-with-datadog` | Implements security monitoring using Datadog Cloud SIEM, Cloud Security Management (CSM), and Workload Protection to detect threats, enforce compli... |
| `implementing-alert-fatigue-reduction` | Implements strategies to reduce SOC alert fatigue by tuning detection rules, consolidating duplicate alerts, implementing risk-based alerting, and ... |
| `performing-threat-hunting-with-elastic-siem` | Performs proactive threat hunting in Elastic Security SIEM using KQL/EQL queries, detection rules, and Timeline investigation to identify threats t... |
| `performing-threat-hunting-with-yara-rules` | Use YARA pattern-matching rules to hunt for malware, suspicious files, and indicators of compromise across filesystems and memory dumps. Covers rul... |
| `implementing-siem-use-cases-for-detection` | Implements SIEM detection use cases by designing correlation rules, threshold alerts, and behavioral analytics mapped to MITRE ATT&CK techniques ac... |
| `implementing-soar-automation-with-phantom` | Implements Security Orchestration, Automation, and Response (SOAR) workflows using Splunk SOAR (formerly Phantom) to automate alert triage, IOC enr... |

## Mobile e cliente

| Skill | Descricao (trecho) |
|---|---|
| `testing-mobile-api-authentication` | Tests authentication and authorization mechanisms in mobile application APIs to identify broken authentication, insecure token management, session ... |
| `testing-android-intents-for-vulnerabilities` | Tests Android inter-process communication (IPC) through intents for vulnerabilities including intent injection, unauthorized component access, broa... |
| `implementing-mobile-application-management` | Implements Mobile Application Management (MAM) policies to protect enterprise data on managed and unmanaged mobile devices through app-level contro... |

## Ofensivo / dual-use (so com pentest autorizado)

| Skill | Descricao (trecho) |
|---|---|
| `exploiting-idor-vulnerabilities` | Identifies and exploits Insecure Direct Object Reference (IDOR) vulnerabilities by manipulating object identifiers (numeric IDs, UUIDs, slugs) in A... |
| `exploiting-broken-function-level-authorization` | Tests APIs for Broken Function Level Authorization (OWASP API5:2023) by identifying admin and privileged endpoints, then reaching them with regular... |
| `exploiting-mass-assignment-in-rest-apis` | Discovers and exploits mass assignment (autobinding) in REST APIs by injecting unexpected or hidden parameters (e.g. role, isAdmin, plan) into crea... |
| `exploiting-oauth-misconfiguration` | Identifying and exploiting OAuth 2.0 and OpenID Connect misconfigurations including redirect URI manipulation, token leakage, and authorization cod... |
| `exploiting-jwt-algorithm-confusion-attack` | Exploits JWT algorithm confusion where the server's verification library trusts the alg named in the token header, by switching RS256 to HS256 (sig... |
| `exploiting-sql-injection-vulnerabilities` | Identifies and exploits SQL injection vulnerabilities in web applications during authorized penetration tests using manual techniques and automated... |
| `exploiting-nosql-injection-vulnerabilities` | Detects and exploits NoSQL injection vulnerabilities in MongoDB, CouchDB, and similar databases to demonstrate authentication bypass, data extracti... |
| `exploiting-http-request-smuggling` | Detects and exploits HTTP request smuggling caused by Content-Length/Transfer-Encoding parsing discrepancies between front-end and back-end servers... |
| `exploiting-race-condition-vulnerabilities` | Detects and exploits race condition (TOCTOU) vulnerabilities in web applications using Burp Suite's Turbo Intruder extension and its single-packet ... |
| `exploiting-prototype-pollution-in-javascript` | Detects and exploits JavaScript prototype pollution vulnerabilities in client-side and server-side (Node.js) applications to achieve XSS, RCE, or a... |
| `performing-web-application-firewall-bypass` | Bypasses Web Application Firewall protections using encoding tricks, HTTP method manipulation, parameter pollution, and payload obfuscation to smug... |
| `performing-api-fuzzing-with-restler` | Uses Microsoft RESTler to perform stateful REST API fuzzing: compiles an OpenAPI/Swagger spec into a RESTler grammar, configures authentication, an... |

## Como usar o restante do catalogo

- Para qualquer skill fora desta selecao, consulte `index.json` e leia a descricao antes de abrir o `SKILL.md`.
- Skills de red team, malware, forense, C2, OT/ICS e hardware ficam fora do fluxo padrao de AppSec; quando o pedido exigir, trate como Triagem (Refs. 24–40) ou pentest autorizado (Ref. 34).
- Nao execute scripts do catalogo sem autorizacao, sandbox e os controles da secao "Seguranca de execucao" do `SKILL.md`.

