# 16 — Non-Functional Requirements (NFRs)

> Status: DRAFT v0.1 · Area 17 of 18 · All numeric targets are **PROPOSED** (owner/provider reality may adjust — OQ-53). NFRs here become acceptance criteria in build phase.

## 1. Performance (mobile-first weighted)

| # | Requirement (PROPOSED target) | Applies to |
|---|---|---|
| P-01 | Home/category/product LCP ≤ 2.5s on mid-range Android (Moto G-class) over 4G-equivalent throttling; INP ≤ 200ms; CLS ≤ 0.1 | Website (`12`) |
| P-02 | API p95 latency ≤ 300ms for catalogue/search reads (cached where safe), ≤ 800ms for checkout/order writes (excluding gateway time) — from BD/nearest region hosting | Backend (`14`) — hosting region OQ-54 |
| P-03 | Flutter cold start ≤ 2s to interactive on low-end Android; 60fps scroll on PLP | App (`13`) |
| P-04 | Images: responsive sizes, WebP/AVIF, product thumbs ≤ ~100KB mobile, hero ≤ ~200KB (budgets enforced in upload pipeline) | All clients |

## 2. Availability & reliability (PROPOSED)

- Storefront/API availability target 99.9% monthly (excl. provider outages) with status page/health checks; no single-server devops heroics: process manager/cluster + restart policies minimum.
- **Payment webhook durability:** webhooks persisted before processing; failed processing retries + admin alert — a paid order must never be lost because the API was momentarily down (`08`).
- Graceful degradation: catalogue reads serve from cache if DB briefly unavailable (stale-while-revalidate), checkout blocks cleanly rather than corrupting orders.

## 3. Scalability (see `17` roadmap)

v1 sized for **PROPOSED** launch volume — owner to state expected orders/day + campaign spikes (**OQ-53**, e.g. Eid peaks 10–50×). Stateless API + managed MongoDB + CDN images give headroom; load-test before first Eid campaign.

## 4. Data integrity & backup (PROPOSED)

- Daily automated MongoDB backups, retention ≥ 14 days (value OQ-55), PITR if managed service offers it; **restore tested** before launch (backup never tested = no backup).
- Order/payment/stock data: no silent overwrites — snapshots, ledger entries, audit trails (`07`/`08`/`15`).

## 5. Observability & supportability (PROPOSED)

Structured logs with request/order correlation IDs; error tracking on web/app/API; uptime + API latency dashboards; alerting on payment webhook failures, stock-commit errors, push/SMS provider failures. Support can trace "customer says paid but order pending" end-to-end.

## 6. Compatibility (PROPOSED)

- Web: current Chrome/Safari/Firefox/Edge + Samsung Internet (BD-relevant); mobile layout at 320–430px widths without horizontal scroll.
- App: Android version floor (OQ-38); iOS if in scope.
- API: versioned (`14`); app forced-update floor for breaking changes.

## 7. Localisation (OPEN OQ-05)

If BN+EN: all customer strings externalised (Next i18n + Flutter l10n), BD number/date formatting (BDT ৳, South Asian digit grouping e.g. ১,৫০০ vs 1,500 — presentational decision OQ-05), timezone Asia/Dhaka for business timestamps/cut-offs.

## 8. Maintainability & delivery (PROPOSED)

TypeScript strict mode, linting, unit + integration tests for money/stock/order/payment paths (coverage target set in build standards), CI gates, documented runbooks (deploy, restore, webhook replay, courier/gateway outage). Environments `14`.

## 9. Cost NFR (OPEN OQ-54)

Hosting/model budget (managed MongoDB Atlas vs self-hosted, CDN/storage, SMS/push per-message BD costs, gateway/courier fees `08`/`10`) — owner sets monthly envelope; architecture choices (`17`) must fit it. SMS/OTP spend alarms are a cost control, not optional (`15`).
