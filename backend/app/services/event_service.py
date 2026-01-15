"""Event service for business logic."""
from typing import Optional, List
from datetime import datetime, timezone, timedelta, date
import math

from app.db.repositories.event_repo import event_repo
from app.db.repositories.contact_repo import contact_repo
from app.models.event import (
    EventCreate,
    EventUpdate,
    EventResponse,
    EventListResponse,
    EventType,
    Recurrence,
    RecurrenceType,
    Reminder,
    BirthdayResponse,
)
from app.utils.pagination import get_skip_limit


def doc_to_response(doc: dict, contact_names: Optional[List[str]] = None) -> EventResponse:
    """Convert database document to response model."""
    recurrence = None
    if doc.get("recurrence"):
        recurrence = Recurrence(**doc["recurrence"])

    reminders = []
    for r in doc.get("reminders", []):
        reminders.append(Reminder(**r))

    return EventResponse(
        id=doc["_id"],
        user_id=doc["user_id"],
        title=doc["title"],
        description=doc.get("description"),
        event_type=EventType(doc["event_type"]),
        start_date=doc["start_date"],
        end_date=doc.get("end_date"),
        all_day=doc.get("all_day", False),
        contact_ids=doc.get("contact_ids", []),
        contact_names=contact_names or [],
        location=doc.get("location"),
        recurrence=recurrence,
        reminders=reminders,
        color=doc.get("color"),
        tags=doc.get("tags", []),
        is_completed=doc.get("is_completed", False),
        google_calendar_id=doc.get("google_calendar_id"),
        created_at=doc["created_at"],
        updated_at=doc["updated_at"],
    )


async def get_contact_names(user_id: str, contact_ids: List[str]) -> List[str]:
    """Get contact names for a list of contact IDs."""
    names = []
    for contact_id in contact_ids:
        contact = await contact_repo.find_by_id(contact_id, user_id)
        if contact:
            names.append(contact["name"])
    return names


async def create_event(user_id: str, event_data: EventCreate) -> EventResponse:
    """Create a new event."""
    doc = await event_repo.create(user_id, event_data)
    contact_names = await get_contact_names(user_id, event_data.contact_ids)
    return doc_to_response(doc, contact_names)


async def get_event(event_id: str, user_id: str) -> Optional[EventResponse]:
    """Get an event by ID."""
    doc = await event_repo.find_by_id(event_id, user_id)
    if not doc:
        return None
    contact_names = await get_contact_names(user_id, doc.get("contact_ids", []))
    return doc_to_response(doc, contact_names)


async def list_events(
    user_id: str,
    start_date: datetime,
    end_date: datetime,
    event_type: Optional[EventType] = None,
    page: int = 1,
    page_size: int = 50,
) -> EventListResponse:
    """List events within a date range."""
    skip, limit = get_skip_limit(page, page_size)

    total = await event_repo.count(user_id, start_date, end_date)
    docs = await event_repo.find_by_date_range(
        user_id, start_date, end_date, event_type, skip, limit
    )

    items = []
    for doc in docs:
        contact_names = await get_contact_names(user_id, doc.get("contact_ids", []))
        items.append(doc_to_response(doc, contact_names))

    total_pages = math.ceil(total / page_size) if page_size > 0 else 0

    return EventListResponse(
        items=items,
        total=total,
        page=page,
        page_size=page_size,
        total_pages=total_pages,
    )


async def get_upcoming_events(
    user_id: str,
    days: int = 7,
    limit: int = 20,
) -> List[EventResponse]:
    """Get upcoming events."""
    docs = await event_repo.find_upcoming(user_id, days, limit)

    items = []
    for doc in docs:
        contact_names = await get_contact_names(user_id, doc.get("contact_ids", []))
        items.append(doc_to_response(doc, contact_names))

    return items


async def update_event(
    event_id: str,
    user_id: str,
    update_data: EventUpdate,
) -> Optional[EventResponse]:
    """Update an event."""
    doc = await event_repo.update(event_id, user_id, update_data)
    if not doc:
        return None
    contact_names = await get_contact_names(user_id, doc.get("contact_ids", []))
    return doc_to_response(doc, contact_names)


async def delete_event(event_id: str, user_id: str) -> bool:
    """Delete an event."""
    return await event_repo.delete(event_id, user_id)


async def get_birthdays(user_id: str, days: int = 30) -> List[BirthdayResponse]:
    """Get upcoming birthdays from contacts."""
    from app.db.mongodb import get_database

    db = get_database()
    today = datetime.now(timezone.utc).date()
    end_date = today + timedelta(days=days)

    # Get all contacts with birthdays
    cursor = db.contacts.find({
        "user_id": user_id,
        "birthday": {"$ne": None},
    })
    contacts = await cursor.to_list(length=1000)

    birthdays = []
    for contact in contacts:
        birthday = contact.get("birthday")
        if not birthday:
            continue

        day = birthday.get("day")
        month = birthday.get("month")
        year = birthday.get("year")

        if not day or not month:
            continue

        # Calculate this year's birthday
        try:
            this_year_birthday = date(today.year, month, day)
        except ValueError:
            continue

        # If birthday has passed, check next year
        if this_year_birthday < today:
            try:
                this_year_birthday = date(today.year + 1, month, day)
            except ValueError:
                continue

        # Check if within range
        if this_year_birthday > end_date:
            continue

        days_until = (this_year_birthday - today).days
        age = None
        if year:
            age = today.year - year
            if this_year_birthday.year > today.year:
                age += 1

        birthdays.append(BirthdayResponse(
            contact_id=contact["_id"],
            contact_name=contact["name"],
            contact_avatar=contact.get("avatar"),
            birthday_date=this_year_birthday,
            age=age,
            days_until=days_until,
        ))

    # Sort by days until
    birthdays.sort(key=lambda x: x.days_until)
    return birthdays


async def create_birthday_event(
    user_id: str,
    contact_id: str,
    contact_name: str,
    birthday: dict,
) -> Optional[EventResponse]:
    """Create a birthday event for a contact."""
    day = birthday.get("day")
    month = birthday.get("month")
    year = birthday.get("year")

    if not day or not month:
        return None

    # Create event for this year
    today = datetime.now(timezone.utc)
    try:
        event_date = datetime(today.year, month, day, tzinfo=timezone.utc)
    except ValueError:
        return None

    if event_date < today:
        event_date = datetime(today.year + 1, month, day, tzinfo=timezone.utc)

    event_data = EventCreate(
        title=f"🎂 День рождения: {contact_name}",
        description=f"День рождения {contact_name}",
        event_type=EventType.BIRTHDAY,
        start_date=event_date,
        all_day=True,
        contact_ids=[contact_id],
        recurrence=Recurrence(type=RecurrenceType.YEARLY),
        reminders=[
            Reminder(enabled=True, days_before=7),
            Reminder(enabled=True, days_before=1),
        ],
    )

    return await create_event(user_id, event_data)
