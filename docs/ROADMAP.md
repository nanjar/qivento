# Qivento — Development Roadmap and Version Plan

- Baseline: 0.1.0 prototype
- MVP target: 1.0.0
- Last updated: 2026-12-11
- Status: Proposed; estimates depend on capacity, gateway onboarding, and venue assets.

## Release philosophy
Ship working vertical slices. The initial repository is a frontend prototype, not a production ticketing system. Versions represent capability milestones, not calendar promises.

## Version map
| Version | Theme | Scope | Exit condition |
|---|---|---|---|
| 0.1.0 | Brand/homepage prototype | Futuristic visual system, responsive homepage, demo data | UI reviewed; no production commerce claims |
| 0.2.0 | Discovery prototype | Event listing/detail, search/filter, navigation, responsive states | Usability-tested discovery flow |
| 0.3.0 | API foundation | NestJS, PostgreSQL/Prisma, OpenAPI, health checks | CI, migration, API smoke tests pass |
| 0.4.0 | Identity and organizations | Auth, organization, membership, RBAC, tenant boundaries | Cross-tenant negative tests pass |
| 0.5.0 | Event and venue management | Events, sessions, venue, sections, templates | Organizer configures and previews event |
| 0.6.0 | 3D venue explorer alpha | Three.js/R3F template viewer, selectable zones, 2D fallback | 3D selection maps to backend section IDs |\n| 0.6.1 | Venue Builder prototype | Organizer studio UI, parametric venue templates, editable zones, live 3D preview | Browser prototype reviewed; no persistence claim |
| 0.7.0 | Inventory and reservation | GA quotas, assigned seats, holds, expiry, concurrency controls | Oversell/double-reservation tests pass |
| 0.8.0 | Order and payment sandbox | Orders, provider adapter, verified idempotent webhooks | Sandbox purchase reconciles end-to-end |
| 0.9.0 | Tickets and gate operations | Signed QR, ticket page, scanner, check-in | Duplicate issue/scan tests pass |
| 0.10.0 | Organizer operations beta | Orders, attendees, team, sales/check-in reports | Pilot organizer completes workflow |
| 1.0.0 | Production MVP | Security, load, backup/restore, monitoring, legal/commercial readiness | MVP acceptance criteria and pilot sign-off |
| 1.1.0 | Refunds and promotions | Refund flow, promo codes, ticket transfer/resend | Financial reconciliation accepted |
| 1.2.0 | Settlement and analytics | Settlement batches, ledger reports, advanced analytics | Reports reconcile to provider records |
| 1.3.0 | Venue Studio | Organizer-facing 3D template editor | Layout versioning and performance accepted |
| 1.4.0 | White-label | Custom domains, organizer branding/microsites | Tenant-safe branding and DNS lifecycle |
| 1.5.0 | Growth ecosystem | Referral/affiliate, featured listings, integrations | Attribution and commissions reconcile |
| 2.0.0 | Intelligent experiences | Personalization, recommendations, pricing experiments | Privacy, fairness, and value validated |

## Indicative phases
| Phase | Weeks | Releases | Focus |
|---|---:|---|---|
| Foundation | 1–3 | 0.1–0.4 | UI, API, data, identity, tenancy |
| Event commerce core | 4–7 | 0.5, 0.7, 0.8 | Event, venue, inventory, orders, sandbox payment |
| Immersive experience | 8–11 | 0.6 | 3D templates and interactions |
| Operations | 12–15 | 0.9–0.10 | QR, scanner, organizer reporting |
| Hardening and pilot | 16–20 | 1.0 | Security, performance, reconciliation, UAT, launch |

Schedule is indicative only. Provider approvals, venue data, legal review, and team capacity may alter it.

## Dependencies
Inventory model precedes payment-to-ticket issuance. Verified webhooks/reconciliation precede production sales. Ticket issuance follows confirmed order state, never redirect state. Check-in depends on ticket revocation/refund and event-scoped permissions. 3D availability comes from server APIs, not geometry. Production requires restore drills, load/security tests, runbooks, and operational ownership.

## Release acceptance checklist
Record delivered requirement IDs, migrations/rollback notes, CI/tests, security/privacy review, API/UI changes, known issues, changelog entry, release tag, and deployment/rollback instructions.

## Current baseline
The existing homepage package maps to 0.1.0 prototype. Do not call it 1.0.0 or production MVP. Tag v0.1.0 after source and build checks are reviewed.
