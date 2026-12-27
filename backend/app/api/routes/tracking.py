from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session, joinedload

from app.core.database import get_db
from app.models.shipment import Shipment
from app.schemas.shipment import PublicTrackingOut
from app.schemas.shipment_event import PublicTrackingEventOut

router = APIRouter(prefix="/tracking", tags=["Public Tracking"])


@router.get("/{tracking_id}", response_model=PublicTrackingOut)
def track_shipment(tracking_id: str, db: Session = Depends(get_db)):
    normalized = tracking_id.strip().upper()
    shipment = (
        db.query(Shipment)
        .options(joinedload(Shipment.events))
        .filter(Shipment.tracking_id == normalized)
        .first()
    )
    if not shipment:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"No shipment found with tracking ID '{normalized}'.",
        )

    events = [
        PublicTrackingEventOut(
            status=ev.status,
            location=ev.location,
            note=ev.note,
            created_at=ev.created_at,
        )
        for ev in shipment.events
    ]

    return PublicTrackingOut(
        tracking_id=shipment.tracking_id,
        title=shipment.title,
        category=shipment.category,
        status=shipment.status,
        origin_city=shipment.origin_city,
        destination_city=shipment.destination_city,
        weight_kg=shipment.weight_kg,
        estimated_delivery=shipment.estimated_delivery,
        delivered_at=shipment.delivered_at,
        created_at=shipment.created_at,
        updated_at=shipment.updated_at,
        events=events,
    )
