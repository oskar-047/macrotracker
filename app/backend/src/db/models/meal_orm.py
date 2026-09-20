from datetime import date, datetime, timezone
from typing import TYPE_CHECKING

from sqlalchemy import (
    Boolean,
    CheckConstraint,
    Date,
    DateTime,
    Enum,
    ForeignKey,
    ForeignKeyConstraint,
    Integer,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship
from src.db.base import Base

if TYPE_CHECKING:
    from src.db.models.food_orm import Food as OrmFood
    from src.db.models.user_orm import User as OrmUser


class Meal(Base):
    __tablename__ = "meals"
    __table_args__ = (
        CheckConstraint("quantity > 0"),
        ForeignKeyConstraint(
            ["food_id", "user_id"],
            ["foods.id", "foods.user_id"],
            name="fk_meals_food_id_user_id",
        ),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    user_id: Mapped[int] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
    )
    food_id: Mapped[int] = mapped_column(Integer, nullable=False)
    quantity: Mapped[int] = mapped_column(Integer, nullable=False)
    meal_date: Mapped[date] = mapped_column(Date, nullable=False)
    meal_type: Mapped[str] = mapped_column(
        Enum(
            "breakfast",
            "mid_morning",
            "lunch",
            "snack",
            "dinner",
            name="meal_type",
        )
    )
    consumed: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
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
        back_populates="meals",
        overlaps="food,meals",
    )
    food: Mapped["OrmFood"] = relationship(
        "Food",
        back_populates="meals",
        overlaps="meals,user",
    )
