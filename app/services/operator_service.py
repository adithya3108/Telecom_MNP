from app.repositories.operator_repository import OperatorRepository
from app.schemas.operator_schema import OperatorCreate
from app.models.operator_model import Operator

class OperatorService:
    def __init__(self):
        self.op_repo = OperatorRepository()

    async def create_operator(self, op_data: OperatorCreate):
        op = Operator(name=op_data.name, circle=op_data.circle)
        op_id = await self.op_repo.create_operator(op)
        return op_id

    async def get_all_operators(self):
        return await self.op_repo.get_all_operators()