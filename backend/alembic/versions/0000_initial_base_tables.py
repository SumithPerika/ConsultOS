"""initial base tables

Revision ID: 0000_initial
Revises:
Create Date: 2026-08-01 00:00:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = "0000_initial"
down_revision: Union[str, Sequence[str], None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Create initial base tables for fresh database bootstrap."""
    bind = op.get_bind()
    inspector = sa.inspect(bind)
    existing_tables = set(inspector.get_table_names())

    if "projects" not in existing_tables:
        op.create_table(
            "projects",
            sa.Column("id", sa.Integer(), nullable=False),
            sa.Column("project_name", sa.String(length=255), nullable=False),
            sa.Column("client_name", sa.String(length=255), nullable=False),
            sa.Column("industry", sa.String(length=255), nullable=False),
            sa.Column("description", sa.Text(), nullable=False),
            sa.PrimaryKeyConstraint("id"),
        )
        op.create_index(op.f("ix_projects_id"), "projects", ["id"], unique=False)

    if "documents" not in existing_tables:
        op.create_table(
            "documents",
            sa.Column("id", sa.Integer(), nullable=False),
            sa.Column("project_id", sa.Integer(), nullable=False),
            sa.Column("file_name", sa.String(length=255), nullable=False),
            sa.Column("file_path", sa.String(length=500), nullable=False),
            sa.Column("content_type", sa.String(length=100), nullable=False),
            sa.Column("size", sa.Integer(), nullable=False),
            sa.Column("status", sa.String(length=50), nullable=False),
            sa.Column("processing_stage", sa.String(length=100), nullable=False),
            sa.Column("progress", sa.Integer(), nullable=False),
            sa.Column("error_message", sa.String(length=500), nullable=True),
            sa.Column("text_content", sa.Text(), nullable=True),
            sa.ForeignKeyConstraint(["project_id"], ["projects.id"]),
            sa.PrimaryKeyConstraint("id"),
        )
        op.create_index(op.f("ix_documents_id"), "documents", ["id"], unique=False)
        op.create_index(
            op.f("ix_documents_project_id"), "documents", ["project_id"], unique=False
        )

    if "knowledge_sources" not in existing_tables:
        op.create_table(
            "knowledge_sources",
            sa.Column("id", sa.Integer(), nullable=False),
            sa.Column("project_id", sa.Integer(), nullable=False),
            sa.Column("document_id", sa.Integer(), nullable=False),
            sa.Column("title", sa.String(length=255), nullable=False),
            sa.Column("raw_content", sa.Text(), nullable=False),
            sa.Column("source_type", sa.String(length=50), nullable=False),
            sa.Column("extraction_status", sa.String(length=50), nullable=False),
            sa.Column("created_at", sa.DateTime(), nullable=False),
            sa.ForeignKeyConstraint(["document_id"], ["documents.id"]),
            sa.ForeignKeyConstraint(["project_id"], ["projects.id"]),
            sa.PrimaryKeyConstraint("id"),
        )
        op.create_index(
            op.f("ix_knowledge_sources_id"),
            "knowledge_sources",
            ["id"],
            unique=False,
        )
        op.create_index(
            op.f("ix_knowledge_sources_project_id"),
            "knowledge_sources",
            ["project_id"],
            unique=False,
        )
        op.create_index(
            op.f("ix_knowledge_sources_document_id"),
            "knowledge_sources",
            ["document_id"],
            unique=False,
        )

    if "knowledge_chunks" not in existing_tables:
        op.create_table(
            "knowledge_chunks",
            sa.Column("id", sa.Integer(), nullable=False),
            sa.Column("project_id", sa.Integer(), nullable=False),
            sa.Column("knowledge_source_id", sa.Integer(), nullable=False),
            sa.Column("chunk_index", sa.Integer(), nullable=False),
            sa.Column("content", sa.Text(), nullable=False),
            sa.Column("section_title", sa.String(length=255), nullable=True),
            sa.Column("character_count", sa.Integer(), nullable=False),
            sa.Column("created_at", sa.DateTime(), nullable=False),
            sa.ForeignKeyConstraint(
                ["knowledge_source_id"], ["knowledge_sources.id"]
            ),
            sa.ForeignKeyConstraint(["project_id"], ["projects.id"]),
            sa.PrimaryKeyConstraint("id"),
        )
        op.create_index(
            op.f("ix_knowledge_chunks_id"),
            "knowledge_chunks",
            ["id"],
            unique=False,
        )
        op.create_index(
            op.f("ix_knowledge_chunks_project_id"),
            "knowledge_chunks",
            ["project_id"],
            unique=False,
        )
        op.create_index(
            op.f("ix_knowledge_chunks_knowledge_source_id"),
            "knowledge_chunks",
            ["knowledge_source_id"],
            unique=False,
        )

    if "requirements" not in existing_tables:
        op.create_table(
            "requirements",
            sa.Column("id", sa.Integer(), nullable=False),
            sa.Column("project_id", sa.Integer(), nullable=False),
            sa.Column("knowledge_source_id", sa.Integer(), nullable=True),
            sa.Column("title", sa.String(length=255), nullable=False),
            sa.Column("description", sa.Text(), nullable=False),
            sa.Column("requirement_type", sa.String(length=50), nullable=False),
            sa.Column("priority", sa.String(length=50), nullable=False),
            sa.Column("status", sa.String(length=50), nullable=False),
            sa.Column("source", sa.String(length=50), nullable=False),
            sa.Column("created_at", sa.DateTime(), nullable=False),
            sa.ForeignKeyConstraint(
                ["knowledge_source_id"], ["knowledge_sources.id"]
            ),
            sa.ForeignKeyConstraint(["project_id"], ["projects.id"]),
            sa.PrimaryKeyConstraint("id"),
        )
        op.create_index(
            op.f("ix_requirements_id"), "requirements", ["id"], unique=False
        )
        op.create_index(
            op.f("ix_requirements_project_id"),
            "requirements",
            ["project_id"],
            unique=False,
        )
        op.create_index(
            op.f("ix_requirements_knowledge_source_id"),
            "requirements",
            ["knowledge_source_id"],
            unique=False,
        )

    if "jobs" not in existing_tables:
        op.create_table(
            "jobs",
            sa.Column("id", sa.Integer(), nullable=False),
            sa.Column("project_id", sa.Integer(), nullable=False),
            sa.Column("job_type", sa.String(length=100), nullable=False),
            sa.Column("status", sa.String(length=50), nullable=False),
            sa.Column("progress", sa.Integer(), nullable=False),
            sa.Column("current_stage", sa.String(length=255), nullable=True),
            sa.Column("result", sa.Text(), nullable=True),
            sa.Column("error_message", sa.Text(), nullable=True),
            sa.Column("created_at", sa.DateTime(), nullable=False),
            sa.Column("completed_at", sa.DateTime(), nullable=True),
            sa.ForeignKeyConstraint(["project_id"], ["projects.id"]),
            sa.PrimaryKeyConstraint("id"),
        )
        op.create_index(op.f("ix_jobs_id"), "jobs", ["id"], unique=False)
        op.create_index(
            op.f("ix_jobs_project_id"), "jobs", ["project_id"], unique=False
        )

    if "analysis_results" not in existing_tables:
        op.create_table(
            "analysis_results",
            sa.Column("id", sa.Integer(), nullable=False),
            sa.Column("project_id", sa.Integer(), nullable=False),
            sa.Column("knowledge_source_id", sa.Integer(), nullable=False),
            sa.Column("analysis_type", sa.String(length=100), nullable=False),
            sa.Column("result_json", sa.Text(), nullable=False),
            sa.Column("status", sa.String(length=50), nullable=False),
            sa.Column("created_at", sa.DateTime(), nullable=False),
            sa.ForeignKeyConstraint(
                ["knowledge_source_id"], ["knowledge_sources.id"]
            ),
            sa.ForeignKeyConstraint(["project_id"], ["projects.id"]),
            sa.PrimaryKeyConstraint("id"),
        )
        op.create_index(
            op.f("ix_analysis_results_id"),
            "analysis_results",
            ["id"],
            unique=False,
        )
        op.create_index(
            op.f("ix_analysis_results_project_id"),
            "analysis_results",
            ["project_id"],
            unique=False,
        )
        op.create_index(
            op.f("ix_analysis_results_knowledge_source_id"),
            "analysis_results",
            ["knowledge_source_id"],
            unique=False,
        )

    # Legacy table dropped in 6c872a6a4e73_create_epics_table.
    if "knowledge" not in existing_tables:
        op.create_table(
            "knowledge",
            sa.Column("id", sa.Integer(), nullable=False),
            sa.Column("project_id", sa.Integer(), nullable=False),
            sa.Column("document_id", sa.Integer(), nullable=False),
            sa.Column("title", sa.String(length=255), nullable=False),
            sa.Column("content", sa.Text(), nullable=False),
            sa.Column("source_type", sa.String(length=50), nullable=False),
            sa.ForeignKeyConstraint(["document_id"], ["documents.id"]),
            sa.ForeignKeyConstraint(["project_id"], ["projects.id"]),
            sa.PrimaryKeyConstraint("id"),
        )
        op.create_index(
            op.f("ix_knowledge_id"), "knowledge", ["id"], unique=False
        )
        op.create_index(
            op.f("ix_knowledge_project_id"),
            "knowledge",
            ["project_id"],
            unique=False,
        )
        op.create_index(
            op.f("ix_knowledge_document_id"),
            "knowledge",
            ["document_id"],
            unique=False,
        )


def downgrade() -> None:
    """Drop initial base tables."""
    op.drop_table("knowledge")
    op.drop_table("analysis_results")
    op.drop_table("jobs")
    op.drop_table("requirements")
    op.drop_table("knowledge_chunks")
    op.drop_table("knowledge_sources")
    op.drop_table("documents")
    op.drop_table("projects")
