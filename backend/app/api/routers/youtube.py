from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
import os
import html
import logging
import httpx
from typing import List, Optional
import isodate
from app.core.config import settings

logger = logging.getLogger("creatorpath.youtube")
router = APIRouter()

class YouTubeSearchRequest(BaseModel):
    niche: Optional[str] = None
    interests: Optional[List[str]] = []
    skills: Optional[List[str]] = []
    audience: Optional[List[str]] = []
    platform: Optional[List[str]] = []
    content_type: Optional[List[str]] = []
    goal: Optional[List[str]] = []
    current_topic: Optional[str] = None
    learning_level: Optional[str] = None
    video_type: Optional[str] = None

class YouTubeVideo(BaseModel):
    id: str
    title: str
    channelTitle: str
    thumbnailUrl: str
    description: str
    duration: str
    publishedAt: str
    relevanceReason: str
    level: Optional[str] = "Beginner"
    category: Optional[str] = "Learn My Niche"

def build_search_query(req: YouTubeSearchRequest) -> str:
    query_parts = []
    
    if req.current_topic:
        query_parts.append(req.current_topic.strip())
    
    if req.niche and req.niche.strip():
        query_parts.append(req.niche.strip())
    elif req.interests and len(req.interests) > 0 and req.interests[0]:
        query_parts.append(req.interests[0].strip())

    if req.video_type == "content_creation":
        query_parts.append("content creation video editing")
    elif req.video_type == "youtube_growth":
        query_parts.append("grow youtube channel audience")
    elif req.video_type == "niche":
        query_parts.append("complete tutorial")

    if req.learning_level and req.learning_level.lower() != "all" and req.learning_level.lower() != "all levels":
        query_parts.append(f"for {req.learning_level.lower()}s")
    else:
        query_parts.append("for beginners")
        
    return " ".join(query_parts)

def get_relevance_reason(req: YouTubeSearchRequest) -> str:
    if req.current_topic:
        return f"Recommended because you're learning {req.current_topic}."
    
    if req.niche:
        return f"Recommended because it matches your {req.niche} niche."
    
    if req.platform and len(req.platform) > 0 and req.platform[0]:
        return f"Recommended because it helps you grow on {req.platform[0]}."
        
    return "Recommended for your creator journey."

def parse_iso_duration(iso_duration: str) -> str:
    try:
        dur = isodate.parse_duration(iso_duration)
        total_seconds = int(dur.total_seconds())
        minutes = total_seconds // 60
        seconds = total_seconds % 60
        
        if minutes >= 60:
            hours = minutes // 60
            minutes = minutes % 60
            return f"{hours}:{minutes:02d}:{seconds:02d}"
        return f"{minutes}:{seconds:02d}"
    except Exception:
        return "10:00"

def _handle_youtube_http_error(resp: httpx.Response):
    """Parses Google API error response and raises an informative HTTPException."""
    try:
        error_obj = resp.json().get("error", {})
        message = error_obj.get("message", "")
        errors = error_obj.get("errors", [])
        reasons = [e.get("reason", "") for e in errors if isinstance(e, dict)]
        
        logger.error(f"YouTube Data API error ({resp.status_code}): {message} | Reasons: {reasons}")
        
        if "quotaExceeded" in reasons or "dailyLimitExceeded" in reasons or "quota" in message.lower():
            raise HTTPException(
                status_code=429,
                detail="YouTube API daily quota exceeded. Please try again tomorrow or update your API key."
            )
        if "keyInvalid" in reasons or "badRequest" in reasons and "API key" in message:
            raise HTTPException(
                status_code=500,
                detail="Configured YouTube API key is invalid. Please check your backend YOUTUBE_API_KEY."
            )
        raise HTTPException(
            status_code=resp.status_code,
            detail=f"YouTube API error: {message or 'Service returned error'}"
        )
    except HTTPException:
        raise
    except Exception:
        logger.error(f"YouTube Data API error ({resp.status_code}): {resp.text}")
        raise HTTPException(
            status_code=502,
            detail=f"YouTube API returned error status {resp.status_code}."
        )

