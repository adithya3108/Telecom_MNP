from app.core.database import database
from app.models.port_request_model import PortRequest
from bson import ObjectId

class PortRepository:
    def __init__(self):
        self.collection = database.port_requests

    async def create_port_request(self, request: PortRequest):
        result = await self.collection.insert_one(request.dict(by_alias=True))
        return str(result.inserted_id)

    async def get_requests_by_user(self, user_id: str):
        requests = []
        async for req in self.collection.find({"user_id": ObjectId(user_id)}):
            requests.append(PortRequest(**req))
        return requests

    async def get_all_requests(self):
        requests = []
        async for req in self.collection.find():
            requests.append(PortRequest(**req))
        return requests

    async def get_request_by_id(self, req_id: str):
        req_data = await self.collection.find_one({"_id": ObjectId(req_id)})
        if req_data:
            return PortRequest(**req_data)
        return None

    async def update_request_status(self, req_id: str, status: str):
        await self.collection.update_one({"_id": ObjectId(req_id)}, {"$set": {"status": status}})