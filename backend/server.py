from datetime import datetime, timezone
import logging
import os
from pathlib import Path
from typing import Any, Dict, List, Literal, Optional
import uuid

from dotenv import load_dotenv
from fastapi import APIRouter, FastAPI, HTTPException, Query
from motor.motor_asyncio import AsyncIOMotorClient
from pydantic import BaseModel, Field
from starlette.middleware.cors import CORSMiddleware


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")


# Define models
MovementType = Literal["RECEIVE", "TRANSFER", "RESERVE", "ADJUST", "SCRAP", "SHIP"]
RepairStage = Literal["DIAGNOSIS", "REPAIR", "TESTING", "QA", "COMPLETED"]
SerialKind = Literal["MANUFACTURER", "INTERNAL", "CUSTOMER"]


class StatusCheck(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    client_name: str
    timestamp: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())


class StatusCheckCreate(BaseModel):
    client_name: str


class ApiMessage(BaseModel):
    message: str


class ContextSummary(BaseModel):
    companies: int
    warehouses: int
    open_repairs: int
    pending_sync_actions: int


class ReceivingScanInput(BaseModel):
    company_id: str
    warehouse_id: str
    location_code: str
    scanned_code: str
    item_code: Optional[str] = None
    source_document: Optional[str] = None


class ReceivingScanResult(BaseModel):
    internal_serial: str
    serial_kind: SerialKind
    duplicate: bool
    status: str
    location_code: str
    event_type: str


class InventorySearchResult(BaseModel):
    internal_serial: str
    manufacturer_serial: Optional[str] = None
    customer_serial: Optional[str] = None
    item_code: str
    status: str
    location_code: str


class InventoryMoveInput(BaseModel):
    company_id: str
    warehouse_id: str
    serial_code: str
    from_location: str
    to_location: str
    moved_by: str


class InventoryReserveInput(BaseModel):
    company_id: str
    warehouse_id: str
    serial_code: str
    reservation_ref: str
    reserved_by: str


class InventoryAdjustInput(BaseModel):
    company_id: str
    warehouse_id: str
    item_code: str
    location_code: str
    delta_qty: int
    reason: str
    adjusted_by: str


class InventoryActionResult(BaseModel):
    movement_type: MovementType
    serial_code: Optional[str] = None
    item_code: Optional[str] = None
    from_location: Optional[str] = None
    to_location: Optional[str] = None
    status: str
    message: str


class RepairTicket(BaseModel):
    ticket_id: str
    company_id: str
    warehouse_id: str
    serial_code: str
    technician_id: str
    stage: RepairStage
    status: str
    last_update_at: str


class RepairStartInput(BaseModel):
    company_id: str
    warehouse_id: str
    serial_code: str
    technician_id: str


class RepairLogInput(BaseModel):
    stage: RepairStage
    action: str
    notes: str
    used_parts: List[str] = Field(default_factory=list)
    worked_minutes: int = 0
    technician_id: str


class AssemblyBuildInput(BaseModel):
    company_id: str
    warehouse_id: str
    build_order_id: str
    final_item_code: str
    component_serials: List[str]
    built_by: str


class AssemblyBuildResult(BaseModel):
    build_order_id: str
    final_internal_serial: str
    consumed_components: List[str]
    status: str


class PackagingInput(BaseModel):
    company_id: str
    warehouse_id: str
    box_code: str
    serial_codes: List[str]
    dimensions_cm: Optional[Dict[str, float]] = None
    packed_by: str


class DispatchInput(BaseModel):
    company_id: str
    warehouse_id: str
    box_code: str
    carrier: str
    tracking_number: str
    dispatched_by: str


class DispatchResult(BaseModel):
    box_code: str
    carrier: str
    tracking_number: str
    shipped_count: int
    status: str


class EventRecord(BaseModel):
    event_id: str
    company_id: str
    warehouse_id: str
    event_type: str
    actor_id: str
    entity_type: str
    entity_ref: str
    payload: Dict[str, Any]
    occurred_at: str


class SerialTrace(BaseModel):
    internal_serial: str
    manufacturer_serial: Optional[str] = None
    customer_serial: Optional[str] = None
    item_code: str
    company_id: str
    warehouse_id: str
    location_code: str
    status: str
    movement_history: List[Dict[str, Any]]
    repair_history: List[Dict[str, Any]]


