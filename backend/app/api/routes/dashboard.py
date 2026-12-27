from datetime import datetime, time, timedelta, timezone
from decimal import Decimal

from fastapi import APIRouter, Depends
from sqlalchemy import desc, func
from sqlalchemy.orm import Session, joinedload

from app.api.deps import get_current_user, require_admin
from app.core.constants import CourierStatus, ShipmentCategory, ShipmentStatus
from app.core.database import get_db
from app.core.security import utc_now
from app.models.courier import Courier
from app.models.shipment import Shipment
from app.models.user import User
from app.schemas.dashboard import AdminDashboardStats, DailyTrendPoint, UserDashboardStats
from app.schemas.shipment import ShipmentOut

router = APIRouter(prefix="/dashboard", tags=["Dashboard"])


@router.get("/admin", response_model=AdminDashboardStats)
def get_admin_dashboard(
    db: Session = Depends(get_db),
    _: User = Depends(require_admin),
):
    total_shipments = db.query(func.count(Shipment.id)).scalar() or 0

    status_rows = (
        db.query(Shipment.status, func.count(Shipment.id))
        .group_by(Shipment.status)
        .all()
    )
    status_breakdown = {s.value: 0 for s in ShipmentStatus}
    for st, cnt in status_rows:
        status_breakdown[st.value if hasattr(st, "value") else str(st)] = cnt

    category_rows = (
        db.query(Shipment.category, func.count(Shipment.id))
        .group_by(Shipment.category)
        .all()
    )
    category_breakdown = {c.value: 0 for c in ShipmentCategory}
    for cat, cnt in category_rows:
        category_breakdown[cat.value if hasattr(cat, "value") else str(cat)] = cnt

    total_revenue = (
        db.query(func.coalesce(func.sum(Shipment.shipping_cost), 0))
        .filter(Shipment.status != ShipmentStatus.CANCELLED)
        .scalar()
        or Decimal("0.00")
    )

    total_couriers = db.query(func.count(Courier.id)).scalar() or 0
    available_couriers = (
        db.query(func.count(Courier.id))
        .filter(Courier.status == CourierStatus.AVAILABLE)
        .scalar()
        or 0
    )

    total_users = db.query(func.count(User.id)).scalar() or 0
    active_users = (
        db.query(func.count(User.id)).filter(User.is_active.is_(True)).scalar() or 0
    )

    # 7-day trend
    today = utc_now().date()
    daily_trend = []
    for offset in range(6, -1, -1):
        day = today - timedelta(days=offset)
        day_start = datetime.combine(day, time.min, tzinfo=timezone.utc)
        day_end = datetime.combine(day, time.max, tzinfo=timezone.utc)
        cnt = (
            db.query(func.count(Shipment.id))
            .filter(Shipment.created_at >= day_start, Shipment.created_at <= day_end)
            .scalar()
            or 0
        )
        daily_trend.append(DailyTrendPoint(date=day.strftime("%b %d"), count=cnt))

    recent = (
        db.query(Shipment)
        .options(joinedload(Shipment.user), joinedload(Shipment.courier))
        .order_by(desc(Shipment.created_at), desc(Shipment.id))
        .limit(6)
        .all()
    )

    in_transit = (
        status_breakdown.get(ShipmentStatus.PICKED_UP.value, 0)
        + status_breakdown.get(ShipmentStatus.IN_TRANSIT.value, 0)
        + status_breakdown.get(ShipmentStatus.OUT_FOR_DELIVERY.value, 0)
    )

    return AdminDashboardStats(
        total_shipments=total_shipments,
        pending_shipments=status_breakdown.get(ShipmentStatus.PENDING.value, 0),
        in_transit_shipments=in_transit,
        delivered_shipments=status_breakdown.get(ShipmentStatus.DELIVERED.value, 0),
        cancelled_shipments=status_breakdown.get(ShipmentStatus.CANCELLED.value, 0),
        total_revenue=Decimal(str(total_revenue)).quantize(Decimal("0.01")),
        total_couriers=total_couriers,
        available_couriers=available_couriers,
        total_users=total_users,
        active_users=active_users,
        status_breakdown=status_breakdown,
        category_breakdown=category_breakdown,
        daily_trend=daily_trend,
        recent_shipments=[ShipmentOut.model_validate(s) for s in recent],
    )


@router.get("/user", response_model=UserDashboardStats)
def get_user_dashboard(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    base = db.query(Shipment).filter(Shipment.user_id == current_user.id)
    total_shipments = base.count()

    status_rows = (
        db.query(Shipment.status, func.count(Shipment.id))
        .filter(Shipment.user_id == current_user.id)
        .group_by(Shipment.status)
        .all()
    )
    status_breakdown = {s.value: 0 for s in ShipmentStatus}
    for st, cnt in status_rows:
        status_breakdown[st.value if hasattr(st, "value") else str(st)] = cnt

    total_spent = (
        db.query(func.coalesce(func.sum(Shipment.shipping_cost), 0))
        .filter(
            Shipment.user_id == current_user.id,
            Shipment.status != ShipmentStatus.CANCELLED,
        )
        .scalar()
        or Decimal("0.00")
    )

    recent = (
        db.query(Shipment)
        .options(joinedload(Shipment.user), joinedload(Shipment.courier))
        .filter(Shipment.user_id == current_user.id)
        .order_by(desc(Shipment.created_at), desc(Shipment.id))
        .limit(6)
        .all()
    )

    active = (
        status_breakdown.get(ShipmentStatus.PICKED_UP.value, 0)
        + status_breakdown.get(ShipmentStatus.IN_TRANSIT.value, 0)
        + status_breakdown.get(ShipmentStatus.OUT_FOR_DELIVERY.value, 0)
    )

    return UserDashboardStats(
        total_shipments=total_shipments,
        pending_shipments=status_breakdown.get(ShipmentStatus.PENDING.value, 0),
        active_shipments=active,
        delivered_shipments=status_breakdown.get(ShipmentStatus.DELIVERED.value, 0),
        cancelled_shipments=status_breakdown.get(ShipmentStatus.CANCELLED.value, 0),
        total_spent=Decimal(str(total_spent)).quantize(Decimal("0.01")),
        status_breakdown=status_breakdown,
        recent_shipments=[ShipmentOut.model_validate(s) for s in recent],
    )
