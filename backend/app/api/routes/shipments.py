from datetime import date
from decimal import Decimal
from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session, joinedload

from app.api.deps import get_current_user, require_admin
from app.core.constants import (
    CourierStatus,
    ShipmentCategory,
    ShipmentStatus,
    UserRole,
)
from app.core.database import get_db
from app.models.courier import Courier
from app.models.shipment import Shipment
from app.models.shipment_event import ShipmentEvent
from app.models.user import User
from app.schemas.common import PaginatedResponse
from app.schemas.shipment import (
    AssignCourierRequest,
    CancelShipmentRequest,
    ShipmentCreate,
    ShipmentDetailOut,
    ShipmentOut,
    ShipmentStatusUpdate,
    ShipmentUpdate,
    ShippingCostEstimateResponse,
)
from app.schemas.shipment_event import (
    ShipmentEventCreate,
    ShipmentEventOut,
    ShipmentEventUpdate,
)
from app.services.pricing_service import calculate_shipping_cost, estimate_delivery_date
from app.services.shipment_service import (
    apply_shipment_filters,
    generate_tracking_id,
    transition_shipment_status,
)

router = APIRouter(prefix="/shipments", tags=["Shipments"])


def _get_shipment_or_404(db: Session, shipment_id: int) -> Shipment:
    shipment = (
        db.query(Shipment)
        .options(
            joinedload(Shipment.user),
            joinedload(Shipment.courier),
            joinedload(Shipment.events).joinedload(ShipmentEvent.actor),
        )
        .filter(Shipment.id == shipment_id)
        .first()
    )
    if not shipment:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Shipment not found."
        )
    return shipment


def _ensure_can_access(shipment: Shipment, current_user: User) -> None:
    if current_user.role != UserRole.ADMIN and shipment.user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You do not have permission to access this shipment.",
        )


def _serialize_event(event: ShipmentEvent) -> ShipmentEventOut:
    return ShipmentEventOut(
        id=event.id,
        shipment_id=event.shipment_id,
        status=event.status,
        location=event.location,
        note=event.note,
        updated_by=event.updated_by,
        actor_name=event.actor.full_name if event.actor else None,
        created_at=event.created_at,
    )


def _serialize_detail(shipment: Shipment) -> ShipmentDetailOut:
    base = ShipmentOut.model_validate(shipment)
    events = [_serialize_event(ev) for ev in shipment.events]
    return ShipmentDetailOut(**base.model_dump(), events=events)


@router.get("/estimate-cost", response_model=ShippingCostEstimateResponse)
def estimate_cost(
    category: ShipmentCategory = Query(...),
    weight_kg: Decimal = Query(..., gt=0, le=1000),
    origin_city: str = Query(..., min_length=2, max_length=80),
    destination_city: str = Query(..., min_length=2, max_length=80),
):
    cost = calculate_shipping_cost(category, weight_kg, origin_city, destination_city)
    est_date = estimate_delivery_date(category, origin_city, destination_city)
    return ShippingCostEstimateResponse(
        category=category,
        weight_kg=weight_kg,
        origin_city=origin_city,
        destination_city=destination_city,
        estimated_cost=cost,
        estimated_delivery=est_date,
    )


@router.get("", response_model=PaginatedResponse[ShipmentOut])
def list_shipments(
    search: Optional[str] = Query(default=None, max_length=120),
    category: Optional[ShipmentCategory] = Query(default=None),
    status_filter: Optional[ShipmentStatus] = Query(default=None, alias="status"),
    courier_id: Optional[int] = Query(default=None),
    date_from: Optional[date] = Query(default=None),
    date_to: Optional[date] = Query(default=None),
    sort_by: str = Query(default="created_at"),
    sort_order: str = Query(default="desc", pattern="^(asc|desc)$"),
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=10, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if date_from and date_to and date_from > date_to:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Start date (date_from) cannot be after end date (date_to).",
        )

    query = db.query(Shipment).options(
        joinedload(Shipment.user), joinedload(Shipment.courier)
    )
    if current_user.role != UserRole.ADMIN:
        query = query.filter(Shipment.user_id == current_user.id)

    count_query = db.query(Shipment)
    if current_user.role != UserRole.ADMIN:
        count_query = count_query.filter(Shipment.user_id == current_user.id)

    count_query = apply_shipment_filters(
        count_query,
        search=search,
        category=category.value if category else None,
        status_filter=status_filter.value if status_filter else None,
        courier_id=courier_id,
        date_from=date_from,
        date_to=date_to,
        sort_by=sort_by,
        sort_order=sort_order,
    )
    total = count_query.count()

    filtered = apply_shipment_filters(
        query,
        search=search,
        category=category.value if category else None,
        status_filter=status_filter.value if status_filter else None,
        courier_id=courier_id,
        date_from=date_from,
        date_to=date_to,
        sort_by=sort_by,
        sort_order=sort_order,
    )
    rows = filtered.offset((page - 1) * page_size).limit(page_size).all()
    items = [ShipmentOut.model_validate(s) for s in rows]
    return PaginatedResponse.create(items=items, total=total, page=page, page_size=page_size)