class SyncAction(BaseModel):
    action_id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    action_type: str
    payload: Dict[str, Any]


class SyncBatchInput(BaseModel):
    company_id: str
    warehouse_id: str
    actor_id: str
    actions: List[SyncAction]


class SyncBatchResult(BaseModel):
    successes: List[str]
    failures: List[str]

# Add your routes to the router instead of directly to app
def iso_now() -> str:
    return datetime.now(timezone.utc).isoformat()


def clean_doc(doc: Optional[Dict[str, Any]]) -> Optional[Dict[str, Any]]:
    if not doc:
        return None
    doc.pop("_id", None)
    return doc


async def create_event(
    *,
    company_id: str,
    warehouse_id: str,
    event_type: str,
    actor_id: str,
    entity_type: str,
    entity_ref: str,
    payload: Dict[str, Any],
) -> None:
    event = EventRecord(
        event_id=str(uuid.uuid4()),
        company_id=company_id,
        warehouse_id=warehouse_id,
        event_type=event_type,
        actor_id=actor_id,
        entity_type=entity_type,
        entity_ref=entity_ref,
        payload=payload,
        occurred_at=iso_now(),
    ).model_dump()
    await db.events.insert_one(dict(event))


@api_router.get("/")
async def root():
    return {"message": "REDIX Operations Mobile API"}


@api_router.get("/health", response_model=ApiMessage)
async def health_check():
    return ApiMessage(message="ok")


@api_router.get("/context/summary", response_model=ContextSummary)
async def get_context_summary():
    open_repairs = await db.repairs.count_documents({"status": "OPEN"})
    pending_sync_actions = await db.sync_actions.count_documents({"status": "PENDING"})
    return ContextSummary(
        companies=1,
        warehouses=1,
        open_repairs=open_repairs,
        pending_sync_actions=pending_sync_actions,
    )

@api_router.post("/status", response_model=StatusCheck)
async def create_status_check(input: StatusCheckCreate):
    status_obj = StatusCheck(client_name=input.client_name)
    await db.status_checks.insert_one(dict(status_obj.model_dump()))
    return status_obj

@api_router.get("/status", response_model=List[StatusCheck])
async def get_status_checks():
    status_checks = await db.status_checks.find({}, {"_id": 0}).to_list(1000)
    return [StatusCheck(**status_check) for status_check in status_checks]


@api_router.post("/receiving/scan", response_model=ReceivingScanResult)
async def receive_scan(payload: ReceivingScanInput):
    scanned = payload.scanned_code.strip().upper()
    serial_kind: SerialKind = "MANUFACTURER" if scanned.startswith("MFG-") else "INTERNAL"

    existing_serial = await db.serial_units.find_one(
        {
            "$or": [
                {"internal_serial": scanned},
                {"manufacturer_serial": scanned},
                {"customer_serial": scanned},
            ]
        },
        {"_id": 0},
    )
    if existing_serial:
        await create_event(
            company_id=payload.company_id,
            warehouse_id=payload.warehouse_id,
            event_type="RECEIVING_DUPLICATE_DETECTED",
            actor_id="receiving_operator",
            entity_type="SERIAL",
            entity_ref=scanned,
            payload={"location": payload.location_code},
        )
        return ReceivingScanResult(
            internal_serial=existing_serial["internal_serial"],
            serial_kind=serial_kind,
            duplicate=True,
            status=existing_serial.get("status", "AVAILABLE"),
            location_code=existing_serial.get("location_code", payload.location_code),
            event_type="RECEIVING_DUPLICATE_DETECTED",
        )

    internal_serial = scanned if serial_kind == "INTERNAL" else f"RX-{uuid.uuid4().hex[:10].upper()}"
    new_serial = {
        "internal_serial": internal_serial,
        "manufacturer_serial": scanned if serial_kind == "MANUFACTURER" else None,
        "customer_serial": None,
        "item_code": payload.item_code or "UNCLASSIFIED",
        "company_id": payload.company_id,
        "warehouse_id": payload.warehouse_id,
        "location_code": payload.location_code,
        "status": "AVAILABLE",
        "created_at": iso_now(),
    }
    await db.serial_units.insert_one(dict(new_serial))

    movement = {
        "movement_id": str(uuid.uuid4()),
        "movement_type": "RECEIVE",
        "company_id": payload.company_id,
        "warehouse_id": payload.warehouse_id,
        "serial_code": internal_serial,
        "from_location": None,
        "to_location": payload.location_code,
        "reason": payload.source_document or "RECEIVING_SCAN",
        "created_by": "receiving_operator",
        "created_at": iso_now(),
    }
    await db.inventory_movements.insert_one(dict(movement))

    await create_event(
        company_id=payload.company_id,
        warehouse_id=payload.warehouse_id,
        event_type="ITEM_RECEIVED",
        actor_id="receiving_operator",
        entity_type="SERIAL",
        entity_ref=internal_serial,
        payload={"location": payload.location_code, "source": payload.source_document},
    )

    return ReceivingScanResult(
        internal_serial=internal_serial,
        serial_kind=serial_kind,
        duplicate=False,
        status="AVAILABLE",
        location_code=payload.location_code,
        event_type="ITEM_RECEIVED",
    )


