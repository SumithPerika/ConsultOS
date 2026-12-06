from logging.config import fileConfig

from alembic import context
from sqlalchemy import engine_from_config
from sqlalchemy import pool

from app.core.config import settings
from app.database.base import Base

# ---------------------------------------------------------
# Import all SQLAlchemy models
# ---------------------------------------------------------

from app.models.project import Project
from app.models.document import Document
from app.models.knowledge_source import KnowledgeSource
from app.models.knowledge_chunk import KnowledgeChunk
from app.models.requirement import Requirement
from app.models.job import Job
from app.models.epic import Epic
from app.models.deliverable import Deliverable
from app.models.activity_log import ActivityLog
from app.models.analysis_result import AnalysisResult
from app.models.user import User


# ---------------------------------------------------------
# Alembic configuration
# ---------------------------------------------------------

config = context.config


if config.config_file_name is not None:
    fileConfig(config.config_file_name)


# ---------------------------------------------------------
# SQLAlchemy metadata
# ---------------------------------------------------------

target_metadata = Base.metadata


# ---------------------------------------------------------
# Database URL
# ---------------------------------------------------------

def get_database_url() -> str:
    return settings.DATABASE_URL


# ---------------------------------------------------------
# Offline migrations
# ---------------------------------------------------------

def run_migrations_offline() -> None:

    url = get_database_url()

    context.configure(
        url=url,
        target_metadata=target_metadata,
        literal_binds=True,
        dialect_opts={
            "paramstyle": "named",
        },
        compare_type=True,
        compare_server_default=True,
    )

    with context.begin_transaction():
        context.run_migrations()


# ---------------------------------------------------------
# Online migrations
# ---------------------------------------------------------

def run_migrations_online() -> None:

    configuration = config.get_section(
        config.config_ini_section,
    )

    if configuration is None:
        configuration = {}

    configuration["sqlalchemy.url"] = get_database_url()

    connectable = engine_from_config(
        configuration,
        prefix="sqlalchemy.",
        poolclass=pool.NullPool,
    )

    with connectable.connect() as connection:

        context.configure(
            connection=connection,
            target_metadata=target_metadata,
            compare_type=True,
            compare_server_default=True,
        )

        with context.begin_transaction():
            context.run_migrations()


# ---------------------------------------------------------
# Execute
# ---------------------------------------------------------

if context.is_offline_mode():

    run_migrations_offline()

else:

    run_migrations_online()