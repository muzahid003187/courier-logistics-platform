"""
Idempotent database seed script for SwiftRoute Courier & Logistics Platform.
Run from backend directory:
    python -m app.services.seed
"""
from datetime import date, timedelta
from decimal import Decimal

from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.constants import (
    CourierStatus,
    ShipmentCategory,
    ShipmentStatus,
    UserRole,
    VehicleType,
)
from app.core.database import SessionLocal
from app.core.security import hash_password, utc_now
from app.models import Courier, Shipment, ShipmentEvent, User
from app.services.pricing_service import calculate_shipping_cost


def seed_database(db: Session) -> None:
    print("Seeding SwiftRoute database...")

    # 1. Users (Admin + Demo customers)
    users_spec = [
        (
            settings.SEED_ADMIN_NAME,
            settings.SEED_ADMIN_EMAIL.lower(),
            settings.SEED_ADMIN_PHONE,
            settings.SEED_ADMIN_PASSWORD,
            UserRole.ADMIN,
        ),
        (
            settings.SEED_USER_NAME,
            settings.SEED_USER_EMAIL.lower(),
            settings.SEED_USER_PHONE,
            settings.SEED_USER_PASSWORD,
            UserRole.USER,
        ),
        (
            "Nadia Islam",
            "nadia@swiftroute.dev",
            "+8801711223344",
            "Customer@123",
            UserRole.USER,
        ),
        (
            "Tanvir Ahmed",
            "tanvir@swiftroute.dev",
            "+8801811223355",
            "Customer@123",
            UserRole.USER,
        ),
    ]

    users = []
    for full_name, email, phone, password, role in users_spec:
        user = db.query(User).filter(User.email == email).first()
        if not user:
            user = User(
                full_name=full_name,
                email=email,
                phone=phone,
                password_hash=hash_password(password),
                role=role,
                is_active=True,
            )
            db.add(user)
            db.flush()
            print(f"  + Created user: {email} ({role.value})")
        users.append(user)

    admin_user, arif_user, nadia_user, tanvir_user = users

    # 2. Couriers
    couriers_spec = [
        (
            "Kamrul Hasan",
            "kamrul.courier@swiftroute.dev",
            "+8801911000011",
            VehicleType.BIKE,
            "DHK-M-1122",
            "Dhaka North",
            CourierStatus.AVAILABLE,
        ),
        (
            "Sajib Hossain",
            "sajib.courier@swiftroute.dev",
            "+8801911000022",
            VehicleType.VAN,
            "DHK-V-3344",
            "Dhaka Central",
            CourierStatus.ON_DELIVERY,
        ),
        (
            "Rafiqul Alam",
            "rafiq.courier@swiftroute.dev",
            "+8801911000033",
            VehicleType.TRUCK,
            "CTG-T-5566",
            "Chattogram Port",
            CourierStatus.ON_DELIVERY,
        ),
        (
            "Mehedi Karim",
            "mehedi.courier@swiftroute.dev",
            "+8801911000044",
            VehicleType.CAR,
            "SYL-C-7788",
            "Sylhet Metro",
            CourierStatus.AVAILABLE,
        ),
        (
            "Imran Sheikh",
            "imran.courier@swiftroute.dev",
            "+8801911000055",
            VehicleType.BIKE,
            "KHL-M-9900",
            "Khulna City",
            CourierStatus.AVAILABLE,
        ),
        (
            "Farhan Mahmud",
            "farhan.courier@swiftroute.dev",
            "+8801911000066",
            VehicleType.VAN,
            "RAJ-V-2244",
            "Rajshahi Zone",
            CourierStatus.INACTIVE,
        ),
    ]

    couriers = []
    for name, email, phone, vtype, vnum, zone, cstatus in couriers_spec:
        courier = db.query(Courier).filter(Courier.email == email).first()
        if not courier:
            courier = Courier(
                name=name,
                email=email,
                phone=phone,
                vehicle_type=vtype,
                vehicle_number=vnum,
                zone=zone,
                status=cstatus,
            )
            db.add(courier)
            db.flush()
            print(f"  + Created courier: {name} ({zone})")
        couriers.append(courier)

    # 3. Sample Shipments (24 shipments for rich pagination/filter/sort/dashboard)
    now = utc_now()
    sample_shipments = [
        ("CLP-2026-100101", "MacBook Pro 14\" Delivery", ShipmentCategory.ELECTRONICS, ShipmentStatus.DELIVERED, arif_user, couriers[1], "TechHub BD", "Arif Rahman", "Dhaka", "Chattogram", "2.8", 22),
        ("CLP-2026-100102", "University Transcripts Packet", ShipmentCategory.DOCUMENT, ShipmentStatus.DELIVERED, arif_user, couriers[0], "DU Registrar", "Arif Rahman", "Dhaka", "Dhaka", "0.4", 20),
        ("CLP-2026-100103", "Ceramic Tea Set", ShipmentCategory.FRAGILE, ShipmentStatus.IN_TRANSIT, nadia_user, couriers[2], "Artisan Crafts", "Nadia Islam", "Sylhet", "Dhaka", "4.5", 4),
        ("CLP-2026-100104", "Urgent Legal Contract", ShipmentCategory.EXPRESS, ShipmentStatus.OUT_FOR_DELIVERY, arif_user, couriers[0], "Lex Associates", "Kamal Uddin", "Dhaka", "Sylhet", "0.6", 1),
        ("CLP-2026-100105", "Office Supplies Carton", ShipmentCategory.BULK, ShipmentStatus.IN_TRANSIT, tanvir_user, couriers[2], "PaperCo Ltd", "Tanvir Ahmed", "Chattogram", "Dhaka", "18.5", 5),
        ("CLP-2026-100106", "Winter Apparel Box", ShipmentCategory.PARCEL, ShipmentStatus.PENDING, arif_user, None, "Arif Rahman", "Sumaiya Akter", "Dhaka", "Rajshahi", "3.2", 0),
        ("CLP-2026-100107", "Gaming Monitor 27\"", ShipmentCategory.ELECTRONICS, ShipmentStatus.PICKED_UP, nadia_user, couriers[1], "GearZone", "Nadia Islam", "Dhaka", "Khulna", "6.4", 2),
        ("CLP-2026-100108", "Glass Perfume Collection", ShipmentCategory.FRAGILE, ShipmentStatus.PENDING, tanvir_user, None, "Scent House", "Rina Begum", "Dhaka", "Chattogram", "1.9", 1),
        ("CLP-2026-100109", "Medical Sample Kit (Express)", ShipmentCategory.EXPRESS, ShipmentStatus.DELIVERED, nadia_user, couriers[3], "MedLab Central", "City Clinic", "Dhaka", "Sylhet", "1.2", 14),
        ("CLP-2026-100110", "Books Bundle — CS Textbooks", ShipmentCategory.PARCEL, ShipmentStatus.DELIVERED, arif_user, couriers[0], "Nilkhet Press", "Arif Rahman", "Dhaka", "Dhaka", "5.0", 18),
        ("CLP-2026-100111", "Wholesale Coffee Beans", ShipmentCategory.BULK, ShipmentStatus.PICKED_UP, arif_user, couriers[2], "Highland Roasters", "Cafe Azure", "Sylhet", "Chattogram", "24.0", 3),
        ("CLP-2026-100112", "Passport Renewal Docs", ShipmentCategory.DOCUMENT, ShipmentStatus.OUT_FOR_DELIVERY, tanvir_user, couriers[4], "Tanvir Ahmed", "Passport Office", "Khulna", "Dhaka", "0.3", 1),
        ("CLP-2026-100113", "DSLR Camera Lens", ShipmentCategory.ELECTRONICS, ShipmentStatus.DELIVERED, nadia_user, couriers[1], "SnapWorld", "Nadia Islam", "Dhaka", "Dhaka", "1.5", 11),
        ("CLP-2026-100114", "Handcrafted Mirror Frame", ShipmentCategory.FRAGILE, ShipmentStatus.CANCELLED, arif_user, None, "HomeDecor BD", "Arif Rahman", "Rajshahi", "Dhaka", "7.0", 9),
        ("CLP-2026-100115", "Corporate Welcome Kits", ShipmentCategory.BULK, ShipmentStatus.DELIVERED, tanvir_user, couriers[2], "BrandBox", "Nexus Tech", "Dhaka", "Chattogram", "30.0", 16),
        ("CLP-2026-100116", "Sneakers Pair — Running", ShipmentCategory.PARCEL, ShipmentStatus.IN_TRANSIT, arif_user, couriers[1], "Stride Store", "Arif Rahman", "Dhaka", "Barishal", "1.6", 3),
        ("CLP-2026-100117", "Architectural Blueprints", ShipmentCategory.DOCUMENT, ShipmentStatus.PENDING, nadia_user, None, "Studio Line", "BuildCorp", "Dhaka", "Sylhet", "0.9", 0),
        ("CLP-2026-100118", "Emergency Spare Server Drive", ShipmentCategory.EXPRESS, ShipmentStatus.IN_TRANSIT, tanvir_user, couriers[3], "CloudParts", "DataCenter East", "Dhaka", "Chattogram", "2.1", 2),
        ("CLP-2026-100119", "Kitchen Blender Set", ShipmentCategory.PARCEL, ShipmentStatus.DELIVERED, nadia_user, couriers[4], "HomeMart", "Nadia Islam", "Khulna", "Khulna", "4.2", 12),
        ("CLP-2026-100120", "Bluetooth Audio Speakers", ShipmentCategory.ELECTRONICS, ShipmentStatus.PENDING, arif_user, None, "SoundHub", "Faruk Mia", "Dhaka", "Rajshahi", "3.8", 0),
        ("CLP-2026-100121", "Porcelain Dinnerware", ShipmentCategory.FRAGILE, ShipmentStatus.DELIVERED, tanvir_user, couriers[1], "Royal Living", "Tanvir Ahmed", "Dhaka", "Dhaka", "8.6", 15),
        ("CLP-2026-100122", "Solar Battery Units", ShipmentCategory.BULK, ShipmentStatus.PENDING, nadia_user, None, "GreenVolt", "Rural Energy", "Chattogram", "Rangpur", "42.0", 1),
        ("CLP-2026-100123", "Signed Property Deed", ShipmentCategory.DOCUMENT, ShipmentStatus.DELIVERED, arif_user, couriers[0], "Arif Rahman", "Estate Lawyers", "Dhaka", "Dhaka", "0.2", 25),
        ("CLP-2026-100124", "Same-Day Gift Hamper", ShipmentCategory.EXPRESS, ShipmentStatus.CANCELLED, nadia_user, None, "Bloom Gifts", "Sadia Afrin", "Dhaka", "Dhaka", "2.5", 7),
    ]

    status_order = [
        ShipmentStatus.PENDING,
        ShipmentStatus.PICKED_UP,
        ShipmentStatus.IN_TRANSIT,
        ShipmentStatus.OUT_FOR_DELIVERY,
        ShipmentStatus.DELIVERED,
    ]

    for (
        tracking_id,
        title,
        category,
        st,
        owner,
        courier,
        sender,
        receiver,
        origin,
        dest,
        weight_str,
        days_ago,
    ) in sample_shipments:
        existing = (
            db.query(Shipment).filter(Shipment.tracking_id == tracking_id).first()
        )
        if existing:
            continue

        weight = Decimal(weight_str)
        cost = calculate_shipping_cost(category, weight, origin, dest)
        created_at = now - timedelta(days=days_ago, hours=3)
        est_date = (created_at + timedelta(days=4)).date()
        delivered_at = (
            created_at + timedelta(days=2, hours=5)
            if st == ShipmentStatus.DELIVERED
            else None
        )

        shipment = Shipment(
            tracking_id=tracking_id,
            title=title,
            description=f"Scheduled {category.value} shipment from {origin} to {dest}.",
            category=category,
            status=st,
            user_id=owner.id,
            courier_id=courier.id if courier else None,
            sender_name=sender,
            sender_phone="+8801711111100",
            sender_address=f"House 12, Road 4, Central Hub, {origin}",
            receiver_name=receiver,
            receiver_phone="+8801822222200",
            receiver_address=f"Flat 5B, Sector 7, Main Avenue, {dest}",
            origin_city=origin,
            destination_city=dest,
            weight_kg=weight,
            shipping_cost=cost,
            estimated_delivery=est_date if st != ShipmentStatus.CANCELLED else None,
            delivered_at=delivered_at,
            notes="Handle with care." if category in (ShipmentCategory.FRAGILE, ShipmentCategory.ELECTRONICS) else None,
            created_at=created_at,
            updated_at=delivered_at or created_at,
        )
        db.add(shipment)
        db.flush()

        # Build realistic tracking timeline events
        if st == ShipmentStatus.CANCELLED:
            steps = [
                (ShipmentStatus.PENDING, f"{origin} Dispatch Desk", "Shipment booking confirmed.", created_at),
                (ShipmentStatus.CANCELLED, f"{origin} Dispatch Desk", "Shipment cancelled by requester before dispatch.", created_at + timedelta(hours=6)),
            ]
        else:
            idx = status_order.index(st)
            steps = []
            for step_i, step_status in enumerate(status_order[: idx + 1]):
                ev_time = created_at + timedelta(hours=step_i * 10)
                if step_status == ShipmentStatus.PENDING:
                    loc = f"{origin} Dispatch Desk"
                    note = "Shipment created and awaiting courier pickup."
                elif step_status == ShipmentStatus.PICKED_UP:
                    loc = f"{origin} Pickup Point"
                    note = f"Picked up by {courier.name if courier else 'assigned courier'}."
                elif step_status == ShipmentStatus.IN_TRANSIT:
                    loc = f"{origin}–{dest} Sorting Hub"
                    note = "Package sorted and en route to destination hub."
                elif step_status == ShipmentStatus.OUT_FOR_DELIVERY:
                    loc = f"{dest} Local Hub"
                    note = "Out for final-mile delivery to recipient."
                else:
                    loc = f"{dest} — Recipient Address"
                    note = f"Delivered successfully to {receiver}."
                steps.append((step_status, loc, note, ev_time))

        for ev_status, loc, note, ev_time in steps:
            db.add(
                ShipmentEvent(
                    shipment_id=shipment.id,
                    status=ev_status,
                    location=loc,
                    note=note,
                    updated_by=admin_user.id if ev_status != ShipmentStatus.PENDING else owner.id,
                    created_at=ev_time,
                )
            )

    db.commit()
    print("Seeding complete!")
    print(f"  Admin login:    {settings.SEED_ADMIN_EMAIL} / {settings.SEED_ADMIN_PASSWORD}")
    print(f"  Customer login: {settings.SEED_USER_EMAIL} / {settings.SEED_USER_PASSWORD}")


def main() -> None:
    db = SessionLocal()
    try:
        seed_database(db)
    finally:
        db.close()


if __name__ == "__main__":
    main()
