from datetime import datetime, timedelta
from typing import Optional
from jose import JWTError, jwt
from passlib.context import CryptContext
from app.core.config import settings

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

def truncate_password(password: str, max_bytes: int = 72) -> str:
    """Truncate password to max_bytes when UTF-8 encoded (bcrypt limit)"""
    password_bytes = password.encode('utf-8')
    if len(password_bytes) > max_bytes:
        # Decode back to string, truncating at byte level
        truncated_bytes = password_bytes[:max_bytes]
        # Handle potential incomplete UTF-8 sequences
        while len(truncated_bytes) > 0:
            try:
                return truncated_bytes.decode('utf-8')
            except UnicodeDecodeError:
                truncated_bytes = truncated_bytes[:-1]
    return password

def verify_password(plain_password, hashed_password):
    truncated = truncate_password(plain_password)
    return pwd_context.verify(truncated, hashed_password)

def get_password_hash(password):
    truncated = truncate_password(password)
    return pwd_context.hash(truncated)

def create_access_token(data: dict, expires_delta: Optional[timedelta] = None):
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=settings.access_token_expire_minutes)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, settings.secret_key, algorithm=settings.algorithm)
    return encoded_jwt

def decode_access_token(token: str):
    try:
        payload = jwt.decode(token, settings.secret_key, algorithms=[settings.algorithm])
        return payload
    except JWTError:
        return None