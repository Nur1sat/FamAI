"""Contact routes."""
from typing import Optional, List

from fastapi import APIRouter, HTTPException, status, Query

from app.api.deps import CurrentUser
from app.models.contact import (
    ContactCreate,
    ContactUpdate,
    ContactResponse,
    ContactListResponse,
    ContactFilters,
    ContactSort,
    WarmthStatus,
    Closeness,
)
from app.services import contact_service

router = APIRouter()


@router.get("", response_model=ContactListResponse)
async def list_contacts(
    current_user: CurrentUser,
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    search: Optional[str] = None,
    tags: Optional[List[str]] = Query(None),
    warmth: Optional[WarmthStatus] = None,
    closeness: Optional[Closeness] = None,
    is_paused: Optional[bool] = None,
    sort: ContactSort = ContactSort.NAME_ASC,
):
    """List contacts with pagination and filters."""
    filters = ContactFilters(
        search=search,
        tags=tags,
        warmth=warmth,
        closeness=closeness,
        is_paused=is_paused,
    )
    return await contact_service.list_contacts(
        user_id=current_user.id,
        page=page,
        page_size=page_size,
        filters=filters,
        sort=sort,
    )


@router.post("", response_model=ContactResponse, status_code=status.HTTP_201_CREATED)
async def create_contact(
    current_user: CurrentUser,
    contact_data: ContactCreate,
):
    """Create a new contact."""
    # Check if phone already exists
    existing = await contact_service.get_contact_by_phone(contact_data.phone, current_user.id)
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Contact with this phone number already exists",
        )

    return await contact_service.create_contact(current_user.id, contact_data)


@router.get("/{contact_id}", response_model=ContactResponse)
async def get_contact(
    current_user: CurrentUser,
    contact_id: str,
):
    """Get a contact by ID."""
    contact = await contact_service.get_contact(contact_id, current_user.id)
    if not contact:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Contact not found",
        )
    return contact


@router.put("/{contact_id}", response_model=ContactResponse)
async def update_contact(
    current_user: CurrentUser,
    contact_id: str,
    update_data: ContactUpdate,
):
    """Update a contact."""
    # If updating phone, check it doesn't conflict
    if update_data.phone:
        existing = await contact_service.get_contact_by_phone(update_data.phone, current_user.id)
        if existing and existing.id != contact_id:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Contact with this phone number already exists",
            )

    contact = await contact_service.update_contact(contact_id, current_user.id, update_data)
    if not contact:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Contact not found",
        )
    return contact


@router.delete("/{contact_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_contact(
    current_user: CurrentUser,
    contact_id: str,
):
    """Delete a contact."""
    deleted = await contact_service.delete_contact(contact_id, current_user.id)
    if not deleted:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Contact not found",
        )
    return None


@router.post("/{contact_id}/pause", response_model=ContactResponse)
async def pause_contact(
    current_user: CurrentUser,
    contact_id: str,
):
    """Pause a contact (disable auto-reply and reminders)."""
    contact = await contact_service.pause_contact(contact_id, current_user.id)
    if not contact:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Contact not found",
        )
    return contact


@router.post("/{contact_id}/resume", response_model=ContactResponse)
async def resume_contact(
    current_user: CurrentUser,
    contact_id: str,
):
    """Resume a contact."""
    contact = await contact_service.resume_contact(contact_id, current_user.id)
    if not contact:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Contact not found",
        )
    return contact


@router.post("/{contact_id}/interaction", response_model=ContactResponse)
async def record_interaction(
    current_user: CurrentUser,
    contact_id: str,
):
    """Record an interaction with a contact."""
    contact = await contact_service.record_contact_interaction(contact_id, current_user.id)
    if not contact:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Contact not found",
        )
    return contact


@router.get("/search/{query}", response_model=ContactListResponse)
async def search_contacts(
    current_user: CurrentUser,
    query: str,
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
):
    """Search contacts by name, phone, email, or company."""
    return await contact_service.search_contacts(
        user_id=current_user.id,
        query=query,
        page=page,
        page_size=page_size,
    )
