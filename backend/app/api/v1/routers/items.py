from typing import List

from fastapi import APIRouter, HTTPException, status

from app.schemas.item import Item, ItemCreate, ItemUpdate
from app.services.items import ItemsService

router = APIRouter(prefix="/items", tags=["items"])

service = ItemsService()


@router.get("/", response_model=List[Item], summary="List all items")
async def list_items() -> List[Item]:
    return await service.list_items()


@router.post("/", response_model=Item, status_code=status.HTTP_201_CREATED, summary="Create a new item")
async def create_item(payload: ItemCreate) -> Item:
    return await service.create_item(payload)


@router.get("/{item_id}", response_model=Item, summary="Get item by ID")
async def get_item(item_id: int) -> Item:
    item = await service.get_item(item_id)
    if not item:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Item not found")
    return item


@router.put("/{item_id}", response_model=Item, summary="Update an item")
async def update_item(item_id: int, payload: ItemUpdate) -> Item:
    item = await service.update_item(item_id, payload)
    if not item:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Item not found")
    return item


@router.delete("/{item_id}", status_code=status.HTTP_204_NO_CONTENT, summary="Delete an item")
async def delete_item(item_id: int) -> None:
    deleted = await service.delete_item(item_id)
    if not deleted:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Item not found")
