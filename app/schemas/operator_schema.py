from pydantic import BaseModel
from typing import Optional

class OperatorCreate(BaseModel):
    name: str
    circle: str

class OperatorResponse(BaseModel):
    id: str
    name: str
    circle: str