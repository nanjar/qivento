# ADR 0003: Shared-schema multi-tenancy for MVP

- Status: Accepted for MVP; RLS remains open hardening decision
- Date: 2026-12-11

## Context
Multiple organizers require strict data boundaries with economical early operations.

## Decision
Use shared PostgreSQL schema with organization ownership, membership/permission checks, mandatory server-side scope, and automated negative tests. Evaluate PostgreSQL RLS before broad production exposure.

## Consequences
Lower operational complexity than database-per-tenant. Every query, export, background job, and storage access must preserve tenant scope. Missing filters are critical security defects.
