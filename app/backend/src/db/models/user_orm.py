from datetime import datetime, timezone
from decimal import Decimal
from typing import TYPE_CHECKING

from sqlalchemy import CheckConstraint, DateTime, Integer, Numeric, String, false
from sqlalchemy.orm import Mapped, mapped_column, relationship
from src.db.base import Base

if TYPE_CHECKING:
    from src.db.models.food_orm import Food as OrmFood
    from src.db.models.meal_orm import Meal as OrmMeal
    from src.db.models.oauth_account_orm import OAuthAccount as OrmOAuthAccount
    from src.db.models.session_orm import Session as OrmSession
    from src.db.models.weight_orm import Weight as OrmWeight


class User(Base):
    __tablename__ = "users"
    __table_args__ = (
        CheckConstraint("kcal_objective >= 0"),
        CheckConstraint("protein_objective >= 0"),
        CheckConstraint("carbs_objective >= 0"),
        CheckConstraint("fat_objective >= 0"),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    name: Mapped[str] = mapped_column(String)
    kcal_objective: Mapped[Decimal] = mapped_column(
        Numeric(7, 2),
        default=2000,
        nullable=False,
    )
    protein_objective: Mapped[Decimal] = mapped_column(
        Numeric(6, 2),
        default=120,
        nullable=False,
    )
    carbs_objective: Mapped[Decimal] = mapped_column(
        Numeric(6, 2),
        default=245,
        nullable=False,
    )
    fat_objective: Mapped[Decimal] = mapped_column(
        Numeric(6, 2),
        default=60,
        nullable=False,
    )
    default_foods_imported: Mapped[bool] = mapped_column(server_default=false())
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
        nullable=False,
    )

    oauth_accounts: Mapped[list["OrmOAuthAccount"]] = relationship(
        "OAuthAccount",
        back_populates="user",
    )
    sessions: Mapped[list["OrmSession"]] = relationship(
        "Session",
        back_populates="user",
    )
    foods: Mapped[list["OrmFood"]] = relationship(
        "Food",
        back_populates="user",
    )
    meals: Mapped[list["OrmMeal"]] = relationship(
        "Meal",
        back_populates="user",
        overlaps="food,meals",
    )
    weights: Mapped[list["OrmWeight"]] = relationship(
        "Weight",
        back_populates="user",
    )
