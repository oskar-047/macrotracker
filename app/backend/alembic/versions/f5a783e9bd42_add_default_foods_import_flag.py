"""Track the one-time default food import for each user."""

import sqlalchemy as sa
from alembic import op

revision = "f5a783e9bd42"
down_revision = "c41d28a79103"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.add_column(
        "users",
        sa.Column(
            "default_foods_imported",
            sa.Boolean(),
            nullable=False,
            server_default=sa.false(),
        ),
    )


def downgrade() -> None:
    op.drop_column("users", "default_foods_imported")
