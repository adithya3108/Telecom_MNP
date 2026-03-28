from app.core.database import database
from app.models.operator_model import Operator
from bson import ObjectId

class OperatorRepository:
    def __init__(self):
        self.collection = database.operators

    async def create_operator(self, operator: Operator):
        result = await self.collection.insert_one(operator.dict(by_alias=True))
        return str(result.inserted_id)

    async def get_all_operators(self):
        operators = []
        async for op in self.collection.find():
            operators.append(Operator(**op))
        return operators

    async def get_operator_by_id(self, op_id: str):
        op_data = await self.collection.find_one({"_id": ObjectId(op_id)})
        if op_data:
            return Operator(**op_data)
        return None