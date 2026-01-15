"""Business service for business profile, products, and orders."""

from typing import List, Optional, Dict, Any

from app.db.repositories.business_repo import business_repo
from app.models.business import (
    BusinessCreate,
    BusinessUpdate,
    BusinessResponse,
    ProductCreate,
    ProductUpdate,
    ProductResponse,
    OrderCreate,
    OrderUpdate,
    OrderResponse,
)
from app.utils.pagination import get_skip_limit


def _profile_to_response(doc: dict) -> BusinessResponse:
    return BusinessResponse(
        user_id=doc["user_id"],
        name=doc["name"],
        description=doc.get("description"),
        industry=doc.get("industry"),
        address=doc.get("address"),
        phone=doc.get("phone"),
        email=doc.get("email"),
        website=doc.get("website"),
        tags=doc.get("tags", []),
        created_at=doc["created_at"],
        updated_at=doc["updated_at"],
    )


def _product_to_response(doc: dict) -> ProductResponse:
    return ProductResponse(
        id=doc["_id"],
        user_id=doc["user_id"],
        name=doc["name"],
        description=doc.get("description"),
        price=doc["price"],
        currency=doc.get("currency", "USD"),
        sku=doc.get("sku"),
        active=doc.get("active", True),
        tags=doc.get("tags", []),
        created_at=doc["created_at"],
        updated_at=doc["updated_at"],
    )


def _order_to_response(doc: dict) -> OrderResponse:
    return OrderResponse(
        id=doc["_id"],
        user_id=doc["user_id"],
        contact_id=doc.get("contact_id"),
        items=doc.get("items", []),
        status=doc.get("status", "new"),
        total=doc.get("total", 0),
        currency=doc.get("currency", "USD"),
        notes=doc.get("notes"),
        created_at=doc["created_at"],
        updated_at=doc["updated_at"],
    )


async def get_business(user_id: str) -> Optional[BusinessResponse]:
    doc = await business_repo.get_profile(user_id)
    return _profile_to_response(doc) if doc else None


async def update_business(user_id: str, data: BusinessCreate | BusinessUpdate) -> BusinessResponse:
    doc = await business_repo.upsert_profile(user_id, data)
    return _profile_to_response(doc)


async def list_products(user_id: str, page: int = 1, page_size: int = 50) -> List[ProductResponse]:
    skip, limit = get_skip_limit(page, page_size)
    docs = await business_repo.list_products(user_id, skip, limit)
    return [_product_to_response(d) for d in docs]


async def create_product(user_id: str, data: ProductCreate) -> ProductResponse:
    doc = await business_repo.create_product(user_id, data)
    return _product_to_response(doc)


async def update_product(user_id: str, product_id: str, data: ProductUpdate) -> Optional[ProductResponse]:
    doc = await business_repo.update_product(product_id, user_id, data)
    return _product_to_response(doc) if doc else None


async def delete_product(user_id: str, product_id: str) -> bool:
    return await business_repo.delete_product(product_id, user_id)


async def list_orders(user_id: str, page: int = 1, page_size: int = 50) -> List[OrderResponse]:
    skip, limit = get_skip_limit(page, page_size)
    docs = await business_repo.list_orders(user_id, skip, limit)
    return [_order_to_response(d) for d in docs]


async def create_order(user_id: str, data: OrderCreate) -> OrderResponse:
    doc = await business_repo.create_order(user_id, data)
    return _order_to_response(doc)


async def update_order(user_id: str, order_id: str, data: OrderUpdate) -> Optional[OrderResponse]:
    doc = await business_repo.update_order(order_id, user_id, data)
    return _order_to_response(doc) if doc else None


async def build_business_context(user_id: str) -> Dict[str, Any]:
    """Build a lightweight business context for AI auto-replies."""
    profile = await business_repo.get_profile(user_id)
    products = await business_repo.list_products(user_id, skip=0, limit=25)

    return {
        "profile": {
            "name": profile.get("name") if profile else None,
            "description": profile.get("description") if profile else None,
            "industry": profile.get("industry") if profile else None,
            "address": profile.get("address") if profile else None,
            "phone": profile.get("phone") if profile else None,
            "website": profile.get("website") if profile else None,
        },
        "products": [
            {
                "id": p["_id"],
                "name": p.get("name"),
                "price": p.get("price"),
                "currency": p.get("currency", "USD"),
                "active": p.get("active", True),
                "tags": p.get("tags", []),
            }
            for p in products
        ],
    }

