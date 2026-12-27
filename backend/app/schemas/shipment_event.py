from datetime import datetime
from typing import Optional
from pydantic import BaseModel, ConfigDict, Field, field_validator

from app.core.constants import ShipmentStatus


class ShipmentEventCreate(BaseModel):
    status: ShipmentStatus
    location: str = Field(min_length=2, max_length=160)
    note: Optional[str] = Field(default=None, max_length=500)

    @field_validator("location")
    @classmethod
    def clean_location(cls, v: str) -> str:
        cleaned = v.strip()
        if len(cleaned) < 2:
            raise ValueError("Location must be at least 2 characters.")
        return cleaned


class ShipmentEventUpdate(BaseModel):
    location: Optional[str] = Field(default=None, min_length=2, max_length=160)
    note: Optional[str] = Field(default=None, max_length=500)

    @field_validator("location")
    @classmethod
    def clean_location(cls, v: Optional[str]) -> Optional[str]:
        if v is None:
            return None
        cleaned = v.strip()
        if len(cleaned) < 2:
            raise ValueError("Location must be at least 2 characters.")
        return cleaned


class ShipmentEventOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    shipment_id: int
    status: ShipmentStatus
    location: str
    note: Optional[str] = None
    updated_by: Optional[int] = None
    actor_name: Optional[str] = None
    created_at: datetime


class PublicTrackingEventOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    status: ShipmentStatus
    location: str
    note: Optional[str] = None
    created_at: datetime
