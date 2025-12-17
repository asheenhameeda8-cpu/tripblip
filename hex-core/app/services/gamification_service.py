"""Gamification service for hex-core."""
from typing import Dict, Any, List, Optional
from datetime import datetime, timedelta
from ..services.database_service import database_service
from ..services.cache_service import cache_service
from ..logging_config import get_logger

logger = get_logger("hex-core.gamification")


class GamificationService:
    """Service for points, badges, leaderboards, streaks, and achievements."""
    
    # Badge definitions
    BADGES = {
        "first_adventure": {"name": "First Steps", "points": 50, "description": "Complete your first adventure"},
        "social_butterfly": {"name": "Social Butterfly", "points": 100, "description": "Complete 5 adventures with friends"},
        "explorer": {"name": "Explorer", "points": 150, "description": "Complete 10 adventures"},
        "streak_master": {"name": "Streak Master", "points": 200, "description": "Maintain a 7-day streak"},
        "weather_warrior": {"name": "Weather Warrior", "points": 75, "description": "Complete an adventure in challenging weather"},
        "night_owl": {"name": "Night Owl", "points": 50, "description": "Complete 3 evening adventures"},
        "early_bird": {"name": "Early Bird", "points": 50, "description": "Complete 3 morning adventures"},
        "adventure_hero": {"name": "Adventure Hero", "points": 500, "description": "Complete 50 adventures"},
        "event_host": {"name": "Event Host", "points": 150, "description": "Host 5 events"},
        "community_builder": {"name": "Community Builder", "points": 200, "description": "Invite 10 friends"}
    }
    
    async def award_points(
        self,
        user_id: str,
        points: int,
        reason: str,
        adventure_id: Optional[str] = None
    ) -> Dict[str, Any]:
        """Award points to a user."""
        try:
            # Get user stats
            user_stats = await self.get_user_stats(user_id)
            
            # Update points
            new_total = user_stats.get('total_points', 0) + points
            user_stats['total_points'] = new_total
            
            # Add to history
            if 'point_history' not in user_stats:
                user_stats['point_history'] = []
            
            user_stats['point_history'].append({
                "points": points,
                "reason": reason,
                "adventure_id": adventure_id,
                "timestamp": datetime.utcnow().isoformat()
            })
            
            # Save to database
            await database_service.update_one(
                "user_stats",
                {"user_id": user_id},
                user_stats
            )
            
            # Check for level up
            new_level = self._calculate_level(new_total)
            if new_level > user_stats.get('level', 1):
                user_stats['level'] = new_level
                await database_service.update_one(
                    "user_stats",
                    {"user_id": user_id},
                    {"level": new_level}
                )
                logger.info("User leveled up", user_id=user_id, level=new_level)
            
            # Invalidate cache
            await cache_service.delete(f"user_stats:{user_id}")
            
            logger.info("Points awarded", user_id=user_id, points=points, reason=reason)
            return user_stats
            
        except Exception as e:
            logger.error("Failed to award points", error=str(e), user_id=user_id)
            raise
    
    async def check_and_award_badges(
        self,
        user_id: str,
        action: str,
        context: Optional[Dict[str, Any]] = None
    ) -> List[Dict[str, Any]]:
        """Check if user qualifies for badges and award them."""
        try:
            user_stats = await self.get_user_stats(user_id)
            earned_badges = user_stats.get('badges', [])
            new_badges = []
            
            # Check each badge
            for badge_id, badge_def in self.BADGES.items():
                if badge_id in earned_badges:
                    continue
                
                if self._check_badge_qualification(badge_id, user_stats, action, context):
                    # Award badge
                    earned_badges.append(badge_id)
                    new_badges.append({
                        "badge_id": badge_id,
                        "name": badge_def["name"],
                        "description": badge_def["description"],
                        "points": badge_def["points"]
                    })
                    
                    # Award badge points
                    await self.award_points(
                        user_id,
                        badge_def["points"],
                        f"Badge earned: {badge_def['name']}"
                    )
            
            if new_badges:
                # Update user stats
                await database_service.update_one(
                    "user_stats",
                    {"user_id": user_id},
                    {"badges": earned_badges}
                )
                await cache_service.delete(f"user_stats:{user_id}")
                logger.info("Badges awarded", user_id=user_id, badges=[b['badge_id'] for b in new_badges])
            
            return new_badges
            
        except Exception as e:
            logger.error("Failed to check badges", error=str(e), user_id=user_id)
            return []
    
    def _check_badge_qualification(
        self,
        badge_id: str,
        user_stats: Dict[str, Any],
        action: str,
        context: Optional[Dict[str, Any]]
    ) -> bool:
        """Check if user qualifies for a badge."""
        completed_adventures = user_stats.get('completed_adventures', 0)
        hosted_events = user_stats.get('hosted_events', 0)
        friends_count = user_stats.get('friends_count', 0)
        current_streak = user_stats.get('current_streak', 0)
        
        badge_checks = {
            "first_adventure": completed_adventures >= 1,
            "social_butterfly": user_stats.get('social_adventures', 0) >= 5,
            "explorer": completed_adventures >= 10,
            "streak_master": current_streak >= 7,
            "weather_warrior": context and context.get('challenging_weather', False),
            "night_owl": user_stats.get('evening_adventures', 0) >= 3,
            "early_bird": user_stats.get('morning_adventures', 0) >= 3,
            "adventure_hero": completed_adventures >= 50,
            "event_host": hosted_events >= 5,
            "community_builder": friends_count >= 10
        }
        
        return badge_checks.get(badge_id, False)
    
    async def update_streak(self, user_id: str) -> Dict[str, Any]:
        """Update user's adventure streak."""
        try:
            user_stats = await self.get_user_stats(user_id)
            last_adventure_date = user_stats.get('last_adventure_date')
            current_streak = user_stats.get('current_streak', 0)
            
            today = datetime.utcnow().date()
            
            if last_adventure_date:
                last_date = datetime.fromisoformat(last_adventure_date).date()
                days_diff = (today - last_date).days
                
                if days_diff == 1:
                    # Continue streak
                    current_streak += 1
                elif days_diff == 0:
                    # Same day, no change
                    pass
                else:
                    # Streak broken
                    current_streak = 1
            else:
                # First adventure
                current_streak = 1
            
            # Update stats
            await database_service.update_one(
                "user_stats",
                {"user_id": user_id},
                {
                    "current_streak": current_streak,
                    "last_adventure_date": today.isoformat(),
                    "longest_streak": max(current_streak, user_stats.get('longest_streak', 0))
                }
            )
            
            await cache_service.delete(f"user_stats:{user_id}")
            
            logger.info("Streak updated", user_id=user_id, streak=current_streak)
            return {"current_streak": current_streak}
            
        except Exception as e:
            logger.error("Failed to update streak", error=str(e), user_id=user_id)
            raise
    
    async def get_leaderboard(
        self,
        type: str = "points",
        limit: int = 100,
        time_range: Optional[str] = None
    ) -> List[Dict[str, Any]]:
        """Get leaderboard."""
        try:
            cache_key = f"leaderboard:{type}:{time_range or 'all'}"
            cached = await cache_service.get(cache_key)
            if cached:
                return cached[:limit]
            
            # Build query
            query = {}
            if time_range:
                start_date = self._get_time_range_start(time_range)
                query['last_adventure_date'] = {"$gte": start_date.isoformat()}
            
            # Get top users
            users = await database_service.find_many(
                "user_stats",
                query,
                limit=limit * 2  # Get more to sort
            )
            
            # Sort by type
            if type == "points":
                users.sort(key=lambda x: x.get('total_points', 0), reverse=True)
            elif type == "streak":
                users.sort(key=lambda x: x.get('current_streak', 0), reverse=True)
            elif type == "adventures":
                users.sort(key=lambda x: x.get('completed_adventures', 0), reverse=True)
            
            leaderboard = [
                {
                    "user_id": u.get('user_id'),
                    "rank": i + 1,
                    "points": u.get('total_points', 0),
                    "streak": u.get('current_streak', 0),
                    "adventures": u.get('completed_adventures', 0),
                    "badges": len(u.get('badges', []))
                }
                for i, u in enumerate(users[:limit])
            ]
            
            # Cache for 5 minutes
            await cache_service.set(cache_key, leaderboard, ttl=300)
            
            return leaderboard
            
        except Exception as e:
            logger.error("Failed to get leaderboard", error=str(e))
            return []
    
    async def get_user_stats(self, user_id: str) -> Dict[str, Any]:
        """Get user statistics."""
        try:
            # Check cache
            cached = await cache_service.get(f"user_stats:{user_id}")
            if cached:
                return cached
            
            # Get from database
            stats = await database_service.find_one("user_stats", {"user_id": user_id})
            
            if not stats:
                # Initialize stats
                stats = {
                    "user_id": user_id,
                    "total_points": 0,
                    "level": 1,
                    "completed_adventures": 0,
                    "current_streak": 0,
                    "longest_streak": 0,
                    "badges": [],
                    "achievements": [],
                    "point_history": []
                }
                await database_service.insert_one("user_stats", stats)
            
            # Cache for 1 minute
            await cache_service.set(f"user_stats:{user_id}", stats, ttl=60)
            
            return stats
            
        except Exception as e:
            logger.error("Failed to get user stats", error=str(e), user_id=user_id)
            return {}
    
    def _calculate_level(self, points: int) -> int:
        """Calculate user level based on points."""
        # Level formula: level = floor(sqrt(points / 100)) + 1
        import math
        return int(math.sqrt(points / 100)) + 1
    
    def _get_time_range_start(self, time_range: str) -> datetime:
        """Get start date for time range."""
        ranges = {
            "daily": timedelta(days=1),
            "weekly": timedelta(weeks=1),
            "monthly": timedelta(days=30),
            "yearly": timedelta(days=365)
        }
        delta = ranges.get(time_range, timedelta(days=30))
        return datetime.utcnow() - delta


# Global gamification service instance
gamification_service = GamificationService()

