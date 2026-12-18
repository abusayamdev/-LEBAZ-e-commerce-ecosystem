# LEBAZ — Database Audit Tracking (DB-01…DB-30)

| Field | Value |
|---|---|
| Document | DATABASE-AUDIT-TRACKING.md |
| Version | 0.1 (2026-12-18) |
| Source audit | [`DATABASE-REVIEW-REPORT.md`](DATABASE-REVIEW-REPORT.md) (v0.2, Final Audit Status: **NEEDS REVISION**) |
| Rule | This tracker **does not resolve findings**. `ERD.md`/`DATA-DICTIONARY.md` are intentionally **unmodified** by the documentation baseline task — incorporating fixes awaits explicit owner approval per finding. Statuses: APPROVED only where DECISIONS AD-xx exists |

##_tracking table

| ID | Sev | Finding | Tracking status | Owner approval needed? |
|---|---|---|---|---|
| DB-01 | 🔴 CRITICAL | Expiry claim surface (order-level `allocationStatus`) missing in schema docs | **REVISED-IN-DRAFT (v0.3)** — order-level claim surface + allocation-keyed index written into Data Dictionary §15/§24 + ERD §4; pending re-audit (PROMPT-003) | Yes — approve schema revision (technical fix, owner sign-off at freeze) |
| DB-02 | 🔴 CRITICAL | Percent rounding + free-shipping representation undefined | **DESIGN UPDATED per AD-17** — `shippingDiscountPoisha` + total equation and subtotal-level half-up rounding/cap recorded in Data Dictionary §15; implementation/tests in PROMPT-018 | **Owner decision recorded; re-audit/freeze pending** |
| DB-03 | 🔴 CRITICAL | Succeeded-charge guard frees after refund | **REVISED-IN-DRAFT (v0.3)** — terminal-state filter written into Data Dictionary §16; pending re-audit | Yes — approve guard redesign at freeze |
| DB-04 | 🔴 CRITICAL | Audit redaction allowlist/blocklist undefined | **REVISED-IN-DRAFT (v0.3)** — normative allowlist/blocklist written into Data Dictionary §22; pending re-audit | Yes — approve redaction policy (security) |
| DB-05 | 🔴 CRITICAL | Snapshot mutability carve-out + stable `lineId` missing | **REVISED-IN-DRAFT (v0.3)** — carve-out in §1 conventions + `lineId` on items/returns/reviews refs; pending re-audit | Yes — approve schema revision |
| DB-06 | 🟠 HIGH | Size/colour normalization (`sizeCode`/`colourKey`) | UNRESOLVED | Yes — approve model + supply vocabularies (Q7/B-6) |
| DB-07 | 🟠 HIGH | Sparse-unique + explicit-null convention | UNRESOLVED | Technical convention — approve at freeze |
| DB-08 | 🟠 HIGH | Adjustment guard + Committed→release path | UNRESOLVED (B4 approval covers prepaid release rules; diagram/schema not yet revised) | Yes — approve schema/doc revision |
| DB-09 | 🟠 HIGH | Lock ordering/retry + order-number generation | UNRESOLVED | Technical mechanism — approve at freeze |
| DB-10 | 🟠 HIGH | Idempotency scope + retry semantics | UNRESOLVED | Yes — approve API semantics |
| DB-11 | 🟠 HIGH | Refund aggregate + maker-checker | UNRESOLVED | Yes — approve refund guard + limit (B-13) |
| DB-12 | 🟠 HIGH | `cod_collected` event definition | UNRESOLVED | Yes — ops/finance definition (Q6) |
| DB-13 | 🟠 HIGH | Guest-tracking enumeration | UNRESOLVED | Yes — guest credential rule (OQ-09) |
| DB-14 | 🟠 HIGH | Retention/anonymization policy absent | UNRESOLVED | **Yes — legal decision (Q8/OQ-41)** |
| DB-15 | 🟠 HIGH | Coupon limit race + redemption release | **PARTIALLY RESOLVED per AD-18** — atomic limit guard and release-on-cancel/expiry approved; rejection-release remains OPEN; implementation/tests pending PROMPT-018/019 | **Partial owner decision recorded** |
| DB-16 | 🟠 HIGH | `returns` under-specified | UNRESOLVED | Yes — approve full returns spec (policy Q6/OQ-29) |
| DB-17 | 🟡 MEDIUM | Text + settlement indexes missing | UNRESOLVED | Technical — approve at freeze |
| DB-18 | 🟡 MEDIUM | Variant lifecycle/SKU immutability | UNRESOLVED | Approve rules at freeze |
| DB-19 | 🟡 MEDIUM | Upazila/zone derivation governance | UNRESOLVED | Yes — dataset governance (Q6/OQ-11) |
| DB-20 | 🟡 MEDIUM | Session revocation + credential field-selection | UNRESOLVED | Technical/security — approve at freeze |
| DB-21 | ⚪ LOW | Embedded-array bounds | UNRESOLVED | Technical guardrails at freeze |
| DB-22 | 🟡 MEDIUM | Gateway amount formatting | UNRESOLVED | Depends on Q5 selection |
| DB-23 | 🟡 MEDIUM | Soft-delete unique reuse | UNRESOLVED (Q11) | Yes — policy (Q11) |
| DB-24 | ⚪ LOW | Category depth drift | UNRESOLVED | Technical — approve at freeze |
| DB-25 | ⚪ LOW | Settings typed keys / banner enum | UNRESOLVED | Technical — approve at freeze |
| DB-26 | 🟠 HIGH | Permission catalogue/matrix undefined | UNRESOLVED | **Yes — role×permission matrix (B-13)** |
| DB-27 | 🟡 MEDIUM | ERD guard wording stale (DB-03) | UNRESOLVED | Editorial with DB-03 fix |
| DB-28 | 🟡 MEDIUM | DATABASE-DESIGN §2 v0.1 map contradicts v0.2 | UNRESOLVED | Editorial alignment at freeze |
| DB-29 | 🟡 MEDIUM | Session rotation/reuse detection | UNRESOLVED | Technical/security — approve at freeze |
| DB-30 | 🟡 MEDIUM | Ledger archival mechanism absent | UNRESOLVED | Yes — with retention values (Q8) |

## Approved-decision interplay (no finding auto-resolved)

| Approved | Effect on findings |
|---|---|
| B1/AD-11 (checkout reservation) | Direction for DB-01/DB-08 confirmed; schema mechanics still to revise |
| B4/AD-12 (prepaid commit/release) | Prepaid transitions approved; COD timing + delayed outcomes still open |
| B6/AD-13 (valid allocation; `paid_but_unallocated`) | Rule approved; schema/order docs must incorporate the state at freeze revision (DB-01/DB-05 family) — **not yet incorporated, deliberately** |

## Freeze path (unchanged)

DB-01…DB-05 document fixes → owner answers Q1–Q11 → HIGH/MEDIUM fixes → freeze Data Dictionary/ERD v1.0 → implement Mongoose models + tests. Until then every row above stays UNRESOLVED.

**Re-audit update (PROMPT-003, 2026-12-18):** DB-01, DB-03, DB-04, DB-05 → RESOLVED-IN-DESIGN (v0.3-draft); DB-02 → PARTIALLY (seam written, rounding Q1 open); DB-06, DB-07, DB-08 → RESOLVED-IN-DESIGN; DB-09, DB-15, DB-16 → PARTIALLY RESOLVED. Verdict: **READY FOR OWNER FREEZE APPROVAL REVIEW** (see DATABASE-REVIEW-REPORT §20) — not frozen; implementation prompts PROMPT-012+ proceed against the v0.3-draft design at owner's direction.
