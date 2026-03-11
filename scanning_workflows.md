# Scanning Workflows (Barcode + QR, Mixed Priority)

## 1) Universal Scan Handler
1. Capture scan input (camera or hardware keyboard wedge).
2. Normalize string (trim, uppercase, checksum if configured).
3. Classify token type:
   - location code
   - serial code
   - item/part code
   - box code
4. Route to active module validator.
5. Provide immediate feedback (sound + color + text).

## 2) Receiving Scan Workflow
- Scan location first.
- Scan serial repeatedly.
- Detect manufacturer/internal serial format.
- Duplicate check against backend.
- Register serial and assign location.
- Emit event: `ITEM_RECEIVED` or duplicate warning event.

## 3) Inventory Move Workflow
- Scan source bin.
- Scan serial.
- Validate serial current location equals source.
- Scan destination bin.
- Commit transfer.
- Emit events: movement + `INVENTORY_MOVED`.

## 4) Repair Workflow Scan Points
- Scan device serial to open/start ticket.
- Scan consumed part serials during repair logs.
- Stage-specific mandatory scans (optional policy):
  - Diagnosis: device
  - Repair: used parts
  - QA: final serial verification

## 5) Packaging/Shipping Scan Workflow
- Scan box label.
- Scan serials into box context.
- Validate no duplicate serial in same shipment.
- Dispatch with carrier/tracking and final ship scan.

## 6) Error Patterns + Responses
- Invalid code format → reject and retry prompt.
- Duplicate serial → warning + block creation.
- Location mismatch → block move.
- Offline mode → queue action and mark pending sync.

## 7) Performance Targets
- Scan decode + UI feedback: < 250ms
- API validation response target: < 600ms (online)
- Queue write target (offline): < 80ms