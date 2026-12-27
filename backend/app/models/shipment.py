from datetime import date, datetime
from decimal import Decimal
from typing import TYPE_CHECKING, List

from sqlalchemy import (
    CheckConstraint,
    Date,
    DateTime,
    Enum as SAEnum,
    ForeignKey,
    Index,
    Numeric,
    String,
    Text,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.constants import ShipmentCategory, ShipmentStatus
from app.core.database import Base
from app.core.security import utc_now

if TYPE_CHECKING:
    from app.models.courier import Courier
    from app.models.shipment_event import ShipmentEvent
    from app.models.user import User


class Shipment(Base):
    __tablename__ = "shipments"
    __table_args__ = (
        CheckConstraint("weight_kg > 0 AND weight_kg <= 1000", name="ck_weight_range"),
        CheckConstraint("shipping_cost >= 0", name="ck_shipping_cost_non_negative"),
        Index("ix_shipments_status_created", "status", "created_at"),
        Index("ix_shipments_user_created", "user_id", "created_at"),
    )

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    tracking_id: Mapped[str] = mapped_column(
        String(32), unique=True, index=True, nullable=False
    )
    title: Mapped[str] = mapped_column(String(160), nullable=False, index=True)
    description: Mapped[str | None] = mapped_column(Text, nullable=True)

    category: Mapped[ShipmentCategory] = mapped_column(
        SAEnum(ShipmentCategory, native_enum=False, length=24),
        default=ShipmentCategory.PARCEL,
        nullable=False,
        index=True,
    )
    status: Mapped[ShipmentStatus] = mapped_column(
        SAEnum(ShipmentStatus, native_enum=False, length=24),
        default=ShipmentStatus.PENDING,
        nullable=False,
        index=True,
    )

    user_id: Mapped[int] = mapped_column(
        ForeignKey("users.id", ondelete="RESTRICT"), nullable=False, index=True
    )
    courier_id: Mapped[int | None] = mapped_column(
        ForeignKey("couriers.id", ondelete="SET NULL"), nullable=True, index=True
    )

    sender_name: Mapped[str] = mapped_column(String(120), nullable=False)
    sender_phone: Mapped[str] = mapped_column(String(30), nullable=False)
    sender_address: Mapped[str] = mapped_column(Text, nullable=False)

    receiver_name: Mapped[str] = mapped_column(String(120), nullable=False)
    receiver_phone: Mapped[str] = mapped_column(String(30), nullable=False)
    receiver_address: Mapped[str] = mapped_column(Text, nullable=False)

    origin_city: Mapped[str] = mapped_column(String(80), nullable=False, index=True)
    destination_city: Mapped[str] = mapped_column(
        String(80), nullable=False, index=True
    )

    weight_kg: Mapped[Decimal] = mapped_column(Numeric(8, 2), nullable=False)
    shipping_cost: Mapped[Decimal] = mapped_column(Numeric(10, 2), nullable=False)

    estimated_delivery: Mapped[date | None] = mapped_column(Date, nullable=True)
    delivered_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True), nullable=True
    )
    notes: Mapped[str | None] = mapped_column(Text, nullable=True)

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=utc_now, nullable=False, index=True
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=utc_now, onupdate=utc_now, nullable=False
    )

    user: Mapped["User"] = relationship("User", back_populates="shipments")
    courier: Mapped["Courier | None"] = relationship(
        "Courier", back_populates="shipments"
    )
    events: Mapped[List["ShipmentEvent"]] = relationship(
        "ShipmentEvent",
        back_populates="shipment",
        cascade="all, delete-orphan",
        order_by="ShipmentEvent.created_at.desc()",
    )
