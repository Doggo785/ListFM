"""users.whats_new_seen: the latest release whose What's new notes were read

Revision ID: f3a8c2e6b071
Revises: e7c1a9d3f584
"""

from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op

revision: str = "f3a8c2e6b071"
down_revision: str | Sequence[str] | None = "e7c1a9d3f584"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    op.add_column("users", sa.Column("whats_new_seen", sa.String(32), nullable=True))


def downgrade() -> None:
    op.drop_column("users", "whats_new_seen")
