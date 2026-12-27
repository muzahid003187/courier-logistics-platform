from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import asc, desc, func, or_
from sqlalchemy.orm import Session

from app.api.deps import require_admin
from app.core.constants import CourierStatus, ShipmentStatus, VehicleType
from app.core.database import get_db
from app.models.courier import Courier
from app.models.shipment import Shipment
from app.models.user import User
from app.schemas.common import PaginatedResponse
from app.schemas.courier import CourierCreate, CourierMini, CourierOut, CourierUpdate
from app.services.shipment_service import escape_like

router = APIRouter(prefix="/couriers", tags=["Couriers (Admin)"])

COURIER_SORT_COLUMNS = {
    "created_at": Courier.created_at,
    "name": Courier.name,
    "zone": Courier.zone,
    "status": Courier.status,
    "vehicle_type": Courier.vehicle_type,
}

ACTIVE_SHIPMENT_STATUSES = (
    ShipmentStatus.PENDING,
    ShipmentStatus.PICKED_UP,
    ShipmentStatus.IN_TRANSIT,
    ShipmentStatus.OUT_FOR_DELIVERY,
)


def _to_courier_out(
    db: Session, courier: Courier, active_count: Optional[int] = None
) -> CourierOut:
    if active_count is None:
        active_count = (
            db.query(func.count(Shipment.id))
            .filter(
                Shipment.courier_id == courier.id,
                Shipment.status.in_(ACTIVE_SHIPMENT_STATUSES),
            )
            .scalar()
            or 0
        )
    return CourierOut(
        id=courier.id,
        name=courier.name,
        email=courier.email,
        phone=courier.phone,
        vehicle_type=courier.vehicle_type,
        vehicle_number=courier.vehicle_number,
        zone=courier.zone,
        status=courier.status,
        active_shipments_count=active_count,
        created_at=courier.created_at,
        updated_at=courier.updated_at,
    )


@router.get("/available", response_model=List[CourierMini])
def list_available_couriers(
    db: Session = Depends(get_db),
    _: User = Depends(require_admin),
):
    return (
        db.query(Courier)
        .filter(Courier.status != CourierStatus.INACTIVE)
        .order_by(asc(Courier.name))
        .all()
    )


@router.get("", response_model=PaginatedResponse[CourierOut])
def list_couriers(
    search: Optional[str] = Query(default=None, max_length=120),
    status_filter: Optional[CourierStatus] = Query(default=None, alias="status"),
    vehicle_type: Optional[VehicleType] = Query(default=None),
    sort_by: str = Query(default="created_at"),
    sort_order: str = Query(default="desc", pattern="^(asc|desc)$"),
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=10, ge=1, le=100),
    db: Session = Depends(get_db),
    _: User = Depends(require_admin),
):
    query = db.query(Courier)

    if search and search.strip():
        pattern = f"%{escape_like(search.strip())}%"
        query = query.filter(
            or_(
                Courier.name.ilike(pattern, escape="\\"),
                Courier.email.ilike(pattern, escape="\\"),
                Courier.phone.ilike(pattern, escape="\\"),
                Courier.zone.ilike(pattern, escape="\\"),
                Courier.vehicle_number.ilike(pattern, escape="\\"),
            )
        )
    if status_filter is not None:
        query = query.filter(Courier.status == status_filter)
    if vehicle_type is not None:
        query = query.filter(Courier.vehicle_type == vehicle_type)

    total = query.count()
    sort_col = COURIER_SORT_COLUMNS.get(sort_by, Courier.created_at)
    direction = asc if sort_order == "asc" else desc

    couriers = (
        query.order_by(direction(sort_col), desc(Courier.id))
        .offset((page - 1) * page_size)
        .limit(page_size)
        .all()
    )

    ids = [c.id for c in couriers]
    counts: dict[int, int] = {}
    if ids:
        rows = (
            db.query(Shipment.courier_id, func.count(Shipment.id))
            .filter(
                Shipment.courier_id.in_(ids),
                Shipment.status.in_(ACTIVE_SHIPMENT_STATUSES),
            )
            .group_by(Shipment.courier_id)
            .all()
        )
        counts = {cid: cnt for cid, cnt in rows if cid is not None}

    items = [_to_courier_out(db, c, counts.get(c.id, 0)) for c in couriers]
    return PaginatedResponse.create(items=items, total=total, page=page, page_size=page_size)


@router.post("", response_model=CourierOut, status_code=status.HTTP_201_CREATED)
def create_courier(
    payload: CourierCreate,
    db: Session = Depends(get_db),
    _: User = Depends(require_admin),
):
    existing = db.query(Courier).filter(Courier.email == payload.email).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="A courier with this email already exists.",
        )

    courier = Courier(**payload.model_dump())
    db.add(courier)
    db.commit()
    db.refresh(courier)
    return _to_courier_out(db, courier, 0)


@router.get("/{courier_id}", response_model=CourierOut)
def get_courier(
    courier_id: int,
    db: Session = Depends(get_db),
    _: User = Depends(require_admin),
):
    courier = db.query(Courier).filter(Courier.id == courier_id).first()
    if not courier:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Courier not found.")
    return _to_courier_out(db, courier)


@router.patch("/{courier_id}", response_model=CourierOut)
def update_courier(
    courier_id: int,
    payload: CourierUpdate,
    db: Session = Depends(get_db),
    _: User = Depends(require_admin),
):
    courier = db.query(Courier).filter(Courier.id == courier_id).first()
    if not courier:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Courier not found.")

    updates = payload.model_dump(exclude_unset=True)
    if "email" in updates and updates["email"] != courier.email:
        exists = (
            db.query(Courier)
            .filter(Courier.email == updates["email"], Courier.id != courier.id)
            .first()
        )
        if exists:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Another courier already uses this email.",
            )

    for key, val in updates.items():
        setattr(courier, key, val)

    db.commit()
    db.refresh(courier)
    return _to_courier_out(db, courier)


@router.delete("/{courier_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_courier(
    courier_id: int,
    db: Session = Depends(get_db),
    _: User = Depends(require_admin),
):
    courier = db.query(Courier).filter(Courier.id == courier_id).first()
    if not courier:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Courier not found.")

    # Safely unassign shipments before deleting
    db.query(Shipment).filter(Shipment.courier_id == courier.id).update(
        {"courier_id": None}, synchronize_session=False
    )
    db.delete(courier)
    db.commit()
    return None
