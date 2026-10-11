from typing import Annotated

from fastapi import Cookie, Depends
from sqlalchemy.orm import Session
from src.api.deps.app_deps import get_settings
from src.core.config import Settings
from src.core.pending_consent import (
    PENDING_CONSENT_COOKIE,
    get_pending_consent_user_id,
)
from src.db.deps import get_db
from src.repositories.postgres.consent_repo import PostgresConsentRepo
from src.services.consent_service import ConsentService


def get_consent_service(db: Session = Depends(get_db)) -> ConsentService:
    return ConsentService(PostgresConsentRepo(db))


def get_pending_user_id(
    settings: Annotated[Settings, Depends(get_settings)],
    pending_consent: Annotated[str | None, Cookie(alias=PENDING_CONSENT_COOKIE)] = None,
) -> int:
    return get_pending_consent_user_id(pending_consent, settings)
