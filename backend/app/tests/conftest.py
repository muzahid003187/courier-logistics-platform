import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.core.config import settings
from app.core.constants import CourierStatus, UserRole, VehicleType
from app.core.database import Base, get_db
from app.core.security import hash_password
from app.main import create_app
from app.models import Courier, User


@pytest.fixture()
def test_db():
    engine = create_engine(
        "sqlite:///:memory:",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
    Base.metadata.create_all(bind=engine)
    db = TestingSessionLocal()
    try:
        # Seed baseline users & courier for tests
        admin = User(
            full_name="Test Admin",
            email="admin@test.dev",
            phone="+8801700000001",
            password_hash=hash_password("Admin@123"),
            role=UserRole.ADMIN,
            is_active=True,
        )
        user1 = User(
            full_name="Alice User",
            email="alice@test.dev",
            phone="+8801700000002",
            password_hash=hash_password("Alice@123"),
            role=UserRole.USER,
            is_active=True,
        )
        user2 = User(
            full_name="Bob User",
            email="bob@test.dev",
            phone="+8801700000003",
            password_hash=hash_password("Bob@1234"),
            role=UserRole.USER,
            is_active=True,
        )
        courier = Courier(
            name="Fast Rider",
            email="rider@test.dev",
            phone="+8801911000001",
            vehicle_type=VehicleType.BIKE,
            vehicle_number="DHK-999",
            zone="Dhaka",
            status=CourierStatus.AVAILABLE,
        )
        db.add_all([admin, user1, user2, courier])
        db.commit()
        yield db
    finally:
        db.close()
        Base.metadata.drop_all(bind=engine)


@pytest.fixture()
def client(test_db):
    settings.DEMO_RETURN_RESET_LINK = True
    app = create_app()

    def override_get_db():
        yield test_db

    app.dependency_overrides[get_db] = override_get_db
    with TestClient(app) as c:
        yield c


def auth_headers(client: TestClient, email: str, password: str) -> dict:
    resp = client.post("/api/auth/login", json={"email": email, "password": password})
    assert resp.status_code == 200, resp.text
    token = resp.json()["access_token"]
    return {"Authorization": f"Bearer {token}"}