@router.post("", response_model=ShipmentDetailOut, status_code=status.HTTP_201_CREATED)
def create_shipment(
    payload: ShipmentCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    is_admin = current_user.role == UserRole.ADMIN

    owner_id = current_user.id
    if is_admin and payload.user_id is not None:
        owner = db.query(User).filter(User.id == payload.user_id).first()
        if not owner:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND, detail="Selected owner user not found."
            )
        owner_id = owner.id

    courier_id = None
    if is_admin and payload.courier_id is not None:
        courier = db.query(Courier).filter(Courier.id == payload.courier_id).first()
        if not courier:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND, detail="Selected courier not found."
            )
        if courier.status == CourierStatus.INACTIVE:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Cannot assign an inactive courier.",
            )
        courier_id = courier.id

    # Always calculate cost server-side (admin override permitted only for admins)
    shipping_cost = calculate_shipping_cost(
        payload.category,
        payload.weight_kg,
        payload.origin_city,
        payload.destination_city,
    )
    if is_admin and payload.shipping_cost_override is not None:
        shipping_cost = payload.shipping_cost_override

    est_delivery = payload.estimated_delivery or estimate_delivery_date(
        payload.category, payload.origin_city, payload.destination_city
    )

    shipment = Shipment(
        tracking_id=generate_tracking_id(db),
        title=payload.title,
        description=payload.description,
        category=payload.category,
        status=ShipmentStatus.PENDING,
        user_id=owner_id,
        courier_id=courier_id,
        sender_name=payload.sender_name,
        sender_phone=payload.sender_phone,
        sender_address=payload.sender_address,
        receiver_name=payload.receiver_name,
        receiver_phone=payload.receiver_phone,
        receiver_address=payload.receiver_address,
        origin_city=payload.origin_city,
        destination_city=payload.destination_city,
        weight_kg=payload.weight_kg,
        shipping_cost=shipping_cost,
        estimated_delivery=est_delivery,
        notes=payload.notes,
    )
    db.add(shipment)
    db.flush()

    db.add(
        ShipmentEvent(
            shipment_id=shipment.id,
            status=ShipmentStatus.PENDING,
            location=f"{payload.origin_city} Dispatch Desk",
            note="Shipment booked and awaiting courier pickup.",
            updated_by=current_user.id,
        )
    )
    db.commit()
    return _serialize_detail(_get_shipment_or_404(db, shipment.id))


@router.get("/{shipment_id}", response_model=ShipmentDetailOut)
def get_shipment(
    shipment_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    shipment = _get_shipment_or_404(db, shipment_id)
    _ensure_can_access(shipment, current_user)
    return _serialize_detail(shipment)


@router.put("/{shipment_id}", response_model=ShipmentDetailOut)
@router.patch("/{shipment_id}", response_model=ShipmentDetailOut)
def update_shipment(
    shipment_id: int,
    payload: ShipmentUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    shipment = _get_shipment_or_404(db, shipment_id)
    _ensure_can_access(shipment, current_user)

    is_admin = current_user.role == UserRole.ADMIN
    if not is_admin and shipment.status != ShipmentStatus.PENDING:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only pending shipments can be edited by customers.",
        )

    updates = payload.model_dump(exclude_unset=True)
    cost_override = updates.pop("shipping_cost_override", None)

    reprice_fields = {"category", "weight_kg", "origin_city", "destination_city"}
    should_reprice = any(field in updates for field in reprice_fields)

    for key, val in updates.items():
        if val is not None or key in ("description", "notes", "estimated_delivery"):
            setattr(shipment, key, val)

    if is_admin and cost_override is not None:
        shipment.shipping_cost = cost_override
    elif should_reprice:
        shipment.shipping_cost = calculate_shipping_cost(
            shipment.category,
            shipment.weight_kg,
            shipment.origin_city,
            shipment.destination_city,
        )

    db.commit()
    return _serialize_detail(_get_shipment_or_404(db, shipment.id))


@router.delete("/{shipment_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_shipment(
    shipment_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    shipment = _get_shipment_or_404(db, shipment_id)
    _ensure_can_access(shipment, current_user)

    if current_user.role != UserRole.ADMIN and shipment.status != ShipmentStatus.PENDING:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only pending shipments can be deleted by customers.",
        )

    db.delete(shipment)
    db.commit()
    return None


@router.patch("/{shipment_id}/status", response_model=ShipmentDetailOut)
def update_shipment_status(
    shipment_id: int,
    payload: ShipmentStatusUpdate,
    db: Session = Depends(get_db),
    admin_user: User = Depends(require_admin),
):
    shipment = _get_shipment_or_404(db, shipment_id)
    transition_shipment_status(
        db=db,
        shipment=shipment,
        new_status=payload.status,
        location=payload.location,
        note=payload.note,
        actor_id=admin_user.id,
        force_override=payload.force_override,
    )
    return _serialize_detail(_get_shipment_or_404(db, shipment.id))


@router.patch("/{shipment_id}/assign-courier", response_model=ShipmentDetailOut)
def assign_courier(
    shipment_id: int,
    payload: AssignCourierRequest,
    db: Session = Depends(get_db),
    admin_user: User = Depends(require_admin),
):
    shipment = _get_shipment_or_404(db, shipment_id)

    if payload.courier_id is None:
        shipment.courier_id = None
        note = "Courier unassigned from shipment."
    else:
        courier = db.query(Courier).filter(Courier.id == payload.courier_id).first()
        if not courier:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND, detail="Courier not found."
            )
        if courier.status == CourierStatus.INACTIVE:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Cannot assign an inactive courier.",
            )
        shipment.courier_id = courier.id
        note = f"Assigned to courier {courier.name} ({courier.vehicle_type.value} - {courier.vehicle_number})."

    db.add(
        ShipmentEvent(
            shipment_id=shipment.id,
            status=shipment.status,
            location=f"{shipment.origin_city} Operations",
            note=note,
            updated_by=admin_user.id,
        )
    )
    db.commit()
    return _serialize_detail(_get_shipment_or_404(db, shipment.id))


