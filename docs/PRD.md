# Qivento — Product Requirements Document (PRD)

- Document version: 1.0.0
- Target product version: 1.0.0 (MVP)
- Status: Proposed baseline
- Last updated: 2026-12-11

## 1. Executive summary
Qivento is a multi-organizer event ticketing platform. Attendees discover events, explore venue layouts in 3D, select ticket categories or seats, pay, and receive digital tickets. Organizers manage events, inventory, orders, attendee operations, and reporting. Platform administrators govern organizer onboarding, event moderation, fees, payouts, and platform health.

The differentiator is futuristic event discovery and interactive 3D venue exploration. Commerce correctness remains primary: server-authoritative inventory, verified payment events, secure ticket issuance, and reliable entry validation.

## 2. Vision and goals
Vision: make live experiences easier to discover, understand, book, and attend through one event commerce platform.

Goals:
1. Let organizers publish and operate events without building their own ticketing stack.
2. Give attendees a consistent discovery, checkout, and ticket experience.
3. Make venues understandable through 3D while keeping all commercial state server-authoritative.
4. Prevent overselling, duplicate payment processing, duplicate ticket issuance, and repeated admission.
5. Monetize through configurable transaction fees, subscriptions, and premium organizer services.

Non-goals for MVP: native mobile apps, resale marketplace, NFT/crypto tickets, AI recommendations, dynamic pricing, CAD-grade venue editor, full offline check-in, and global tax/settlement engine.

## 3. Personas
| Persona | Needs | Capabilities |
|---|---|---|
| Attendee | Find events and buy valid tickets | Search, event detail, ticket selection, checkout, tickets |
| Organizer owner | Operate event business | Organization settings, team, events, sales, settlement |
| Event manager | Deliver an event | Event setup, ticket inventory, attendee operations |
| Ticketing staff | Support customers | Order lookup, ticket resend, attendee support |
| Gate staff | Admit attendees | Assigned-event scanner and check-in |
| Platform operations | Govern marketplace | Organizer review, event moderation, settings |
| Platform finance | Reconcile money | Fees, refunds, settlement, reports |

## 4. Product principles
- Trust before novelty: 3D never overrides correct inventory/payment state.
- Tenant isolation: organizer data is accessible only to the owning organization and authorized collaborators.
- Accessible by default: core flows work without 3D and on mobile/keyboard.
- Auditable commerce: pricing, inventory, refunds, and settlement transitions are traceable.
- Progressive complexity: templates first; advanced editor only after demand validation.

## 5. Functional requirements
Priorities: P0 launch-critical, P1 post-MVP, P2 later.

### Identity and access
| ID | Requirement | Priority |
|---|---|---|
| IAM-001 | Attendees register, sign in/out, and recover access | P0 |
| IAM-002 | Organizer owner creates an organization and invites members | P0 |
| IAM-003 | Users may belong to multiple organizations | P0 |
| IAM-004 | API enforces roles and permissions | P0 |
| IAM-005 | Gate staff is limited to assigned events and scanner actions | P0 |
| IAM-006 | MFA/SSO for enterprise accounts | P1 |

### Event discovery and publishing
| ID | Requirement | Priority |
|---|---|---|
| EVT-001 | Public browsing of published events | P0 |
| EVT-002 | Search/filter by keyword, category, date, and location | P0 |
| EVT-003 | Event detail shows organizer, description, schedule, venue, policies, and ticket options | P0 |
| EVT-004 | Organizer creates, edits, previews, publishes, unpublishes, and cancels events | P0 |
| EVT-005 | Events support one or more sessions | P0 |
| EVT-006 | Admin moderation/approval | P1 |
| EVT-007 | Featured and sponsored listings | P1 |

### Venue and 3D
| ID | Requirement | Priority |
|---|---|---|
| VEN-001 | Organizer selects a venue template or creates a venue | P0 |
| VEN-002 | Layout supports named sections/zones and optional seats | P0 |
| VEN-003 | Attendee explores interactive 3D venue representation | P0 (template viewer) |
| VEN-004 | Attendee selects ticket zone from 3D view | P0 |
| VEN-005 | Availability visualization is refreshed from server state | P0 |
| VEN-006 | Full graphical venue editor | P1 |
| VEN-007 | Seat-level selection, row labels, accessibility seats | P1 |
| VEN-008 | Equivalent 2D/list alternative | P0 |

MVP uses constrained arena/theatre/conference templates with configurable section coordinates. A CSS hero illustration is prototype art, not a real 3D seat selector.

### Ticket catalog and inventory
| ID | Requirement | Priority |
|---|---|---|
| TKT-001 | Organizer creates General Admission ticket types | P0 |
| TKT-002 | Define price, quota, sale window, per-order limit, and status | P0 |
| TKT-003 | Reserved-seat types associate with venue sections | P0 |
| TKT-004 | Confirmed inventory never exceeds quota | P0 |
| TKT-005 | Temporary reservations expire after configurable hold | P0 |
| TKT-006 | Early Bird, VIP, complimentary allocations | P1 |
| TKT-007 | Promo/discount code engine | P1 |

