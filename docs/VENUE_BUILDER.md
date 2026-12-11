# Qivento Venue Builder v1.0 — Product & Technical Specification

- Status: Interactive frontend prototype
- Branch: `feature/venue-builder-v1`
- Scope: Parametric venue composition and live 3D preview
- Important: This release does not persist venue data to an API or create commercial ticket inventory.

## Product intent

Venue Builder lets an organizer configure a venue from reusable structural parameters and components. The 3D scene is generated from the same configuration object used by the editor. It is not a collection of hand-authored scenes for each venue.

## Supported starter templates

| Template | Intended use | Initial geometry behavior |
|---|---|---|
| Stadium | Sports and large arena | Field/floor, tier rings, optional roof, zones |
| Concert hall | Live music | Floor, stage, lighting focal point, zones |
| Theater | Performing arts | Stage and stepped seating tiers |
| Ballroom | Gala and private events | Open floor and optional stage |
| Convention | Expo and conference | Large floor, modular zones, optional stage |

Templates are starting presets, not separate rendering engines.

## Editor experience

- Venue properties: name, type, dimensions, levels, roof and stage toggles.
- Zone manager: create, select, rename, classify, recolor, and remove zones.
- Zone kinds: reserved seating, standing/general admission, and VIP seating.
- Component palette: add stage, roof, entrance/zone placeholders, seating sections, and lighting/level placeholders.
- Live 3D preview: orbit, zoom, and click a zone to select it in the inspector.
- Responsive organizer workspace with scene viewport, properties inspector, and status/metrics.

## Configuration contract

The frontend prototype uses a serializable configuration with these conceptual fields:

```ts
type VenueConfig = {
  name: string;
  kind: "stadium" | "concert" | "theater" | "ballroom" | "convention";
  width: number;
  depth: number;
  levels: number;
  roof: boolean;
  stage: boolean;
  zones: Array<{
    id: string;
    name: string;
    kind: "seated" | "standing" | "vip";
    rows: number;
    seats: number;
    color: string;
  }>;
};
```

The renderer consumes this configuration; it must not independently define prices, ticket availability, reservations, or admission state.

## Target persistence model

Production implementation should persist immutable published layout versions and editable drafts.

### Proposed tables

- `venues`: tenant ownership, venue identity, address, status.
- `venue_layouts`: venue ID, version number, draft/published state, configuration JSONB, checksum, creator, timestamps.
- `venue_sections`: stable section IDs, code/name, section type, display order, layout version.
- `venue_objects`: parametric object type, transform, dimensions, material/asset reference, JSONB properties.
- `venue_rows`: section ID, row code, display order.
- `venue_seats`: stable seat ID, row ID, seat code, accessibility metadata, status.
- `venue_assets`: object-storage key, MIME type, file size, checksum, asset metadata.
- `event_venue_layouts`: event/session to published venue layout version mapping.
- `event_seat_inventory`: event/session-specific seat inventory and commercial state.

Use UUID identifiers. Tenant authorization is enforced by the API using authenticated organization membership. A client-provided organization ID is never sufficient authorization.

## Layout versioning and ticket integrity

- Draft edits do not mutate a published layout version.
- Publishing creates a new immutable layout version and checksum.
- An event/session references an exact published layout version.
- Once a seat has been sold or reserved, its stable seat ID and mapping must not be silently reassigned.
- Structural edits that would invalidate sold/reserved inventory require an explicit migration workflow or must be blocked.
- Ticket pricing and availability remain server-authoritative and are not stored in 3D geometry.

## API target

- `POST /api/v1/venues` — create venue.
- `GET /api/v1/venues/:id` — read venue metadata.
- `POST /api/v1/venues/:id/layouts` — create draft layout version.
- `PATCH /api/v1/venues/:id/layouts/:layoutId` — update a draft.
- `POST /api/v1/venues/:id/layouts/:layoutId/validate` — validate geometry, IDs, and capacity.
- `POST /api/v1/venues/:id/layouts/:layoutId/publish` — publish immutable version.
- `GET /api/v1/venues/:id/layouts/:layoutId/scene` — retrieve renderer configuration.
- `POST /api/v1/events/:eventId/venue-layout` — assign a published layout version to an event/session.

## Validation rules

1. Venue dimensions and all object dimensions must be positive and bounded.
2. Every zone has a unique stable ID within a layout version.
3. Section codes are unique within the venue layout.
4. Seat codes are unique within a section and row.
5. Computed capacity must reconcile to rows/seats or declared standing capacity.
6. No commercial inventory may be created from an unvalidated draft.
7. Published layouts are immutable; new edits create a new version.
8. 3D viewer must have an accessible 2D/list alternative.

## Current prototype boundary

The first frontend slice is intentionally local-state only:
- Venue properties, templates, and zones are interactive in the browser.
- The 3D preview reacts to the configuration and supports orbit/zoom.
- Save draft currently updates the prototype's local UI state only; it is not durable storage.
- Template component controls are early parametric placeholders, not CAD-grade freeform modeling.
- No authentication, API persistence, asset upload, seat-level inventory, payment, or publishing workflow is implemented yet.

## Next implementation milestones

1. Replace local-only save state with NestJS draft APIs and PostgreSQL migrations.
2. Add normalized zone/row/seat generation and layout validation.
3. Implement immutable layout versions and event/session assignment.
4. Add robust 3D geometry for all templates and component transforms.
5. Add asset upload (GLB/GLTF) with file validation and tenant-safe object storage.
6. Add attendee viewer consuming the exact published layout version and server availability.
