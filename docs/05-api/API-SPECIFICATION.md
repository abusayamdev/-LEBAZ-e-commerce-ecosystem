# LEBAZ — API Specification (PROPOSED contract outline)

| Field | Value |
|---|---|
| Document | API-SPECIFICATION.md |
| Version | 0.1 outline — **PROPOSED**. REST style itself is OPEN (OQ-49); endpoint shapes will freeze only after blocking OQs (auth OQ-08, guest OQ-09, payments OQ-17/18, delivery OQ-20/23) are decided. |
| Base | `/api/v1` (PROPOSED) · JSON · BDT amounts as integer poisha fields (`*Poisha`) in responses PROPOSED |

> This is a contract *outline*, not generated OpenAPI and not application code. The frozen OpenAPI document is a build-phase deliverable consumed by Next.js and Flutter clients.

## 1. Conventions (PROPOSED)

| Topic | Rule |
|---|---|
| Auth | V1 email/password sign-in (AD-22); signup requires name/email/phone/password; web sends a Better Auth Bearer session token. Refresh/token lifecycle remains OPEN (†OQ-08). Guest tracking uses a dedicated credential †OQ-09. This outline is not a frozen OpenAPI contract. |
| Errors | Single envelope: `{ error: { code, message, requestId } }`; validation errors list field problems. HTTP semantics: 400 validation, 401 unauthenticated, 403 forbidden, 404, 409 conflict (stock/idempotency), 422 business-rule, 429 rate-limited |
| Idempotency | `Idempotency-Key` header on order creation & payment initiation; gateway webhooks deduplicated server-side |
| Money | All amounts integer poisha + `currency:'BDT'` where ambiguous; never floats |
| Pagination/filtering | Cursor or page params (freeze in arch. phase); catalogue filters: category, size, colour, price range, availability, search `q` |
| Versioning | `/v1`; breaking changes → new version + app forced-update floor (`MOBILE-ARCHITECTURE.md`) |

## 2. Endpoint outline

### 2.1 Public / catalogue
| Method & path | Purpose | Auth |
|---|---|---|
| `GET /categories` | Category tree (published) | public |
| `GET /products`, `GET /products/:slug` | List (filter/sort/search) & detail incl. variants, stock state, size chart | public |
| `GET /content/:placement` | Banners/collections/policy refs | public |

### 2.2 Customer account & cart †OQ-08/09
| Method & path | Purpose | Auth |
|---|---|---|
| `POST /auth/otp/request`, `POST /auth/otp/verify` † | Phone-OTP login/register (shape †OQ-08/27) | public (rate-limited) |
| `POST /auth/refresh`, `POST /auth/logout` | Token lifecycle | customer/admin |
| `GET/PATCH /me`, `GET/POST/PATCH/DELETE /me/addresses` | Profile & address book | customer |
| `GET/PUT /cart`, `POST /cart/merge` † | Server cart; guest merge †OQ-09 | customer/guest-token |
| `GET/POST/DELETE /me/wishlist` | Wishlist | customer |

### 2.3 Checkout, orders, tracking
| Method & path | Purpose | Auth |
|---|---|---|
| `POST /checkout/quote` | Authenticated server price breakdown; body uses owned saved `addressId` + variant/quantity lines; zone/charge resolved by server from saved upazila config (never client-supplied) | customer |
| `POST /orders` | Authenticated placement; requires saved `addressId`, payment choice, and `Idempotency-Key`; server recomputes price, snapshots, and reserves stock + coupon in one transaction. Requires configured timer and address-resolved delivery rate; missing config fails closed. | customer |
| `POST /orders/:id/payment/initiate` | Start hosted gateway session (prepaid only) | owner/guest-token |
| `POST /payments/webhook/:provider` | Gateway webhook receiver (signature-verified, idempotent) — **not** a client endpoint | provider signature |
| `GET /orders/:orderNumber/track` | Tracking view (status, tracking id, return action availability) | customer or guest credential †OQ-09 |
| `GET /orders`, `GET /orders/:id` | Own order history/detail | customer |
| `POST /orders/:id/cancel` † | Self-cancel within approved window †OQ-26/28 | customer |
| `POST /orders/:id/returns` | Create return/exchange request †OQ-29/30 | customer/guest-token |

