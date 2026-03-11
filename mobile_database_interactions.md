# Mobile Database Interactions & API Contract

The mobile app interacts with the backend via REST APIs. The backend manages the MongoDB connection.

## 1. Auth & Session
*   `POST /auth/login` -> returns `{ token, user_id, companies: [] }`
*   `GET /auth/profile` -> returns `{ permissions: [] }`

## 2. Receiving API
*   `GET /api/purchase-orders?status=OPEN`
*   `POST /api/receiving/scan`
    *   Input: `{ po_id, barcode, quantity, location_id }`
    *   Logic: Checks if serial exists. If not, creates new document in `serials` collection.
*   `POST /api/receiving/commit` -> Finalizes the batch.

## 3. Inventory API
*   `GET /api/inventory/search?q={barcode}`
    *   Returns: `{ type: 'ITEM' | 'BIN' | 'SERIAL', data: ... }`
*   `POST /api/inventory/move`
    *   Input: `{ serial_id, from_bin_id, to_bin_id }`
    *   Logic: Updates `location` in `serials` collection. Adds entry to `movements` collection.

## 4. Repairs API
*   `GET /api/repairs/queue` -> List of assigned tickets.
*   `GET /api/repairs/{ticket_id}` -> Full details including `device_serial_id`.
*   `POST /api/repairs/{ticket_id}/log`
    *   Input: `{ action: 'PART_CONSUMED', part_serial_id: '...' }`
*   `POST /api/repairs/{ticket_id}/close`

## 5. Sync API (Offline)
*   `POST /api/sync/batch`
    *   Input: `[ { action: 'MOVE', payload: ... }, { action: 'RECEIVE', payload: ... } ]`
    *   Logic: Transactional processing of queued actions. Returns `{ successes: [], failures: [] }`.

## 6. MongoDB Schema Design

### Collection: `serials`
```javascript
{
  _id: ObjectId,
  sn: String, // Indexed, Unique
  pn: String,
  status: String,
  location: {
    warehouse: String,
    bin: String
  },
  attributes: {
    color: String,
    firmware: String
  }
}
```

### Collection: `events`
```javascript
{
  _id: ObjectId,
  entity_id: ObjectId, // Reference to serials._id
  type: String, // MOVED, RECEIVED, REPAIRED
  timestamp: Date,
  user_id: String,
  details: Object
}
```
