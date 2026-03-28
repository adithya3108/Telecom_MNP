from app.repositories.otp_repository import OTPRepository
import random

class OTPService:
    def __init__(self):
        self.otp_repo = OTPRepository()

    async def send_otp(self, mobile_number: str):
        otp = str(random.randint(100000, 999999))
        await self.otp_repo.store_otp(mobile_number, otp)
        # In real, send SMS, but here just store
        return otp  # For testing

    async def verify_otp(self, mobile_number: str, otp: str):
        return await self.otp_repo.verify_otp(mobile_number, otp)