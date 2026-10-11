from datetime import datetime, timezone

from src.domain.errors import UnauthorizedError
from src.interfaces.protocols.consent_repo_interface import ConsentRepo

CONSENT_PURPOSE = "nutrition_and_weight_tracking"
CONSENT_TEXT_VERSION = "1.0.0"


class ConsentService:
    def __init__(self, consent_repo: ConsentRepo) -> None:
        self._consent_repo = consent_repo

    def has_consent(self, user_id: int) -> bool:
        return self._consent_repo.has_active(
            user_id, CONSENT_PURPOSE, CONSENT_TEXT_VERSION
        )

    def accept(self, user_id: int) -> None:
        recorded = self._consent_repo.record(
            user_id, CONSENT_PURPOSE, CONSENT_TEXT_VERSION, datetime.now(timezone.utc)
        )
        if not recorded:
            raise UnauthorizedError("The pending account no longer exists.")
