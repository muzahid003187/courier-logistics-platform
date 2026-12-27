from datetime import date, datetime
from decimal import Decimal
from typing import List, Optional
from pydantic import BaseModel, ConfigDict, Field, field_validator

from app.core.constants import ShipmentCategory, ShipmentStatus
from app.schemas.auth import PHONE_REGEX
from app.schemas.courier import CourierMini
from app.schemas.shipment_event import PublicTrackingEventOut, ShipmentEventOut


def _clean_required(v: str, min_len: int = 2) -> str:
    cleaned = v.strip()
    if len(cleaned) < min_len:
        raise ValueError(f"Field must be at least {min_len} characters.")
    return cleaned


def _check_phone(v: str) -> str:
    cleaned = v.strip()
    if not PHONE_REGEX.match(cleaned):
        raise ValueError("Please enter a valid phone number.")
    return cleaned


class ShipmentOwnerMini(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    full_name: str
    email: str


class ShipmentCreate(BaseModel):
    title: str = Field(min_length=3, max_length=160)
    description: Optional[str] = Field(default=None, max_length=1000)
    category: ShipmentCategory = ShipmentCategory.PARCEL
    sender_name: str = Field(min_length=2, max_length=120)
    sender_phone: str = Field(min_length=7, max_length=30)
    sender_address: str = Field(min_length=5, max_length=500)
    receiver_name: str = Field(min_length=2, max_length=120)
    receiver_phone: str = Field(min_length=7, max_length=30)
    receiver_address: str = Field(min_length=5, max_length=500)
    origin_city: str = Field(min_length=2, max_length=80)
    destination_city: str = Field(min_length=2, max_length=80)
    weight_kg: Decimal = Field(gt=0, le=1000)
    estimated_delivery: Optional[date] = None
    notes: Optional[str] = Field(default=None, max_length=500)
    # Optional admin-only fields (ignored for normal users in route/service)
    courier_id: Optional[int] = None
    user_id: Optional[int] = None
    shipping_cost_override: Optional[Decimal] = Field(default=None, ge=0, le=1000000)

    @field_validator("title")
    @classmethod
    def check_title(cls, v: str) -> str:
        return _clean_required(v, 3)

    @field_validator("sender_name", "receiver_name", "origin_city", "destination_city")
    @classmethod
    def check_names(cls, v: str) -> str:
        return _clean_required(v, 2)

    @field_validator("sender_address", "receiver_address")
    @classmethod
    def check_addresses(cls, v: str) -> str:
        return _clean_required(v, 5)

    @field_validator("sender_phone", "receiver_phone")
    @classmethod
    def check_phones(cls, v: str) -> str:
        return _check_phone(v)


class ShipmentUpdate(BaseModel):
    title: Optional[str] = Field(default=None, min_length=3, max_length=160)
    description: Optional[str] = Field(default=None, max_length=1000)
    category: Optional[ShipmentCategory] = None
    sender_name: Optional[str] = Field(default=None, min_length=2, max_length=120)
    sender_phone: Optional[str] = Field(default=None, min_length=7, max_length=30)
    sender_address: Optional[str] = Field(default=None, min_length=5, max_length=500)
    receiver_name: Optional[str] = Field(default=None, min_length=2, max_length=120)
    receiver_phone: Optional[str] = Field(default=None, min_length=7, max_length=30)
    receiver_address: Optional[str] = Field(default=None, min_length=5, max_length=500)
    origin_city: Optional[str] = Field(default=None, min_length=2, max_length=80)
    destination_city: Optional[str] = Field(default=None, min_length=2, max_length=80)
    weight_kg: Optional[Decimal] = Field(default=None, gt=0, le=1000)
    estimated_delivery: Optional[date] = None
    notes: Optional[str] = Field(default=None, max_length=500)
    # Admin-only override
    shipping_cost_override: Optional[Decimal] = Field(default=None, ge=0, le=1000000)

    @field_validator("title")
    @classmethod
    def check_title(cls, v: Optional[str]) -> Optional[str]:
        return _clean_required(v, 3) if v is not None else None

    @field_validator("sender_name", "receiver_name", "origin_city", "destination_city")
    @classmethod
    def check_names(cls, v: Optional[str]) -> Optional[str]:
        return _clean_required(v, 2) if v is not None else None

    @field_validator("sender_address", "receiver_address")
    @classmethod
    def check_addresses(cls, v: Optional[str]) -> Optional[str]:
        return _clean_required(v, 5) if v is not None else None

    @field_validator("sender_phone", "receiver_phone")
    @classmethod
    def check_phones(cls, v: Optional[str]) -> Optional[str]:
        return _check_phone(v) if v is not None else None


class ShipmentStatusUpdate(BaseModel):
    status: ShipmentStatus
    location: str = Field(min_length=2, max_length=160)
    note: Optional[str] = Field(default=None, max_length=500)
    force_override: bool = False

    @field_validator("location")
    @classmethod
    def clean_location(cls, v: str) -> str:
        return _clean_required(v, 2)


class AssignCourierRequest(BaseModel):
    courier_id: Optional[int] = None


class CancelShipmentRequest(BaseModel):
    reason: Optional[str] = Field(default="Cancelled by requester.", max_length=500)


class ShipmentOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    tracking_id: str
    title: str
    description: Optional[str] = None
    category: ShipmentCategory
    status: ShipmentStatus
    user_id: int
    courier_id: Optional[int] = None
    sender_name: str
    sender_phone: str
    sender_address: str
    receiver_name: str
    receiver_phone: str
    receiver_address: str
    origin_city: str
    destination_city: str
    weight_kg: Decimal
    shipping_cost: Decimal
    estimated_delivery: Optional[date] = None
    delivered_at: Optional[datetime] = None
    notes: Optional[str] = None
    created_at: datetime
    updated_at: datetime
    user: Optional[ShipmentOwnerMini] = None
    courier: Optional[CourierMini] = None


class ShipmentDetailOut(ShipmentOut):
    events: List[ShipmentEventOut] = []


class PublicTrackingOut(BaseModel):
    """Sanitized tracking response — intentionally excludes PII."""

    tracking_id: str
    title: str
    category: ShipmentCategory
    status: ShipmentStatus
    origin_city: str
    destination_city: str
    weight_kg: Decimal
    estimated_delivery: Optional[date] = None
    delivered_at: Optional[datetime] = None
    created_at: datetime
    updated_at: datetime
    events: List[PublicTrackingEventOut] = []


class ShippingCostEstimateResponse(BaseModel):
    category: ShipmentCategory
    weight_kg: Decimal
    origin_city: str
    destination_city: str
    estimated_cost: Decimal
    estimated_delivery: date
