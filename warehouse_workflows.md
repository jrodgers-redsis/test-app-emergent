# Warehouse Operational Workflows

## 1) Inbound Receiving Workflow
PO/ASN arrival
→ Dock intake
→ Scan rack/bin
→ Scan serials (bulk)
→ Duplicate validation
→ Inventory location assignment
→ Event audit

## 2) Putaway & Location Control
Receive staging
→ Directed putaway suggestion
→ Scan destination bin
→ Confirm placement
→ Update location hierarchy

## 3) Inventory Transfer Workflow
Scan source location
→ Scan serial/item
→ Validate availability
→ Scan destination
→ Confirm transfer
→ Movement + audit event

## 4) Reservation Workflow
Order/project reservation request
→ Locate candidate stock
→ Reserve serials
→ Lock status as `RESERVED`
→ Event generation

## 5) Adjustment / Scrap Workflow
Cycle count variance
→ Adjustment request with reason
→ Supervisor policy check
→ Apply qty delta or scrap action
→ Log immutable event

## 6) Packaging & Shipping Workflow
Pick and consolidate serials
→ Scan into box
→ Capture dimensions and weight
→ Label generation/print
→ Carrier assignment
→ Dispatch confirmation scan

## 7) Operational Controls
- Multi-company and multi-warehouse context enforced on each action
- Event visibility for supervisors and auditors
- Offline action queue for unstable network zones
- Conflict tickets for non-resolvable inventory mismatches