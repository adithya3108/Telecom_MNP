from pydantic import BaseModel
from typing import Optional
from datetime import datetime

class PortRequestCreate(BaseModel):
    mobile_number: str
    current_operator: str
    target_operator: str

class PortRequestResponse(BaseModel):
    id: str
    user_id: str
    mobile_number: str
    current_operator: str
    target_operator: str
    status: str
    created_at: datetime