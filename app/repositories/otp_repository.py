from app.core.database import database
from app.models.otp_model import OTP
from bson import ObjectId
from datetime import datetime, timedelta

class OTPRepository:
    def __init__(self):
        self.collection = database.otp_logs

    async def store_otp(self, mobile_number: str, otp: str, expire_minutes: int = 5):
        expires_at = datetime.utcnow() + timedelta(minutes=expire_minutes)
        otp_obj = OTP(mobile_number=mobile_number, otp=otp, expires_at=expires_at)
        result = await self.collection.insert_one(otp_obj.dict(by_alias=True))
        return str(result.inserted_id)

    async def get_otp(self, mobile_number: str):
        otp_data = await self.collection.find_one({"mobile_number": mobile_number, "verified": False, "expires_at": {"$gt": datetime.utcnow()}})
        if otp_data:
            return OTP(**otp_data)
        return None

    async def verify_otp(self, mobile_number: str, otp: str):
        otp_obj = await self.get_otp(mobile_number)
        if otp_obj and otp_obj.otp == otp:
            await self.collection.update_one({"_id": otp_obj.id}, {"$set": {"verified": True}})
            return True
        return False

    async def delete_otp(self, mobile_number: str):
        await self.collection.delete_many({"mobile_number": mobile_number})