@api_router.get("/inventory/search", response_model=List[InventorySearchResult])
async def inventory_search(q: str = Query(..., min_length=1)):
    query = q.strip().upper()
    serials = await db.serial_units.find(
        {
            "$or": [
                {"internal_serial": {"$regex": query}},
                {"manufacturer_serial": {"$regex": query}},
                {"customer_serial": {"$regex": query}},
                {"item_code": {"$regex": query}},
                {"location_code": {"$regex": query}},
            ]
        },
        {"_id": 0},
    ).limit(50).to_list(50)
    return [InventorySearchResult(**serial) for serial in serials]


@api_router.post("/inventory/move", response_model=InventoryActionResult)
async def inventory_move(payload: InventoryMoveInput):
    serial = await db.serial_units.find_one({"internal_serial": payload.serial_code}, {"_id": 0})
    if not serial:
        raise HTTPException(status_code=404, detail="Serial not found")
    if serial.get("location_code") != payload.from_location:
        raise HTTPException(status_code=409, detail="Source location mismatch")

    await db.serial_units.update_one(
        {"internal_serial": payload.serial_code},
        {"$set": {"location_code": payload.to_location, "updated_at": iso_now()}},
    )
    movement = {
        "movement_id": str(uuid.uuid4()),
        "movement_type": "TRANSFER",
        "company_id": payload.company_id,
        "warehouse_id": payload.warehouse_id,
        "serial_code": payload.serial_code,
        "from_location": payload.from_location,
        "to_location": payload.to_location,
        "reason": "MOBILE_TRANSFER",
        "created_by": payload.moved_by,
        "created_at": iso_now(),
    }
    await db.inventory_movements.insert_one(dict(movement))
    await create_event(
        company_id=payload.company_id,
        warehouse_id=payload.warehouse_id,
        event_type="INVENTORY_MOVED",
        actor_id=payload.moved_by,
        entity_type="SERIAL",
        entity_ref=payload.serial_code,
        payload={"from": payload.from_location, "to": payload.to_location},
    )
    return InventoryActionResult(
        movement_type="TRANSFER",
        serial_code=payload.serial_code,
        from_location=payload.from_location,
        to_location=payload.to_location,
        status="SUCCESS",
        message="Inventory moved",
    )


@api_router.post("/inventory/reserve", response_model=InventoryActionResult)
async def inventory_reserve(payload: InventoryReserveInput):
    serial = await db.serial_units.find_one({"internal_serial": payload.serial_code}, {"_id": 0})
    if not serial:
        raise HTTPException(status_code=404, detail="Serial not found")

    await db.serial_units.update_one(
        {"internal_serial": payload.serial_code},
        {
            "$set": {
                "status": "RESERVED",
                "reservation_ref": payload.reservation_ref,
                "updated_at": iso_now(),
            }
        },
    )
    await create_event(
        company_id=payload.company_id,
        warehouse_id=payload.warehouse_id,
        event_type="INVENTORY_RESERVED",
        actor_id=payload.reserved_by,
        entity_type="SERIAL",
        entity_ref=payload.serial_code,
        payload={"reservation_ref": payload.reservation_ref},
    )
    return InventoryActionResult(
        movement_type="RESERVE",
        serial_code=payload.serial_code,
        status="SUCCESS",
        message="Serial reserved",
    )


