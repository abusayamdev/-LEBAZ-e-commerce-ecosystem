# 08 — Payment Workflow

> Status: DRAFT v0.1 · Area 9 of 18 · **BLOCKING: gateway, COD scope, advance-payment, fees and refund rails are all OPEN (OQ-17/18/19/29).** No payment method is confirmed in the brief beyond BDT pricing.

## 1. Payment methods in scope — PROPOSED candidate set (decide OQ-17/18)

| Method | How it works | v1 verdict (PROPOSED) |
|---|---|---|
| Cash on Delivery (COD) | Customer pays cash (or courier-collected digital) at delivery; courier remits to LEBAZ minus fee | **Include in v1 — strongly recommended for BD fashion.** Coverage/fees OQ-17/23 |
| Online prepaid via local aggregator (bKash, Nagad, Rocket, cards, bank) | Redirect/hosted checkout at gateway; webhook confirms; settlement to LEBAZ bank later | **Include in v1** with **one** aggregator (choice OQ-18). Direct bKash integration alternative in OQ-18 |
| Partial advance (pay delivery charge now, rest COD) | Popular fraud-control pattern for COD-heavy stores | Phase 1.1 candidate — only if owner wants it (OQ-17) |
| Manual mobile-banking transfer (send money to personal bKash/Nagad number + screenshot) | Informal, reconciliation-heavy | **Recommend against as systemised flow**; admin-recorded payment fallback only if owner insists (OQ-18) |
| Card on delivery / POS at door | Courier device dependent | Out unless courier supports (OQ-23) |

## 2. Prepaid (online) workflow — PROPOSED

```
Checkout ──► Backend creates order (paymentStatus=pending) + locks price snapshot
         ──► Backend initiates gateway session (amount = order total BDT, server-computed)
         ──► Customer pays on gateway hosted page / wallet flow
         ──► Gateway returns browser redirect  ──► show success/pending (DO NOT trust redirect alone)
         ──► Gateway server webhook ──► Backend VERIFIES signature/amount/order ref
                ├─ success ──► paymentStatus=paid, transaction ref stored, stock per 09,
                │              order ──► Confirmed (07), send confirmation
                └─ failure/amount mismatch ──► paymentStatus=failed, alert admin, order stays pending/cancellable
Settlement file/report ──► daily reconciliation vs orders (06) ──► mismatches investigated
```

Security invariants: amount/currency always recomputed server-side; webhook signature verified; idempotency key per payment attempt; redirect is UX only (`15`).

## 3. COD workflow — PROPOSED

Order placed (`cod_due`) → confirmed → dispatched with COD amount = order total → courier collects → `cod_collected` on remittance/delivery confirmation → courier settlement deducted fees (repayment cycle OQ-23) → reconciliation in admin (`06`). Failed delivery/return → COD reversed, parcel returns (`10`/`11`), any delivery-charge retention per policy (`11`, OQ-20).

## 4. Money rules — OPEN (never hard-code guesses)

| # | Question | Why it blocks |
|---|---|---|
| OQ-19 | Fees: who bears gateway % (~varies), courier COD fee/charge, delivery charge pass-through? Are prices VAT-inclusive? | Affects totals shown, margins, refund amounts |
| OQ-20 | Delivery charge refundable on cancellation/return? (fee retention policies) | Customer-facing policy + refund math (`11`) |
| OQ-17 | COD everywhere, or prepaid-only/advance for high-value or risky orders? | Fraud/returns exposure, checkout conversion |
| OQ-18 | Which aggregator/gateway (and direct bKash?) — licensing/KYC, settlement time, refund support, charges | Integration design, fees, timeline (merchant onboarding can take weeks) |
| OQ-29 | Refund rail: back to source (gateway/wallet) vs bKash/Nagad vs bank vs store credit? | `11` refund workflow differs per rail |

## 5. Payment records (PROPOSED)

Every attempt: order ref, method, amount (BDT), currency `BDT`, gateway txn id, status, timestamps, raw webhook reference (for audit, never card data — LEBAZ must never handle/store PAN; hosted gateway keeps PCI scope off LEBAZ). Partial payments/refunds tracked as ledger entries against the order, not by overwriting totals.

## 6. Reconciliation & finance ops (PROPOSED)

Daily: gateway settlement ↔ paid orders; courier remittance ↔ delivered COD orders. Admin report lists unmatched/partial/duplicate. Accountant sign-off process is **OPEN (OQ-47)**.
