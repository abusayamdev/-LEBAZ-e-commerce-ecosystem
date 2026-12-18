# LEBAZ — Complete Project Requirements Baseline

| Field | Value |
|---|---|
| Document | PROJECT-REQUIREMENTS-BASELINE.md |
| Version | 0.1 (2026-12-18) |
| Role | Single baseline synthesis of all requirements for owner review. **Authoritative detail lives in the linked docs** — this file adds no new business rule and approves nothing |
| Status tags | APPROVED (brief + AD-01…AD-13) · PROPOSED (PD-01…PD-15, owner-preferred P-1…P-6) · OPEN (OQ/B items). See [`../11-project-management/DECISIONS.md`](../11-project-management/DECISIONS.md) |

## 1. Project identity

| Aspect | Baseline |
|---|---|
| Name / type | LEBAZ — single-vendor fashion e-commerce |
| Market / currency | Bangladesh / BDT (৳), integer poisha internally (PD-05) |
| Ecosystem | `apps/api` (Node/Express/TypeScript) · `apps/web` (Next.js storefront + admin) · `apps/mobile` (Flutter) · shared `packages/*`. Actual repo inspected 2026-12-18 — scaffold state per app is recorded in [`TECHNOLOGY-STACK.md`](../03-architecture/TECHNOLOGY-STACK.md) §5 |
| Non-goals (PROPOSED OQ-40) | Marketplace/sellers, POS, B2B, international shipping, own fleet |

## 2. Customer features (baseline checklist)

Browse products/categories/brands · search · filter/sort · product details with gallery · size/colour selection · variant availability · cart add/update · wishlist · checkout · **guest checkout (OPEN OQ-09)** · registration/login (**OPEN OQ-08**) · address book (BD division/district/upazila) · order history · order tracking · notifications (**OPEN OQ-27**) · return/refund request (**OPEN policy OQ-29**).
Detail: [`05-customer-journey.md`](05-customer-journey.md), [`../02-requirements/SRS.md`](../02-requirements/SRS.md), [`../02-requirements/12-website-requirements.md`](../02-requirements/12-website-requirements.md), [`../02-requirements/13-flutter-app-requirements.md`](../02-requirements/13-flutter-app-requirements.md).

## 3. Product management baseline

BN+EN name/description (**BN-primary owner-preferred PROPOSED P-5; final language policy OPEN OQ-05**) · images/galleries · categories · brands (when applicable) · status lifecycle · variants (size × colour, unique SKU, variant price + compare-at) · variant-level inventory · SEO fields · archive lifecycle. Taxonomy/size standards/colour vocabulary: **OPEN OQ-06/OQ-07** (normalization design: DB-06 in [`../04-database/DATABASE-REVIEW-REPORT.md`](../04-database/DATABASE-REVIEW-REPORT.md)).

## 4. Admin dashboard baseline

Overview · products/categories/brands/variants · inventory + movements · orders · customers · V1 coupons (AD-18 core; campaign/app-exclusive rules remain OPEN OQ-33) · payments/reconciliation · shipments · returns · review moderation (**V1 activation OPEN OQ-31**) · banners · admin users/roles (matrix OPEN B-13/DB-26) · audit logs · settings · sales/operational reports. Detail: [`06-admin-workflow.md`](06-admin-workflow.md).

## 5. Approved decisions preserved in this baseline (AD-09…AD-13)

| ID | Decision (2026-12-18) |
|---|---|
| A1/AD-09 | No APPROVED status without explicit owner approval; recommendations ≠ approval |
| A2/AD-10 | Individual approval only; no blanket approval |
| B1/AD-11 | Atomic inventory reservation at checkout (COD + prepaid), anti-overselling — **model only** |
| B4/AD-12 | Prepaid: verified success → commit; failed/expired → release — **prepaid rules only** |
| B6/AD-13 | Valid allocation mandatory before confirmation; payment alone never confirms; post-expiry payment → `paid_but_unallocated` → admin contact → new atomic reservation before confirming if customer accepts wait/alternative; never bypass/oversell |

## 6. Owner inputs recorded 2026-12-18 (NOT approvals — still OPEN)

