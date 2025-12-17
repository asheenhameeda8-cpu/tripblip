"""Database service for hex-core."""
from motor.motor_asyncio import AsyncIOMotorClient
from typing import Optional, Dict, Any, List
from ..settings import settings
from ..logging_config import get_logger

logger = get_logger("hex-core.database")


class DatabaseService:
    """MongoDB database service with async operations."""
    
    def __init__(self):
        self.client: Optional[AsyncIOMotorClient] = None
        self.db = None
        self._connected = False
    
    async def connect(self):
        """Connect to MongoDB."""
        if self._connected:
            return
        
        try:
            mongo_uri = f"mongodb://{settings.MONGO_HOST}:{settings.MONGO_PORT}"
            self.client = AsyncIOMotorClient(mongo_uri)
            self.db = self.client[settings.MONGO_DB]
            await self.client.admin.command('ping')
            self._connected = True
            logger.info("Connected to MongoDB")
        except Exception as e:
            logger.error("Failed to connect to MongoDB", error=str(e))
            self._connected = False
    
    async def disconnect(self):
        """Disconnect from MongoDB."""
        if self.client:
            self.client.close()
            self._connected = False
            logger.info("Disconnected from MongoDB")
    
    async def find_one(self, collection: str, query: Dict[str, Any]) -> Optional[Dict[str, Any]]:
        """Find one document in collection."""
        if not self._connected:
            await self.connect()
        
        try:
            return await self.db[collection].find_one(query)
        except Exception as e:
            logger.error("Database find_one error", collection=collection, error=str(e))
            return None
    
    async def find_many(self, collection: str, query: Dict[str, Any], limit: int = 100) -> List[Dict[str, Any]]:
        """Find many documents in collection."""
        if not self._connected:
            await self.connect()
        
        try:
            cursor = self.db[collection].find(query).limit(limit)
            return await cursor.to_list(length=limit)
        except Exception as e:
            logger.error("Database find_many error", collection=collection, error=str(e))
            return []
    
    async def insert_one(self, collection: str, document: Dict[str, Any]) -> Optional[str]:
        """Insert one document into collection."""
        if not self._connected:
            await self.connect()
        
        try:
            result = await self.db[collection].insert_one(document)
            return str(result.inserted_id)
        except Exception as e:
            logger.error("Database insert_one error", collection=collection, error=str(e))
            return None
    
    async def update_one(self, collection: str, query: Dict[str, Any], update: Dict[str, Any]) -> bool:
        """Update one document in collection."""
        if not self._connected:
            await self.connect()
        
        try:
            result = await self.db[collection].update_one(query, {"$set": update})
            return result.modified_count > 0
        except Exception as e:
            logger.error("Database update_one error", collection=collection, error=str(e))
            return False
    
    async def delete_one(self, collection: str, query: Dict[str, Any]) -> bool:
        """Delete one document from collection."""
        if not self._connected:
            await self.connect()
        
        try:
            result = await self.db[collection].delete_one(query)
            return result.deleted_count > 0
        except Exception as e:
            logger.error("Database delete_one error", collection=collection, error=str(e))
            return False


# Global database instance
database_service = DatabaseService()

