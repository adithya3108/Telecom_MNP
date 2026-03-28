from pydantic import BaseModel
from typing import Optional

class UserCreate(BaseModel):
    name: str
    mobile_number: str
    password: str
    role: str = "customer"

class UserLogin(BaseModel):
    mobile_number: str
    password: str

class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    mobile_number: Optional[str] = None
    role: Optional[str] = None