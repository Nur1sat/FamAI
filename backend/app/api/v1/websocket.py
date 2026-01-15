"""WebSocket endpoint for real-time communication."""
from typing import Dict, Set
from datetime import datetime
import json

from fastapi import APIRouter, WebSocket, WebSocketDisconnect, Query
from loguru import logger

from app.services.auth_service import verify_token

router = APIRouter()


class ConnectionManager:
    """Manage WebSocket connections."""

    def __init__(self):
        # user_id -> set of WebSocket connections
        self.active_connections: Dict[str, Set[WebSocket]] = {}

    async def connect(self, websocket: WebSocket, user_id: str):
        """Accept a new WebSocket connection."""
        await websocket.accept()
        if user_id not in self.active_connections:
            self.active_connections[user_id] = set()
        self.active_connections[user_id].add(websocket)
        logger.info(f"WebSocket connected for user {user_id}")

    def disconnect(self, websocket: WebSocket, user_id: str):
        """Remove a WebSocket connection."""
        if user_id in self.active_connections:
            self.active_connections[user_id].discard(websocket)
            if not self.active_connections[user_id]:
                del self.active_connections[user_id]
        logger.info(f"WebSocket disconnected for user {user_id}")

    async def send_personal_message(self, message: dict, user_id: str):
        """Send a message to a specific user."""
        if user_id in self.active_connections:
            message_json = json.dumps(message, default=str)
            dead_connections = set()
            for connection in self.active_connections[user_id]:
                try:
                    await connection.send_text(message_json)
                except Exception as e:
                    logger.error(f"Error sending to websocket: {e}")
                    dead_connections.add(connection)

            # Clean up dead connections
            for conn in dead_connections:
                self.active_connections[user_id].discard(conn)

    async def broadcast_to_user(self, event_type: str, data: dict, user_id: str):
        """Broadcast an event to all connections of a user."""
        message = {
            "event": event_type,
            "data": data,
            "timestamp": datetime.utcnow().isoformat(),
        }
        await self.send_personal_message(message, user_id)

    def is_user_online(self, user_id: str) -> bool:
        """Check if a user has active connections."""
        return user_id in self.active_connections and len(self.active_connections[user_id]) > 0

    def get_online_users(self) -> list:
        """Get list of online user IDs."""
        return list(self.active_connections.keys())


manager = ConnectionManager()


@router.websocket("/ws")
async def websocket_endpoint(
    websocket: WebSocket,
    token: str = Query(...),
):
    """WebSocket endpoint for real-time updates."""
    # Verify token
    payload = verify_token(token, token_type="access")
    if not payload:
        await websocket.close(code=4001, reason="Invalid token")
        return

    user_id = payload.sub
    await manager.connect(websocket, user_id)

    try:
        while True:
            # Receive messages from client
            data = await websocket.receive_text()
            try:
                message = json.loads(data)
                event = message.get("event")

                # Handle different events
                if event == "ping":
                    await websocket.send_text(json.dumps({"event": "pong"}))

                elif event == "typing":
                    # Broadcast typing indicator (for future use)
                    pass

                elif event == "read":
                    # Mark messages as read
                    chat_id = message.get("chat_id")
                    if chat_id:
                        from app.services import chat_service
                        await chat_service.mark_as_read(chat_id, user_id)

            except json.JSONDecodeError:
                logger.warning(f"Invalid JSON received: {data}")

    except WebSocketDisconnect:
        manager.disconnect(websocket, user_id)
    except Exception as e:
        logger.error(f"WebSocket error: {e}")
        manager.disconnect(websocket, user_id)


# Helper functions for broadcasting events
async def broadcast_new_message(user_id: str, message_data: dict):
    """Broadcast a new message event to a user."""
    await manager.broadcast_to_user("new_message", message_data, user_id)


async def broadcast_message_status(user_id: str, message_id: str, status: str):
    """Broadcast message status update."""
    await manager.broadcast_to_user(
        "message_status",
        {"message_id": message_id, "status": status},
        user_id,
    )


async def broadcast_chat_update(user_id: str, chat_data: dict):
    """Broadcast chat update (new message, read, etc.)."""
    await manager.broadcast_to_user("chat_update", chat_data, user_id)


async def broadcast_notification(user_id: str, notification_data: dict):
    """Broadcast a notification to a user."""
    await manager.broadcast_to_user("notification", notification_data, user_id)