@router.post("/recommendations", response_model=List[YouTubeVideo])
async def get_youtube_recommendations(req: YouTubeSearchRequest):
    api_key = settings.YOUTUBE_API_KEY
    
    if not api_key:
        logger.warning("YouTube API request rejected: YOUTUBE_API_KEY is not configured in backend environment")
        raise HTTPException(
            status_code=503,
            detail="Personalized YouTube recommendations require a configured YouTube API key."
        )
        
    query = build_search_query(req)
    logger.info(f"Generating YouTube recommendations for query: '{query}'")
    
    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            # Step 1: Search for candidate videos
            search_url = "https://www.googleapis.com/youtube/v3/search"
            search_params = {
                "part": "snippet",
                "q": query,
                "type": "video",
                "maxResults": 15,
                "relevanceLanguage": "en",
                "key": api_key
            }
            search_resp = await client.get(search_url, params=search_params)
            if search_resp.is_error:
                _handle_youtube_http_error(search_resp)
                
            search_data = search_resp.json()
            
            video_ids = []
            for item in search_data.get("items", []):
                vid = item.get("id", {}).get("videoId")
                if vid:
                    video_ids.append(vid)
                    
            if not video_ids:
                logger.info(f"No video IDs returned for query: '{query}'")
                return []
                
            # Step 2: Validate video availability and get duration
            videos_url = "https://www.googleapis.com/youtube/v3/videos"
            videos_params = {
                "part": "snippet,contentDetails,status",
                "id": ",".join(video_ids),
                "key": api_key
            }
            
            videos_resp = await client.get(videos_url, params=videos_params)
            if videos_resp.is_error:
                _handle_youtube_http_error(videos_resp)
                
            videos_data = videos_resp.json()
            
            valid_videos = []
            for item in videos_data.get("items", []):
                status = item.get("status", {})
                
                # Check availability: must be public and embeddable
                if status.get("privacyStatus") != "public":
                    continue
                if not status.get("embeddable", True):
                    continue
                    
                snippet = item.get("snippet", {})
                content_details = item.get("contentDetails", {})
                
                # Parse duration
                iso_duration = content_details.get("duration", "PT10M")
                formatted_duration = parse_iso_duration(iso_duration)
                
                vid_id = item.get("id", "")
                title = html.unescape(snippet.get("title", ""))
                channel = html.unescape(snippet.get("channelTitle", ""))
                published_at = snippet.get("publishedAt", "")
                
                # Get best thumbnail available
                thumbs = snippet.get("thumbnails", {})
                thumbnail_url = (
                    thumbs.get("medium", {}).get("url")
                    or thumbs.get("high", {}).get("url")
                    or thumbs.get("default", {}).get("url")
                    or f"https://i.ytimg.com/vi/{vid_id}/mqdefault.jpg"
                )
                
                # Log safely for Windows console (escaped ASCII)
                safe_title = title.encode('ascii', 'replace').decode('ascii')
                logger.debug(f"[YouTube Video] id={vid_id}, title={safe_title}")
                
                video_lvl = req.learning_level if (req.learning_level and req.learning_level.lower() != "all" and req.learning_level.lower() != "all levels") else "Beginner"
                video_cat = "Content Creation" if req.video_type == "content_creation" else ("YouTube Growth" if req.video_type == "youtube_growth" else "Learn My Niche")

                valid_videos.append(YouTubeVideo(
                    id=vid_id,
                    title=title,
                    channelTitle=channel,
                    thumbnailUrl=thumbnail_url,
                    description=snippet.get("description", ""),
                    duration=formatted_duration,
                    publishedAt=published_at,
                    relevanceReason=get_relevance_reason(req),
                    level=video_lvl,
                    category=video_cat
                ))
            
            logger.info(f"Successfully processed {len(valid_videos)} valid videos for query: '{query}'")
            return valid_videos[:12]
            
    except HTTPException:
        raise
    except httpx.TimeoutException:
        logger.error(f"Timeout while calling YouTube API for query: '{query}'")
        raise HTTPException(
            status_code=504,
            detail="Request to YouTube API timed out. Please try again."
        )
    except httpx.RequestError as exc:
        logger.error(f"Network error calling YouTube API: {exc}")
        raise HTTPException(
            status_code=502,
            detail="Unable to reach YouTube service. Please verify network connectivity."
        )
    except Exception as e:
        logger.error(f"Unexpected error in YouTube recommendations: {e}", exc_info=True)
        raise HTTPException(
            status_code=500,
            detail="An unexpected error occurred while fetching video recommendations."
        )

@router.get("/recommendations", response_model=List[YouTubeVideo])
async def get_youtube_recommendations_get(
    niche: Optional[str] = None,
    current_topic: Optional[str] = None,
    platform: Optional[str] = None
):
    """GET variant of recommendations endpoint for convenient testing via browser / docs."""
    req = YouTubeSearchRequest(
        niche=niche,
        current_topic=current_topic,
        platform=[platform] if platform else []
    )
    return await get_youtube_recommendations(req)
