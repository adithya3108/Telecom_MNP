from fastapi import Depends, HTTPException, status, Header
from app.core.security import decode_access_token
from app.repositories.user_repository import UserRepository
from typing import Optional

user_repo = UserRepository()

async def get_current_user(authorization: Optional[str] = Header(None)):
    """Extract and validate token from Authorization header"""
    if not authorization:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Missing authorization header")
    
    # Handle "Bearer <token>" format
    parts = authorization.split()
    if len(parts) != 2 or parts[0].lower() != "bearer":
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid authorization header")
    
    token = parts[1]
    payload = decode_access_token(token)
    if not payload:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token")
    
    mobile = payload.get("sub")
    user = await user_repo.get_user_by_mobile(mobile)
    if not user:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="User not found")
    
    return {"id": str(user.id), "mobile": user.mobile_number, "role": user.role}

def require_role(required_role: str):
    def role_checker(user: dict = Depends(get_current_user)):
        if user.get("role") != required_role:
            raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Insufficient permissions")
        return user
    return role_checker

# Specific dependencies
require_customer = require_role("customer")
require_agent = require_role("agent")
require_admin = require_role("admin")