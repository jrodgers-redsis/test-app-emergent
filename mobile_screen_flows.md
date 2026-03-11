# REDIX Mobile Screen Flows

## 1) Core Navigation
`Home`
→ Receiving
→ Inventory
→ Serial Tracking
→ Repairs
→ Assembly
→ Logistics
→ Event Log
→ Sync Center

## 2) Receiving (Scan First)
`Home`
→ `Receiving`
→ Scan location (bin/rack)
→ Scan serial (barcode/QR)
→ Serial type detection (manufacturer/internal)
→ Duplicate validation
→ Register serial + assign location
→ Result card + event confirmation

## 3) Inventory Operations
`Home`
→ `Inventory`
→ Search by serial/item/bin
→ Choose action:
  - Move
  - Reserve
  - Adjust
→ Confirm action
→ Movement event created

## 4) Serial Traceability Flow
`Home`
→ `Serial Tracking`
→ Scan/enter serial
→ Load identity details
→ View movement timeline
→ View repair history

## 5) Technician Repair Flow
`Home`
→ `Repairs`
→ Load technician queue
→ Start ticket from scanned serial
→ Log stage updates + parts used + time
→ Close repair ticket
→ Repair completion event

## 6) Assembly / Production Flow
`Home`
→ `Assembly`
→ Enter build order
→ Scan/enter component serials
→ Validate BOM availability
→ Consume components
→ Generate final assembly serial

## 7) Logistics Flow
`Home`
→ `Logistics`
→ Packaging (scan serials + assign box)
→ Add dimensions and save package
→ Dispatch (carrier + tracking)
→ Shipment event and status update

## 8) Audit + Sync Flow
`Home`
→ `Event Log` (review latest actions)
→ `Sync Center` (push queued actions, monitor failures)
