from app.core.database import database
from app.models.user_model import User
from bson import ObjectId

class UserRepository:
    def __init__(self):
        self.collection = database.users

    async def create_user(self, user: User):
        result = await self.collection.insert_one(user.dict(by_alias=True))
        return str(result.inserted_id)

    async def get_user_by_mobile(self, mobile_number: str):
        user_data = await self.collection.find_one({"mobile_number": mobile_number})
        if user_data:
            return User(**user_data)
        return None

    async def get_user_by_id(self, user_id: str):
        user_data = await self.collection.find_one({"_id": ObjectId(user_id)})
        if user_data:
            return User(**user_data)
        return None