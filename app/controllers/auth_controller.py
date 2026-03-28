from fastapi import APIRouter, Depends, HTTPException
from app.services.auth_service import AuthService
from app.schemas.auth_schema import UserCreate, UserLogin
import traceback

router = APIRouter()
auth_service = AuthService()

@router.post("/register")
async def register(user: UserCreate):
    try:
        user_id = await auth_service.register_user(user)
        return {"user_id": user_id}
    except Exception as e:
        print(f"Registration error: {str(e)}")
        print(traceback.format_exc())
        raise HTTPException(status_code=500, detail=f"Registration failed: {str(e)}")

@router.post("/login")
async def login(user: UserLogin):
    try:
        token = await auth_service.authenticate_user(user)
        if not token:
            raise HTTPException(status_code=401, detail="Invalid credentials")
        return token
    except Exception as e:
        print(f"Login error: {str(e)}")
        print(traceback.format_exc())
        raise HTTPException(status_code=500, detail=f"Login failed: {str(e)}")