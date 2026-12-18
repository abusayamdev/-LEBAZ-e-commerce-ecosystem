# 05 — Customer Journey

> Status: DRAFT v0.1 · Area 6 of 18 · Channel/policy specifics flagged OPEN. Journey is written mobile-first (CONFIRMED strategy).

## 1. Journey map (proposed)

| Stage | Customer does | System must support | Channel/notes |
|---|---|---|---|
| 1. Discover | Arrives via Google search, Facebook/Instagram ad/post, friend link, app-store listing, or direct type-in | SEO landing/category/product pages; shareable links; deep links app↔web; campaign landing pages | Social discovery is expected in BD fashion (`02`); UTM/campaign tracking = OQ-35 |
| 2. Browse | Scrolls home, categories, collections; filters by size/colour/price; searches | Mobile-first home (hero, categories, bestsellers, new arrivals — layout OQ-34), category PLP with filters/sort, search with suggestions | Performance budget critical (`12`/`16`) |
| 3. Evaluate | Opens product: photos zoom, price in ৳, size chart, colour/size availability, delivery info, reviews (if enabled) | PDP with variant selection (size/colour), live stock signal ("only X left" display policy OQ-13), size chart, delivery-charge preview by zone (PROPOSED), related products | Size confusion → returns; clear sizing is a returns-reduction feature |
| 4. Decide | Adds to cart/wishlist; compares; may abandon | Cart persisted (guest + logged-in merge — behaviour OQ-09), wishlist (auth OQ-32), sticky mobile add-to-cart | Abandoned-cart recovery (SMS/push/email) = OQ-27/36, Phase 2 candidate |
| 5. Account / checkout | Enters/verifies phone, name, delivery address (division/district/upazila + details), chooses payment (COD / online), applies coupon (if any) | Guest vs account checkout **OQ-09**; BD phone validation; address book; delivery-charge calculation by zone; promo validation server-side; order review with full price breakup (subtotal, discount, delivery, total in BDT) | Checkout must be short on mobile; every extra field costs conversion — field list is **OQ-11** |
| 6. Pay | COD: pays at delivery (nothing now). Online: redirected to gateway (bKash/Nagad/card…) then returns | Gateway integration + webhook confirmation (`08`); clear "pay X now / pay on delivery" framing per payment method (OQ-17) | Failed/abandoned online payment → order state handling in `07` |
| 7. Confirmation | Receives order number + summary; (PROPOSED) SMS confirmation | Confirmation page/screen, SMS/email per OQ-27, order visible in account/tracking by phone+order# for guests | Guest tracking method = OQ-09 |
| 8. Fulfilment wait | Waits; may call/WhatsApp support; receives "confirmed / dispatched" updates | Order tracking page/screen; status notifications (SMS/push — OQ-27); support contact visible | Status wording in BN/EN per OQ-05 |
| 9. Delivery | Receives parcel, checks goods, pays COD if applicable | Courier tracking handoff (`10`); delivery exceptions handled by ops | Inspection-at-door expectations link to returns policy (`11`) |
| 10. After-sales | Requests exchange (size), return/refund (defect/wrong item), or reorders | Self-service return request (PROPOSED) or support-assisted (OQ-29); refund status visibility (`11`) | Policy windows/rules OPEN — see `11` |
| 11. Repeat | Returns for new arrivals/campaigns; reorders favourites | Account order history, reorder, wishlist price-drop alerts (Phase 2), push/app campaigns (consent OQ-27) | Retention features sequenced in `17` |

## 2. Critical journey principles (PROPOSED)

- **Price transparency before checkout:** delivery charge and any fees visible on PDP/cart/checkout — no surprise charges at payment (fee policy OQ-19/20).
- **Phone number is the identity anchor** in BD context (address + OTP + tracking), but exact auth design is OPEN (OQ-08).
- **Every status change is visible** to the customer (tracking), reducing support calls.
- **Guest path must not dead-end:** if account is required, the prompt appears at checkout with OTP, not during browsing (PROPOSED; final = OQ-09).

## 3. Edge journeys to design for

Wrong size → exchange · Damaged/defective → return+refund · Courier failed delivery → re-attempt/reschedule (OQ-25) · Online payment failed mid-order → retry/reorder without duplicate stock loss (`07`/`08`) · Customer unreachable → order cancellation path (`07`).
