from app.tests.conftest import auth_headers


def test_register_forces_user_role_and_blocks_duplicate(client):
    resp = client.post(
        "/api/auth/register",
        json={
            "full_name": "New Member",
            "email": "NEW@Test.Dev",
            "phone": "+8801712345678",
            "password": "Password123",
            "role": "admin",  # Attempt privilege escalation
        },
    )
    assert resp.status_code == 201, resp.text
    data = resp.json()
    assert data["user"]["email"] == "new@test.dev"
    assert data["user"]["role"] == "user"
    assert "access_token" in data and "refresh_token" in data

    dup = client.post(
        "/api/auth/register",
        json={
            "full_name": "Duplicate",
            "email": "new@test.dev",
            "password": "Password123",
        },
    )
    assert dup.status_code == 409


def test_login_refresh_rotation_and_logout_revocation(client):
    bad = client.post(
        "/api/auth/login", json={"email": "alice@test.dev", "password": "wrong"}
    )
    assert bad.status_code == 401

    login = client.post(
        "/api/auth/login", json={"email": "alice@test.dev", "password": "Alice@123"}
    )
    assert login.status_code == 200
    old_refresh = login.json()["refresh_token"]
    access = login.json()["access_token"]

    # Access token cannot be used as refresh token
    confused = client.post("/api/auth/refresh", json={"refresh_token": access})
    assert confused.status_code == 401

    # Valid refresh rotates token
    refreshed = client.post("/api/auth/refresh", json={"refresh_token": old_refresh})
    assert refreshed.status_code == 200
    new_refresh = refreshed.json()["refresh_token"]
    assert new_refresh != old_refresh

    # Old refresh is now revoked
    reuse = client.post("/api/auth/refresh", json={"refresh_token": old_refresh})
    assert reuse.status_code == 401

    # Logout revokes new refresh token
    out = client.post("/api/auth/logout", json={"refresh_token": new_refresh})
    assert out.status_code == 200
    after_logout = client.post("/api/auth/refresh", json={"refresh_token": new_refresh})
    assert after_logout.status_code == 401


def test_forgot_and_reset_password_flow(client):
    # Unknown email returns generic 200 without leaking existence
    unknown = client.post(
        "/api/auth/forgot-password", json={"email": "ghost@test.dev"}
    )
    assert unknown.status_code == 200
    assert unknown.json()["demo_reset_token"] is None

    # Valid email generates single-use reset token
    forgot = client.post(
        "/api/auth/forgot-password", json={"email": "alice@test.dev"}
    )
    assert forgot.status_code == 200
    token = forgot.json()["demo_reset_token"]
    assert token is not None

    reset = client.post(
        "/api/auth/reset-password",
        json={"token": token, "new_password": "NewPassword99"},
    )
    assert reset.status_code == 200

    # Token cannot be reused
    reuse = client.post(
        "/api/auth/reset-password",
        json={"token": token, "new_password": "AnotherPassword99"},
    )
    assert reuse.status_code == 400

    # Old password fails, new password succeeds
    old_login = client.post(
        "/api/auth/login", json={"email": "alice@test.dev", "password": "Alice@123"}
    )
    assert old_login.status_code == 401
    new_login = client.post(
        "/api/auth/login",
        json={"email": "alice@test.dev", "password": "NewPassword99"},
    )
    assert new_login.status_code == 200


def test_rbac_protection(client):
    user_hdr = auth_headers(client, "alice@test.dev", "Alice@123")
    admin_hdr = auth_headers(client, "admin@test.dev", "Admin@123")

    assert client.get("/api/users").status_code == 401
    assert client.get("/api/users", headers=user_hdr).status_code == 403
    assert client.get("/api/couriers", headers=user_hdr).status_code == 403
    assert client.get("/api/dashboard/admin", headers=user_hdr).status_code == 403

    assert client.get("/api/users", headers=admin_hdr).status_code == 200
    assert client.get("/api/couriers", headers=admin_hdr).status_code == 200
    assert client.get("/api/dashboard/admin", headers=admin_hdr).status_code == 200
