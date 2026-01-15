"""Business routes."""

from typing import List

from fastapi import APIRouter, HTTPException, Query, status

from app.api.deps import CurrentUser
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
from app.services import business_service

router = APIRouter()


@router.get("", response_model=BusinessResponse)
async def get_business(current_user: CurrentUser):
    """Get business profile."""
    business = await business_service.get_business(current_user.id)
    if not business:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Business profile not found")
    return business


@router.put("", response_model=BusinessResponse)
async def update_business(current_user: CurrentUser, data: BusinessCreate | BusinessUpdate):
    """Create or update business profile."""
    return await business_service.update_business(current_user.id, data)


@router.get("/products", response_model=List[ProductResponse])
async def list_products(
    current_user: CurrentUser,
    page: int = Query(1, ge=1),
    page_size: int = Query(50, ge=1, le=100),
):
    """List products."""
    return await business_service.list_products(current_user.id, page, page_size)


@router.post("/products", response_model=ProductResponse, status_code=status.HTTP_201_CREATED)
async def create_product(current_user: CurrentUser, data: ProductCreate):
    """Create a product."""
    return await business_service.create_product(current_user.id, data)


@router.put("/products/{product_id}", response_model=ProductResponse)
async def update_product(current_user: CurrentUser, product_id: str, data: ProductUpdate):
    """Update a product."""
    product = await business_service.update_product(current_user.id, product_id, data)
    if not product:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product not found")
    return product


@router.delete("/products/{product_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_product(current_user: CurrentUser, product_id: str):
    """Delete a product."""
    deleted = await business_service.delete_product(current_user.id, product_id)
    if not deleted:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product not found")
    return None


@router.get("/orders", response_model=List[OrderResponse])
async def list_orders(
    current_user: CurrentUser,
    page: int = Query(1, ge=1),
    page_size: int = Query(50, ge=1, le=100),
):
    """List orders."""
    return await business_service.list_orders(current_user.id, page, page_size)


@router.post("/orders", response_model=OrderResponse, status_code=status.HTTP_201_CREATED)
async def create_order(current_user: CurrentUser, data: OrderCreate):
    """Create an order."""
    return await business_service.create_order(current_user.id, data)


@router.put("/orders/{order_id}", response_model=OrderResponse)
async def update_order(current_user: CurrentUser, order_id: str, data: OrderUpdate):
    """Update an order."""
    order = await business_service.update_order(current_user.id, order_id, data)
    if not order:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Order not found")
    return order

