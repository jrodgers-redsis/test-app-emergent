# Mobile Screen Flows

## 1. Authentication Flow
`[Splash]` -> `[Login Selection (User/Pass OR Badge Scan)]` -> `[Context Selection (Warehouse A/B)]` -> `[Home Dashboard]`

## 2. Receiving Flow
`[Home]` -> `[Receiving Menu]`
  -> `[Select Purchase Order]` (List View)
    -> `[Scan Mode]` (Camera View overlay)
      -> *Action: Scan Barcode*
      -> `[Item Details Popup]` (If manual entry needed) OR Auto-Success Toast
      -> *Loop: Continue Scanning*
    -> `[Review Batch]` (List of scanned items)
    -> `[Commit/Sync]`

## 3. Repair Flow
`[Home]` -> `[Technician Dashboard]`
  -> `[Scan Unit to Repair]`
    -> `[Repair Ticket Detail]` (Tabs: Info, History, Parts, Media)
      -> Tab `[Parts]`: `[Scan Part to Consume]` -> `[Confirm Qty]`
      -> Tab `[Media]`: `[Take Photo]` -> `[Preview]` -> `[Save]`
      -> *Action: Change Status (In Progress -> QA)*
    -> `[Close Ticket]`

## 4. Inventory Move Flow
`[Home]` -> `[Inventory Move]`
  -> `[Step 1: Scan Source Bin]` (Validates Bin exists)
  -> `[Step 2: Scan Item/Serial]` (Validates Item is in that bin)
  -> `[Step 3: Scan Destination Bin]`
  -> `[Confirm Move]` -> *Animation: Success Tick*

## 5. Shipping Flow
`[Home]` -> `[Shipping]`
  -> `[Select Shipment/Order]`
  -> `[Packing Mode]`
    -> `[Scan Box Label]` (Creates Container context)
    -> `[Scan Items]` (Adds to Container)
    -> `[Close Box]` -> *Trigger: Print Content Label*
  -> `[Dispatch Shipment]`
