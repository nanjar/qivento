# Qivento — Technical Requirements Document (TRD)

- Document version: 1.0.0
- Target release: 1.0.0 MVP
- Status: Proposed technical baseline
- Last updated: 2026-12-11

## 1. Scope and status
This document specifies the target architecture. The current repository is a Next.js frontend prototype only. NestJS, PostgreSQL, Redis, RabbitMQ, payment integration, production authentication, and real Three.js seat selection are planned, not implemented.

## 2. Architecture principles
1. Start with a modular monolith; extract services only when scale or ownership justifies it.
2. PostgreSQL is the source of truth for orders, inventory, payment, ticket, and admission state.
3. Redis is supplementary for cache, rate limits, and ephemeral coordination, never the only oversell protection.
4. Critical transitions are transactional, idempotent, auditable, and observable.
5. Tenant scope is enforced server-side on every API, job, export, and object access.
6. 3D geometry is presentation data, never authority for ticket price or availability.

## 3. Target topology
Internet -> CDN/WAF/TLS -> Next.js attendee/organizer/admin -> API ingress -> NestJS API replicas -> PostgreSQL, Redis, RabbitMQ, S3-compatible storage, payment/email providers. RabbitMQ feeds NestJS workers for ticket delivery, payment reconciliation, reservation expiry, notifications, and reports.

Initial deployment may use a small number of containers; production stateful services require private network access, backups, and monitored recovery.

## 4. Technology baseline
| Layer | Proposed technology |
|---|---|
| Web | Next.js App Router, React, TypeScript |
| API | NestJS REST /api/v1 |
| ORM | Prisma; reviewed raw SQL for locking/indexes |
| Database | PostgreSQL |
| Cache/coordination | Redis |
| Async queue | RabbitMQ |
| 3D | Three.js / React Three Fiber |
| Assets | S3-compatible object storage |
| Payment | Provider adapter; gateway selection pending |
| Delivery | Docker, CI/CD, secret manager |

## 5. Backend module boundaries
Auth; Organizations; Memberships/RBAC; Events; Venues; Ticket Catalog; Reservations; Orders; Payments; Ticketing; Check-in; Finance; Notifications; Analytics; Audit. Modules communicate through explicit application services/domain events and avoid direct cross-module writes.

## 6. Data model and constraints
Core tables: users, sessions, organizations, memberships, roles, permissions, role_permissions, events, event_sessions, venues, venue_sections, seats, venue_layouts, ticket_types, seat_reservations, orders, order_items, payments, payment_webhook_events, tickets, gates, event_staff, check_ins, platform_fee_rules, ledger_entries, refunds, settlements, notification_jobs, audit_logs, idempotency_keys.

Conventions: UUID primary keys; UTC timestamps; money as integer minor units plus ISO currency code; no floating point money; document state machines; index foreign keys/common filters; financial/ticket records are immutable or state-transitioned; tenant-owned data is scoped through organization ownership.

Important constraints: unique organization/event slug in agreed scope; unique provider transaction and webhook IDs; unique ticket code/QR ID; non-negative inventory; one active reservation per event/seat; one successful admission per ticket.

Example seat protection SQL:

    CREATE UNIQUE INDEX uq_active_seat_reservation
    ON seat_reservations(event_id, seat_id)
    WHERE status IN ('HELD', 'CONFIRMED');

Final state model must ensure confirmed ownership is covered by durable uniqueness.

## 7. Multi-tenancy and authorization
MVP uses shared schema and strict organization_id scoping. Derive tenant access from authenticated membership; never trust client-supplied organization ID alone. Gate staff is event-scoped. Background jobs carry explicit tenant/system context. Exports and signed object URLs are tenant-authorized. Consider PostgreSQL RLS as additional defense. Cross-tenant negative tests are mandatory.

## 8. API conventions
JSON over HTTPS; base path /api/v1; OpenAPI generated from code; stable error codes; bounded pagination and cursor pagination for large lists; Idempotency-Key on retry-sensitive mutations; correlation ID propagated through API, workers, and callbacks.

Representative endpoints:
| Method | Endpoint | Purpose |
|---|---|---|
| GET | /api/v1/events | Public discovery |
| GET | /api/v1/events/:slug | Event detail |
| GET | /api/v1/events/:id/availability | Server availability |
| POST | /api/v1/organizations | Create organizer |
| POST | /api/v1/organizations/:id/events | Create event |
| POST | /api/v1/events/:id/reservations | Temporary hold |
| POST | /api/v1/orders | Idempotent checkout |
| POST | /api/v1/payments/:provider/webhook | Verified callback |
| GET | /api/v1/me/orders | Order history |
| GET | /api/v1/me/tickets | User tickets |
| POST | /api/v1/check-in/scan | Ticket validation/admission |

