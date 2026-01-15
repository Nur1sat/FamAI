"""Pagination utilities."""
from typing import TypeVar, Generic, List, Optional
from pydantic import BaseModel
import math


T = TypeVar("T")


class PaginationMeta(BaseModel):
    """Pagination metadata."""
    total: int
    page: int
    page_size: int
    total_pages: int
    has_next: bool
    has_prev: bool


class PaginatedResponse(BaseModel, Generic[T]):
    """Generic paginated response."""
    items: List[T]
    meta: PaginationMeta


def paginate(
    total: int,
    page: int = 1,
    page_size: int = 20,
) -> PaginationMeta:
    """Calculate pagination metadata."""
    total_pages = math.ceil(total / page_size) if page_size > 0 else 0

    return PaginationMeta(
        total=total,
        page=page,
        page_size=page_size,
        total_pages=total_pages,
        has_next=page < total_pages,
        has_prev=page > 1,
    )


def get_skip_limit(page: int = 1, page_size: int = 20) -> tuple[int, int]:
    """Calculate skip and limit for database query."""
    skip = (page - 1) * page_size
    return skip, page_size
