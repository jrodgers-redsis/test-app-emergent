# REDIX Mobile Operations PRD

## Problem Statement
Design and deliver a professional industrial mobile system for REDIX ERP operations (warehouse + technician workflows), optimized for PDA/scanner devices, with full serial traceability, audit logging, and hybrid ERP integration.

## Architecture
- **Frontend:** Expo SDK 54 (React Native + expo-router), dark tactical UI, large glove-friendly controls, scan-first forms.
- **Backend:** FastAPI on `/api`, MongoDB persistence, event-driven operational logging.
- **Data:** Collections for serial units, movements, repairs, repair logs, shipments, events, sync actions.
- **Integration style:** Hybrid REST + event/webhook-ready event records.
- **Offline model:** Action queue pattern with batch sync endpoint (`/api/sync/batch`) and per-action success/failure handling.

## User Personas
1. Warehouse Operator — receives, moves, reserves inventory rapidly by scan.
2. Receiving Staff — registers inbound serials and detects duplicates.
3. Technician — executes repair lifecycle and parts consumption logs.
4. Shipping Staff — packages, labels, dispatches with tracking.
5. Supervisor/QA — monitors event trail and sync conflicts.

## Core Requirements (Static)
- Multi-company and multi-warehouse operational context.
- Mixed barcode/QR scanning support.
- Full serial lifecycle traceability.
- Immutable audit/event logging for every action.
- Inventory movement types: RECEIVE, TRANSFER, RESERVE, ADJUST, SCRAP, SHIP.
- Dark mobile UI with large buttons and minimal typing.
- Offline-first strategy with sync and conflict handling.
- Enterprise security baseline: RBAC-ready, encrypted transport, auditable events.

## Implemented (2026-03-11)
### Backend (FastAPI)
- Implemented operational APIs:
  - Context: `/api/health`, `/api/context/summary`
  - Receiving: `/api/receiving/scan`
  - Inventory: `/api/inventory/search`, `/api/inventory/move`, `/api/inventory/reserve`, `/api/inventory/adjust`
  - Serial traceability: `/api/serials/{serial_code}`
  - Repairs: `/api/repairs/queue`, `/api/repairs/start`, `/api/repairs/{ticket_id}/log`, `/api/repairs/{ticket_id}/close`
  - Assembly: `/api/assembly/build`
  - Logistics: `/api/logistics/package`, `/api/logistics/dispatch`
  - Audit/sync: `/api/events`, `/api/sync/batch`
- Added event creation helper to ensure audit trail consistency.
- Added startup indexes for key identifiers.

### Frontend (Expo)
- Built industrial dark-theme scaffold with reusable UI components:
  - `IndustrialButton`, `IndustrialCard`, `StatusBadge`, `ScreenContainer`
- Implemented screens:
  - Home Dashboard
  - Receiving
  - Inventory
  - Serial Tracking
  - Repairs
  - Assembly
  - Logistics
  - Event Log
  - Sync Center
- Added `testID` coverage for interactive controls.
- Added app permissions for camera usage (Android + iOS usage descriptions).

### Documentation Deliverables
- `mobile_system_architecture.md`
- `mobile_modules.md`
- `mobile_database_interactions.md`
- `mobile_screen_flows.md`
- `scanning_workflows.md`
- `technician_workflows.md`
- `warehouse_workflows.md`
- `future_ai_features.md`

### Validation Completed
- Manual backend curl validation for receiving, inventory, repairs, assembly, logistics, events, and sync.
- Screenshot validation for major mobile screens.
- Testing agent run completed with backend + frontend checks; low-priority icon issue fixed and revalidated.

## Prioritized Backlog

### P0 (Next Critical)
- Add real scanner camera/hardware wedge abstraction with continuous scan mode + beeper/haptics feedback.
- Add authentication/session + role-based authorization hooks to backend endpoints.
- Add explicit conflict queue UI with actionable retry/correct flow.

### P1 (High Value)
- Label generation/print integration (serial/item/box) with printer profiles.
- Technician media capture (before/after photos) and attachment APIs.
- Guided warehouse location hierarchy UX (warehouse → rack → bin selectors).

### P2 (Enhancements)
- Advanced analytics dashboards for throughput and error rates.
- AI copilot recommendations for repairs and picking paths.
- Multi-language operator UI and accessibility tuning per device class.

## Next Tasks
1. Implement production auth + RBAC integration with existing ERP identity.
2. Add real scanning SDK/device integration and rapid-scan loop UI.
3. Add label service integration and print workflows.
4. Expand offline conflict resolution UX and supervisor tooling.