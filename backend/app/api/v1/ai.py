"""AI routes."""

import json
from typing import Any, Dict, List, Optional

from fastapi import APIRouter, File, HTTPException, Query, UploadFile, status
from pydantic import BaseModel, Field

from app.api.deps import CurrentUser
from app.ai.analyzer import analyze_message
from app.ai.auto_reply import generate_reply
from app.ai.style_learner import learn_style
from app.ai.gift_generator import suggest_gifts
from app.integrations.openai.client import openai_client
from app.services import message_service
from app.services import business_service
from app.services import settings_service
from app.db.repositories.contact_repo import contact_repo
from app.db.mongodb import get_database
from app.utils.rate_limit import rate_limit

router = APIRouter()


class ChatRequest(BaseModel):
    """AI chat request."""

    messages: List[Dict[str, str]] = Field(default_factory=list)
    prompt: Optional[str] = None


class ChatResponse(BaseModel):
    """AI chat response."""

    reply: str


class GenerateReplyRequest(BaseModel):
    """Generate reply request."""

    contact_id: str
    incoming_text: str


class AnalyzeContactRequest(BaseModel):
    """Analyze a contact request."""

    contact_id: str


class SuggestGiftsRequest(BaseModel):
    """Suggest gifts request."""

    contact_id: str
    budget: Optional[str] = None


class FindContactsRequest(BaseModel):
    """Find contacts request."""

    query: str = Field(..., min_length=1, max_length=200)


class PlanEventRequest(BaseModel):
    """Plan event request."""

    prompt: str = Field(..., min_length=1, max_length=2000)


def _require_openai():
    if not openai_client.is_configured():
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="OpenAI is not configured",
        )

def _looks_like_business_query(text: str) -> bool:
    lowered = (text or "").lower()
    keywords = [
        "price",
        "cost",
        "buy",
        "order",
        "delivery",
        "available",
        "catalog",
        "прайс",
        "цена",
        "купить",
        "заказ",
        "доставка",
        "наличие",
        "каталог",
    ]
    return any(k in lowered for k in keywords)


@router.post("/chat", response_model=ChatResponse)
async def ai_chat(current_user: CurrentUser, request: ChatRequest):
    """General AI chat endpoint."""
    settings = await settings_service.get_settings(current_user.id)
    if not settings.features.ai:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="AI feature is disabled")
    await rate_limit(f"{current_user.id}:ai_chat", limit=30, window_seconds=60)
    _require_openai()
    messages = list(request.messages)
    if request.prompt:
        messages.append({"role": "user", "content": request.prompt})
    reply = await openai_client.chat_completion(messages=messages)
    return ChatResponse(reply=reply)


@router.post("/generate-reply")
async def ai_generate_reply(current_user: CurrentUser, request: GenerateReplyRequest):
    """Generate a reply suggestion for a contact."""
    settings = await settings_service.get_settings(current_user.id)
    if not settings.features.ai:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="AI feature is disabled")
    await rate_limit(f"{current_user.id}:ai_generate_reply", limit=60, window_seconds=60)
    contact = await contact_repo.find_by_id(request.contact_id, current_user.id)
    if not contact:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Contact not found")

    recent = await message_service.get_recent_outgoing_messages(request.contact_id, current_user.id, limit=200)
    style_profile = await learn_style([m.content for m in recent if m.content])

    analysis = await analyze_message(request.incoming_text)
    extra_context: Dict[str, Any] = {}
    if _looks_like_business_query(request.incoming_text):
        extra_context["business"] = await business_service.build_business_context(current_user.id)

    reply = await generate_reply(
        incoming_text=request.incoming_text,
        style_profile=style_profile,
        context={"contact": {"name": contact.get("name")}, "analysis": analysis, **extra_context},
    )
    return {
        "reply": reply,
        "analysis": analysis,
        "style_profile": style_profile,
    }


