# ADR 0002: PostgreSQL is source of truth for commerce

- Status: Accepted
- Date: 2026-12-11

## Context
Ticket sales involve concurrent reservations, payments, refunds, and admission, requiring durable consistency and constraints.

## Decision
Use PostgreSQL transactions, constraints, conditional updates, and row locks for authoritative inventory, orders, payment state, ticket issuance, and check-in. Redis is supplementary.

## Consequences
Commerce state is auditable and recoverable; lock contention/hot rows require monitoring and load testing.
