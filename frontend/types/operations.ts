export interface ContextSummary {
  companies: number;
  warehouses: number;
  open_repairs: number;
  pending_sync_actions: number;
}

export interface ReceivingScanResult {
  internal_serial: string;
  serial_kind: "MANUFACTURER" | "INTERNAL" | "CUSTOMER";
  duplicate: boolean;
  status: string;
  location_code: string;
  event_type: string;
}

export interface InventorySearchResult {
  internal_serial: string;
  manufacturer_serial?: string;
  customer_serial?: string;
  item_code: string;
  status: string;
  location_code: string;
}

export interface InventoryActionResult {
  movement_type: "RECEIVE" | "TRANSFER" | "RESERVE" | "ADJUST" | "SCRAP" | "SHIP";
  serial_code?: string;
  status: string;
  message: string;
}

export interface RepairTicket {
  ticket_id: string;
  serial_code: string;
  technician_id: string;
  stage: "DIAGNOSIS" | "REPAIR" | "TESTING" | "QA" | "COMPLETED";
  status: string;
  last_update_at: string;
}

export interface SerialTrace {
  internal_serial: string;
  manufacturer_serial?: string;
  customer_serial?: string;
  item_code: string;
  company_id: string;
  warehouse_id: string;
  location_code: string;
  status: string;
  movement_history: Array<Record<string, string>>;
  repair_history: Array<Record<string, string>>;
}

export interface EventRecord {
  event_id: string;
  company_id: string;
  warehouse_id: string;
  event_type: string;
  actor_id: string;
  entity_type: string;
  entity_ref: string;
  payload: Record<string, unknown>;
  occurred_at: string;
}
