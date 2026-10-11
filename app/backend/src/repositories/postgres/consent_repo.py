from datetime import datetime

from sqlalchemy import select
from sqlalchemy.orm import Session
from src.db.models.consent_orm import Consent
from src.db.models.user_orm import User
from src.interfaces.protocols.consent_repo_interface import ConsentRepo


class PostgresConsentRepo(ConsentRepo):
    def __init__(self, db: Session) -> None:
        self._db = db

    def has_active(self, user_id: int, purpose: str, text_version: str) -> bool:
        stmt = (
            select(Consent.id)
            .where(
                Consent.user_id == user_id,
                Consent.purpose == purpose,
                Consent.text_version == text_version,
                Consent.withdrawn_at.is_(None),
            )
            .limit(1)
        )
        return self._db.execute(stmt).scalar_one_or_none() is not None

    def record(
        self, user_id: int, purpose: str, text_version: str, accepted_at: datetime
    ) -> bool:
        # Serialize repeated submissions and concurrent account deletion.
        user = self._db.execute(
            select(User.id).where(User.id == user_id).with_for_update()
        ).scalar_one_or_none()
        if user is None:
            return False
        if not self.has_active(user_id, purpose, text_version):
            self._db.add(
                Consent(
                    user_id=user_id,
                    purpose=purpose,
                    text_version=text_version,
                    accepted_at=accepted_at,
                )
            )
            self._db.flush()
        return True
