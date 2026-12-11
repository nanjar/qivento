# Qivento

**Your World. Your Event. Your Experience.**

Qivento is a futuristic event discovery and ticketing platform concept. This repository currently contains a runnable Next.js homepage prototype and the product/technical documentation for the planned multi-organizer platform.

## Current release status

- **Repository version:** 0.1.0 (prototype)
- **Target production MVP:** 1.0.0
- **Status:** Frontend prototype; not production ticketing yet.

The public homepage includes event discovery and a 3D venue exploration prototype. The organizer Venue Builder prototype is available at `/venue-builder` and supports parametric templates, editable zones, and a live 3D preview. Venue Builder state is currently browser-local and is not connected to a backend. It does not yet process payments, reserve inventory, authenticate organizers, issue QR tickets, or perform real 3D seat selection.

## Requirements

- Node.js 20.9+ (Node.js 22 LTS recommended)
- npm 10+

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Quality checks

```bash
npm run lint
npm run typecheck
npm run build
npm start
```

## Documentation

- [Venue Builder specification](docs/VENUE_BUILDER.md)\n- [PRD](docs/PRD.md)
- [TRD](docs/TRD.md)
- [Database schema](docs/DATABASE_SCHEMA.md)
- [Development roadmap](docs/ROADMAP.md)
- [Versioning policy](docs/VERSIONING.md)
- [Architecture Decision Records](docs/architecture/decisions/)
- [Changelog](CHANGELOG.md)

## Environment variables

Copy `.env.example` to `.env.local`. Never commit tokens, passwords, payment secrets, or private keys. GitHub Actions/deployment secrets should be used for CI/CD credentials.

## Brand direction

- Positioning: immersive event discovery and ticketing platform
- Primary background: `#070810`
- Surface: `#0D0F1B`
- Electric violet: `#9B7BFF`
- Signal cyan: `#62E6EF`
- Typography: Space Grotesk, DM Sans, DM Mono

## Roadmap

The current source is 0.1.0. See [ROADMAP.md](docs/ROADMAP.md) for milestones through 2.0.0. Production launch requires backend, database, payment, inventory consistency, security, and operational acceptance criteria to be implemented and tested.