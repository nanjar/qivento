# Qivento Simple Venue Builder — MVP Specification

- Status: Frontend prototype on `feature/simple-venue-builder`
- Product principle: **Qivento is a ticketing platform with an automatically generated venue experience, not 3D modeling software.**
- Scope of this slice: simple organizer flow, editable zones, ticket categories and a local configuration preview.
- Persistence: browser state only; no backend save or real ticket inventory.

## Organizer workflow

The primary workflow has three steps:

1. **Choose a template** — Stadium, Concert, Theater, Ballroom or Convention. Each template supplies sensible starter zones and defaults.
2. **Configure zones** — select a zone in the visual preview and edit only its name, capacity and color. Add or remove zones without exposing geometry or coordinate controls.
3. **Configure tickets** — set ticket name, price and quota for each zone, review the summary and save a local draft.

Venue name is editable in step 1. The UI is responsive and uses a single focused workspace.

## Explicitly out of scope for the simple MVP

- X/Y/Z coordinates, vertices, polygon editing or geometry controls.
- Manual 3D object placement, lighting, materials, camera setup or roof dimensions.
- CAD-grade modeling and individual seat placement.
- Real-time seat inventory, reservation, payment, QR admission and attendee check-in.
- Durable persistence, authentication and organization permissions in this frontend-only slice.

Advanced controls may be introduced later behind an optional advanced settings area only when a validated use case requires them.

## Template defaults

| Template | Typical use | Starter layout intent |
|---|---|---|
| Stadium | Sports and large arena | Field with stand zones |
| Concert | Live music | Stage/floor with standing and seated zones |
| Theater | Performing arts | Stage with seated zones |
| Ballroom | Gala and private events | Main floor and VIP/table zones |
| Convention | Expo and conference | Exhibition floor and lounge zones |

Templates are presets. Organizers should not need to understand how the scene is generated.

## Frontend configuration contract

The current UI composes a serializable object with these fields:

```ts
type VenueDraft = {
  name: string;
  template: "stadium" | "concert" | "theater" | "ballroom" | "convention";
  zones: Array<{
    id: string;
    name: string;
    color: string;
    capacity: number;
    ticket: {
      name: string;
      price: number;
      quota: number;
    };
  }>;
};
```

The configuration preview is for inspection and integration planning. Ticket price and quota are commercial data and must be enforced by the backend, never inferred from rendered geometry.

## Preview boundary

The new builder currently provides an illustrative, interactive floor-layout preview that highlights selected zones. It is **not yet the final 3D renderer**. The existing public booking demo remains a separate static stadium 3D experience.

Next, connect the same `VenueDraft` contract to template-driven 3D scene generation so that selecting a zone in the true 3D scene selects the same zone in the inspector. Geometry, lighting and camera defaults remain internal template behavior.

## Backend and persistence target

When the backend milestone begins:

- Save drafts through authenticated NestJS APIs.
- Store venue configuration and immutable published layout versions in PostgreSQL.
- Validate unique zone IDs, non-negative prices/quotas and capacity constraints server-side.
- Keep event-specific ticket inventory and availability server-authoritative.
- Publish immutable layout versions; events reference an exact published version.
- Enforce organization membership and RBAC on every API operation.

Potential endpoints:

- `POST /api/v1/venues` — create venue.
- `GET /api/v1/venues/:id` — read venue.
- `PUT /api/v1/venues/:id/draft` — save editable draft.
- `POST /api/v1/venues/:id/publish` — publish a validated immutable version.
- `GET /api/v1/venues/:id/layouts/:version/scene` — retrieve renderer configuration.

## Acceptance criteria

- A first-time organizer can complete the three-step setup without 3D knowledge.
- Template selection immediately supplies usable default zones.
- Selecting a zone updates the inspector; editing name, capacity or color updates the preview.
- Ticket name, price and quota are editable per zone.
- The organizer can add/remove zones, with at least one zone always retained.
- A configuration summary can be inspected as JSON for integration.
- The UI clearly identifies that local draft save is not durable backend persistence.
- No coordinate, geometry, lighting or camera controls appear in the primary flow.
