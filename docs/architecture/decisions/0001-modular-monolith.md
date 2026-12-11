# ADR 0001: Start with a modular monolith

- Status: Accepted
- Date: 2026-12-11

## Context
Qivento has related domains and is early stage. Independent microservices would add deployment, network, tracing, and consistency overhead before scale and ownership boundaries are known.

## Decision
Start with a NestJS modular monolith and a separately deployable worker when async processing is introduced. Enforce module boundaries and explicit application/domain contracts.

## Consequences
Simpler development and early operations; modules can be extracted based on measured needs. Teams must avoid uncontrolled cross-module access and shared mutable internals.
