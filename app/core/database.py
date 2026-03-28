from motor.motor_asyncio import AsyncIOMotorClient
from app.core.config import settings

client = None
database = None

try:
    client = AsyncIOMotorClient(settings.mongo_url, serverSelectionTimeoutMS=1000)
    # Don't block on connection verification
    database = client[settings.database_name]
except Exception as e:
    print(f"MongoDB connection warning: {e}")
    print("Will attempt to use mock database...")

# Fallback to mock if needed
if database is None:
    print("Using mock in-memory database for testing...")
    from app.core.mock_database import mock_db
    database = mock_db