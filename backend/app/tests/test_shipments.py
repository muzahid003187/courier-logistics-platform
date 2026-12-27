from app.tests.conftest import auth_headers


def _sample_payload(title="Laptop Box", category="electronics", weight="2.5", dest="Chattogram"):
    return {
        "title": title,
        "description": "Careful electronics shipment",
        "category": category,
        "sender_name": "Alice Sender",
        "sender_phone": "+8801711112222",
        "sender_address": "12 Green Road, Dhaka",
        "receiver_name": "Charlie Receiver",
        "receiver_phone": "+8801833334444",
        "receiver_address": "99 Agrabad, Chattogram",
        "origin_city": "Dhaka",
        "destination_city": dest,
        "weight_kg": weight,
    }


def test_shipment_crud_idor_pricing_and_public_tracking(client):
    alice_hdr = auth_headers(client, "alice@test.dev", "Alice@123")
    bob_hdr = auth_headers(client, "bob@test.dev", "Bob@1234")
    admin_hdr = auth_headers(client, "admin@test.dev", "Admin@123")

    # Normal user sends fake shipping_cost_override -> ignored (server-side pricing!)
    payload = _sample_payload()
    payload["shipping_cost_override"] = 0.01
    created = client.post("/api/shipments", json=payload, headers=alice_hdr)
    assert created.status_code == 201, created.text
    sh = created.json()
    assert float(sh["shipping_cost"]) > 10.0  # server calculated
    sid = sh["id"]
    tracking_id = sh["tracking_id"]

    # Bob cannot read/edit/delete Alice's shipment (IDOR check)
    assert client.get(f"/api/shipments/{sid}", headers=bob_hdr).status_code == 403
    assert client.patch(f"/api/shipments/{sid}", json={"title": "Hacked"}, headers=bob_hdr).status_code == 403
    assert client.delete(f"/api/shipments/{sid}", headers=bob_hdr).status_code == 403

    # Alice can update while pending
    updated = client.patch(
        f"/api/shipments/{sid}", json={"title": "Updated Laptop Box"}, headers=alice_hdr
    )
    assert updated.status_code == 200
    assert updated.json()["title"] == "Updated Laptop Box"

    # Public tracking works WITHOUT auth and hides PII
    track = client.get(f"/api/tracking/{tracking_id}")
    assert track.status_code == 200
    tdata = track.json()
    assert tdata["tracking_id"] == tracking_id
    assert "sender_phone" not in tdata
    assert "sender_address" not in tdata
    assert "receiver_phone" not in tdata

    # Admin assigns courier and moves status forward
    couriers = client.get("/api/couriers", headers=admin_hdr).json()["items"]
    cid = couriers[0]["id"]
    assign = client.patch(
        f"/api/shipments/{sid}/assign-courier",
        json={"courier_id": cid},
        headers=admin_hdr,
    )
    assert assign.status_code == 200
    assert assign.json()["courier"]["id"] == cid

    # Cannot skip pending -> delivered without override
    bad_step = client.patch(
        f"/api/shipments/{sid}/status",
        json={"status": "delivered", "location": "Dhaka"},
        headers=admin_hdr,
    )
    assert bad_step.status_code == 400

    picked = client.patch(
        f"/api/shipments/{sid}/status",
        json={"status": "picked_up", "location": "Dhaka Hub", "note": "Picked up"},
        headers=admin_hdr,
    )
    assert picked.status_code == 200
    assert picked.json()["status"] == "picked_up"

    # Alice can no longer edit or delete once no longer pending
    assert (
        client.patch(
            f"/api/shipments/{sid}", json={"title": "Nope"}, headers=alice_hdr
        ).status_code
        == 400
    )
    assert client.delete(f"/api/shipments/{sid}", headers=alice_hdr).status_code == 400

    # Admin can manage tracking events CRUD
    ev = client.post(
        f"/api/shipments/{sid}/events",
        json={"status": "picked_up", "location": "Sorting Hub", "note": "Scanned"},
        headers=admin_hdr,
    )
    assert ev.status_code == 201
    ev_id = ev.json()["id"]
    assert (
        client.patch(
            f"/api/shipments/{sid}/events/{ev_id}",
            json={"location": "Main Sorting Hub"},
            headers=admin_hdr,
        ).status_code
        == 200
    )
    assert (
        client.delete(
            f"/api/shipments/{sid}/events/{ev_id}", headers=admin_hdr
        ).status_code
        == 204
    )

    # Admin can delete shipment
    assert client.delete(f"/api/shipments/{sid}", headers=admin_hdr).status_code == 204


def test_search_filter_sort_and_pagination(client):
    alice_hdr = auth_headers(client, "alice@test.dev", "Alice@123")
    bob_hdr = auth_headers(client, "bob@test.dev", "Bob@1234")
    admin_hdr = auth_headers(client, "admin@test.dev", "Admin@123")

    client.post("/api/shipments", json=_sample_payload("Alpha Docs", "document", "1.0", "Dhaka"), headers=alice_hdr)
    client.post("/api/shipments", json=_sample_payload("Beta Fragile", "fragile", "5.0", "Sylhet"), headers=alice_hdr)
    client.post("/api/shipments", json=_sample_payload("Gamma Bulk", "bulk", "20.0", "Khulna"), headers=bob_hdr)

    # Alice only sees her own 2 shipments
    alice_list = client.get("/api/shipments", headers=alice_hdr).json()
    assert alice_list["total"] == 2

    # Admin sees all 3, paginated with page_size=2
    page1 = client.get("/api/shipments?page=1&page_size=2&sort_by=title&sort_order=asc", headers=admin_hdr).json()
    assert page1["total"] == 3
    assert page1["total_pages"] == 2
    assert page1["has_next"] is True
    assert [i["title"] for i in page1["items"]] == ["Alpha Docs", "Beta Fragile"]

    # Search by title
    srch = client.get("/api/shipments?search=Gamma", headers=admin_hdr).json()
    assert srch["total"] == 1
    assert srch["items"][0]["title"] == "Gamma Bulk"

    # Filter by category
    flt = client.get("/api/shipments?category=fragile", headers=admin_hdr).json()
    assert flt["total"] == 1

    # Invalid date range returns 400
    bad_dates = client.get(
        "/api/shipments?date_from=2026-12-30&date_to=2026-12-01", headers=admin_hdr
    )
    assert bad_dates.status_code == 400

    # User dashboard works
    udash = client.get("/api/dashboard/user", headers=alice_hdr)
    assert udash.status_code == 200
    assert udash.json()["total_shipments"] == 2
