# OWASP ASVS 5.0.0 — key requirements detail

Detail file for [`owasp-report.md`](owasp-report.md). Open when citing or checking specific ASVS 5.0 requirement IDs and levels. Requirement text is abridged; the bracketed number is the level at which it applies. 4.0 IDs do not carry over. Last verified July 2026 against github.com/OWASP/ASVS 5.0/en.

## Encoding and Sanitization (V1)
- 1.2.1 [L1]: Output encoding for HTTP/HTML/XML responses is appropriate to the context
- 1.2.4 [L1]: Data selection and queries (SQL, HQL, NoSQL, Cypher) use parameterized queries, ORMs, or entity frameworks
- 1.2.5 [L1]: OS calls use parameterized OS queries or contextual command-line encoding
- 1.3.2 [L1]: The application avoids `eval()` and other dynamic code execution
- 1.5.1 [L1]: XML parsers use a restrictive configuration; external entity resolution is disabled

## Validation and Business Logic (V2)
- 2.2.1 [L1]: Input is validated against business expectations, preferring positive/allowlist validation
- 2.2.2 [L1]: Input validation is enforced at a trusted service layer — client-side validation is usability, not security
- 2.3.1 [L1]: Business logic flows execute in the expected sequential order without skipped steps

## Authentication (V6)
- 6.2.1 [L1]: Passwords are **at least 8 characters**, with a minimum of 15 strongly recommended
- 6.2.4 [L1]: Passwords are checked against at least the top 3000 most common passwords
- 6.2.5 [L1]: Any composition is permitted — no rules mandating character classes
- 6.2.7 [L1]: Paste, browser password helpers, and external password managers are permitted
- 6.2.8 [L1]: The password is verified exactly as received — no truncation or case transformation
- 6.3.1 [L1]: Controls prevent credential stuffing and brute force
- 6.3.2 [L1]: Default accounts (`root`, `admin`, `sa`) are absent or disabled
- 6.2.10 [L2]: Passwords stay valid until compromised or user-rotated — no forced periodic rotation
- 6.2.12 [L2]: Passwords are checked against a set of breached passwords
- 6.3.3 [L2]: MFA, or a documented combination of single factors. **At L3, one factor must be
  hardware-based and phishing-resistant** (e.g. a FIDO key requiring a user-initiated action)

## Session Management (V7)
- 7.2.1 [L1]: Session token verification happens in a trusted backend service
- 7.2.3 [L1]: Reference tokens are unique, CSPRNG-generated, with at least 128 bits of entropy
- 7.2.4 [L1]: A new session token is generated on authentication and re-authentication
- 7.4.1 [L1]: After logout or expiry, the session cannot be used again
- 7.4.2 [L1]: All active sessions terminate when an account is disabled or deleted

## Authorization (V8)
- 8.2.1 [L1]: Function-level access is restricted to consumers with explicit permissions
- 8.2.2 [L1]: Data-specific access is restricted per data item (mitigates IDOR/BOLA)
- 8.3.1 [L1]: Authorization is enforced at a trusted service layer an untrusted consumer cannot manipulate

## Cryptography (V11)
- 11.3.1 [L1]: Insecure block modes (ECB) and weak padding (PKCS#1 v1.5) are not used
- 11.3.2 [L1]: Only approved ciphers and modes, such as AES-GCM
- 11.4.1 [L1]: Only approved hash functions for signatures, HMAC, KDF, and random bit generation

## Secure Communication (V12)
- 12.1.1 [L1]: Only current TLS versions enabled (TLS 1.2, TLS 1.3)
- 12.2.1 [L1]: TLS on all client-to-service connectivity, with no insecure fallback
- 12.2.2 [L1]: External-facing services use publicly trusted certificates

## Data Protection (V14)
- 14.2.1 [L1]: Sensitive data travels in the body or headers — never the URL or query string
- 14.3.1 [L1]: Authenticated data is cleared from client storage on session termination

## Security Logging and Error Handling (V16)

> Worth knowing: **ASVS 5.0 has no Level 1 logging requirements.** The entire V16 chapter
> begins at L2, so an L1-only application is not required to log security events at all.

- 16.2.1 [L2]: Each entry carries when/where/who/what metadata
- 16.2.2 [L2]: Logging components use synchronized time sources
- 16.2.5 [L2]: Sensitive data in logs is handled according to its protection level
- 16.3.1 [L2]: All authentication operations logged, successful and failed
- 16.3.2 [L2]: Failed authorization logged. **At L3, all authorization decisions are logged**
- 16.3.4 [L2]: Unexpected errors and security control failures logged
- 16.4.1 [L2]: Logging components encode data to prevent log injection
- 16.4.2 [L2]: Logs are protected from unauthorized access and modification
- 16.4.3 [L2]: Logs are transmitted to a logically separate system for analysis and alerting
- 16.5.1 [L2]: A generic message is returned to the consumer on unexpected errors
