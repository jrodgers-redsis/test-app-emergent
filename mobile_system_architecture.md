# REDIX Mobile Operations System Architecture

## 1) Solution Scope
REDIX Mobile is a **scan-centric industrial operations client** for warehouse operators, receiving teams, technicians, QC, and shipping staff.

The app is optimized for:
- PDA / handheld scanners
- low-light warehouse environments
- gloves and one-hand operation
- minimal typing / high-speed scanning

## 2) Reference Architecture

### Mobile Layer (Expo SDK 54)
- React Native UI with large touch controls
- Offline action queue and local cache
- Scanner abstraction (camera scanner + hardware wedge scanner input)
- Company/warehouse context switcher

### Integration Layer (FastAPI)
- REST endpoints for operational commands and reads
- Event endpoint for immutable audit trail
- Sync endpoint for batched offline actions
- Webhook/event bridge for ERP notifications (hybrid integration)

### Data Layer (MongoDB)
- `serial_units`: lifecycle + location + ownership
- `inventory_movements`: RECEIVE/TRANSFER/RESERVE/ADJUST/SCRAP/SHIP
- `repairs` and `repair_logs`: technician actions and stage progression
- `shipments`: packaging and dispatch artifacts
- `events`: full audit log (append-only)
- `sync_actions`: offline sync processing records

## 3) Operational Event-Driven Model
Every command writes:
1. state mutation (e.g., inventory move)
2. movement record (where relevant)
3. event log record

This guarantees traceability from PO intake to shipment dispatch.

## 4) Offline-First Architecture

### Local Queue
- Device stores actions locally with timestamp, actor, and context.
- UI confirms action immediately (optimistic response) with pending sync marker.

### Sync Mechanism
- FIFO batch push to `POST /api/sync/batch`
- Retry with exponential backoff
- Idempotent `action_id` to avoid duplicates

### Conflict Resolution Rules
- **Inventory negative check**: reject and create conflict task
- **Location mismatch**: fail action, prompt re-scan
- **Repair stage mismatch**: apply server stage authority
- **Event logs**: append-only (no overwrite conflicts)

## 5) Security Model (Enterprise Standard)
- JWT auth with short-lived access tokens
- RBAC by company/warehouse/module/action
- TLS in transit; encrypted-at-rest database volumes
- Device-level session lock and inactivity timeout
- Immutable audit events for forensic review

## 6) Performance & Reliability
- Search endpoints capped and indexed (`internal_serial`, `ticket_id`, `event_id`)
- Thin payloads on mobile; lazy-load timelines
- Batched sync transport for low bandwidth sites
- Fail-fast validation for duplicates and invalid moves

## 7) Error Handling Strategy
- Input validation at API boundary
- Human-readable operational errors (source mismatch, duplicate serial)
- Retry-safe sync endpoint with per-action success/failure
- Event entry for every failure path of operational significance

## 8) Multi-Entity Support
- `company_id`, `warehouse_id` required in all write APIs
- Currency fields normalized on ERP side; mobile consumes display-ready values
- Designed for multi-company, multi-warehouse, and external system hooks
