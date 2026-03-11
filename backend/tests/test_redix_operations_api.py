import uuid


class TestRedixOperationsApi:
    """Critical REDIX operations API integration flows."""

    company_id = "REDIX-01"
    warehouse_id = "WH-MAIN"
    location_a = "RACK-A1-BIN-01"
    location_b = "RACK-B2-BIN-03"

    # Core platform health and dashboard context
    def test_01_health_and_context(self, api_client, base_url):
        health = api_client.get(f"{base_url}/api/health")
        assert health.status_code == 200
        assert health.json().get("message") == "ok"

        summary = api_client.get(f"{base_url}/api/context/summary")
        assert summary.status_code == 200
        data = summary.json()
        assert isinstance(data.get("open_repairs"), int)
        assert isinstance(data.get("pending_sync_actions"), int)

    # Receiving + duplicate handling + inventory search + move + serial trace
    def test_02_receiving_inventory_trace_flow(self, api_client, base_url, state):
        scan_code = f"MFG-TEST-{uuid.uuid4().hex[:8].upper()}"
        payload = {
            "company_id": self.company_id,
            "warehouse_id": self.warehouse_id,
            "location_code": self.location_a,
            "scanned_code": scan_code,
            "item_code": "PN-TEST-UNIT",
            "source_document": "TEST-PO-001",
        }

        first_scan = api_client.post(f"{base_url}/api/receiving/scan", json=payload)
        assert first_scan.status_code == 200
        first_data = first_scan.json()
        assert first_data["duplicate"] is False
        assert first_data["event_type"] == "ITEM_RECEIVED"
        internal_serial = first_data["internal_serial"]
        state["main_serial"] = internal_serial

        duplicate_scan = api_client.post(f"{base_url}/api/receiving/scan", json=payload)
        assert duplicate_scan.status_code == 200
        dup_data = duplicate_scan.json()
        assert dup_data["duplicate"] is True
        assert dup_data["event_type"] == "RECEIVING_DUPLICATE_DETECTED"

        search = api_client.get(f"{base_url}/api/inventory/search", params={"q": internal_serial})
        assert search.status_code == 200
        rows = search.json()
        assert any(row["internal_serial"] == internal_serial for row in rows)

        move_payload = {
            "company_id": self.company_id,
            "warehouse_id": self.warehouse_id,
            "serial_code": internal_serial,
            "from_location": self.location_a,
            "to_location": self.location_b,
            "moved_by": "TEST_operator",
        }
        move = api_client.post(f"{base_url}/api/inventory/move", json=move_payload)
        assert move.status_code == 200
        move_data = move.json()
        assert move_data["status"] == "SUCCESS"
        assert move_data["to_location"] == self.location_b

        trace = api_client.get(f"{base_url}/api/serials/{internal_serial}")
        assert trace.status_code == 200
        trace_data = trace.json()
        assert trace_data["internal_serial"] == internal_serial
        assert trace_data["location_code"] == self.location_b
        assert len(trace_data["movement_history"]) >= 2

    # Repairs workflow start + log
    def test_03_repairs_start_and_log(self, api_client, base_url, state):
        serial = state.get("main_serial")
        assert serial, "main_serial missing from previous test"

        start_payload = {
            "company_id": self.company_id,
            "warehouse_id": self.warehouse_id,
            "serial_code": serial,
            "technician_id": "TEST_tech_01",
        }
        start = api_client.post(f"{base_url}/api/repairs/start", json=start_payload)
        assert start.status_code == 200
        ticket = start.json()
        assert ticket["serial_code"] == serial
        assert ticket["status"] == "OPEN"
        state["ticket_id"] = ticket["ticket_id"]

        log_payload = {
            "stage": "REPAIR",
            "action": "TEST_ACTION",
            "notes": "TEST repair log",
            "used_parts": ["TEST_PART_001"],
            "worked_minutes": 10,
            "technician_id": "TEST_tech_01",
        }
        log = api_client.post(f"{base_url}/api/repairs/{ticket['ticket_id']}/log", json=log_payload)
        assert log.status_code == 200
        assert log.json().get("message") == "Repair work logged"

    # Assembly consumes components and creates final serial
    def test_04_assembly_build(self, api_client, base_url, state):
        component_codes = [f"RX-COMP-{uuid.uuid4().hex[:6].upper()}" for _ in range(2)]
        for code in component_codes:
            scan_payload = {
                "company_id": self.company_id,
                "warehouse_id": self.warehouse_id,
                "location_code": self.location_a,
                "scanned_code": code,
                "item_code": "PN-COMPONENT",
                "source_document": "TEST-COMP",
            }
            scan_resp = api_client.post(f"{base_url}/api/receiving/scan", json=scan_payload)
            assert scan_resp.status_code == 200
            assert scan_resp.json()["duplicate"] is False

        build_payload = {
            "company_id": self.company_id,
            "warehouse_id": self.warehouse_id,
            "build_order_id": f"BO-TEST-{uuid.uuid4().hex[:6].upper()}",
            "final_item_code": "PN-FINAL-UNIT",
            "component_serials": component_codes,
            "built_by": "TEST_assembly_01",
        }
        build = api_client.post(f"{base_url}/api/assembly/build", json=build_payload)
        assert build.status_code == 200
        build_data = build.json()
        assert build_data["status"] == "SUCCESS"
        assert sorted(build_data["consumed_components"]) == sorted(component_codes)
        state["assembled_serial"] = build_data["final_internal_serial"]

    # Logistics package + dispatch
    def test_05_logistics_package_dispatch(self, api_client, base_url, state):
        serial = state.get("main_serial")
        assert serial, "main_serial missing from previous test"

        box_code = f"BOX-TEST-{uuid.uuid4().hex[:6].upper()}"
        package_payload = {
            "company_id": self.company_id,
            "warehouse_id": self.warehouse_id,
            "box_code": box_code,
            "serial_codes": [serial],
            "dimensions_cm": {"length": 10, "width": 10, "height": 10},
            "packed_by": "TEST_shipper",
        }
        package = api_client.post(f"{base_url}/api/logistics/package", json=package_payload)
        assert package.status_code == 200
        assert package.json().get("message") == "Box packaged"

        dispatch_payload = {
            "company_id": self.company_id,
            "warehouse_id": self.warehouse_id,
            "box_code": box_code,
            "carrier": "DHL",
            "tracking_number": f"TRK-{uuid.uuid4().hex[:8].upper()}",
            "dispatched_by": "TEST_shipper",
        }
        dispatch = api_client.post(f"{base_url}/api/logistics/dispatch", json=dispatch_payload)
        assert dispatch.status_code == 200
        dispatch_data = dispatch.json()
        assert dispatch_data["status"] == "DISPATCHED"
        assert dispatch_data["shipped_count"] == 1

    # Events and sync batch verification
    def test_06_events_and_sync_batch(self, api_client, base_url):
        events = api_client.get(f"{base_url}/api/events", params={"limit": 30})
        assert events.status_code == 200
        event_rows = events.json()
        assert isinstance(event_rows, list)
        assert len(event_rows) >= 1

        sync_payload = {
            "company_id": self.company_id,
            "warehouse_id": self.warehouse_id,
            "actor_id": "TEST_operator",
            "actions": [
                {"action_type": "TEST_TRANSFER", "payload": {"serial_code": "RX-1"}},
                {"action_type": "TEST_RECEIVE", "payload": {"serial_code": "RX-2"}},
            ],
        }
        sync = api_client.post(f"{base_url}/api/sync/batch", json=sync_payload)
        assert sync.status_code == 200
        sync_data = sync.json()
        assert len(sync_data["successes"]) == 2
        assert len(sync_data["failures"]) == 0
