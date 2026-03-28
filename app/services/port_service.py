from app.repositories.port_repository import PortRepository
from app.repositories.otp_repository import OTPRepository
from app.schemas.port_request_schema import PortRequestCreate
from app.models.port_request_model import PortRequest
from bson import ObjectId
import random

class PortService:
    def __init__(self):
        self.port_repo = PortRepository()
        self.otp_repo = OTPRepository()

    async def create_port_request(self, user_id: str, request_data: PortRequestCreate):
        # Send OTP
        otp = str(random.randint(100000, 999999))
        await self.otp_repo.store_otp(request_data.mobile_number, otp)
        # Create request with initiated status
        request = PortRequest(
            user_id=ObjectId(user_id), 
            mobile_number=request_data.mobile_number,
            current_operator=request_data.current_operator, 
            target_operator=request_data.target_operator,
            status="initiated"
        )
        req_id = await self.port_repo.create_port_request(request)
        return req_id

    async def get_user_requests(self, user_id: str):
        return await self.port_repo.get_requests_by_user(user_id)

    async def get_all_requests(self):
        reqs = await self.port_repo.get_all_requests()
        return [req.dict(by_alias=True) for req in reqs]

    async def verify_request(self, req_id: str):
        await self.port_repo.update_request_status(req_id, "verified")

    async def approve_request(self, req_id: str):
        await self.port_repo.update_request_status(req_id, "approved")

    async def reject_request(self, req_id: str):
        await self.port_repo.update_request_status(req_id, "rejected")