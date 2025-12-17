"""Database service for hex-core."""
from motor.motor_asyncio import AsyncIOMotorClient
from bson import ObjectId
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
            # Build MongoDB URI with authentication if credentials are provided
            if settings.MONGO_USER and settings.MONGO_PASSWORD:
                mongo_uri = f"mongodb://{settings.MONGO_USER}:{settings.MONGO_PASSWORD}@{settings.MONGO_HOST}:{settings.MONGO_PORT}/{settings.MONGO_DB}?authSource=admin"
            else:
                mongo_uri = f"mongodb://{settings.MONGO_HOST}:{settings.MONGO_PORT}/{settings.MONGO_DB}"
            
            self.client = AsyncIOMotorClient(mongo_uri)
            self.db = self.client[settings.MONGO_DB]
            await self.client.admin.command('ping')
            self._connected = True
            logger.info("Connected to MongoDB", host=settings.MONGO_HOST, db=settings.MONGO_DB)
        except Exception as e:
            logger.error("Failed to connect to MongoDB", error=str(e), host=settings.MONGO_HOST)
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
    
    async def get_group_chat(self, group_chat_id: str) -> Optional[Dict[str, Any]]:
        """Get a group chat by ID."""
        try:
            # Convert string ID to ObjectId if needed
            if isinstance(group_chat_id, str):
                try:
                    group_chat_id = ObjectId(group_chat_id)
                except:
                    pass  # Keep as string if conversion fails
            return await self.find_one("groupchats", {"_id": group_chat_id})
        except Exception as e:
            logger.error("Error getting group chat", error=str(e))
            return None
    
    async def get_group_chat_messages(
        self,
        group_chat_id: str,
        limit: int = 10
    ) -> List[Dict[str, Any]]:
        """Get recent messages from a group chat."""
        if not self._connected:
            await self.connect()
        
        try:
            # Convert string ID to ObjectId if needed
            query_id = group_chat_id
            if isinstance(group_chat_id, str):
                try:
                    from bson import ObjectId
                    query_id = ObjectId(group_chat_id)
                except:
                    pass  # Keep as string if conversion fails
            
            group_chat = await self.find_one("groupchats", {"_id": query_id})
            if not group_chat or "messages" not in group_chat:
                return []
            
            messages = group_chat["messages"]
            # Return last N messages, sorted by timestamp
            sorted_messages = sorted(
                messages,
                key=lambda x: x.get("timestamp", x.get("_id", "")),
                reverse=True
            )
            return sorted_messages[:limit]
        except Exception as e:
            logger.error("Error getting group chat messages", error=str(e))
            return []
    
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

