# backend/app/models/project.py

from sqlalchemy import ForeignKey, Integer, String, Text, JSON
from sqlalchemy.orm import Mapped, mapped_column

from app.database.base import Base


class Project(Base):
    __tablename__ = "projects"

    id: Mapped[int] = mapped_column(
        Integer,
        primary_key=True,
        index=True,
    )

    owner_id: Mapped[int | None] = mapped_column(
        ForeignKey("users.id"),
        nullable=True,
        index=True,
    )

    project_name: Mapped[str] = mapped_column(
        String(255),
        nullable=False,
    )

    client_name: Mapped[str] = mapped_column(
        String(255),
        nullable=False,
    )

    industry: Mapped[str] = mapped_column(
        String(255),
        nullable=False,
    )

    description: Mapped[str] = mapped_column(
        Text,
        nullable=False,
    )

    discovery_method: Mapped[str | None] = mapped_column(
        String(50),
        nullable=True,
    )

    discovery_notes: Mapped[str | None] = mapped_column(
        Text,
        nullable=True,
    )

    documents_required: Mapped[list[str] | None] = mapped_column(
        JSON,
        nullable=True,
    )

    timeline: Mapped[str | None] = mapped_column(
        String(50),
        nullable=True,
    )

    team_size: Mapped[int | None] = mapped_column(
        Integer,
        nullable=True,
    )

    priority: Mapped[str | None] = mapped_column(
        String(50),
        nullable=True,
    )

    outputs: Mapped[dict[str, bool] | None] = mapped_column(
        JSON,
        nullable=True,
    )