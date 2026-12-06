"""link requirements to epics

Revision ID: d07d2a3e8ecf
Revises: 6c872a6a4e73
Create Date: 2026-08-09 01:35:47.278040

"""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.

revision: str = "d07d2a3e8ecf"
down_revision: Union[str, Sequence[str], None] = "6c872a6a4e73"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Upgrade schema."""

    # ---------------------------------------------------------
    # Add epic relationship
    # ---------------------------------------------------------

    op.add_column(
        "requirements",
        sa.Column(
            "epic_id",
            sa.Integer(),
            nullable=True,
        ),
    )

    op.create_index(
        op.f("ix_requirements_epic_id"),
        "requirements",
        ["epic_id"],
        unique=False,
    )

    op.create_foreign_key(
        None,
        "requirements",
        "epics",
        ["epic_id"],
        ["id"],
    )

    # ---------------------------------------------------------
    # Add updated_at safely
    # ---------------------------------------------------------
    #
    # Existing requirements already exist in the database.
    # Therefore we temporarily provide the current timestamp
    # so PostgreSQL can populate existing rows.
    #

    op.add_column(
        "requirements",
        sa.Column(
            "updated_at",
            sa.DateTime(),
            nullable=False,
            server_default=sa.text("CURRENT_TIMESTAMP"),
        ),
    )

    # Remove the server-side default after existing rows
    # have been populated.
    #
    # The SQLAlchemy model will continue to manage updated_at
    # through default/onupdate.
    #

    op.alter_column(
        "requirements",
        "updated_at",
        server_default=None,
    )


def downgrade() -> None:
    """Downgrade schema."""

    # Remove epic foreign key
    op.drop_constraint(
        None,
        "requirements",
        type_="foreignkey",
    )

    # Remove epic index
    op.drop_index(
        op.f("ix_requirements_epic_id"),
        table_name="requirements",
    )

    # Remove columns
    op.drop_column(
        "requirements",
        "updated_at",
    )

    op.drop_column(
        "requirements",
        "epic_id",
    )