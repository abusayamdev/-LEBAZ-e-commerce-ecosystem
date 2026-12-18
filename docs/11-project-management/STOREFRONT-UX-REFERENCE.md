# LEBAZ Storefront — UX Reference Notes

| Field | Value |
|---|---|
| Status | Reference guidance; not a new business or technology approval |
| Business model | One individual seller sells their own products through LEBAZ |
| Reference | AliExpress-style familiar shopping interactions only; no multi-seller model |

## Owner clarification

The owner confirmed that LEBAZ is one person's personal selling website: the owner is the sole seller. AliExpress is a UX reference, not a request to create a marketplace. This aligns with approved decision AD-01 (single-vendor).

## UX patterns to consider

Evaluate these familiar, generic patterns against LEBAZ's requirements and mobile-first design:

- Easy product search and category navigation.
- Scannable product cards with clear imagery and server-provided prices.
- Useful filters and sorting only where supported by the catalogue API.
- Product details with image gallery, size/colour selection, and server-returned availability.
- Clear cart, checkout, order status, and customer support paths.

Keep LEBAZ's branding, copy, and visual design original. Do not copy AliExpress assets or imply marketplace features such as seller storefronts, multiple sellers in one cart, commissions, or seller payouts.

## Guardrails

- The individual owner controls the catalogue, prices, stock, order processing, and customer support, subject to the current project docs and undecided policies.
- No new delivery, discount, return, payment, or inventory rule is inferred from the reference.
- API remains authoritative for prices, stock, payment state, and order totals.
- Any feature beyond approved website requirements must be checked against `DECISIONS.md` and the relevant requirements before implementation.