| ID | Input | Status |
|---|---|---|
| B2 | 15 minutes was technically recommended for prepaid TTL; owner has **not** formally approved it; gateway-timeout compatibility must be checked first | **OPEN** |
| B3 | Owner selected **24 hours as preferred** COD confirmation duration; exact timer semantics (24 elapsed calendar hours vs another operational interpretation) **not yet confirmed** | **OPEN** |
| B5 | Owner preference: **admin-led communication + product resolution** for delayed callbacks (rather than automatic refund); exact final refund/consent/delivery/settlement rules remain open | **OPEN** |

## 7. Other OPEN business decisions (preserved)

Payment gateway selection (B-4/OQ-18) · courier selection (B-5/OQ-23) · delivery charge & coverage (OQ-20/22) · authentication strategy + OTP requirements (OQ-08/27) · guest checkout (OQ-09) · taxonomy (OQ-06) · size standards (OQ-07) · colour vocabulary · language/localization final policy (OQ-05, incl. default locale + currency digit format) · campaign/app-exclusive and rejection-release policy (OQ-33/OD-11; coupon core + rounding approved AD-17/AD-18) · return/refund policy (OQ-29) · V1 reviews (Q9/OQ-31) · admin role×permission matrix (B-13/DB-26) · hosting & budget (B-12/OQ-50/54) · retention/anonymization (Q8/OQ-41) · legal/invoice/VAT (OQ-41) · risk thresholds (Q4/B-3) · delayed-callback final outcome (Q2/B-2).

Full register: [`../11-project-management/18-open-questions-decisions.md`](../11-project-management/18-open-questions-decisions.md) (D1…D13 in DECISION-APPROVAL-REPORT) and review report Q1–Q11.

## 8. Cross-reference map

| Baseline area | Authoritative detail |
|---|---|
| Vision/goals | [`../00-project-overview/PROJECT-VISION.md`](../00-project-overview/PROJECT-VISION.md) · [`BUSINESS-PLAN.md`](../00-project-overview/BUSINESS-PLAN.md) |
| Requirements (SRS) | [`../02-requirements/SRS.md`](../02-requirements/SRS.md) |
| System/backend/web/mobile architecture | [`../03-architecture/`](../03-architecture/SYSTEM-ARCHITECTURE.md) |
| Technology stack | [`../03-architecture/TECHNOLOGY-STACK.md`](../03-architecture/TECHNOLOGY-STACK.md) |
| Database | [`../04-database/DATABASE-DESIGN.md`](../04-database/DATABASE-DESIGN.md) · [`ERD.md`](../04-database/ERD.md) · [`DATA-DICTIONARY.md`](../04-database/DATA-DICTIONARY.md) · audit: [`DATABASE-REVIEW-REPORT.md`](../04-database/DATABASE-REVIEW-REPORT.md) · tracking: [`DATABASE-AUDIT-TRACKING.md`](../04-database/DATABASE-AUDIT-TRACKING.md) |
| API | [`../05-api/API-SPECIFICATION.md`](../05-api/API-SPECIFICATION.md) |
| Business logic | [`../07-business-logic/ORDER-LIFECYCLE.md`](../07-business-logic/ORDER-LIFECYCLE.md) · `INVENTORY-RULES.md` · `PAYMENT-FLOW.md` · shipping/returns discovery docs |
| Security / testing / deployment | [`../08-security/SECURITY-POLICY.md`](../08-security/SECURITY-POLICY.md) · [`../09-testing/TESTING-STRATEGY.md`](../09-testing/TESTING-STRATEGY.md) · [`../10-deployment/DEPLOYMENT-GUIDE.md`](../10-deployment/DEPLOYMENT-GUIDE.md) |
| Decisions & status | [`../11-project-management/DECISIONS.md`](../11-project-management/DECISIONS.md) · [`CURRENT-STATUS.md`](../11-project-management/CURRENT-STATUS.md) · consistency: [`DOCUMENTATION-CONSISTENCY-REPORT.md`](../11-project-management/DOCUMENTATION-CONSISTENCY-REPORT.md) |
