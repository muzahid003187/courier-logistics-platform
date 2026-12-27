from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text

from app.api.routes import auth, couriers, dashboard, shipments, tracking, users
from app.core.config import settings
from app.core.database import engine


def create_app() -> FastAPI:
    app = FastAPI(
        title=settings.APP_NAME,
        version="1.0.0",
        description=(
            "REST API for the SwiftRoute Courier & Logistics Management Platform. "
            "Supports JWT auth with refresh rotation, RBAC (Admin/User), "
            "shipment & courier CRUD, extended search/filter/sort/pagination, "
            "and public non-PII parcel tracking."
        ),
        docs_url="/docs",
        redoc_url="/redoc",
    )

    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origins_list,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    # Register API routes under /api
    api_prefix = "/api"
    app.include_router(auth.router, prefix=api_prefix)
    app.include_router(users.router, prefix=api_prefix)
    app.include_router(couriers.router, prefix=api_prefix)
    app.include_router(shipments.router, prefix=api_prefix)
    app.include_router(tracking.router, prefix=api_prefix)
    app.include_router(dashboard.router, prefix=api_prefix)

    @app.get("/", tags=["Health"])
    def root():
        return {
            "app": settings.APP_NAME,
            "status": "running",
            "docs": "/docs",
        }

    @app.get("/health", tags=["Health"])
    @app.get("/api/health", tags=["Health"])
    def health_check():
        try:
            with engine.connect() as conn:
                conn.execute(text("SELECT 1"))
            db_status = "connected"
        except Exception:
            db_status = "unavailable"
        return {
            "status": "ok" if db_status == "connected" else "degraded",
            "database": db_status,
            "environment": settings.ENVIRONMENT,
        }

    return app


app = create_app()
