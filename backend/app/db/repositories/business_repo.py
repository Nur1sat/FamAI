"""Business repository for database operations."""

from datetime import datetime, timezone
from typing import List, Optional

from bson import ObjectId

from app.db.mongodb import get_database
from app.models.business import BusinessCreate, BusinessUpdate, ProductCreate, ProductUpdate, OrderCreate, OrderUpdate


class BusinessRepository:
    """Repository for business profile, products, and orders."""

    @property
    def db(self):
        return get_database()

    @property
    def profiles(self):
        return self.db["business_profiles"]

    @property
    def products(self):
        return self.db["business_products"]

    @property
    def orders(self):
        return self.db["business_orders"]

    async def get_profile(self, user_id: str) -> Optional[dict]:
        return await self.profiles.find_one({"user_id": user_id})

    async def upsert_profile(self, user_id: str, data: BusinessCreate | BusinessUpdate) -> dict:
        now = datetime.now(timezone.utc)
        payload = data.model_dump(exclude_unset=True)
        payload["user_id"] = user_id

        existing = await self.get_profile(user_id)
        if existing:
            await self.profiles.update_one(
                {"user_id": user_id},
                {"$set": {**payload, "updated_at": now}},
            )
            return await self.get_profile(user_id)  # type: ignore[return-value]

        doc = {
            **payload,
            "created_at": now,
            "updated_at": now,
        }
        await self.profiles.insert_one(doc)
        return doc

    async def list_products(self, user_id: str, skip: int = 0, limit: int = 50) -> List[dict]:
        cursor = (
            self.products.find({"user_id": user_id})
            .sort("created_at", -1)
            .skip(skip)
            .limit(limit)
        )
        return await cursor.to_list(length=limit)

    async def create_product(self, user_id: str, data: ProductCreate) -> dict:
        now = datetime.now(timezone.utc)
        product_id = str(ObjectId())
        doc = {
            "_id": product_id,
            "user_id": user_id,
            **data.model_dump(),
            "created_at": now,
            "updated_at": now,
        }
        await self.products.insert_one(doc)
        return doc

    async def update_product(self, product_id: str, user_id: str, data: ProductUpdate) -> Optional[dict]:
        now = datetime.now(timezone.utc)
        payload = data.model_dump(exclude_unset=True)
        if not payload:
            return await self.products.find_one({"_id": product_id, "user_id": user_id})

        await self.products.update_one(
            {"_id": product_id, "user_id": user_id},
            {"$set": {**payload, "updated_at": now}},
        )
        return await self.products.find_one({"_id": product_id, "user_id": user_id})

    async def delete_product(self, product_id: str, user_id: str) -> bool:
        result = await self.products.delete_one({"_id": product_id, "user_id": user_id})
        return result.deleted_count > 0

    async def list_orders(self, user_id: str, skip: int = 0, limit: int = 50) -> List[dict]:
        cursor = (
            self.orders.find({"user_id": user_id})
            .sort("created_at", -1)
            .skip(skip)
            .limit(limit)
        )
        return await cursor.to_list(length=limit)

    async def create_order(self, user_id: str, data: OrderCreate) -> dict:
        now = datetime.now(timezone.utc)
        order_id = str(ObjectId())
        items = data.items or []
        total = sum((item.quantity * item.price) for item in items)
        currency = items[0].currency if items else "USD"

        doc = {
            "_id": order_id,
            "user_id": user_id,
            "contact_id": data.contact_id,
            "items": [i.model_dump() for i in items],
            "status": data.status,
            "total": total,
            "currency": currency,
            "notes": data.notes,
            "created_at": now,
            "updated_at": now,
        }
        await self.orders.insert_one(doc)
        return doc

    async def update_order(self, order_id: str, user_id: str, data: OrderUpdate) -> Optional[dict]:
        now = datetime.now(timezone.utc)
        payload = data.model_dump(exclude_unset=True)
        if not payload:
            return await self.orders.find_one({"_id": order_id, "user_id": user_id})

        if "items" in payload and payload["items"] is not None:
            items = payload["items"]
            payload["items"] = [i.model_dump() for i in items]
            total = sum((item.quantity * item.price) for item in items)
            payload["total"] = total
            payload["currency"] = items[0].currency if items else "USD"

        await self.orders.update_one(
            {"_id": order_id, "user_id": user_id},
            {"$set": {**payload, "updated_at": now}},
        )
        return await self.orders.find_one({"_id": order_id, "user_id": user_id})


business_repo = BusinessRepository()

