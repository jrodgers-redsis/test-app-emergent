# Mobile System Architecture: REDIX ERP Operations

## 1. High-Level Architecture

The system follows a **Hybrid Offline-First** architecture designed for resilience in warehouse environments where connectivity is spotty.

### Components
1.  **Mobile Client (Frontend)**
    *   **Framework:** React Native (Expo SDK 54).
    *   **State Management:** TanStack Query (Server State) + Zustand (Global Client State).
    *   **Local Persistence:** generic `AsyncStorage` (or `expo-sqlite` for heavy data) for caching offline actions.
    *   **UI Engine:** NativeWind (Tailwind) + Reanimated.
2.  **API Gateway / Backend**
    *   **Framework:** Python FastAPI.
    *   **Protocol:** REST (HTTPS) + WebSockets (for live notifications/events).
    *   **Documentation:** OpenAPI (Swagger) auto-generated.
3.  **Database**
    *   **Primary:** MongoDB (NoSQL) for flexible schema (Part Numbers, Serials, Logs).
    *   **Reasoning:** Serial traceability requires storing complex, nested history trees which map perfectly to documents.

---

## 2. Offline-First Strategy (The "Sync Queue")

Operational continuity is paramount. The app must never block the user because of network latency.

### The "Action Queue" Pattern
1.  **User Action:** User scans a barcode to "Receive Item".
2.  **Optimistic UI:** App immediately updates local state (e.g., inventory count +1) and shows "Success".
3.  **Queueing:** The action payload (`{ type: 'RECEIVE', itemId: '123', timestamp: '...' }`) is persisted to the **Local Action Queue** (AsyncStorage).
4.  **Background Sync:**
    *   A background worker (or simple interval hook) checks network status.
    *   If Online: Flushes the queue FIFO (First-In-First-Out) to the Backend `/sync/batch` endpoint.
    *   If Error: Retries with exponential backoff.
5.  **Conflict Resolution:**
    *   "Last Write Wins" for simple fields.
    *   "Append Only" for event logs (no conflicts possible).
    *   Inventory conflicts (e.g., negative stock) trigger a "Correction Task" for the warehouse manager.

---

## 3. Data Models (MongoDB)

### `SerialUnit`
The core atom of the system.
```json
{
  "_id": "uuid",
  "serial_number": "SN-12345",
  "part_number": "PN-ABC",
  "status": "IN_STOCK", // IN_REPAIR, SHIPPED, CONSUMED
  "location": {
    "warehouse_id": "wh_1",
    "bin_id": "bin_A1"
  },
  "history": [
    { "event": "RECEIVED", "date": "...", "user": "..." },
    { "event": "MOVED", "from": "A1", "to": "B2" }
  ]
}
```

### `OperationEvent`
Immutable audit log.
```json
{
  "_id": "uuid",
  "type": "INVENTORY_MOVE",
  "actor_id": "user_1",
  "payload": { ... },
  "timestamp": "ISO8601",
  "synced_at": "ISO8601"
}
```

---

## 4. Security & Compliance

*   **Authentication:** OAuth2 / JWT Flow.
    *   Technicians scan a "Login Badge" (QR Code containing a temporary session token or initiating a passwordless login flow) for fast access.
*   **Role Based Access Control (RBAC):**
    *   `OPERATOR`: Can Receive, Move.
    *   `TECHNICIAN`: Can Repair, Consume Parts.
    *   `MANAGER`: Can Adjust Stock, Override Errors.
*   **Audit:** Every single scan is logged with GPS coordinates (optional) and Timestamp.

---

## 5. Deployment Strategy
*   **Mobile:** Expo EAS (Build for Android APK).
    *   Distribute via internal MDM (Mobile Device Management) or side-loading on PDAs.
*   **Backend:** Docker Container (FastAPI + Uvicorn).
