# 15 — Security Requirements

> Status: DRAFT v0.1 · Area 16 of 18 · Legal/regulatory specifics (Bangladesh Digital Security/Cyber Security Act landscape, data-protection obligations, VAT/tax record rules) are **OPEN — owner to confirm with legal/accountant (OQ-41).** Technical controls below are PROPOSED baseline, to be hardened in architecture phase.

## 1. Threat focus for this system

Account takeover (OTP/phone identity), admin compromise (prices/stock/refunds), payment fraud/webhook forgery, fake COD orders, price/stock tampering via client, PII leakage (names/phones/addresses), and defacement/spam. Controls map to these, not generic checklists alone.

## 2. Identity & access

| Control | Requirement (PROPOSED) |
|---|---|
| Customer auth | Mechanism **OPEN (OQ-08)**: OTP-to-phone (BD-common) and/or email+password and/or social (OQ-32). Whichever: OTP expiry, attempt limits, resend throttling, bcrypt/argon2 for passwords if any, secure token storage on clients (`13`) |
| Admin auth | Separate admin accounts, strong passwords + **MFA (PROPOSED for Super Admin minimum)**, short idle sessions, login audit |
| Authorisation | Server-side RBAC on every endpoint (`06` roles); dashboard route guard is UX only — API must re-check; deny-by-default |
| Guest order access | HMAC-signed/unpredictable tracking token or phone+order#+OTP — exact method with OQ-09 (never sequential order# alone as credential validation beyond status summary policy) |

## 3. Application & API security (PROPOSED baseline)

- Input validation + output encoding everywhere; parameterised queries (Mongoose — never string-built queries); NoSQL-injection guards (operator objects rejected).
- Helmet/security headers, CORS allowlist (storefront/app origins only), rate limiting (auth/OTP/search/checkout endpoints stricter), account lockout/backoff on credential attacks.
- File upload safety: type/size validation, malware-scan consideration, served from storage domain (not executed), image re-encoding.
- Secrets in env/secret manager; DB/API credentials rotated; `.env` never committed; production debug off.
- Dependencies audited (npm/pub), pinned, update cadence in ops process.
- OWASP ASVS-aligned pre-launch review + pen-test consideration for payment-adjacent flows (scope/cost OPEN OQ-52).

## 4. Payment security (PROPOSED — critical)

- LEBAZ never collects/stores card PAN/CVV; hosted gateway pages only (`08`), keeping PCI scope minimal (gateway's attestation covers card handling; LEBAZ still follows gateway contract — OQ-18).
- Webhook signature verification + amount/order/reference match + idempotency before any state change; replay protection.
- Refunds: maker-checker above threshold (`11`/OQ-44), full audit.

## 5. Data protection & privacy (PROPOSED technical controls; legal duties OQ-41)

- PII minimisation: collect only fields in `05`/OQ-11; mask phone/address in lists/exports by role; exports permission-gated + logged.
- Encryption in transit (TLS everywhere, HSTS) and at rest (managed MongoDB/storage encryption); backups encrypted.
- Retention/deletion policy for accounts/orders **OPEN (OQ-41)** — implement once defined (incl. customer data-erasure handling).
- Privacy policy + consent for marketing SMS/push/email (opt-in/opt-out recorded, `12` OQ-35, `13` OQ-27); no sale of PII.
- Audit logs immutable to normal admin roles (price/stock/refund/permission changes).

## 6. Operational security (PROPOSED)

Incident response outline (who, comms, credential revocation), breach-notification duties per OQ-41 legal advice, vulnerability disclosure contact page, periodic access review of staff accounts (`06`), production DB access limited to named operators.

## 7. Fraud & abuse (business security — policies OQ-26)

Duplicate-order detection (same phone/address), velocity limits on COD orders, blocklist flag in admin with reason/audit, OTP/SMS cost-abuse throttling (SMS spend is real money — provider caps OQ-27).
