# LEBAZ — Roadmap & Scalability

| Field | Value |
|---|---|
| Document | ROADMAP.md |
| Version | 0.1 |
| Basis | Discovery `17`. **No dates are committed** — phase gates are decision-based (OQ), not calendar-based. Any date added later is PROPOSED until owner-approved (OQ-02). |

## 1. Phase map

```mermaid
flowchart LR
    D["Discovery<br/>DONE v0.1 draft"] --> G{"Blocking OQ gate<br/>DECISIONS.md"}
    G -->|"approved"| V1["v1 MVP"]
    V1 --> H["1.1 Hardening<br/>courier API · reviews · iOS · advance-pay?"]
    H --> E["1.2 Engagement<br/>loyalty · alerts · recommendations"]
    E --> X["2.0 Expansion<br/>multi-warehouse · B2B · gift cards"]
    X -.->|"separate programme"| MV["Multi-vendor marketplace<br/>NOT a v1 extension"]
```

## 2. v1 MVP (PROPOSED scope — gated on Blocking OQs)

Catalogue+variants (OQ-06/07) · mobile-first Next.js storefront · Flutter Android app (OQ-38) · cart/checkout (OQ-09/11) · COD + one prepaid gateway (OQ-17/18) · admin: orders/catalogue/stock/returns/reports (OQ-44) · courier handover manual-or-API (OQ-23) · notifications SMS/push (OQ-27) · returns per approved policy (OQ-29) · policy pages (OQ-41).

**Gate G:** implementation starts only when Blocking OQs in `DECISIONS.md` are decided. *Note:* the current request labels discovery "approved", but discovery files themselves are DRAFT with an empty decision log — see `CURRENT-STATUS.md` C-01. This roadmap honours the documents' own gate.

## 3. Phase 1.1 — Hardening & integrations (PROPOSED candidates)

Courier API status sync + return pickup · iOS release (OQ-38) · reviews/ratings with moderation (OQ-31) · abandoned-cart recovery (OQ-27 consent) · notify-me restock · partial-advance payment if OQ-17 promotes it · bulk spreadsheet import (OQ-48) · PWA if OQ-37 reversed.

## 4. Phase 1.2 — Engagement (PROPOSED)

Loyalty/store-credit (needs OQ-29 refund-rail compatibility) · wishlist price-drop alerts · personalised recommendations · app-exclusive offers (backend-flagged per OQ-33) · richer promotions engine.

## 5. Phase 2.0 — Expansion (PROPOSED)

Multi-warehouse (schema migration — excluded v1 by design) · store pickup · B2B/wholesale pricing portal · gift cards · accounting-software integrations (OQ-47) · advanced search (dedicated engine when catalogue/query volume justifies).

## 6. Scalability ladder (PROPOSED — trigger-based, not speculative)

| Trigger | Move |
|---|---|
| Slow catalogue reads / campaign spikes | CDN/cache tuning, index review, read caching (Redis ⚠OQ-51) |
| Notification/reconciliation load | Queue (Redis/BullMQ) behind existing job interfaces |
| Search quality/catalogue size | Atlas Search / Meilisearch-class engine |
| Data volume / availability needs | MongoDB clustering/sharding readiness (no unbounded hot-doc arrays — `DATABASE-DESIGN.md`) |
| Team/deploy contention | Extract *integration* services first; keep order/stock/payment core together |
| Marketplace strategy (owner decision) | Full re-discovery + tenancy redesign — never bolted onto v1 schema |

## 7. Seasonal readiness (BD peaks — Eid, 11.11, wedding season)

Pre-peak checklist: load smoke at agreed multiple (⚠OQ-53), courier capacity + dispatch cut-off comms (OQ-24), SMS/push provider limits confirmed (OQ-27), stock/reservation behaviour under spike (I-01 race tests), support staffing (OQ-46). Rehearse before the first campaign, not during it.

## 8. Dependencies & critical path (PROPOSED)

Gateway merchant onboarding (OQ-18) and courier contracting (OQ-23) are long-lead **business** dependencies parallel to code — roadmap dates are meaningless until both are started. SMS provider (OQ-27) blocks OTP testing. Store accounts (OQ-39) block app release.

## 9. Open roadmap decisions

OQ-02 launch targets/window · OQ-40 confirm non-goals · OQ-53 volume forecast · phase-promotion criteria for each candidate above.
