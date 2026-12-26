"""密码哈希、API Key 加密、会话令牌。"""
import base64
import hashlib
import secrets

from argon2 import PasswordHasher
from argon2.exceptions import VerificationError, VerifyMismatchError
from cryptography.fernet import Fernet, InvalidToken

from .config import settings

_ph = PasswordHasher()


def hash_password(password: str) -> str:
    return _ph.hash(password)


def verify_password(password_hash: str, password: str) -> bool:
    try:
        return _ph.verify(password_hash, password)
    except (VerificationError, VerifyMismatchError):
        return False


def _fernet(secret: str) -> Fernet:
    key = hashlib.sha256(secret.encode()).digest()
    return Fernet(base64.urlsafe_b64encode(key))


def encrypt_secret(plain: str) -> str:
    return _fernet(settings.app_secret_key or settings.secret_key).encrypt(plain.encode()).decode()


def decrypt_secret(cipher: str) -> str:
    if settings.app_secret_key:
        try:
            return _fernet(settings.app_secret_key).decrypt(cipher.encode()).decode()
        except InvalidToken:
            # 旧版本忽略了 APP_SECRET_KEY，保留旧配置的读取能力。
            pass
    return _fernet(settings.secret_key).decrypt(cipher.encode()).decode()


def new_session_token() -> str:
    return secrets.token_urlsafe(32)