@router.post("/analyze-contact")
async def ai_analyze_contact(current_user: CurrentUser, request: AnalyzeContactRequest):
    """Analyze a contact using AI."""
    settings = await settings_service.get_settings(current_user.id)
    if not settings.features.ai:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="AI feature is disabled")
    await rate_limit(f"{current_user.id}:ai_analyze_contact", limit=30, window_seconds=60)
    _require_openai()
    contact = await contact_repo.find_by_id(request.contact_id, current_user.id)
    if not contact:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Contact not found")

    payload = {
        "name": contact.get("name"),
        "phone": contact.get("phone"),
        "company": contact.get("company"),
        "position": contact.get("position"),
        "tags": contact.get("tags", []),
        "interests": contact.get("interests", []),
        "notes": contact.get("notes"),
    }
    instructions = (
        "You are a personal CRM assistant. Output JSON with keys: "
        "`summary` (string), `relationship_tips` (array of strings), `next_steps` (array of strings)."
    )
    raw = await openai_client.analyze_text(json.dumps(payload, ensure_ascii=False), instructions)
    return json.loads(raw) if raw else {"summary": "", "relationship_tips": [], "next_steps": []}


@router.post("/suggest-gifts")
async def ai_suggest_gifts(current_user: CurrentUser, request: SuggestGiftsRequest):
    """Suggest gifts for a contact."""
    contact = await contact_repo.find_by_id(request.contact_id, current_user.id)
    if not contact:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Contact not found")
    gifts = await suggest_gifts(
        {
            "name": contact.get("name"),
            "interests": contact.get("interests", []),
            "tags": contact.get("tags", []),
            "notes": contact.get("notes"),
        },
        budget=request.budget,
    )
    return {"gifts": gifts}


@router.post("/find-contacts")
async def ai_find_contacts(current_user: CurrentUser, request: FindContactsRequest):
    """Find contacts by natural language query (fallback: regex search)."""
    db = get_database()
    cursor = db.contacts.find(
        {
            "user_id": current_user.id,
            "$or": [
                {"name": {"$regex": request.query, "$options": "i"}},
                {"phone": {"$regex": request.query, "$options": "i"}},
                {"company": {"$regex": request.query, "$options": "i"}},
                {"position": {"$regex": request.query, "$options": "i"}},
                {"tags": {"$in": [request.query]}},
                {"interests": {"$in": [request.query]}},
            ],
        }
    ).limit(25)
    contacts = await cursor.to_list(length=25)
    return {"items": [{"id": c["_id"], "name": c.get("name"), "phone": c.get("phone")} for c in contacts]}


@router.post("/voice-to-text")
async def ai_voice_to_text(current_user: CurrentUser, file: UploadFile = File(...)):
    """Convert voice/audio to text via OpenAI."""
    settings = await settings_service.get_settings(current_user.id)
    if not settings.features.ai:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="AI feature is disabled")
    await rate_limit(f"{current_user.id}:ai_voice_to_text", limit=10, window_seconds=60)
    _require_openai()
    content = await file.read()
    text = await openai_client.voice_to_text(file.filename or "audio", content)
    return {"text": text}


@router.get("/digest")
async def ai_digest(current_user: CurrentUser, limit: int = Query(1, ge=1, le=7)):
    """Return latest daily digest entries if present."""
    db = get_database()
    cursor = (
        db.digests.find({"user_id": current_user.id})
        .sort("created_at", -1)
        .limit(limit)
    )
    docs = await cursor.to_list(length=limit)
    return {"items": docs}


@router.post("/plan-event")
async def ai_plan_event(current_user: CurrentUser, request: PlanEventRequest):
    """Plan an event based on a prompt and return a suggested event JSON payload."""
    _require_openai()
    instructions = (
        "You create calendar events. Output JSON with keys: "
        "`title` (string), `start_date` (ISO datetime), `end_date` (ISO datetime or null), "
        "`all_day` (bool), `description` (string or null), `location` (string or null), "
        "`contact_ids` (array of strings), `tags` (array of strings)."
    )
    raw = await openai_client.analyze_text(request.prompt, instructions)
    return json.loads(raw) if raw else {}
