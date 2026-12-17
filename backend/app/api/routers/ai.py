from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional, List
import logging
import httpx
from app.core.config import settings

logger = logging.getLogger("creatorpath.ai")
router = APIRouter()

class AskTeacherRequest(BaseModel):
    question: str
    niche: Optional[str] = "Artificial Intelligence"
    current_lesson: Optional[str] = None
    learning_level: Optional[str] = "Beginner"

class TeacherResponse(BaseModel):
    answer: str
    suggested_followups: List[str] = []

def generate_contextual_teacher_answer(req: AskTeacherRequest) -> TeacherResponse:
    q = req.question.strip().lower()
    niche = req.niche or "Artificial Intelligence"
    lesson = req.current_lesson or "Introduction to Content Creation"
    level = req.learning_level or "Beginner"

    # Common question pattern matches
    if "machine learning" in q or "what is ai" in q or "explain" in q:
        answer = (
            f"**Here is a simple way to explain {niche} to beginners:**\n\n"
            f"Imagine teaching a child to recognize fruits by showing thousands of pictures of apples and oranges rather than writing a million rules. That is how machine learning works!\n\n"
            f"**Creator Takeaway for your videos:**\n"
            f"• Use everyday analogies (recipes, training pets, driving maps) rather than dense mathematical jargon.\n"
            f"• Visualise concepts with side-by-side diagrams or quick screen recordings.\n"
            f"• In your script for *{lesson}*, start with the 'why this matters to you' hook before breaking down technical details."
        )
        followups = [
            f"How do I script a 60-second Short explaining this?",
            f"What visual tools can I use to demonstrate {niche}?",
            f"What are 3 beginner pitfalls to warn viewers about?"
        ]
        return TeacherResponse(answer=answer, suggested_followups=followups)

    elif "video idea" in q or "ideas" in q or "topics" in q:
        answer = (
            f"**Top 4 High-Potential Video Ideas for {niche}:**\n\n"
            f"1. **The 'Zero to Hero' Guide:** *How I would learn {niche} in 2026 if I started today.*\n"
            f"2. **Top 5 Free Tools:** *The only 5 tools you need for {niche} (Beginner Friendly).*\n"
            f"3. **Mistakes to Avoid:** *3 big mistakes every beginner makes in {niche}.*\n"
            f"4. **Hands-on Project:** *Build your first project in 15 minutes step-by-step.*\n\n"
            f"**Teacher Tip:** Pick the topic you feel most confident explaining simply. Authenticity beats complexity every time!"
        )
        followups = [
            f"Help me write the opening hook for Idea #1.",
            f"What thumbnail design works best for tutorial videos?",
            f"How long should a beginner tutorial be?"
        ]
        return TeacherResponse(answer=answer, suggested_followups=followups)

    elif "script" in q or "hook" in q or "structure" in q:
        answer = (
            f"**The Proven 4-Part Video Script Formula for {niche}:**\n\n"
            f"1. **The 3-Second Hook:** State the transformation immediately. *\"Stop struggling with {niche}—in the next 10 minutes, you will build your first project.\"*\n"
            f"2. **The Stakes:** Briefly explain why most tutorials fail or overcomplicate it.\n"
            f"3. **Step-by-Step Delivery:** Break down the lesson into 3 clear chunks (Rule of 3).\n"
            f"4. **Actionable Call-to-Action:** Direct them to your next video or ask a specific question in the comments.\n\n"
            f"**Pro Tip for '{lesson}':** Keep your intro under 20 seconds before starting step one."
        )
        followups = [
            "Give me 3 alternative opening hooks.",
            "How do I write an outro that boosts retention?",
            "How do I keep viewers engaged during the middle section?"
        ]
        return TeacherResponse(answer=answer, suggested_followups=followups)

    elif "tools" in q or "software" in q or "gear" in q:
        answer = (
            f"**Essential Creator Toolkit for {niche}:**\n\n"
            f"• **Screen Recording & Audio:** OBS Studio (Free, open-source) or CapCut Desktop for clean, fast screen captures.\n"
            f"• **Audio Cleanup:** Audacity or Adobe Podcast AI (free online audio enhancer).\n"
            f"• **Visuals & Thumbnails:** Canva or Figma for bold, legible typography and high-contrast thumbnails.\n"
            f"• **Scripting & Research:** Notion or Google Docs for modular outline scripting.\n\n"
            f"You do not need expensive equipment to start—clear audio and good lighting matter 10x more than an expensive 4K camera."
        )
        followups = [
            "What mic settings should I use in OBS?",
            "How do I create a thumbnail that gets clicked?",
            "What free editing software is best for beginners?"
        ]
        return TeacherResponse(answer=answer, suggested_followups=followups)

    # General / fallback response tailored to niche & lesson
    answer = (
        f"**AI Teacher Insights for {niche}:**\n\n"
        f"Regarding your question *\"{req.question}\"* in the context of your current lesson *{lesson}*:\n\n"
        f"As a {level.lower()} creator, the most important goal is making knowledge accessible. "
        f"Viewers do not come to YouTube looking for textbooks; they come looking for mentors who can guide them through the confusion.\n\n"
        f"**Next Action Steps:**\n"
        f"• Break your thought into a clear problem-and-solution statement.\n"
        f"• Test this concept in a 30-second practice clip before filming your full lesson.\n"
        f"• Check the recommended YouTube videos in this module to see how top creators format this discussion."
    )
    followups = [
        f"Give me 3 video ideas based on this.",
        f"How can I practice explaining this on video?",
        f"What should I cover in the next lesson?"
    ]
    return TeacherResponse(answer=answer, suggested_followups=followups)

@router.post("/ask-teacher", response_model=TeacherResponse)
async def ask_ai_teacher(req: AskTeacherRequest):
    if not req.question or not req.question.strip():
        raise HTTPException(status_code=400, detail="Question cannot be empty.")

    # If Gemini API key is configured, attempt live Gemini model call
    if settings.GEMINI_API_KEY:
        try:
            async with httpx.AsyncClient(timeout=10.0) as client:
                prompt = (
                    f"You are the CreatorPath AI Teacher, a friendly, encouraging mentor helping beginner creators "
                    f"learn their niche ({req.niche}) and create high-performing YouTube videos. "
                    f"The creator is currently at the '{req.current_lesson}' lesson. "
                    f"Answer their question concisely in beginner-friendly language with actionable creator tips:\n\n"
                    f"Question: {req.question}"
                )
                url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key={settings.GEMINI_API_KEY}"
                resp = await client.post(
                    url,
                    json={"contents": [{"parts": [{"text": prompt}]}]}
                )
                if resp.status_code == 200:
                    data = resp.json()
                    candidates = data.get("candidates", [])
                    if candidates:
                        text = candidates[0].get("content", {}).get("parts", [{}])[0].get("text", "")
                        if text:
                            return TeacherResponse(
                                answer=text,
                                suggested_followups=[
                                    f"Give me video ideas for {req.niche}",
                                    "How do I script this into a 5-minute video?",
                                    "What should my opening hook be?"
                                ]
                            )
        except Exception as e:
            logger.warning(f"Gemini API request failed, falling back to pedagogical engine: {e}")

    # Use robust contextual pedagogical engine
    return generate_contextual_teacher_answer(req)
