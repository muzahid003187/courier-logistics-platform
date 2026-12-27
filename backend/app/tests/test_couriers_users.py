from app.tests.conftest import auth_headers


def test_courier_crud_and_safe_delete(client):
    admin_hdr = auth_headers(client, "admin@test.dev", "Admin@123")

    created = client.post(
        "/api/couriers",
        json={
            "name": "Rahim Express",
            "email": "rahim@courier.dev",
            "phone": "+8801911223344",
            "vehicle_type": "van",
            "vehicle_number": "DHK-VAN-77",
            "zone": "Dhaka South",
            "status": "available",
        },
        headers=admin_hdr,
    )
    assert created.status_code == 201
    cid = created.json()["id"]

    # Search & filter
    lst = client.get("/api/couriers?search=Rahim&vehicle_type=van", headers=admin_hdr).json()
    assert lst["total"] == 1

    # Update
    upd = client.patch(
        f"/api/couriers/{cid}", json={"status": "on_delivery"}, headers=admin_hdr
    )
    assert upd.status_code == 200
    assert upd.json()["status"] == "on_delivery"

    # Delete
    assert client.delete(f"/api/couriers/{cid}", headers=admin_hdr).status_code == 204
    assert client.get(f"/api/couriers/{cid}", headers=admin_hdr).status_code == 404


def test_admin_user_crud_and_self_safeguards(client):
    admin_hdr = auth_headers(client, "admin@test.dev", "Admin@123")
    me = client.get("/api/auth/me", headers=admin_hdr).json()

    # Admin cannot self-demote or self-delete
    assert (
        client.patch(
            f"/api/users/{me['id']}", json={"role": "user"}, headers=admin_hdr
        ).status_code
        == 400
    )
    assert client.delete(f"/api/users/{me['id']}", headers=admin_hdr).status_code == 400

    # Create, update, delete a user
    created = client.post(
        "/api/users",
        json={
            "full_name": "Temp User",
            "email": "temp@test.dev",
            "password": "TempPassword1",
            "role": "user",
        },
        headers=admin_hdr,
    )
    assert created.status_code == 201
    uid = created.json()["id"]

    upd = client.patch(
        f"/api/users/{uid}", json={"is_active": False}, headers=admin_hdr
    )
    assert upd.status_code == 200
    assert upd.json()["is_active"] is False

    # Deactivated user cannot log in
    login = client.post(
        "/api/auth/login", json={"email": "temp@test.dev", "password": "TempPassword1"}
    )
    assert login.status_code == 403

    assert client.delete(f"/api/users/{uid}", headers=admin_hdr).status_code == 204