### 2.4 Admin (all role-authorised server-side)
| Domain | Outline endpoints |
|---|---|
| Orders | `GET /admin/orders` (filter queue), `GET /admin/orders/:id`, `POST …/confirm|cancel|start-processing|dispatch|mark-delivered|...` (transitions per `ORDER-LIFECYCLE.md`, reason required where specified) |
| Catalogue | CRUD `/admin/catalog/categories|brands|products|variants`, admin product list/detail (`GET /admin/catalog/products`, `GET /admin/catalog/products/:id`), image upload (`POST /admin/catalog/uploads`, raw image body → ImgBB URL; `catalog:manage`, AD-25), publish/unpublish |
| Inventory | `GET /admin/inventory` (alerts), `POST /admin/inventory/stock-in`, `POST /admin/inventory/adjustments` (reason+audit) |
| Payments/returns | `GET /admin/reconciliation`, `POST /admin/returns/:id/inspect|approve-refund|reject` (maker-checker †OQ-44) |
| Settings/content | Zones/charges/thresholds/toggles, banners/collections, coupons (AD-18 core), staff CRUD, audit log query, reports + CSV export |
| Pricing (implemented draft) | `POST /checkout/quote` (server-read variant prices; delivery charge currently fails closed until OQ-20 zone configuration exists), permission-gated `/admin/coupons` CRUD |
| Checkout configuration (implemented draft) | `/admin/checkout-config` (elapsed timer durations, no defaults; `settings:manage`), `/admin/delivery-rates` (upazila→zone + poisha charge, no seeded data; `shipping:manage`) |

## 3. Key request/response objects (outline only)

- **Quote/order totals:** `{ subtotalPoisha, discountPoisha, shippingDiscountPoisha, deliveryChargePoisha, totalPoisha, currency:'BDT', zoneCode }` — always server-computed; percent coupon discount uses subtotal-level half-up rounding before cap (AD-17); one coupon/order, no stacking (AD-18).
- **Order:** header (`DATA-DICTIONARY.md` §2.9) + snapshot items + status history summary + payment summary. Clients must treat snapshots as read-only display data.
- **Stock state on variant:** `{ availableQty, availability: in_stock/low_stock/out_of_stock }` — exact-count exposure †OQ-13.

## 4. Rate limiting & abuse (PROPOSED)

Stricter limits on OTP request/verify, login, checkout/order creation, search. SMS-cost alarms per provider caps (OQ-27). See `SECURITY-POLICY.md`.

## 5. Contract governance

OpenAPI document is the single contract for web + Flutter; CI checks clients against it; webhook payloads versioned per provider (OQ-18/23) and recorded as references, never trusted without verification.

## 6. Open API-affecting decisions

OQ-49 REST-vs-other · OQ-08 auth endpoints · OQ-09 guest tokens · OQ-18 gateway initiation/webhook shapes (provider-specific, frozen after selection) · OQ-23 courier booking/tracking shapes · OQ-27 notification triggers/templates.

## 7. Contract governance (2026-12-18 baseline — PROPOSED)

- **OpenAPI is the intended source of truth** for the web + Flutter contract (PD-02/OQ-49 still PROPOSED until approved). The machine-readable OpenAPI file **does not exist yet** — this outline must not be treated as a frozen contract.
- Backend boundary validation uses **Zod** (owner-specified PROPOSED): Zod schemas validate requests server-side; the frozen OpenAPI document is generated/checked against them at freeze time (tooling choice OPEN — §4 consistency report).
- Internal Mongoose models are **never** exposed directly: DTOs/serializers map snapshots and hide internal fields (credential hashes, tokens, raw webhook refs).
- Module ownership of endpoint groups follows BACKEND-ARCHITECTURE §9 (24 modules); every endpoint declares its module, authorization (public/customer/permission code), and idempotency class in the frozen spec.
- Media (product images): backend-mediated upload to **ImgBB (APPROVED AD-25)** — `POST /admin/catalog/uploads` (permission `catalog:manage`) accepts raw JPEG/PNG/WebP/GIF bytes (≤5 MiB technical cap), sniffs the file signature, and proxies to ImgBB API v1 with the server-side key; response is `{ image: { providerId, url, displayUrl, thumbUrl, mediumUrl, width, height } }`. Missing key → 503 `MEDIA_NOT_CONFIGURED`; unsupported body → 415; oversized → 413 `PAYLOAD_TOO_LARGE`. Clients receive/store only URLs; direct browser→ImgBB calls are forbidden. Retention/deletion automation (OD-17) and transforms remain OPEN. See TECHNOLOGY-STACK §4.
