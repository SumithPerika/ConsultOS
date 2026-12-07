from fastapi import Depends, Header, HTTPException
from sqlalchemy.orm import Session

from app.core.config import settings
from app.database import get_db
from app.models.project import Project
from app.models.user import User
from app.services.auth_service import AuthService
from app.services.project_service import ProjectService


def get_current_user_optional(
    authorization: str | None = Header(default=None),
    db: Session = Depends(get_db),
) -> User | None:
    if not authorization or not authorization.lower().startswith("bearer "):
        return None

    token = authorization.split(" ", 1)[1].strip()
    payload = AuthService.decode_access_token(token)
    if payload is None:
        return None

    try:
        user_id = int(payload["sub"])
    except (KeyError, TypeError, ValueError):
        return None

    user = AuthService.get_by_id(db, user_id)
    if user is None or not user.is_active:
        return None
    return user


def get_current_user(
    user: User | None = Depends(get_current_user_optional),
) -> User:
    if user is None:
        raise HTTPException(
            status_code=401,
            detail="Authentication required",
        )
    return user


def get_project_or_404(
    db: Session,
    project_id: int,
    current_user: User | None = None,
) -> Project:
    project = ProjectService.get_project(db=db, project_id=project_id)
    if project is None:
        raise HTTPException(status_code=404, detail="Project not found")

    if settings.AUTH_REQUIRED:
        if current_user is None:
            raise HTTPException(status_code=401, detail="Authentication required")
        if project.owner_id is not None and project.owner_id != current_user.id:
            raise HTTPException(status_code=403, detail="Access denied")

    return project


def require_project_access(
    project_id: int,
    db: Session = Depends(get_db),
    current_user: User | None = Depends(get_current_user_optional),
) -> Project:
    return get_project_or_404(
        db=db,
        project_id=project_id,
        current_user=current_user,
    )
