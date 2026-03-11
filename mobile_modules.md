# Mobile Modules & Features

## 1. Receiving Module (`/receiving`)
*   **Goal:** Ingest stock from Suppliers or Returns.
*   **Key Feature: "Rapid Scan Mode"**
    *   User selects a Purchase Order (PO).
    *   Camera remains open.
    *   User scans items continuously.
    *   **Audio Feedback:** "Beep" (Success) vs "Buzz" (Error/Wrong Item).
    *   **Visuals:** Flash Green (Good) / Flash Red (Bad).
*   **Logic:**
    *   If Serial exists -> Flag as "Duplicate" or "Return".
    *   If New -> Create `SerialUnit` record.

## 2. Inventory Module (`/inventory`)
*   **Goal:** Manage location and status.
*   **Features:**
    *   **Lookup:** Scan ANY barcode (Bin, Item, Serial) -> App identifies type and shows context menu.
    *   **Move:** "Scan Source" -> "Scan Destination" -> Confirm.
    *   **Audit/Count:** Blind count mode (User scans all items in bin, system compares with DB).

## 3. Repairs / Technician Module (`/repairs`)
*   **Goal:** Track work on specific units.
*   **Workflow:**
    *   **Triage:** Scan device -> See history (Has it been repaired before?).
    *   **Check-in:** Assign to "My Workbench".
    *   **Work Log:** Add "Services" (e.g., "Screen Replacement") and "Parts" (Scan part to consume).
    *   **Photo Proof:** Required photo of the unit before and after repair.

## 4. Logistics Module (`/shipping`)
*   **Goal:** Outbound workflow.
*   **Features:**
    *   **Pick List:** Guided path through warehouse (Sort by Bin Location).
    *   **Pack:** Scan Item -> Scan Box -> Generate "Box ID".
    *   **Label Printing:** Trigger ZPL print command to Bluetooth belt printer.

## 5. Assembly / Production (`/assembly`)
*   **Goal:** Build Kits / Server Racks.
*   **Workflow:**
    *   Select "Build Order".
    *   **BOM Validation:** App lists required parts (CPU, RAM, Chassis).
    *   **Consumption:** User scans each component serial.
    *   **Validation:** App prevents finishing until all BOM items are scanned.
    *   **Genealogy:** Parent Serial (Server) is linked to Child Serials (CPU, RAM).

## 6. Settings & Diagnostics
*   **Device Status:** Battery, Network Strength, Sync Queue Depth.
*   **Printer Setup:** Pair Bluetooth ZPL Printer.
*   **Mode:** Toggle "Left Handed" mode (moves action buttons).
