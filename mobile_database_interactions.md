# REDIX Mobile → Backend API Interactions

## Context + Health
- `GET /api/health`
- `GET /api/context/summary`

## Receiving
- `POST /api/receiving/scan`
  - Request:
    ```json
    {
      "company_id": "REDIX-01",
      "warehouse_id": "WH-MAIN",
      "location_code": "RACK-A1-BIN-01",
      "scanned_code": "MFG-ABC-001",
      "item_code": "PN-SERVER-KIT",
      "source_document": "PO-1001"
    }
    ```
  - Response: serial kind, duplicate flag, status, event type

## Inventory
- `GET /api/inventory/search?q=...`
- `POST /api/inventory/move`
- `POST /api/inventory/reserve`
- `POST /api/inventory/adjust`

## Serial Tracking
- `GET /api/serials/{serial_code}`
  - Returns identity, ownership context, movement history, repair history

## Repairs
- `GET /api/repairs/queue?technician_id=...`
- `POST /api/repairs/start`
- `POST /api/repairs/{ticket_id}/log`
- `POST /api/repairs/{ticket_id}/close?technician_id=...`

## Assembly / Production
- `POST /api/assembly/build`
  - Validates component serials, consumes parts, creates final unit serial

## Logistics
- `POST /api/logistics/package`
- `POST /api/logistics/dispatch`

## Audit + Sync
- `GET /api/events?limit=...`
- `POST /api/sync/batch`

## MongoDB Collections Used by Mobile Flows
- `serial_units` (serial lifecycle)
- `inventory_movements` (movement ledger)
- `inventory_balances` (item/location quantity)
- `repairs`, `repair_logs` (technician workflow)
- `shipments` (pack and dispatch)
- `events` (immutable audit trail)
- `sync_actions` (offline sync processing)

## Hybrid Integration Notes (REST + Event/Webhook)
- Mobile performs commands via REST.
- ERP/other systems can consume operational changes via event stream/webhook bridge.
- Event payloads are normalized for external integration and replay.
