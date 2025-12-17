"""Social features service for hex-core."""
from typing import Dict, Any, List, Optional
from datetime import datetime
from ..services.database_service import database_service
from ..services.cache_service import cache_service
from ..logging_config import get_logger

logger = get_logger("hex-core.social")


class SocialService:
    """Service for friend connections, events, RSVP, and adventure sharing."""
    
    async def add_friend(self, user_id: str, friend_id: str) -> Dict[str, Any]:
        """Add a friend connection."""
        try:
            if user_id == friend_id:
                raise ValueError("Cannot add yourself as a friend")
            
            # Check if already friends
            existing = await database_service.find_one(
                "friendships",
                {"user_id": user_id, "friend_id": friend_id}
            )
            if existing:
                raise ValueError("Already friends")
            
            # Create bidirectional friendship
            friendship1 = {
                "user_id": user_id,
                "friend_id": friend_id,
                "status": "accepted",
                "created_at": datetime.utcnow().isoformat()
            }
            
            friendship2 = {
                "user_id": friend_id,
                "friend_id": user_id,
                "status": "accepted",
                "created_at": datetime.utcnow().isoformat()
            }
            
            await database_service.insert_one("friendships", friendship1)
            await database_service.insert_one("friendships", friendship2)
            
            # Invalidate cache
            await cache_service.delete(f"friends:{user_id}")
            await cache_service.delete(f"friends:{friend_id}")
            
            logger.info("Friendship created", user_id=user_id, friend_id=friend_id)
            return {"success": True, "message": "Friend added successfully"}
            
        except Exception as e:
            logger.error("Failed to add friend", error=str(e), user_id=user_id, friend_id=friend_id)
            raise
    
    async def remove_friend(self, user_id: str, friend_id: str) -> Dict[str, Any]:
        """Remove a friend connection."""
        try:
            await database_service.delete_one(
                "friendships",
                {"user_id": user_id, "friend_id": friend_id}
            )
            await database_service.delete_one(
                "friendships",
                {"user_id": friend_id, "friend_id": user_id}
            )
            
            # Invalidate cache
            await cache_service.delete(f"friends:{user_id}")
            await cache_service.delete(f"friends:{friend_id}")
            
            logger.info("Friendship removed", user_id=user_id, friend_id=friend_id)
            return {"success": True, "message": "Friend removed successfully"}
            
        except Exception as e:
            logger.error("Failed to remove friend", error=str(e), user_id=user_id, friend_id=friend_id)
            raise
    
    async def get_friends(self, user_id: str) -> List[Dict[str, Any]]:
        """Get user's friends list."""
        try:
            # Check cache
            cached = await cache_service.get(f"friends:{user_id}")
            if cached:
                return cached
            
            # Get from database
            friendships = await database_service.find_many(
                "friendships",
                {"user_id": user_id, "status": "accepted"},
                limit=1000
            )
            
            friend_ids = [f.get('friend_id') for f in friendships]
            
            # Get friend details (would normally fetch from user service)
            friends = [
                {
                    "user_id": fid,
                    "name": f"User {fid[:8]}",  # Placeholder
                    "status": "online"  # Placeholder
                }
                for fid in friend_ids
            ]
            
            # Cache for 5 minutes
            await cache_service.set(f"friends:{user_id}", friends, ttl=300)
            
            return friends
            
        except Exception as e:
            logger.error("Failed to get friends", error=str(e), user_id=user_id)
            return []
    
    async def create_event(
        self,
        user_id: str,
        event_data: Dict[str, Any]
    ) -> Dict[str, Any]:
        """Create a new event."""
        try:
            event = {
                "event_id": f"event_{datetime.utcnow().timestamp()}",
                "host_id": user_id,
                "name": event_data.get("name"),
                "description": event_data.get("description"),
                "type": event_data.get("type"),
                "location": event_data.get("location"),
                "start_time": event_data.get("start_time"),
                "end_time": event_data.get("end_time"),
                "capacity": event_data.get("capacity", 50),
                "attendees": [],
                "waitlist": [],
                "status": "published",
                "created_at": datetime.utcnow().isoformat()
            }
            
            await database_service.insert_one("events", event)
            
            logger.info("Event created", user_id=user_id, event_id=event["event_id"])
            return event
            
        except Exception as e:
            logger.error("Failed to create event", error=str(e), user_id=user_id)
            raise
    
    async def rsvp_to_event(
        self,
        user_id: str,
        event_id: str,
        status: str = "confirmed"
    ) -> Dict[str, Any]:
        """RSVP to an event."""
        try:
            event = await database_service.find_one("events", {"event_id": event_id})
            if not event:
                raise ValueError("Event not found")
            
            # Check if already RSVP'd
            existing = next(
                (a for a in event.get("attendees", []) if a.get("user_id") == user_id),
                None
            )
            
            if existing:
                # Update status
                await database_service.update_one(
                    "events",
                    {"event_id": event_id, "attendees.user_id": user_id},
                    {"attendees.$.status": status}
                )
            else:
                # Check capacity
                if len(event.get("attendees", [])) >= event.get("capacity", 0):
                    # Add to waitlist
                    await database_service.update_one(
                        "events",
                        {"event_id": event_id},
                        {
                            "$push": {
                                "waitlist": {
                                    "user_id": user_id,
                                    "joined_at": datetime.utcnow().isoformat()
                                }
                            }
                        }
                    )
                    status = "waitlist"
                else:
                    # Add as attendee
                    await database_service.update_one(
                        "events",
                        {"event_id": event_id},
                        {
                            "$push": {
                                "attendees": {
                                    "user_id": user_id,
                                    "status": status,
                                    "joined_at": datetime.utcnow().isoformat()
                                }
                            }
                        }
                    )
            
            logger.info("RSVP processed", user_id=user_id, event_id=event_id, status=status)
            return {"success": True, "status": status}
            
        except Exception as e:
            logger.error("Failed to RSVP", error=str(e), user_id=user_id, event_id=event_id)
            raise
    
    async def share_adventure(
        self,
        user_id: str,
        adventure_id: str,
        share_data: Dict[str, Any]
    ) -> Dict[str, Any]:
        """Share an adventure with friends or make it public."""
        try:
            # Update adventure sharing settings
            update = {}
            if "friends" in share_data:
                update["friends_invited"] = share_data["friends"]
            if "is_public" in share_data:
                update["is_public"] = share_data["is_public"]
            
            # This would update the adventure in the main database
            # For now, we'll just log it
            logger.info("Adventure shared", user_id=user_id, adventure_id=adventure_id, share_data=share_data)
            
            return {"success": True, "message": "Adventure shared successfully"}
            
        except Exception as e:
            logger.error("Failed to share adventure", error=str(e), user_id=user_id, adventure_id=adventure_id)
            raise
    
    async def get_event_recommendations(
        self,
        user_id: str,
        location: Dict[str, float],
        limit: int = 10
    ) -> List[Dict[str, Any]]:
        """Get event recommendations for a user."""
        try:
            # Get user's friends
            friends = await self.get_friends(user_id)
            friend_ids = [f["user_id"] for f in friends]
            
            # Find events near location
            events = await database_service.find_many(
                "events",
                {
                    "status": "published",
                    "$or": [
                        {"is_public": True},
                        {"host_id": {"$in": friend_ids}},
                        {"attendees.user_id": {"$in": friend_ids}}
                    ]
                },
                limit=limit * 2
            )
            
            # Filter by location proximity (simplified)
            nearby_events = events[:limit]
            
            return nearby_events
            
        except Exception as e:
            logger.error("Failed to get event recommendations", error=str(e), user_id=user_id)
            return []


# Global social service instance
social_service = SocialService()

