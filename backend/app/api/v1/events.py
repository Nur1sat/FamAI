"""Event routes."""
from typing import Optional, List
from datetime import datetime, timezone, timedelta

from fastapi import APIRouter, HTTPException, status, Query

from app.api.deps import CurrentUser
from app.models.event import (
    EventCreate,
    EventUpdate,
    EventResponse,
    EventListResponse,
    EventType,
    BirthdayResponse,
)
from app.services import event_service

router = APIRouter()


@router.get("", response_model=EventListResponse)
async def list_events(
    current_user: CurrentUser,
    start_date: datetime = Query(default_factory=lambda: datetime.now(timezone.utc)),
    end_date: datetime = Query(default_factory=lambda: datetime.now(timezone.utc) + timedelta(days=30)),
    event_type: Optional[EventType] = None,
    page: int = Query(1, ge=1),
    page_size: int = Query(50, ge=1, le=100),
):
    """List events within a date range."""
    return await event_service.list_events(
        user_id=current_user.id,
        start_date=start_date,
        end_date=end_date,
        event_type=event_type,
        page=page,
        page_size=page_size,
    )


@router.post("", response_model=EventResponse, status_code=status.HTTP_201_CREATED)
async def create_event(
    current_user: CurrentUser,
    event_data: EventCreate,
):
    """Create a new event."""
    return await event_service.create_event(current_user.id, event_data)


@router.get("/upcoming", response_model=List[EventResponse])
async def get_upcoming_events(
    current_user: CurrentUser,
    days: int = Query(7, ge=1, le=90),
    limit: int = Query(20, ge=1, le=100),
):
    """Get upcoming events for the next N days."""
    return await event_service.get_upcoming_events(
        user_id=current_user.id,
        days=days,
        limit=limit,
    )


@router.get("/birthdays", response_model=List[BirthdayResponse])
async def get_birthdays(
    current_user: CurrentUser,
    days: int = Query(30, ge=1, le=365),
):
    """Get upcoming birthdays from contacts."""
    return await event_service.get_birthdays(
        user_id=current_user.id,
        days=days,
    )


@router.get("/{event_id}", response_model=EventResponse)
async def get_event(
    current_user: CurrentUser,
    event_id: str,
):
    """Get an event by ID."""
    event = await event_service.get_event(event_id, current_user.id)
    if not event:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Event not found",
        )
    return event


@router.put("/{event_id}", response_model=EventResponse)
async def update_event(
    current_user: CurrentUser,
    event_id: str,
    update_data: EventUpdate,
):
    """Update an event."""
    event = await event_service.update_event(event_id, current_user.id, update_data)
    if not event:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Event not found",
        )
    return event


@router.delete("/{event_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_event(
    current_user: CurrentUser,
    event_id: str,
):
    """Delete an event."""
    deleted = await event_service.delete_event(event_id, current_user.id)
    if not deleted:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Event not found",
        )
    return None


@router.post("/{event_id}/complete", response_model=EventResponse)
async def mark_event_complete(
    current_user: CurrentUser,
    event_id: str,
):
    """Mark an event as complete."""
    update_data = EventUpdate(is_completed=True)
    event = await event_service.update_event(event_id, current_user.id, update_data)
    if not event:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Event not found",
        )
    return event
