import builtins

from sqlalchemy import select
from sqlalchemy.orm import Session
from src.db.models.oauth_account_orm import OAuthAccount as OrmOAuthAccount
from src.domain.models.oauth_account_model import OAuthAccount, OAuthAccountCreateIn
from src.interfaces.protocols.oauth_account_repo_interface import OAuthAccountRepo
from src.repositories.postgres.constraint_errors import translate_constraint_errors


class PostgresOAuthAccountRepo(OAuthAccountRepo):
    def __init__(self, db: Session) -> None:
        self._db = db

    def create(self, user_id: int, data: OAuthAccountCreateIn) -> OAuthAccount:
        model = self._map_create_in_to_orm(user_id, data)
        self._db.add(model)
        with translate_constraint_errors():
            self._db.flush()
        self._db.refresh(model)
        return self._map_orm_to_domain(model)

    def get_user_id_by_provider_subject(
        self,
        provider: str,
        subject: str,
    ) -> int | None:
        stmt = select(OrmOAuthAccount.user_id).where(
            OrmOAuthAccount.provider == provider,
            OrmOAuthAccount.subject == subject,
        )
        return self._db.execute(stmt).scalar_one_or_none()

    def list(self, user_id: int) -> builtins.list[OAuthAccount]:
        stmt = (
            select(OrmOAuthAccount)
            .where(OrmOAuthAccount.user_id == user_id)
            .order_by(OrmOAuthAccount.id.asc())
        )
        models = self._db.execute(stmt).scalars().all()
        return [self._map_orm_to_domain(model) for model in models]

    def list_for_update(self, user_id: int) -> builtins.list[OAuthAccount]:
        stmt = (
            select(OrmOAuthAccount)
            .where(OrmOAuthAccount.user_id == user_id)
            .order_by(OrmOAuthAccount.id.asc())
            .with_for_update()
        )
        models = self._db.execute(stmt).scalars().all()
        return [self._map_orm_to_domain(model) for model in models]

    def delete(self, user_id: int, oauth_account_id: int) -> bool:
        stmt = select(OrmOAuthAccount).where(
            OrmOAuthAccount.id == oauth_account_id,
            OrmOAuthAccount.user_id == user_id,
        )
        model = self._db.execute(stmt).scalar_one_or_none()
        if model is None:
            return False

        self._db.delete(model)
        self._db.flush()
        return True

    def _map_create_in_to_orm(
        self,
        user_id: int,
        data: OAuthAccountCreateIn,
    ) -> OrmOAuthAccount:
        return OrmOAuthAccount(
            user_id=user_id,
            provider=data.provider,
            subject=data.subject,
            email=data.email,
        )

    def _map_orm_to_domain(self, model: OrmOAuthAccount) -> OAuthAccount:
        return OAuthAccount(
            id=model.id,
            provider=model.provider,
            email=model.email,
        )
