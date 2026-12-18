# LEBAZ — Security Policy

| Field | Value |
|---|---|
| Document | SECURITY-POLICY.md |
| Version | 0.1 |
| Basis | Discovery `15`. Technical baseline PROPOSED; legal duties OPEN (OQ-41 — owner + legal/accountant). |
| Threat focus | OTP/account takeover · admin compromise (price/stock/refund) · payment-webhook forgery · fake COD orders · client-side price/stock tampering · PII leakage · SMS-cost abuse |

## 1. Identity & access control

| Control | Requirement | Status |
|---|---|---|
| Customer auth | V1 email/password (Better Auth); signup requires name/email/phone/password; phone is contact data, not an OTP factor; OTP deferred (AD-22). | APPROVED subset AD-22; hardening/recovery OPEN |
| Admin auth | `admin` and `super_admin` route to `/admin` after login (UX routing only; AD-23). MFA, staff provisioning and permission matrix remain OPEN. | Redirect mapping APPROVED AD-23; authorization policy OPEN (OD-14/OQ-44) |
| Authorisation | **Deny-by-default RBAC on every endpoint**, server-side, per role (`06` discovery). Dashboard route guards are UX only | PROPOSED (must-pass acceptance) |
| Guest order access | Unpredictable signed token or phone+order#+OTP †OQ-09 — sequential order number alone is not a credential for detailed data | PROPOSED |
| Token storage (clients) | Web uses Better Auth Bearer session token persisted in `localStorage` (owner-selected, AD-22). This is script-readable and raises XSS impact; CSP/XSS review, token expiry/revocation and incident handling remain required before production. Flutter storage remains OPEN. | Owner-selected transport/storage; security acceptance OPEN |

## 2. Application & API security baseline (PROPOSED)

- Schema validation on **all** input; reject operator-object/NoSQL injection shapes; parameterised queries only.
- Security headers (Helmet-equivalent), strict CORS allowlist (storefront/admin/app origins), TLS everywhere + HSTS.
- Rate limiting: auth/OTP/checkout/search stricter tiers; account backoff/lockout on credential attacks.
- Upload safety: type/size validation, re-encode images, serve from storage domain, no active content execution.
- Secrets via env/secret manager; never committed; production debug off; dependency audit in CI + update cadence.
- Pre-launch security review of auth/payment/admin flows (minimum); pen-test scope/budget OPEN (OQ-52). Target: OWASP ASVS-aligned checklist (PROPOSED).

## 3. Payment security (PROPOSED — non-negotiable design rules)

1. LEBAZ **never collects or stores card PAN/CVV** — hosted gateway pages only; no PAN fields exist in `DATA-DICTIONARY.md` by design.
2. Webhook signature + amount + currency + order/gateway reference verified before any state change; idempotent dedupe; replay-safe.
3. Browser/gateway redirect parameters are **never** trusted as payment proof.
4. Refunds: maker-checker above configurable threshold (⚠OQ-44), full audit, rail per OQ-29.

## 4. Data protection (PROPOSED technical controls; legal retention OPEN OQ-41)

- PII minimisation: only OQ-11 checkout fields + account necessities; mask phone/address in admin lists/exports by role; exports permission-gated + audit-logged.
- Encryption in transit/at rest (managed-service defaults verified at OQ-50 selection); encrypted backups.
- Marketing consent (SMS/push/email) recorded with opt-in/opt-out; transactional vs marketing separation.
- Retention/erasure/blocking processes: **OPEN OQ-41** — implement when policy is legally confirmed; do not invent retention periods here.
- Audit logs append-only to normal admin roles.

## 5. Fraud & abuse (policies †OQ-26)

Duplicate phone/address order detection, COD velocity checks, manual blocklist with reason/audit, OTP/SMS spend caps + alarms (SMS spend is real money). Automated blocking thresholds are owner policy — system provides flags/limits configuration only.

## 6. Operational security (PROPOSED)

Named production-access operators only; staff access review on role-change/leave; incident outline (revoke credentials → preserve logs → owner comms → provider/legal duties per OQ-41); public security contact page (post-launch process); restore-from-backup as a security control (tested, `DEPLOYMENT-GUIDE.md`).

## 7. What this policy deliberately does not decide

Applicable Bangladeshi legal duties (data protection, consumer, tax records), PCI contract specifics of the chosen gateway, and exact retention periods — all routed to OQ-41/OQ-18 with qualified owner advisors. Security controls above are designed to satisfy the strictest plausible outcome without asserting legal conclusions.

## 8. Baseline additions (2026-12-18 — all PROPOSED/open items preserved)

| Area | Requirement |
|---|---|
| CSRF / cookies | If cookie-based web auth is chosen: httpOnly + Secure + SameSite cookies, CSRF tokens on state-changing requests, strict CORS allowlist (API §1). Bearer-token APIs (Flutter) are CSRF-exempt by design. Final session strategy **OPEN** pending Website↔Flutter compatibility review (token format/session store not decided) |
| OTP (if selected) | Expiry, attempt caps, resend throttling, SMS-spend alarms (existing §2 stands; provider OPEN OQ-27) |
| File upload (product media → ImgBB, AD-25) | Backend-mediated uploads only: server holds `IMGBB_API_KEY` in env/secret manager, validates file signature and size, proxies to ImgBB API v1, stores only URLs; no direct client→ImgBB calls and no key exposure in responses/logs. Retention/deletion automation remains OPEN (OD-17) |
| NoSQL injection / XSS | Zod boundary validation + operator-object rejection (existing); output encoding + CSP headers on web |
| Backup & recovery | Encrypted, restore-tested backups (values OPEN OQ-55); DB-30 archival mechanism pending retention decision (Q8) |
| Sensitive retention | Schedule OPEN (Q8/DB-14) — implement markers/anonymization once decided, do not invent periods here |