## 9. Booking consistency
General Admission uses atomic conditional database updates or transactional inventory ledger logic. Reserved seating uses row locks and/or unique active-reservation constraints. Holds have server-authoritative expiry; initial proposal is 10 minutes and should be configurable. Expiry releases inventory exactly once.

Payment confirmation can race reservation expiry. Model transitions with row locks/compare-and-set. A provider payment after inventory release goes to exception/refund/reconciliation; do not oversell. Browser redirect is never proof of payment.

## 10. Payment integration
Use a provider interface for payment session creation, webhook verification, status lookup, and refunds. Verify signature, merchant, amount, currency, order reference, and provider state. Persist callback identity with unique constraints. Process idempotently and reconcile delayed/missing callbacks. Keep provider credentials in secret manager/environment, never source control.

## 11. Ticket QR and gate security
QR payload contains opaque ticket identifier plus cryptographic integrity protection, not plaintext personal data. Use HMAC with key rotation or asymmetric signing and key ID strategy. MVP validation is online. Scanner authorization is tied to assigned event/gate. Admission is atomic so concurrent scans yield one successful admission. Refunded/revoked tickets fail validation.

## 12. 3D client requirements
Use template-based Three.js/React Three Fiber scenes. Optimize repeated geometry, lazy-load scenes/assets, compress textures, and use GLB where suitable. Interactive section IDs map to backend IDs; price and availability come from APIs. Provide loading, low-performance, reduced-motion, and accessible 2D/list alternatives. Never treat scene metadata as trusted pricing/availability.

## 13. Async processing
RabbitMQ consumers are idempotent. Jobs include reservation expiry, ticket delivery, notifications, payment reconciliation, and exports. Use bounded retries, dead-letter queues, and an outbox written in the same DB transaction as domain changes. Minimize PII in queue payloads.

## 14. Security and privacy
TLS in transit; encryption at rest; Argon2id or maintained identity provider; short-lived access/rotating refresh sessions; secure HttpOnly SameSite cookies and CSRF protection as applicable; rate limits for auth/checkout/promo/scan; validation, CSP, dependency scans; secrets only in GitHub Actions secrets/deployment manager; audit price/inventory/refund/settlement/ticket actions; minimize PII and define retention/consent with legal review; do not store card data, use hosted/tokenized checkout.

## 15. Initial non-functional targets
| Area | Initial target |
|---|---|
| Core API availability | 99.9% monthly |
| Standard read p95 | <= 500 ms at agreed load |
| Checkout mutation p95 | <= 1,000 ms excluding provider |
| Check-in p95 | <= 500 ms under normal network |
| Inventory | Zero oversell in concurrency suite |
| Ticket issuance | Exactly-once logical result; retries safe |
| RPO | <= 15 minutes initially |
| RTO | <= 4 hours initially |
| Backup | Daily plus PITR where supported; restore tested |
| Accessibility | WCAG 2.2 AA target for core purchase journey |

Validate SLOs using pilot traffic and realistic peak-onsale/gate load.

## 16. Observability
Structured redacted logs and correlation IDs; metrics for API latency/errors, DB saturation, queue age, reservation expiry, pending payments, webhook failures, ticket issue lag, scan latency, and 3D asset delivery; distributed tracing; alerts/runbooks for provider outage, queue backlog, event cancellation, payment exceptions, and fraud.

## 17. Testing
Unit tests for domain transitions, permissions, fees; PostgreSQL integration tests for locks/indexes/idempotency; provider webhook contract tests; E2E attendee/organizer journeys; concurrency tests for quota/seats/payment/scan; tenant boundary/security tests; responsive/3D fallback tests; peak load tests; backup restore drills.

## 18. CI/CD
Environments: local, CI, staging/sandbox, production. Pipeline: lockfile install, lint, typecheck, tests, build, dependency/security scan, migration validation, staging deploy, smoke/E2E, approved production deploy. Use immutable artifacts and environment-specific configuration. Prefer backward-compatible migrations.

## 19. Proposed repository structure
apps/web, apps/api, apps/worker, packages/ui, packages/contracts, packages/three-venue, packages/sdk, prisma, infra, docs. Adopt a monorepo when API and worker packages are introduced rather than as premature ceremony.

## 20. Open technical decisions
Select payment gateway and settlement model; authentication/session provider; GA and reserved-seat inventory ledger; event/session inventory relationship; hosting for PostgreSQL/Redis/RabbitMQ/S3; RLS posture; peak traffic/queueing strategy; observability/on-call ownership; privacy and legal review.