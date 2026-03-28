from fastapi import APIRouter
from app.services.otp_service import OTPService
from app.schemas.otp_schema import OTPSend, OTPVerify

router = APIRouter()
otp_service = OTPService()

@router.post("/send")
async def send_otp(otp_req: OTPSend):
    otp = await otp_service.send_otp(otp_req.mobile_number)
    return {"message": "OTP sent", "otp": otp}  # Remove otp in production

@router.post("/verify")
async def verify_otp(otp_req: OTPVerify):
    if await otp_service.verify_otp(otp_req.mobile_number, otp_req.otp):
        return {"message": "Verified"}
    return {"message": "Invalid OTP"}