@api_router.post("/inventory/adjust", response_model=InventoryActionResult)
async def inventory_adjust(payload: InventoryAdjustInput):
    key_filter = {
        "company_id": payload.company_id,
        "warehouse_id": payload.warehouse_id,
        "item_code": payload.item_code,
        "location_code": payload.location_code,
    }
    current_doc = await db.inventory_balances.find_one(key_filter, {"_id": 0})
    current_qty = int(current_doc.get("qty", 0)) if current_doc else 0
    new_qty = current_qty + payload.delta_qty
    if new_qty < 0:
        raise HTTPException(status_code=409, detail="Adjustment leads to negative inventory")

    await db.inventory_balances.update_one(
        key_filter,
        {
            "$set": {"qty": new_qty, "updated_at": iso_now()},
            "$setOnInsert": {"created_at": iso_now()},
        },
        upsert=True,
    )
    await create_event(
        company_id=payload.company_id,
        warehouse_id=payload.warehouse_id,
        event_type="INVENTORY_ADJUSTED",
        actor_id=payload.adjusted_by,
        entity_type="ITEM",
        entity_ref=payload.item_code,
        payload={
            "location_code": payload.location_code,
            "delta_qty": payload.delta_qty,
            "reason": payload.reason,
        },
    )
    return InventoryActionResult(
        movement_type="ADJUST",
        item_code=payload.item_code,
        from_location=payload.location_code,
        to_location=payload.location_code,
        status="SUCCESS",
        message=f"Adjusted inventory to {new_qty}",
    )


@api_router.get("/serials/{serial_code}", response_model=SerialTrace)
async def get_serial_trace(serial_code: str):
    query = serial_code.strip().upper()
    serial = await db.serial_units.find_one(
        {
            "$or": [
                {"internal_serial": query},
                {"manufacturer_serial": query},
                {"customer_serial": query},
            ]
        },
        {"_id": 0},
    )
    if not serial:
        raise HTTPException(status_code=404, detail="Serial not found")

    movements = await db.inventory_movements.find(
        {"serial_code": serial["internal_serial"]},
        {"_id": 0},
    ).sort("created_at", -1).to_list(100)
    repairs = await db.repairs.find(
        {"serial_code": serial["internal_serial"]},
        {"_id": 0},
    ).sort("last_update_at", -1).to_list(30)

    return SerialTrace(
        internal_serial=serial["internal_serial"],
        manufacturer_serial=serial.get("manufacturer_serial"),
        customer_serial=serial.get("customer_serial"),
        item_code=serial.get("item_code", "UNCLASSIFIED"),
        company_id=serial.get("company_id", "unknown"),
        warehouse_id=serial.get("warehouse_id", "unknown"),
        location_code=serial.get("location_code", "UNKNOWN"),
        status=serial.get("status", "UNKNOWN"),
        movement_history=movements,
        repair_history=repairs,
    )


@api_router.get("/repairs/queue", response_model=List[RepairTicket])
async def repairs_queue(technician_id: Optional[str] = None):
    criteria: Dict[str, Any] = {"status": "OPEN"}
    if technician_id:
        criteria["technician_id"] = technician_id
    tickets = await db.repairs.find(criteria, {"_id": 0}).sort("last_update_at", -1).to_list(100)
    return [RepairTicket(**ticket) for ticket in tickets]


@api_router.post("/repairs/start", response_model=RepairTicket)
async def start_repair(payload: RepairStartInput):
    existing = await db.repairs.find_one(
        {"serial_code": payload.serial_code, "status": "OPEN"},
        {"_id": 0},
    )
    if existing:
        return RepairTicket(**existing)

    ticket = RepairTicket(
        ticket_id=f"RPT-{uuid.uuid4().hex[:8].upper()}",
        company_id=payload.company_id,
        warehouse_id=payload.warehouse_id,
        serial_code=payload.serial_code,
        technician_id=payload.technician_id,
        stage="DIAGNOSIS",
        status="OPEN",
        last_update_at=iso_now(),
    )
    await db.repairs.insert_one(dict(ticket.model_dump()))
    await create_event(
        company_id=payload.company_id,
        warehouse_id=payload.warehouse_id,
        event_type="REPAIR_STARTED",
        actor_id=payload.technician_id,
        entity_type="REPAIR",
        entity_ref=ticket.ticket_id,
        payload={"serial_code": payload.serial_code},
    )
    return ticket


