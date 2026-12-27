from datetime import date, timedelta
from decimal import Decimal, ROUND_HALF_UP

from app.core.constants import (
    CATEGORY_BASE_RATE,
    CATEGORY_ESTIMATED_DAYS,
    CATEGORY_PER_KG_RATE,
    INTERCITY_SURCHARGE,
    ShipmentCategory,
)


def calculate_shipping_cost(
    category: ShipmentCategory,
    weight_kg: Decimal,
    origin_city: str,
    destination_city: str,
) -> Decimal:
    base = CATEGORY_BASE_RATE[category]
    per_kg = CATEGORY_PER_KG_RATE[category]
    total = base + (per_kg * Decimal(str(weight_kg)))

    if origin_city.strip().lower() != destination_city.strip().lower():
        total += INTERCITY_SURCHARGE

    return total.quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)


def estimate_delivery_date(
    category: ShipmentCategory,
    origin_city: str,
    destination_city: str,
) -> date:
    days = CATEGORY_ESTIMATED_DAYS[category]
    if origin_city.strip().lower() != destination_city.strip().lower():
        days += 1
    return date.today() + timedelta(days=days)
