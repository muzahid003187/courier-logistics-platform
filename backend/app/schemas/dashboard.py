from decimal import Decimal
from typing import Dict, List
from pydantic import BaseModel

from app.schemas.shipment import ShipmentOut


class DailyTrendPoint(BaseModel):
    date: str
    count: int


class AdminDashboardStats(BaseModel):
    total_shipments: int
    pending_shipments: int
    in_transit_shipments: int
    delivered_shipments: int
    cancelled_shipments: int
    total_revenue: Decimal
    total_couriers: int
    available_couriers: int
    total_users: int
    active_users: int
    status_breakdown: Dict[str, int]
    category_breakdown: Dict[str, int]
    daily_trend: List[DailyTrendPoint]
    recent_shipments: List[ShipmentOut]


class UserDashboardStats(BaseModel):
    total_shipments: int
    pending_shipments: int
    active_shipments: int
    delivered_shipments: int
    cancelled_shipments: int
    total_spent: Decimal
    status_breakdown: Dict[str, int]
    recent_shipments: List[ShipmentOut]
