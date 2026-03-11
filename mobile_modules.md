# REDIX Mobile Modules (Operational Design)

## 1) Receiving
**Purpose:** Register inbound goods with serial creation and location assignment.

**Core capabilities**
- Single receive and bulk receive
- Bin/rack pre-scan validation
- Manufacturer/internal serial detection
- Duplicate serial detection and warning
- Immediate event creation (`ITEM_RECEIVED`, duplicate event)

## 2) Inventory
**Purpose:** Real-time warehouse control of stock and locations.

**Core capabilities**
- Universal scan search (item/bin/serial)
- Move inventory across hierarchy
- Reserve inventory against order/project
- Adjust inventory with reason code
- Event-linked movement operations (`TRANSFER`, `RESERVE`, `ADJUST`)

## 3) Serial Tracking
**Purpose:** Single-pane traceability by serial.

**Core capabilities**
- Lookup by manufacturer/internal/customer serial
- Show item, owner context, location, and status
- Timeline of movements and repair history
- Support compliance and audit investigations

## 4) Repairs / Technician Work
**Purpose:** End-to-end service and repair execution.

**Core capabilities**
- Technician queue by user ID
- Start ticket from scanned device
- Stage progression: Diagnosis → Repair → Testing → QA → Completed
- Work logs: used parts, notes, time spent
- Event generation (`REPAIR_STARTED`, `REPAIR_LOGGED`, `REPAIR_COMPLETED`)

## 5) Assembly / Production
**Purpose:** Controlled component consumption and build output serialization.

**Core capabilities**
- Build order execution
- Component serial validation and consumption
- Final serial generation for assembled unit
- Genealogy map: parent serial linked to child serials

## 6) Logistics (Packaging + Shipping)
**Purpose:** Outbound execution with dispatch integrity.

**Core capabilities**
- Box assignment and serial-to-box mapping
- Dimension capture
- Carrier and tracking assignment
- Dispatch confirmation and serial shipment status update
- Event generation (`BOX_PACKAGED`, `ORDER_SHIPPED`)

## 7) Labels
**Purpose:** Generate and print labels for serials, items, and boxes.

**Core capabilities**
- QR/Barcode parity (mixed mode)
- Print-ready payload support for external print service
- Reprint and label validation scan

## 8) Inventory Movements
**Purpose:** Normalize all stock operations as explicit movement records.

Supported operations:
- `RECEIVE`
- `TRANSFER`
- `RESERVE`
- `ADJUST`
- `SCRAP`
- `SHIP`

Each movement writes a matching immutable event.

## 9) Event Log
**Purpose:** Full operational audit.

**Core capabilities**
- Append-only event records per operation
- Actor, entity, payload, and timestamp captured
- Searchable by serial/ticket/box/user
