"""API v1 router."""
from fastapi import APIRouter

from app.api.v1.auth import router as auth_router
from app.api.v1.contacts import router as contacts_router
from app.api.v1.chats import router as chats_router
from app.api.v1.messages import router as messages_router
from app.api.v1.events import router as events_router
from app.api.v1.tasks import router as tasks_router
from app.api.v1.ai import router as ai_router
from app.api.v1.business import router as business_router
from app.api.v1.settings import router as settings_router
from app.api.v1.websocket import router as websocket_router
from app.api.v1.whatsapp import router as whatsapp_router

router = APIRouter()

# Include sub-routers
router.include_router(auth_router, prefix="/auth", tags=["Auth"])
router.include_router(contacts_router, prefix="/contacts", tags=["Contacts"])
router.include_router(chats_router, prefix="/chats", tags=["Chats"])
router.include_router(messages_router, prefix="/messages", tags=["Messages"])
router.include_router(events_router, prefix="/events", tags=["Events"])
router.include_router(tasks_router, prefix="/tasks", tags=["Tasks"])
router.include_router(ai_router, prefix="/ai", tags=["AI"])
router.include_router(business_router, prefix="/business", tags=["Business"])
router.include_router(settings_router, prefix="/settings", tags=["Settings"])
router.include_router(whatsapp_router, prefix="/whatsapp", tags=["WhatsApp"])
router.include_router(websocket_router, tags=["WebSocket"])
