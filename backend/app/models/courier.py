from datetime import datetime
from typing import TYPE_CHECKING, List

from sqlalchemy import DateTime, Enum as SAEnum, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.constants import CourierStatus, VehicleType
from app.core.database import Base
from app.core.security import utc_now

if TYPE_CHECKING:
    from app.models.shipment import Shipment


class Courier(Base):
    __tablename__ = "couriers"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    name: Mapped[str] = mapped_column(String(120), nullable=False, index=True)
    email: Mapped[str] = mapped_column(
        String(255), unique=True, index=True, nullable=False
    )
    phone: Mapped[str] = mapped_column(String(30), nullable=False)
    vehicle_type: Mapped[VehicleType] = mapped_column(
        SAEnum(VehicleType, native_enum=False, length=20),
        default=VehicleType.BIKE,
        nullable=False,
    )
    vehicle_number: Mapped[str] = mapped_column(String(40), nullable=False)
    zone: Mapped[str] = mapped_column(String(100), nullable=False, index=True)
    status: Mapped[CourierStatus] = mapped_column(
        SAEnum(CourierStatus, native_enum=False, length=20),
        default=CourierStatus.AVAILABLE,
        nullable=False,
        index=True,
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=utc_now, nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=utc_now, onupdate=utc_now, nullable=False
    )

    shipments: Mapped[List["Shipment"]] = relationship(
        "Shipment", back_populates="courier"
    )
