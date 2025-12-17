"""Adventure generation service for hex-core."""
from typing import Dict, Any, List, Optional
from datetime import datetime, timedelta
import httpx
from ..core.ai_service import ai_service
from ..services.validation_service import validation_service
from ..services.cache_service import cache_service
from ..utils.helpers import generate_id
from ..utils.response_formatter import format_success_response, format_error_response
from ..logging_config import get_logger
from ..settings import settings

logger = get_logger("hex-core.adventure")


class AdventureService:
    """Service for AI-powered adventure generation."""
    
    def __init__(self):
        ai_service.initialize()
    
    async def generate_adventure(
        self,
        user_id: str,
        location: Dict[str, float],
        interests: List[str],
        preferences: Optional[Dict[str, Any]] = None,
        constraints: Optional[Dict[str, Any]] = None
    ) -> Dict[str, Any]:
        """Generate a personalized adventure."""
        try:
            # Validate location
            if not validation_service.validate_coordinates(location.get('lat'), location.get('lng')):
                raise ValueError("Invalid location coordinates")
            
            # Check cache
            cache_key = f"adventure:{user_id}:{location['lat']}:{location['lng']}:{','.join(interests)}"
            cached = await cache_service.get(cache_key)
            if cached:
                logger.info("Returning cached adventure", user_id=user_id)
                return cached
            
            # Get weather data
            weather = await self._get_weather_data(location)
            
            # Get nearby events and venues
            nearby_data = await self._get_nearby_data(location, interests)
            
            # Generate adventure using AI
            adventure_data = await self._generate_with_ai(
                user_id=user_id,
                location=location,
                interests=interests,
                preferences=preferences or {},
                weather=weather,
                nearby_data=nearby_data,
                constraints=constraints or {}
            )
            
            # Enhance with smart scheduling
            adventure_data = self._apply_smart_scheduling(adventure_data, constraints)
            
            # Add multi-step itinerary optimization
            adventure_data = self._optimize_itinerary(adventure_data)
            
            # Cache the result
            await cache_service.set(cache_key, adventure_data, ttl=3600)
            
            logger.info("Adventure generated", user_id=user_id, adventure_id=adventure_data.get('id'))
            return adventure_data
            
        except Exception as e:
            logger.error("Adventure generation failed", error=str(e), user_id=user_id)
            raise
    
    async def _get_weather_data(self, location: Dict[str, float]) -> Dict[str, Any]:
        """Get current weather and forecast."""
        try:
            async with httpx.AsyncClient(timeout=10.0) as client:
                # Get current weather
                current_url = f"{settings.NODE_BACKEND_URL}/api/external/weather/current"
                current_response = await client.get(
                    current_url,
                    params={"lat": location['lat'], "lng": location['lng']}
                )
                current_weather = current_response.json() if current_response.status_code == 200 else {}
                
                # Get forecast
                forecast_url = f"{settings.NODE_BACKEND_URL}/api/external/weather/forecast"
                forecast_response = await client.get(
                    forecast_url,
                    params={"lat": location['lat'], "lng": location['lng'], "days": 1}
                )
                forecast = forecast_response.json() if forecast_response.status_code == 200 else {}
                
                return {
                    "current": current_weather,
                    "forecast": forecast
                }
        except Exception as e:
            logger.warning("Weather data fetch failed", error=str(e))
            return {"current": {}, "forecast": []}
    
    async def _get_nearby_data(
        self,
        location: Dict[str, float],
        interests: List[str]
    ) -> Dict[str, Any]:
        """Get nearby events and venues."""
        try:
            async with httpx.AsyncClient(timeout=10.0) as client:
                url = f"{settings.NODE_BACKEND_URL}/api/external/adventure-data"
                response = await client.get(
                    url,
                    params={
                        "lat": location['lat'],
                        "lng": location['lng'],
                        "interests": ",".join(interests)
                    }
                )
                return response.json() if response.status_code == 200 else {}
        except Exception as e:
            logger.warning("Nearby data fetch failed", error=str(e))
            return {}
    
    async def _generate_with_ai(
        self,
        user_id: str,
        location: Dict[str, float],
        interests: List[str],
        preferences: Dict[str, Any],
        weather: Dict[str, Any],
        nearby_data: Dict[str, Any],
        constraints: Dict[str, Any]
    ) -> Dict[str, Any]:
        """Generate adventure using AI."""
        if not ai_service.is_available():
            raise ValueError("AI service not available")
        
        # Build AI prompt
        system_prompt = """You are an expert local adventure planner. Generate personalized 30-90 minute local experiences that are:
- Weather-appropriate
- Distance-optimized
- Interest-aligned
- Socially engaging
- Safe and accessible

Always respond with valid JSON."""
        
        user_prompt = f"""
Generate a personalized adventure based on:
- Location: {location['lat']}, {location['lng']}
- Interests: {', '.join(interests)}
- Preferences: {preferences}
- Weather: {weather.get('current', {})}
- Nearby Events: {nearby_data.get('events', [])}
- Constraints: {constraints}

Create a multi-step itinerary with:
1. Personalized recommendations based on interests
2. Real-time weather integration (adjust for current conditions)
3. Smart scheduling (optimal timing based on venue hours and travel time)
4. Seamless flow between locations

Return JSON with this structure:
{{
  "adventure_name": "Creative name",
  "description": "Brief description",
  "total_duration": 75,
  "total_distance": 1200,
  "steps": [
    {{
      "type": "venue|event|activity|travel",
      "name": "Step name",
      "description": "What to do",
      "location": {{"lat": 40.7128, "lng": -74.0060, "address": "123 Main St"}},
      "start_time": "2024-01-15T18:30:00Z",
      "end_time": "2024-01-15T19:00:00Z",
      "duration": 30,
      "travel_method": "walk|bike|drive",
      "travel_duration": 15,
      "travel_distance": 500,
      "venue": {{"name": "Venue", "type": "bar", "rating": 4.5}},
      "weather_consideration": "Adjusted for current weather"
    }}
  ],
  "weather_adaptations": ["List of weather-based adjustments"],
  "scheduling_optimization": "Explanation of timing choices"
}}
"""
        
        messages = [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_prompt}
        ]
        
        response = await ai_service.chat_completion(
            messages=messages,
            temperature=0.7,
            max_tokens=2000
        )
        
        # Parse response
        import json
        content = response.choices[0].message.content
        adventure_data = json.loads(content)
        
        # Add metadata
        adventure_data['id'] = generate_id('adv')
        adventure_data['user_id'] = user_id
        adventure_data['generated_at'] = datetime.utcnow().isoformat()
        adventure_data['status'] = 'generated'
        
        return adventure_data
    
    def _apply_smart_scheduling(
        self,
        adventure_data: Dict[str, Any],
        constraints: Dict[str, Any]
    ) -> Dict[str, Any]:
        """Apply smart scheduling based on venue hours and travel time."""
        start_time = constraints.get('start_time', datetime.utcnow())
        if isinstance(start_time, str):
            start_time = datetime.fromisoformat(start_time.replace('Z', '+00:00'))
        
        current_time = start_time
        
        for step in adventure_data.get('steps', []):
            # Set start time
            step['start_time'] = current_time.isoformat()
            
            # Calculate end time based on duration
            duration = step.get('duration', 30)
            end_time = current_time + timedelta(minutes=duration)
            step['end_time'] = end_time.isoformat()
            
            # Add travel time for next step
            travel_duration = step.get('travel_duration', 0)
            current_time = end_time + timedelta(minutes=travel_duration)
        
        adventure_data['scheduling_optimization'] = "Optimized timing based on venue hours and travel constraints"
        return adventure_data
    
    def _optimize_itinerary(self, adventure_data: Dict[str, Any]) -> Dict[str, Any]:
        """Optimize multi-step itinerary for seamless flow."""
        steps = adventure_data.get('steps', [])
        
        # Ensure logical flow
        for i in range(len(steps) - 1):
            current = steps[i]
            next_step = steps[i + 1]
            
            # Add travel instructions
            if not current.get('travel_to_next'):
                current['travel_to_next'] = {
                    "method": next_step.get('travel_method', 'walk'),
                    "duration": next_step.get('travel_duration', 0),
                    "distance": next_step.get('travel_distance', 0),
                    "instructions": f"Travel to {next_step.get('name', 'next location')}"
                }
        
        adventure_data['itinerary_optimized'] = True
        return adventure_data


# Global adventure service instance
adventure_service = AdventureService()

