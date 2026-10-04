from datetime import datetime, timezone
from decimal import Decimal
from typing import TYPE_CHECKING

from sqlalchemy import (
    CheckConstraint,
    DateTime,
    ForeignKey,
    Integer,
    Numeric,
    String,
    UniqueConstraint,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship
from src.db.base import Base

if TYPE_CHECKING:
    from src.db.models.meal_orm import Meal as OrmMeal
    from src.db.models.user_orm import User as OrmUser


class Food(Base):
    __tablename__ = "foods"
    __table_args__ = (
        CheckConstraint("kcal >= 0"),
        CheckConstraint("protein >= 0"),
        CheckConstraint("carbs >= 0"),
        CheckConstraint("fat >= 0"),
        UniqueConstraint("id", "user_id", name="uq_foods_id_user_id"),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True, nullable=False)
    user_id: Mapped[int] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    name: Mapped[str] = mapped_column(String, nullable=False)
    kcal: Mapped[Decimal] = mapped_column(Numeric(6, 2), nullable=False)
    protein: Mapped[Decimal] = mapped_column(Numeric(6, 2), nullable=False)
    carbs: Mapped[Decimal] = mapped_column(Numeric(6, 2), nullable=False)
    fat: Mapped[Decimal] = mapped_column(Numeric(6, 2), nullable=False)
    deleted_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True),
        nullable=True,
    )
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

    user: Mapped["OrmUser"] = relationship(
        "User",
        back_populates="foods",
    )
    meals: Mapped[list["OrmMeal"]] = relationship(
        "Meal",
        back_populates="food",
        overlaps="meals,user",
    )
