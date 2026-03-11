# Technician Workflows (Repairs / Technical Operations)

## 1) Ticket Intake
1. Technician identifies themselves (badge or ID context).
2. Scan device serial.
3. App loads existing ticket or creates new one.
4. Stage starts at `DIAGNOSIS`.

## 2) Diagnosis Stage
- Capture fault symptoms.
- Add initial notes.
- Optional evidence photo and test readings.
- Decide: repairable, swap, or scrap recommendation.

## 3) Repair Stage
- Execute repair actions.
- Scan each consumed part serial.
- Log used parts and worked minutes.
- Update stage to `REPAIR`.

## 4) Testing Stage
- Run functional checks.
- Record test result values.
- If fail: return to repair stage with reason.

## 5) QA Stage
- Independent QA scan and verification.
- Validate serial integrity and assembled components.
- Mark pass/fail.

## 6) Completion Stage
- Close ticket.
- Update serial status/location as required.
- Emit `REPAIR_COMPLETED` event.

## 7) Technician Controls
- Queue by technician and warehouse.
- Time capture per log entry.
- Full part-consumption traceability.
- Repair history available from serial tracking screen.

## 8) Failure Handling
- Missing serial / missing part → block step.
- Stage mismatch → reject and refresh ticket state.
- Offline logging → queue action with local timestamp.