import pytest
from app.services.auth_service import AuthService
from app.schemas.auth_schema import UserCreate

@pytest.mark.asyncio
async def test_register_user():
    service = AuthService()
    user_data = UserCreate(name="Test", mobile_number="1234567890", password="pass123", role="customer")
    user_id = await service.register_user(user_data)
    assert user_id is not None