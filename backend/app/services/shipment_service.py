import secrets
from datetime import date, datetime, time, timezone
from typing import Dict, Optional

from fastapi import HTTPException, status
from sqlalchemy import asc, desc, or_
from sqlalchemy.orm import Query, Session

from app.core.constants import ALLOWED_STATUS_TRANSITIONS, ShipmentStatus
from app.core.security import utc_now
from app.models.shipment import Shipment
from app.models.shipment_event import ShipmentEvent


def escape_like(value: str) -> str:
    return value.replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_")


def generate_tracking_id(db: Session) -> str:
    year = utc_now().year
    for _ in range(10):
        suffix = secrets.token_hex(3).upper()
        candidate = f"CLP-{year}-{suffix}"
        exists = (
            db.query(Shipment.id)
            .filter(Shipment.tracking_id == candidate)
            .first()
        )
        if not exists:
            return candidate
    raise HTTPException(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        detail="Could not generate a unique tracking ID. Please retry.",
    )


SHIPMENT_SORT_COLUMNS: Dict[str, object] = {
    "created_at": Shipment.created_at,
    "updated_at": Shipment.updated_at,
    "title": Shipment.title,
    "tracking_id": Shipment.tracking_id,
    "shipping_cost": Shipment.shipping_cost,
    "weight_kg": Shipment.weight_kg,
    "estimated_delivery": Shipment.estimated_delivery,
    "status": Shipment.status,
}


def apply_shipment_filters(
    query: Query,
    search: Optional[str] = None,
    category: Optional[str] = None,
    status_filter: Optional[str] = None,
    courier_id: Optional[int] = None,
    date_from: Optional[date] = None,
    date_to: Optional[date] = None,
    sort_by: str = "created_at",
    sort_order: str = "desc",
) -> Query:
    if search and search.strip():
        pattern = f"%{escape_like(search.strip())}%"
        query = query.filter(
            or_(
                Shipment.tracking_id.ilike(pattern, escape="\\"),
                Shipment.title.ilike(pattern, escape="\\"),
                Shipment.sender_name.ilike(pattern, escape="\\"),
                Shipment.receiver_name.ilike(pattern, escape="\\"),
                Shipment.origin_city.ilike(pattern, escape="\\"),
                Shipment.destination_city.ilike(pattern, escape="\\"),
            )
        )

    if category:
        query = query.filter(Shipment.category == category)

    if status_filter:
        query = query.filter(Shipment.status == status_filter)

    if courier_id is not None:
        query = query.filter(Shipment.courier_id == courier_id)

    if date_from is not None:
        start_dt = datetime.combine(date_from, time.min, tzinfo=timezone.utc)
        query = query.filter(Shipment.created_at >= start_dt)

    if date_to is not None:
        end_dt = datetime.combine(date_to, time.max, tzinfo=timezone.utc)
        query = query.filter(Shipment.created_at <= end_dt)

    sort_col = SHIPMENT_SORT_COLUMNS.get(sort_by, Shipment.created_at)
    direction = asc if sort_order.lower() == "asc" else desc
    return query.order_by(direction(sort_col), desc(Shipment.id))


def transition_shipment_status(
    db: Session,
    shipment: Shipment,
    new_status: ShipmentStatus,
    location: str,
    note: Optional[str],
    actor_id: Optional[int],
    force_override: bool = False,
) -> Shipment:
    current = shipment.status
    if new_status != current and not force_override:
        allowed = ALLOWED_STATUS_TRANSITIONS.get(current, set())
        if new_status not in allowed:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=(
                    f"Cannot change shipment status from '{current.value}' "
                    f"to '{new_status.value}'. Enable admin override if needed."
                ),
            )

    shipment.status = new_status
    if new_status == ShipmentStatus.DELIVERED:
        shipment.delivered_at = utc_now()
    elif current == ShipmentStatus.DELIVERED and force_override:
        shipment.delivered_at = None

    event = ShipmentEvent(
        shipment_id=shipment.id,
        status=new_status,
        location=location.strip(),
        note=note.strip() if note else None,
        updated_by=actor_id,
    )
    db.add(event)
    db.commit()
    db.refresh(shipment)
    return shipment