@api_router.post("/repairs/{ticket_id}/log", response_model=ApiMessage)
async def log_repair_work(ticket_id: str, payload: RepairLogInput):
    ticket = await db.repairs.find_one({"ticket_id": ticket_id}, {"_id": 0})
    if not ticket:
        raise HTTPException(status_code=404, detail="Repair ticket not found")

    log_entry = {
        "log_id": str(uuid.uuid4()),
        "ticket_id": ticket_id,
        "stage": payload.stage,
        "action": payload.action,
        "notes": payload.notes,
        "used_parts": payload.used_parts,
        "worked_minutes": payload.worked_minutes,
        "technician_id": payload.technician_id,
        "created_at": iso_now(),
    }
    await db.repair_logs.insert_one(dict(log_entry))

    await db.repairs.update_one(
        {"ticket_id": ticket_id},
        {"$set": {"stage": payload.stage, "last_update_at": iso_now()}},
    )
    await create_event(
        company_id=ticket["company_id"],
        warehouse_id=ticket["warehouse_id"],
        event_type="REPAIR_LOGGED",
        actor_id=payload.technician_id,
        entity_type="REPAIR",
        entity_ref=ticket_id,
        payload={"action": payload.action, "stage": payload.stage},
    )
    return ApiMessage(message="Repair work logged")


@api_router.post("/repairs/{ticket_id}/close", response_model=ApiMessage)
async def close_repair(ticket_id: str, technician_id: str = Query(...)):
    ticket = await db.repairs.find_one({"ticket_id": ticket_id}, {"_id": 0})
    if not ticket:
        raise HTTPException(status_code=404, detail="Repair ticket not found")

    await db.repairs.update_one(
        {"ticket_id": ticket_id},
        {"$set": {"status": "CLOSED", "stage": "COMPLETED", "last_update_at": iso_now()}},
    )
    await create_event(
        company_id=ticket["company_id"],
        warehouse_id=ticket["warehouse_id"],
        event_type="REPAIR_COMPLETED",
        actor_id=technician_id,
        entity_type="REPAIR",
        entity_ref=ticket_id,
        payload={"serial_code": ticket["serial_code"]},
    )
    return ApiMessage(message="Repair closed")


@api_router.post("/assembly/build", response_model=AssemblyBuildResult)
async def assembly_build(payload: AssemblyBuildInput):
    validated_components: List[str] = []
    for code in payload.component_serials:
        serial = await db.serial_units.find_one({"internal_serial": code}, {"_id": 0})
        if not serial:
            raise HTTPException(status_code=404, detail=f"Component not found: {code}")
        if serial.get("status") not in ["AVAILABLE", "RESERVED"]:
            raise HTTPException(status_code=409, detail=f"Component unavailable: {code}")
        validated_components.append(code)

    for code in validated_components:
        await db.serial_units.update_one(
            {"internal_serial": code},
            {"$set": {"status": "CONSUMED", "updated_at": iso_now()}},
        )

    final_serial = f"ASM-{uuid.uuid4().hex[:10].upper()}"
    final_unit = {
        "internal_serial": final_serial,
        "manufacturer_serial": None,
        "customer_serial": None,
        "item_code": payload.final_item_code,
        "company_id": payload.company_id,
        "warehouse_id": payload.warehouse_id,
        "location_code": "PRODUCTION_OUTPUT",
        "status": "AVAILABLE",
        "genealogy": {"components": validated_components, "build_order_id": payload.build_order_id},
        "created_at": iso_now(),
    }
    await db.serial_units.insert_one(dict(final_unit))
    await create_event(
        company_id=payload.company_id,
        warehouse_id=payload.warehouse_id,
        event_type="ASSEMBLY_COMPLETED",
        actor_id=payload.built_by,
        entity_type="SERIAL",
        entity_ref=final_serial,
        payload={"components": validated_components, "build_order_id": payload.build_order_id},
    )

    return AssemblyBuildResult(
        build_order_id=payload.build_order_id,
        final_internal_serial=final_serial,
        consumed_components=validated_components,
        status="SUCCESS",
    )