### Orders and payment
| ID | Requirement | Priority |
|---|---|---|
| ORD-001 | Attendee creates an order from available inventory | P0 |
| ORD-002 | Server recalculates price and fees; never trust client totals | P0 |
| ORD-003 | Checkout creates a time-limited reservation | P0 |
| ORD-004 | Payment provider supports hosted/tokenized flow | P0 |
| ORD-005 | Webhook signature is verified and callback processing is idempotent | P0 |
| ORD-006 | Successful payment produces exactly one confirmed order and ticket issuance | P0 |
| ORD-007 | Failed/cancelled/expired payments release eligible inventory | P0 |
| ORD-008 | Attendee views order history and status | P0 |
| ORD-009 | Refund request and provider refund workflow | P1 |

### Tickets and check-in
| ID | Requirement | Priority |
|---|---|---|
| GAT-001 | Each ticket has unique opaque ID and signed QR payload | P0 |
| GAT-002 | Ticket page shows event, ticket type, attendee, and admission state | P0 |
| GAT-003 | Authorized gate staff can scan/validate tickets | P0 |
| GAT-004 | Ticket can be admitted only once via atomic server operation | P0 |
| GAT-005 | Scanner reports valid, used, cancelled, refunded, or wrong-event | P0 |
| GAT-006 | Gate/device assignment and scan audit history | P0 |
| GAT-007 | Offline scanning with reconciliation | P2 |
| GAT-008 | Ticket transfer and revocation | P1 |

### Organizer operations
| ID | Requirement | Priority |
|---|---|---|
| ORG-001 | Dashboard summarizes sales and operational status | P0 |
| ORG-002 | Search orders and attendees | P0 |
| ORG-003 | Resend ticket delivery | P0 |
| ORG-004 | Report gross sales, sold quantity, and check-ins | P0 |
| ORG-005 | Export attendee/transaction reports with permission | P1 |
| ORG-006 | Team management and event staff assignment | P0 |

### Platform administration and monetization
| ID | Requirement | Priority |
|---|---|---|
| ADM-001 | Admin reviews/suspends/reactivates organizations | P0 |
| ADM-002 | Admin moderates events | P0 |
| ADM-003 | Platform configures fee policies | P0 |
| ADM-004 | Ledger records gross, provider fee, platform fee, refunds, payable | P0 |
| ADM-005 | Finance reviews settlement batches | P1 |
| ADM-006 | Subscription plans and billing | P2 |

## 6. Core journeys
Attendee: discover event → event detail → explore 3D or 2D alternative → select ticket/seat → server reservation → checkout → provider payment → verified webhook → confirmed order → signed QR ticket → gate scan.

Organizer: register → create organization → create event/sessions → configure venue → configure tickets/prices/quotas → preview/publish → monitor sales/check-in → review financial reports.

## 7. Business model
Potential revenue: configurable transaction fee, organizer subscriptions, featured placement, premium venue visualization, white-label and enterprise integrations. Actual fee rates, tax, payment-fee allocation, refund terms, and settlement cadence require commercial/legal decisions; concept figures are not approved policy.

## 8. Success metrics
Track event publish completion, event-to-checkout conversion, payment success, oversell incidents (target zero), duplicate issue/admission incidents (target zero), reconciliation exceptions, API p95, 3D interaction latency, organizer activation/repeat rate, and support contacts per 1,000 orders. Baseline numerical targets during pilot.

## 9. MVP acceptance criteria
1. Organizer can create an organization and publish an event with a ticket type.
2. Attendee can discover an event and complete sandbox payment.
3. Concurrent purchase cannot exceed quota or reserve a seat twice.
4. Replayed webhook does not create duplicate tickets or ledger entries.
5. Paid order issues exactly the expected active tickets.
6. Only assigned authorized staff can validate event tickets.
7. Ticket cannot be admitted twice, including concurrent scans.
8. Organizer A cannot access Organizer B data through API, exports, or storage.
9. Sales/check-in reports reconcile to order and ticket records.
10. Purchase flow works without 3D and supports basic accessibility.

## 10. Risks and dependencies
Payment onboarding/refunds/settlement; venue geometry and licensed assets; bots and high-demand onsales; attendee privacy; consumer/payment/tax regulation; messaging deliverability; mobile/browser 3D performance.

## 11. Current implementation boundary
The initial repository is a Next.js homepage prototype. Demo interactions and branding do not mean production authentication, payment, reservation, backend, real 3D seating, QR issuance, or gate scanning are implemented. Requirements count as delivered only after implementation, automated testing, review, and release notes.

## 12. Simple venue builder MVP

The organizer venue setup must follow a simple-by-default workflow:
1. Choose one of the supported templates: Stadium, Concert, Theater, Ballroom or Convention.
2. Select a zone in the visual preview and edit only its name, color and capacity. Template geometry is generated automatically.
3. Configure ticket name, price and quota for each zone, then save a draft.

The primary flow must not expose coordinate, geometry, vertex, lighting, material, camera or manual seat-placement controls. The first slice is browser-local and must clearly disclose that drafts are not persisted. The visual zone preview is illustrative; integration with the final template-driven 3D renderer and backend persistence is a subsequent milestone.

Acceptance criteria for the organizer builder are maintained in `docs/VENUE_BUILDER.md`.
