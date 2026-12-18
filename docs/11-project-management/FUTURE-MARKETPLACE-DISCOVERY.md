# Future Multi-Seller Marketplace — Discovery Notes

| Field | Value |
|---|---|
| Status | **FUTURE / OPEN — reference only; not approved for current LEBAZ implementation** |
| Current LEBAZ model | One individual seller selling their own products (single-seller) |
| Future use | Starting point for a separate discovery programme if the owner later chooses multi-seller |
| Reference | AliExpress may inform familiar UX patterns; it does not define LEBAZ policy or require feature parity |

## 1. Scope boundary

The owner wants to keep the multi-seller idea and its discovery notes for possible future work. This does **not** change the current single-seller business model or authorize marketplace code, schema fields, routes, seller accounts, or infrastructure.

The current approved single-vendor decision AD-01 and current product scope continue to apply. The future marketplace would require a separate, explicit business-model decision, re-discovery, and architecture/data/API review. Do not add tenancy fields "just in case".

## 2. Candidate areas to decide later

These are questions, not proposed defaults:

- **Business model:** Is LEBAZ a platform for independent sellers, or does the owner merely add their own brands/catalogue?
- **Seller eligibility:** Who can apply; what identity/business verification, approval, suspension, and offboarding processes are required?
- **Catalogue ownership:** Who creates and edits listings, sets prices, manages images, handles duplicate products, and moderates prohibited or unsafe listings?
- **Stock and fulfilment:** Who owns stock accuracy, packing, dispatch, tracking, delivery contracts, and failed-delivery handling?
- **Cart and orders:** Can a customer buy from multiple sellers in one cart? Are orders split per seller? How are partial acceptance, cancellation, fulfilment, and refunds represented?
- **Payments and finance:** Who is merchant of record? How are platform fees, commissions, seller balances, payouts, reconciliation, tax, chargebacks, and adjustments handled? No rates, amounts, or schedules are assumed.
- **Returns and disputes:** Who decides eligibility, pays return shipping, funds refunds, handles seller disputes, and communicates with customers?
- **Trust and safety:** Are seller ratings/reviews included? What fraud, counterfeit, customer-protection, and escalation processes are needed?
- **Permissions and privacy:** What seller roles exist, what data can each seller access, and how is strict tenant isolation tested?
- **Existing single-seller store:** How do owner-owned products, orders, reports, and customer support coexist with third-party sellers?
- **Readiness:** What legal review, staffing, seller supply, support capacity, budget, and measurable launch criteria are required?

## 3. Future UX reference

Potentially familiar commerce interactions to evaluate later: search and category navigation, catalogue filters, product detail/gallery, clear seller attribution, cart/order split transparency, delivery details, and order tracking.

Use AliExpress only as a broad interaction reference. Keep LEBAZ's branding and visual design original; do not assume specific marketplace functionality, pricing, delivery promises, dispute policies, or seller protections from the reference.

## 4. Gate before any future implementation

1. The owner explicitly confirms a change from single-seller to multi-seller.
2. Resolve the business, legal, finance, seller-operations, fulfilment, returns, privacy, and support questions.
3. Record decisions individually in `DECISIONS.md`; update requirements and architecture in the same change.
4. Re-design and review tenancy isolation, seller catalogue/stock, order splitting, money ledger, settlement, refunds, audit, migration, and security.
5. Create a separate implementation roadmap only after those gates. Until then, this document is future reference only.
