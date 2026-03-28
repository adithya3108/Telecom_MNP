import pytest
from app.services.port_service import PortService
from app.schemas.port_request_schema import PortRequestCreate

@pytest.mark.asyncio
async def test_create_port_request():
    service = PortService()
    request_data = PortRequestCreate(mobile_number="9876543210", current_operator="Airtel", target_operator="Jio")
    req_id = await service.create_port_request("user_id", request_data)
    assert req_id is not None