@router.post("/{shipment_id}/cancel", response_model=ShipmentDetailOut)
def cancel_shipment(
    shipment_id: int,
    payload: CancelShipmentRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    shipment = _get_shipment_or_404(db, shipment_id)
    _ensure_can_access(shipment, current_user)

    if shipment.status == ShipmentStatus.CANCELLED:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Shipment is already cancelled.",
        )
    if shipment.status == ShipmentStatus.DELIVERED:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Delivered shipments cannot be cancelled.",
        )
    if current_user.role != UserRole.ADMIN and shipment.status != ShipmentStatus.PENDING:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Customers can only cancel shipments that are still pending.",
        )

    transition_shipment_status(
        db=db,
        shipment=shipment,
        new_status=ShipmentStatus.CANCELLED,
        location=f"{shipment.origin_city} Dispatch Desk",
        note=payload.reason or "Cancelled by requester.",
        actor_id=current_user.id,
        force_override=(current_user.role == UserRole.ADMIN),
    )
    return _serialize_detail(_get_shipment_or_404(db, shipment.id))


# --- Tracking Events CRUD ---


@router.get("/{shipment_id}/events", response_model=List[ShipmentEventOut])
def list_shipment_events(
    shipment_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    shipment = _get_shipment_or_404(db, shipment_id)
    _ensure_can_access(shipment, current_user)
    return [_serialize_event(ev) for ev in shipment.events]


@router.post(
    "/{shipment_id}/events",
    response_model=ShipmentEventOut,
    status_code=status.HTTP_201_CREATED,
)
def create_shipment_event(
    shipment_id: int,
    payload: ShipmentEventCreate,
    db: Session = Depends(get_db),
    admin_user: User = Depends(require_admin),
):
    shipment = _get_shipment_or_404(db, shipment_id)
    event = ShipmentEvent(
        shipment_id=shipment.id,
        status=payload.status,
        location=payload.location,
        note=payload.note,
        updated_by=admin_user.id,
    )
    db.add(event)
    db.commit()
    db.refresh(event)
    event.actor = admin_user
    return _serialize_event(event)


@router.patch("/{shipment_id}/events/{event_id}", response_model=ShipmentEventOut)
def update_shipment_event(
    shipment_id: int,
    event_id: int,
    payload: ShipmentEventUpdate,
    db: Session = Depends(get_db),
    _: User = Depends(require_admin),
):
    event = (
        db.query(ShipmentEvent)
        .options(joinedload(ShipmentEvent.actor))
        .filter(
            ShipmentEvent.id == event_id,
            ShipmentEvent.shipment_id == shipment_id,
        )
        .first()
    )
    if not event:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Tracking event not found."
        )

    if payload.location is not None:
        event.location = payload.location
    if "note" in payload.model_fields_set:
        event.note = payload.note

    db.commit()
    db.refresh(event)
    return _serialize_event(event)


@router.delete(
    "/{shipment_id}/events/{event_id}", status_code=status.HTTP_204_NO_CONTENT
)
def delete_shipment_event(
    shipment_id: int,
    event_id: int,
    db: Session = Depends(get_db),
    _: User = Depends(require_admin),
):
    event = (
        db.query(ShipmentEvent)
        .filter(
            ShipmentEvent.id == event_id,
            ShipmentEvent.shipment_id == shipment_id,
        )
        .first()
    )
    if not event:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Tracking event not found."
        )
    db.delete(event)
    db.commit()
    return None
