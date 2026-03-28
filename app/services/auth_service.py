from app.repositories.user_repository import UserRepository
from app.schemas.auth_schema import UserCreate, UserLogin
from app.core.security import get_password_hash, verify_password, create_access_token
from app.models.user_model import User

class AuthService:
    def __init__(self):
        self.user_repo = UserRepository()

    async def register_user(self, user_data: UserCreate):
        password = user_data.password
        original_len = len(password.encode('utf-8'))
        print(f"[DEBUG] register_user called, mobile={user_data.mobile_number}, pwd_bytes={original_len}")

        if original_len > 72:
            password = password.encode('utf-8')[:72].decode('utf-8', 'ignore')
            print(f"[DEBUG] truncated password to 72 bytes")

        hashed_password = get_password_hash(password)
        print(f"[DEBUG] password hashed len={len(hashed_password)}")
        user = User(name=user_data.name, mobile_number=user_data.mobile_number, password=hashed_password, role=user_data.role)
        user_id = await self.user_repo.create_user(user)
        print(f"[DEBUG] user created with id={user_id}")
        return user_id

    async def authenticate_user(self, login_data: UserLogin):
        user = await self.user_repo.get_user_by_mobile(login_data.mobile_number)
        if user and verify_password(login_data.password, user.password):
            token = create_access_token({"sub": user.mobile_number, "role": user.role})
            return {"access_token": token, "token_type": "bearer"}
        return None