@api_router.post("/logistics/package", response_model=ApiMessage)
async def package_serials(payload: PackagingInput):
    for serial_code in payload.serial_codes:
        serial = await db.serial_units.find_one({"internal_serial": serial_code}, {"_id": 0})
        if not serial:
            raise HTTPException(status_code=404, detail=f"Serial not found: {serial_code}")
        await db.serial_units.update_one(
            {"internal_serial": serial_code},
            {
                "$set": {
                    "packaged_box": payload.box_code,
                    "status": "PACKED",
                    "updated_at": iso_now(),
                }
            },
        )

    shipment = {
        "shipment_id": f"SHP-{uuid.uuid4().hex[:8].upper()}",
        "company_id": payload.company_id,
        "warehouse_id": payload.warehouse_id,
        "box_code": payload.box_code,
        "serial_codes": payload.serial_codes,
        "dimensions_cm": payload.dimensions_cm,
        "status": "PACKED",
        "packed_by": payload.packed_by,
        "packed_at": iso_now(),
    }
    await db.shipments.insert_one(dict(shipment))
    await create_event(
        company_id=payload.company_id,
        warehouse_id=payload.warehouse_id,
        event_type="BOX_PACKAGED",
        actor_id=payload.packed_by,
        entity_type="BOX",
        entity_ref=payload.box_code,
        payload={"serial_count": len(payload.serial_codes)},
    )
    return ApiMessage(message="Box packaged")


@api_router.post("/logistics/dispatch", response_model=DispatchResult)
async def dispatch_shipment(payload: DispatchInput):
    shipment = await db.shipments.find_one({"box_code": payload.box_code}, {"_id": 0})
    if not shipment:
        raise HTTPException(status_code=404, detail="Box not found")

    await db.shipments.update_one(
        {"box_code": payload.box_code},
        {
            "$set": {
                "status": "DISPATCHED",
                "carrier": payload.carrier,
                "tracking_number": payload.tracking_number,
                "dispatched_by": payload.dispatched_by,
                "dispatched_at": iso_now(),
            }
        },
    )
    for serial_code in shipment.get("serial_codes", []):
        await db.serial_units.update_one(
            {"internal_serial": serial_code},
            {
                "$set": {
                    "status": "SHIPPED",
                    "tracking_number": payload.tracking_number,
                    "updated_at": iso_now(),
                }
            },
        )

    await create_event(
        company_id=payload.company_id,
        warehouse_id=payload.warehouse_id,
        event_type="ORDER_SHIPPED",
        actor_id=payload.dispatched_by,
        entity_type="BOX",
        entity_ref=payload.box_code,
        payload={"carrier": payload.carrier, "tracking_number": payload.tracking_number},
    )
    return DispatchResult(
        box_code=payload.box_code,
        carrier=payload.carrier,
        tracking_number=payload.tracking_number,
        shipped_count=len(shipment.get("serial_codes", [])),
        status="DISPATCHED",
    )


@api_router.get("/events", response_model=List[EventRecord])
async def list_events(limit: int = Query(50, ge=1, le=300)):
    events = await db.events.find({}, {"_id": 0}).sort("occurred_at", -1).limit(limit).to_list(limit)
    return [EventRecord(**event) for event in events]


@api_router.post("/sync/batch", response_model=SyncBatchResult)
async def sync_batch(payload: SyncBatchInput):
    successes: List[str] = []
    failures: List[str] = []

    for action in payload.actions:
        action_doc = {
            "action_id": action.action_id,
            "company_id": payload.company_id,
            "warehouse_id": payload.warehouse_id,
            "actor_id": payload.actor_id,
            "action_type": action.action_type,
            "payload": action.payload,
            "received_at": iso_now(),
            "status": "SYNCED",
        }
        try:
            await db.sync_actions.insert_one(dict(action_doc))
            await create_event(
                company_id=payload.company_id,
                warehouse_id=payload.warehouse_id,
                event_type="SYNC_ACTION_PROCESSED",
                actor_id=payload.actor_id,
                entity_type="SYNC_ACTION",
                entity_ref=action.action_id,
                payload={"action_type": action.action_type},
            )
            successes.append(action.action_id)
        except Exception as sync_error:  # noqa: BLE001
            logger.exception("Sync action failed: %s", sync_error)
            failures.append(action.action_id)

    return SyncBatchResult(successes=successes, failures=failures)

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)


@app.on_event("startup")
async def startup_indexes():
    await db.serial_units.create_index("internal_serial", unique=True)
    await db.repairs.create_index("ticket_id", unique=True)
    await db.events.create_index("event_id", unique=True)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
