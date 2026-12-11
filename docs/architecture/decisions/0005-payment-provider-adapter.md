# ADR 0005: Provider-agnostic payment adapter

- Status: Accepted
- Date: 2026-12-11

## Context
Gateway capabilities, onboarding, fees, and settlement terms may change. Domain logic should not depend on one provider SDK.

## Decision
Define an internal interface for payment session creation, webhook verification, transaction lookup, and refunds. Verify callbacks cryptographically and process events idempotently.

## Consequences
Provider expansion is easier; each adapter must preserve provider-specific reconciliation data and be backed by integration tests/runbooks.
