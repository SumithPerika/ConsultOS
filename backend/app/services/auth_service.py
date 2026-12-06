import base64
import hashlib
import hmac
import json
import secrets
import time

from sqlalchemy.orm import Session

from app.core.config import settings
from app.models.user import User


def _b64url_encode(data: bytes) -> str:
    return base64.urlsafe_b64encode(data).rstrip(b"=").decode("ascii")


def _b64url_decode(data: str) -> bytes:
    padding = "=" * (-len(data) % 4)
    return base64.urlsafe_b64decode(data + padding)


class AuthService:
    @staticmethod
    def hash_password(password: str) -> str:
        salt = secrets.token_hex(16)
        digest = hashlib.pbkdf2_hmac(
            "sha256",
            password.encode("utf-8"),
            salt.encode("utf-8"),
            100_000,
        )
        return f"{salt}${digest.hex()}"

    @staticmethod
    def verify_password(password: str, stored_hash: str) -> bool:
        try:
            salt, expected_hex = stored_hash.split("$", 1)
        except ValueError:
            return False

        digest = hashlib.pbkdf2_hmac(
            "sha256",
            password.encode("utf-8"),
            salt.encode("utf-8"),
            100_000,
        )
        return hmac.compare_digest(digest.hex(), expected_hex)

    @staticmethod
    def create_access_token(user: User) -> str:
        header = _b64url_encode(
            json.dumps({"alg": "HS256", "typ": "JWT"}, separators=(",", ":")).encode("utf-8")
        )
        now = int(time.time())
        exp = now + settings.ACCESS_TOKEN_EXPIRE_MINUTES * 60
        payload = _b64url_encode(
            json.dumps(
                {
                    "sub": str(user.id),
                    "email": user.email,
                    "iat": now,
                    "exp": exp,
                },
                separators=(",", ":"),
            ).encode("utf-8")
        )
        signing_input = f"{header}.{payload}".encode("ascii")
        signature = hmac.new(
            settings.JWT_SECRET_KEY.encode("utf-8"),
            signing_input,
            hashlib.sha256,
        ).digest()
        return f"{header}.{payload}.{_b64url_encode(signature)}"

    @staticmethod
    def decode_access_token(token: str) -> dict | None:
        parts = token.split(".")
        if len(parts) != 3:
            return None

        header_b64, payload_b64, sig_b64 = parts
        signing_input = f"{header_b64}.{payload_b64}".encode("ascii")
        expected_sig = hmac.new(
            settings.JWT_SECRET_KEY.encode("utf-8"),
            signing_input,
            hashlib.sha256,
        ).digest()

        try:
            provided_sig = _b64url_decode(sig_b64)
            if not hmac.compare_digest(provided_sig, expected_sig):
                return None
            payload = json.loads(_b64url_decode(payload_b64).decode("utf-8"))
        except Exception:
            return None

        if int(payload.get("exp", 0)) < int(time.time()):
            return None

        return payload

    @staticmethod
    def get_by_email(db: Session, email: str) -> User | None:
        normalized = email.strip().lower()
        return db.query(User).filter(User.email == normalized).first()

    @staticmethod
    def get_by_id(db: Session, user_id: int) -> User | None:
        return db.query(User).filter(User.id == user_id).first()

    @staticmethod
    def register(
        db: Session,
        *,
        email: str,
        full_name: str,
        password: str,
    ) -> User:
        normalized_email = email.strip().lower()
        if "@" not in normalized_email:
            raise ValueError("Please enter a valid email address.")

        if AuthService.get_by_email(db, normalized_email) is not None:
            raise ValueError("An account with this email already exists.")

        user = User(
            email=normalized_email,
            full_name=full_name.strip(),
            hashed_password=AuthService.hash_password(password),
            is_active=True,
        )
        db.add(user)
        db.commit()
        db.refresh(user)
        return user

    @staticmethod
    def authenticate(
        db: Session,
        *,
        email: str,
        password: str,
    ) -> User | None:
        user = AuthService.get_by_email(db, email)
        if user is None or not user.is_active:
            return None
        if not AuthService.verify_password(password, user.hashed_password):
            return None
        return user
