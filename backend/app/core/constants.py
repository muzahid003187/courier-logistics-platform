from enum import Enum
from decimal import Decimal
from typing import Dict, Set


class UserRole(str, Enum):
    ADMIN = "admin"
    USER = "user"


class VehicleType(str, Enum):
    BIKE = "bike"
    CAR = "car"
    VAN = "van"
    TRUCK = "truck"


class CourierStatus(str, Enum):
    AVAILABLE = "available"
    ON_DELIVERY = "on_delivery"
    INACTIVE = "inactive"


class ShipmentCategory(str, Enum):
    DOCUMENT = "document"
    PARCEL = "parcel"
    FRAGILE = "fragile"
    ELECTRONICS = "electronics"
    BULK = "bulk"
    EXPRESS = "express"


class ShipmentStatus(str, Enum):
    PENDING = "pending"
    PICKED_UP = "picked_up"
    IN_TRANSIT = "in_transit"
    OUT_FOR_DELIVERY = "out_for_delivery"
    DELIVERED = "delivered"
    CANCELLED = "cancelled"


# Valid forward status transitions
ALLOWED_STATUS_TRANSITIONS: Dict[ShipmentStatus, Set[ShipmentStatus]] = {
    ShipmentStatus.PENDING: {ShipmentStatus.PICKED_UP, ShipmentStatus.CANCELLED},
    ShipmentStatus.PICKED_UP: {ShipmentStatus.IN_TRANSIT, ShipmentStatus.CANCELLED},
    ShipmentStatus.IN_TRANSIT: {
        ShipmentStatus.OUT_FOR_DELIVERY,
        ShipmentStatus.CANCELLED,
    },
    ShipmentStatus.OUT_FOR_DELIVERY: {
        ShipmentStatus.DELIVERED,
        ShipmentStatus.CANCELLED,
    },
    ShipmentStatus.DELIVERED: set(),
    ShipmentStatus.CANCELLED: set(),
}

# Server-side base pricing table (currency units, e.g., USD / BDT-agnostic)
CATEGORY_BASE_RATE: Dict[ShipmentCategory, Decimal] = {
    ShipmentCategory.DOCUMENT: Decimal("5.00"),
    ShipmentCategory.PARCEL: Decimal("8.00"),
    ShipmentCategory.FRAGILE: Decimal("14.00"),
    ShipmentCategory.ELECTRONICS: Decimal("16.00"),
    ShipmentCategory.BULK: Decimal("25.00"),
    ShipmentCategory.EXPRESS: Decimal("20.00"),
}

CATEGORY_PER_KG_RATE: Dict[ShipmentCategory, Decimal] = {
    ShipmentCategory.DOCUMENT: Decimal("1.50"),
    ShipmentCategory.PARCEL: Decimal("2.25"),
    ShipmentCategory.FRAGILE: Decimal("3.50"),
    ShipmentCategory.ELECTRONICS: Decimal("3.25"),
    ShipmentCategory.BULK: Decimal("1.75"),
    ShipmentCategory.EXPRESS: Decimal("4.50"),
}

INTERCITY_SURCHARGE = Decimal("4.00")

# Estimated transit days by category
CATEGORY_ESTIMATED_DAYS: Dict[ShipmentCategory, int] = {
    ShipmentCategory.DOCUMENT: 2,
    ShipmentCategory.PARCEL: 4,
    ShipmentCategory.FRAGILE: 4,
    ShipmentCategory.ELECTRONICS: 3,
    ShipmentCategory.BULK: 6,
    ShipmentCategory.EXPRESS: 1,
}
