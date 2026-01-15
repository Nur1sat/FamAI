"""Contact service for business logic."""
from typing import Optional, List
from datetime import datetime, timezone

from app.db.repositories.contact_repo import contact_repo
from app.models.contact import (
    ContactCreate,
    ContactUpdate,
    ContactResponse,
    ContactListResponse,
    ContactFilters,
    ContactSort,
    Warmth,
    WarmthStatus,
    Closeness,
    FamilyStatus,
    Birthday,
    Location,
    AutoReplySettings,
    Debt,
)
from app.utils.pagination import get_skip_limit
import math


def doc_to_response(doc: dict) -> ContactResponse:
    """Convert database document to response model."""
    warmth_data = doc.get("warmth", {})
    warmth = Warmth(
        status=WarmthStatus(warmth_data.get("status", "warm")),
        last_contact_date=warmth_data.get("last_contact_date"),
        next_contact_date=warmth_data.get("next_contact_date"),
        days_since_contact=warmth_data.get("days_since_contact"),
        contact_frequency_days=warmth_data.get("contact_frequency_days", 30),
    )

    birthday = None
    if doc.get("birthday"):
        birthday = Birthday(**doc["birthday"])

    location = None
    if doc.get("location"):
        location = Location(**doc["location"])

    auto_reply = None
    if doc.get("auto_reply"):
        auto_reply = AutoReplySettings(**doc["auto_reply"])

    debts = []
    for debt_data in doc.get("debts", []):
        debts.append(Debt(**debt_data))

    return ContactResponse(
        id=doc["_id"],
        user_id=doc["user_id"],
        name=doc["name"],
        phone=doc["phone"],
        email=doc.get("email"),
        avatar=doc.get("avatar"),
        birthday=birthday,
        location=location,
        company=doc.get("company"),
        position=doc.get("position"),
        tags=doc.get("tags", []),
        closeness=Closeness(doc.get("closeness", "regular")),
        family_status=FamilyStatus(doc.get("family_status", "unknown")),
        interests=doc.get("interests", []),
        notes=doc.get("notes"),
        warmth=warmth,
        debts=debts,
        auto_reply=auto_reply,
        is_paused=doc.get("is_paused", False),
        whatsapp_id=doc.get("whatsapp_id"),
        created_at=doc["created_at"],
        updated_at=doc["updated_at"],
    )


async def create_contact(user_id: str, contact_data: ContactCreate) -> ContactResponse:
    """Create a new contact."""
    doc = await contact_repo.create(user_id, contact_data)
    return doc_to_response(doc)


async def get_contact(contact_id: str, user_id: str) -> Optional[ContactResponse]:
    """Get a contact by ID."""
    doc = await contact_repo.find_by_id(contact_id, user_id)
    if not doc:
        return None
    return doc_to_response(doc)


async def get_contact_by_phone(phone: str, user_id: str) -> Optional[ContactResponse]:
    """Get a contact by phone number."""
    doc = await contact_repo.find_by_phone(phone, user_id)
    if not doc:
        return None
    return doc_to_response(doc)


async def list_contacts(
    user_id: str,
    page: int = 1,
    page_size: int = 20,
    filters: Optional[ContactFilters] = None,
    sort: ContactSort = ContactSort.NAME_ASC,
) -> ContactListResponse:
    """List contacts with pagination and filters."""
    skip, limit = get_skip_limit(page, page_size)

    total = await contact_repo.count(user_id, filters)
    docs = await contact_repo.find_by_user(user_id, filters, sort, skip, limit)

    items = [doc_to_response(doc) for doc in docs]
    total_pages = math.ceil(total / page_size) if page_size > 0 else 0

    return ContactListResponse(
        items=items,
        total=total,
        page=page,
        page_size=page_size,
        total_pages=total_pages,
    )


async def update_contact(
    contact_id: str,
    user_id: str,
    update_data: ContactUpdate,
) -> Optional[ContactResponse]:
    """Update a contact."""
    doc = await contact_repo.update(contact_id, user_id, update_data)
    if not doc:
        return None
    return doc_to_response(doc)


async def delete_contact(contact_id: str, user_id: str) -> bool:
    """Delete a contact."""
    return await contact_repo.delete(contact_id, user_id)


async def pause_contact(contact_id: str, user_id: str) -> Optional[ContactResponse]:
    """Pause a contact (disable auto-reply and reminders)."""
    update_data = ContactUpdate(is_paused=True)
    return await update_contact(contact_id, user_id, update_data)


async def resume_contact(contact_id: str, user_id: str) -> Optional[ContactResponse]:
    """Resume a contact."""
    update_data = ContactUpdate(is_paused=False)
    return await update_contact(contact_id, user_id, update_data)


async def search_contacts(
    user_id: str,
    query: str,
    page: int = 1,
    page_size: int = 20,
) -> ContactListResponse:
    """Search contacts by name, phone, email, or company."""
    filters = ContactFilters(search=query)
    return await list_contacts(user_id, page, page_size, filters)


async def update_contact_warmth(contact_id: str, user_id: str) -> Optional[ContactResponse]:
    """Recalculate and update warmth status for a contact."""
    doc = await contact_repo.find_by_id(contact_id, user_id)
    if not doc:
        return None

    warmth = doc.get("warmth", {})
    last_contact = warmth.get("last_contact_date")
    frequency = warmth.get("contact_frequency_days", 30)

    if last_contact:
        days_since = (datetime.now(timezone.utc) - last_contact).days
        warmth["days_since_contact"] = days_since

        # Calculate warmth status based on days since contact
        if days_since <= frequency:
            warmth["status"] = "hot"
        elif days_since <= frequency * 2:
            warmth["status"] = "warm"
        elif days_since <= frequency * 4:
            warmth["status"] = "cold"
        else:
            warmth["status"] = "frozen"
    else:
        warmth["status"] = "warm"
        warmth["days_since_contact"] = None

    updated_doc = await contact_repo.update_warmth(contact_id, user_id, warmth)
    if not updated_doc:
        return None
    return doc_to_response(updated_doc)


async def record_contact_interaction(contact_id: str, user_id: str) -> Optional[ContactResponse]:
    """Record an interaction with a contact (updates last_contact_date)."""
    doc = await contact_repo.find_by_id(contact_id, user_id)
    if not doc:
        return None

    warmth = doc.get("warmth", {})
    now = datetime.now(timezone.utc)
    frequency = warmth.get("contact_frequency_days", 30)

    warmth["last_contact_date"] = now
    warmth["days_since_contact"] = 0
    warmth["status"] = "hot"

    # Calculate next contact date
    from datetime import timedelta
    warmth["next_contact_date"] = now + timedelta(days=frequency)

    updated_doc = await contact_repo.update_warmth(contact_id, user_id, warmth)
    if not updated_doc:
        return None
    return doc_to_response(updated_doc)


async def add_debt_to_contact(
    contact_id: str,
    user_id: str,
    amount: float,
    currency: str,
    direction: str,
    description: Optional[str] = None,
) -> Optional[ContactResponse]:
    """Add a debt record to a contact."""
    debt = {
        "amount": amount,
        "currency": currency,
        "direction": direction,
        "description": description,
        "settled": False,
        "settled_at": None,
    }

    doc = await contact_repo.add_debt(contact_id, user_id, debt)
    if not doc:
        return None
    return doc_to_response(doc)
