# Qivento — MVP Database Schema (PostgreSQL)

- Schema version: 1.0.0
- Status: Proposed logical/physical baseline
- Currency: integer minor units (IDR uses rupiah integer)
- IDs: UUID
- Time: timestamptz, stored in UTC

This schema is the proposed MVP foundation, not a claim that migrations or a backend are already deployed. Apply it through reviewed Prisma/SQL migrations after domain state machines are finalized.

## Entity overview

users -> memberships -> organizations -> events -> event_sessions
events -> venues -> venue_sections -> ticket_types
users -> orders -> order_items -> tickets -> check_ins
orders -> payments -> payment_webhook_events

## PostgreSQL DDL

```sql
CREATE EXTENSION IF NOT EXISTS pgcrypto;
CREATE TYPE membership_role AS ENUM ('OWNER','ADMIN','EVENT_MANAGER','TICKETING_STAFF','GATE_STAFF','FINANCE');
CREATE TYPE event_status AS ENUM ('DRAFT','PUBLISHED','PAUSED','CANCELLED','COMPLETED');
CREATE TYPE ticket_type_status AS ENUM ('DRAFT','ON_SALE','PAUSED','SOLD_OUT','CLOSED');
CREATE TYPE reservation_status AS ENUM ('HELD','CONFIRMED','EXPIRED','RELEASED','CANCELLED');
CREATE TYPE order_status AS ENUM ('PENDING_PAYMENT','PAID','EXPIRED','CANCELLED','PARTIALLY_REFUNDED','REFUNDED');
CREATE TYPE payment_status AS ENUM ('INITIATED','PENDING','SUCCEEDED','FAILED','CANCELLED','REFUNDED');
CREATE TYPE ticket_status AS ENUM ('ACTIVE','USED','CANCELLED','REFUNDED','REVOKED');

CREATE TABLE users (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), email text NOT NULL UNIQUE, password_hash text, full_name text NOT NULL, phone text, email_verified_at timestamptz, created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE organizations (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), name text NOT NULL, slug text NOT NULL UNIQUE, legal_name text, email text NOT NULL, status text NOT NULL DEFAULT 'PENDING', created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE memberships (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), organization_id uuid NOT NULL REFERENCES organizations(id), user_id uuid NOT NULL REFERENCES users(id), role membership_role NOT NULL, created_at timestamptz NOT NULL DEFAULT now(), UNIQUE (organization_id,user_id));
CREATE INDEX memberships_user_idx ON memberships(user_id);
CREATE TABLE venues (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), organization_id uuid REFERENCES organizations(id), name text NOT NULL, address text, city text, country_code char(2) NOT NULL DEFAULT 'ID', layout_kind text NOT NULL DEFAULT 'TEMPLATE', layout_json jsonb NOT NULL DEFAULT '{}'::jsonb, created_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE events (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), organization_id uuid NOT NULL REFERENCES organizations(id), venue_id uuid REFERENCES venues(id), name text NOT NULL, slug text NOT NULL, summary text, description text, category text NOT NULL, status event_status NOT NULL DEFAULT 'DRAFT', cover_image_url text, timezone text NOT NULL DEFAULT 'Asia/Jakarta', published_at timestamptz, created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now(), UNIQUE (organization_id,slug));
CREATE INDEX events_public_idx ON events(status,published_at);
CREATE INDEX events_org_created_idx ON events(organization_id,created_at DESC);
CREATE TABLE event_sessions (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), event_id uuid NOT NULL REFERENCES events(id), name text NOT NULL, starts_at timestamptz NOT NULL, ends_at timestamptz NOT NULL, sales_starts_at timestamptz, sales_ends_at timestamptz, created_at timestamptz NOT NULL DEFAULT now(), CHECK (ends_at > starts_at));
CREATE INDEX event_sessions_event_time_idx ON event_sessions(event_id,starts_at);
CREATE TABLE venue_sections (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), venue_id uuid NOT NULL REFERENCES venues(id), code text NOT NULL, name text NOT NULL, section_kind text NOT NULL DEFAULT 'GENERAL_ADMISSION', geometry jsonb NOT NULL DEFAULT '{}'::jsonb, sort_order integer NOT NULL DEFAULT 0, UNIQUE (venue_id,code));
CREATE TABLE ticket_types (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), event_session_id uuid NOT NULL REFERENCES event_sessions(id), venue_section_id uuid REFERENCES venue_sections(id), name text NOT NULL, description text, currency char(3) NOT NULL DEFAULT 'IDR', unit_price bigint NOT NULL CHECK (unit_price >= 0), quota integer NOT NULL CHECK (quota >= 0), reserved_count integer NOT NULL DEFAULT 0 CHECK (reserved_count >= 0), sold_count integer NOT NULL DEFAULT 0 CHECK (sold_count >= 0), per_order_limit integer NOT NULL DEFAULT 10 CHECK (per_order_limit > 0), status ticket_type_status NOT NULL DEFAULT 'DRAFT', sales_starts_at timestamptz, sales_ends_at timestamptz, created_at timestamptz NOT NULL DEFAULT now(), CHECK (reserved_count + sold_count <= quota));
CREATE INDEX ticket_types_session_status_idx ON ticket_types(event_session_id,status);
CREATE TABLE orders (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), order_number text NOT NULL UNIQUE, user_id uuid NOT NULL REFERENCES users(id), event_id uuid NOT NULL REFERENCES events(id), status order_status NOT NULL DEFAULT 'PENDING_PAYMENT', currency char(3) NOT NULL DEFAULT 'IDR', subtotal bigint NOT NULL CHECK (subtotal >= 0), platform_fee bigint NOT NULL DEFAULT 0 CHECK (platform_fee >= 0), provider_fee bigint NOT NULL DEFAULT 0 CHECK (provider_fee >= 0), total bigint NOT NULL CHECK (total >= 0), expires_at timestamptz, paid_at timestamptz, created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now());
CREATE INDEX orders_user_created_idx ON orders(user_id,created_at DESC);
CREATE INDEX orders_event_status_idx ON orders(event_id,status);
CREATE TABLE order_items (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), order_id uuid NOT NULL REFERENCES orders(id), ticket_type_id uuid NOT NULL REFERENCES ticket_types(id), quantity integer NOT NULL CHECK (quantity > 0), unit_price bigint NOT NULL CHECK (unit_price >= 0), line_total bigint NOT NULL CHECK (line_total >= 0));
CREATE TABLE seat_reservations (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), event_session_id uuid NOT NULL REFERENCES event_sessions(id), venue_section_id uuid NOT NULL REFERENCES venue_sections(id), seat_code text NOT NULL, order_item_id uuid REFERENCES order_items(id), status reservation_status NOT NULL, expires_at timestamptz, created_at timestamptz NOT NULL DEFAULT now());
CREATE INDEX seat_reservations_expiry_idx ON seat_reservations(status,expires_at);
CREATE TABLE payments (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), order_id uuid NOT NULL REFERENCES orders(id), provider text NOT NULL, provider_reference text, status payment_status NOT NULL DEFAULT 'INITIATED', amount bigint NOT NULL CHECK (amount >= 0), currency char(3) NOT NULL DEFAULT 'IDR', idempotency_key text NOT NULL UNIQUE, provider_payload jsonb, paid_at timestamptz, created_at timestamptz NOT NULL DEFAULT now(), UNIQUE (provider,provider_reference));
CREATE TABLE payment_webhook_events (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), provider text NOT NULL, provider_event_id text NOT NULL, payment_id uuid REFERENCES payments(id), signature_verified boolean NOT NULL DEFAULT false, payload jsonb NOT NULL, processed_at timestamptz, created_at timestamptz NOT NULL DEFAULT now(), UNIQUE (provider,provider_event_id));
CREATE TABLE tickets (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), order_item_id uuid NOT NULL REFERENCES order_items(id), ticket_code text NOT NULL UNIQUE, qr_token_hash text NOT NULL UNIQUE, attendee_name text, attendee_email text, status ticket_status NOT NULL DEFAULT 'ACTIVE', issued_at timestamptz NOT NULL DEFAULT now(), used_at timestamptz);
CREATE INDEX tickets_status_idx ON tickets(status);
CREATE TABLE event_staff (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), event_id uuid NOT NULL REFERENCES events(id), user_id uuid NOT NULL REFERENCES users(id), role text NOT NULL, created_at timestamptz NOT NULL DEFAULT now(), UNIQUE (event_id,user_id));
CREATE TABLE check_ins (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), ticket_id uuid NOT NULL REFERENCES tickets(id), event_id uuid NOT NULL REFERENCES events(id), scanned_by uuid NOT NULL REFERENCES users(id), gate_name text, result text NOT NULL, scanned_at timestamptz NOT NULL DEFAULT now());
CREATE UNIQUE INDEX check_ins_one_success_per_ticket ON check_ins(ticket_id) WHERE result = 'ACCEPTED';
CREATE TABLE audit_logs (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), organization_id uuid REFERENCES organizations(id), actor_user_id uuid REFERENCES users(id), action text NOT NULL, resource_type text NOT NULL, resource_id uuid, metadata jsonb NOT NULL DEFAULT '{}'::jsonb, created_at timestamptz NOT NULL DEFAULT now());
CREATE INDEX audit_logs_org_created_idx ON audit_logs(organization_id,created_at DESC);
```

## Implementation notes

1. Use a partial unique index for active seat holds and confirmed seats:

```sql
CREATE UNIQUE INDEX uq_live_seat ON seat_reservations(event_session_id,venue_section_id,seat_code) WHERE status IN ('HELD','CONFIRMED');
```

2. General Admission quota changes must be atomic: reserve with a conditional update that checks sold_count + reserved_count + requested_quantity <= quota; confirm/release exactly once in a transaction.
3. Ticket type counters are cached aggregates. Add a stock movement ledger or derive counts from reservations/orders if reconciliation requires it.
4. Verify payment webhook signatures and persist provider event IDs before state transitions. Unique provider/event identity prevents replay from duplicating work.
5. Admission must atomically transition a ticket from ACTIVE to USED. The unique accepted check-in index is a second line of defense.
6. Tenant access derives from authenticated membership and event/organization ownership, never solely from a client-supplied organization ID.
7. Refunds, settlement batches, notification outbox, API idempotency records, and offline scan reconciliation are follow-up migrations, not included in this baseline.