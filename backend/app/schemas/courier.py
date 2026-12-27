from datetime import datetime
from typing import Optional
from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator

from app.core.constants import CourierStatus, VehicleType
from app.schemas.auth import PHONE_REGEX


def _validate_required_phone(value: str) -> str:
    cleaned = value.strip()
    if not PHONE_REGEX.match(cleaned):
        raise ValueError("Please enter a valid phone number.")
    return cleaned


class CourierBase(BaseModel):
    name: str = Field(min_length=2, max_length=120)
    email: EmailStr
    phone: str = Field(min_length=7, max_length=30)
    vehicle_type: VehicleType = VehicleType.BIKE
    vehicle_number: str = Field(min_length=2, max_length=40)
    zone: str = Field(min_length=2, max_length=100)
    status: CourierStatus = CourierStatus.AVAILABLE

    @field_validator("name", "vehicle_number", "zone")
    @classmethod
    def strip_text(cls, v: str) -> str:
        cleaned = v.strip()
        if len(cleaned) < 2:
            raise ValueError("Field must contain at least 2 characters.")
        return cleaned

    @field_validator("email")
    @classmethod
    def normalize_email(cls, v: str) -> str:
        return v.strip().lower()

    @field_validator("phone")
    @classmethod
    def check_phone(cls, v: str) -> str:
        return _validate_required_phone(v)


class CourierCreate(CourierBase):
    pass


class CourierUpdate(BaseModel):
    name: Optional[str] = Field(default=None, min_length=2, max_length=120)
    email: Optional[EmailStr] = None
    phone: Optional[str] = Field(default=None, min_length=7, max_length=30)
    vehicle_type: Optional[VehicleType] = None
    vehicle_number: Optional[str] = Field(default=None, min_length=2, max_length=40)
    zone: Optional[str] = Field(default=None, min_length=2, max_length=100)
    status: Optional[CourierStatus] = None

    @field_validator("name", "vehicle_number", "zone")
    @classmethod
    def strip_text(cls, v: Optional[str]) -> Optional[str]:
        if v is None:
            return None
        cleaned = v.strip()
        if len(cleaned) < 2:
            raise ValueError("Field must contain at least 2 characters.")
        return cleaned

    @field_validator("email")
    @classmethod
    def normalize_email(cls, v: Optional[str]) -> Optional[str]:
        return v.strip().lower() if v is not None else None

    @field_validator("phone")
    @classmethod
    def check_phone(cls, v: Optional[str]) -> Optional[str]:
        return _validate_required_phone(v) if v is not None else None


class CourierMini(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    phone: str
    vehicle_type: VehicleType
    vehicle_number: str
    zone: str
    status: CourierStatus


class CourierOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    email: EmailStr
    phone: str
    vehicle_type: VehicleType
    vehicle_number: str
    zone: str
    status: CourierStatus
    active_shipments_count: int = 0
    created_at: datetime
    updated_at: datetime
