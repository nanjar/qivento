# Qivento

**Your World. Your Event. Your Experience.**

Qivento is a futuristic, multi-organizer event ticketing platform concept focused on event discovery, immersive 3D venue exploration, secure ticket commerce, and event-day operations.

## Current delivery status

The initial repository delivery is a **Next.js frontend prototype**. It includes a responsive landing page, brand wordmark, demo event discovery/search/filter interactions, and a CSS-based immersive arena visual. It does **not** yet include production authentication, organizer tenancy, a backend API, persistent inventory, payment processing, real 3D seat selection, QR ticket issuance, or gate validation.

## Quick start

Requirements: Node.js 20.9+ (Node 22 LTS recommended) and npm 10+.

```bash
npm install
npm run dev
```

Open http://localhost:3000.

Production build:

```bash
npm run build
npm start
```

## Product & engineering documentation

- [Product Requirements Document](docs/PRD.md)
- [Technical Requirements Document](docs/TRD.md)
- [Development roadmap and versioning](docs/ROADMAP.md)
- [Architecture decisions](docs/architecture/decisions/README.md)
- [Release and versioning policy](docs/VERSIONING.md)
- [Changelog](CHANGELOG.md)

## Planned stack

- Web applications: Next.js, React, TypeScript
- API: NestJS modular monolith
- Data: PostgreSQL + Prisma
- Cache/coordination: Redis (not the source of truth for ticket inventory)
- Async processing: RabbitMQ
- 3D: Three.js / React Three Fiber
- Object storage: S3-compatible storage
- Payments: provider adapter for Indonesian payment gateways

These are planned architecture choices, not assertions that these services are already implemented.

## Security

Never commit personal access tokens, API keys, payment secrets, private keys, or `.env` files. Use environment variables and GitHub Actions secrets. Rotate any credential that has been exposed in chat, logs, or source control.

## Brand direction

- Positioning: immersive event discovery and ticketing platform
- Tagline: **Your World. Your Event. Your Experience.**
- Supporting line: **Make room for wonder.**
- Background: `#070810`
- Surface: `#0D0F1B`
- Electric violet: `#9B7BFF`
- Signal cyan: `#62E6EF`
- Typography: Space Grotesk (display), DM Sans (body), DM Mono (utility labels)

Event imagery currently uses remote Unsplash assets; replace with licensed, optimized production assets before public launch.
