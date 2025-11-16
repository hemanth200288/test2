from fastapi import APIRouter, Request, Form, Query
from fastapi.responses import HTMLResponse, JSONResponse
from fastapi.templating import Jinja2Templates
from typing import Optional
import math

from queries import ProductQueries

router = APIRouter()

templates = Jinja2Templates(directory="templates")

@router.get("/products", response_class=HTMLResponse)
async def products_page(request: Request, page: int = Query(1, ge=1), per_page: int = Query(10, ge=5, le=100)):
    """Display products management page with pagination"""
    try:
        # Get total count
        total_count = ProductQueries.get_products_count()
        
        # Calculate pagination values
        total_pages = math.ceil(total_count / per_page) if total_count > 0 else 1
        page = min(page, total_pages)
        offset = (page - 1) * per_page
        
        # Get paginated products
        products = ProductQueries.get_products_paginated(offset, per_page) or []
        
        # Calculate display range (avoid using min in template)
        start_item = ((page - 1) * per_page) + 1
        end_item = page * per_page
        if end_item > total_count:
            end_item = total_count
        
        return templates.TemplateResponse(
            "products.html",
            {
                "request": request, 
                "products": products,
                "current_page": page,
                "total_pages": total_pages,
                "total_count": total_count,
                "per_page": per_page,
                "has_prev": page > 1,
                "has_next": page < total_pages,
                "start_item": start_item,
                "end_item": end_item
            }
        )
    except Exception as e:
        print(f"Error loading products page: {str(e)}")
        return templates.TemplateResponse(
            "products.html",
            {
                "request": request, 
                "products": [],
                "current_page": 1,
                "total_pages": 1,
                "total_count": 0,
                "per_page": per_page,
                "has_prev": False,
                "has_next": False,
                "start_item": 0,
                "end_item": 0
            }
        )

@router.get("/api/products")
async def get_products(page: int = Query(1, ge=1), per_page: int = Query(10, ge=5, le=100)):
    """Retrieve paginated products"""
    try:
        # Get total count
        total_count = ProductQueries.get_products_count()
        
        # Calculate pagination values
        total_pages = math.ceil(total_count / per_page) if total_count > 0 else 1
        page = min(page, total_pages)
        offset = (page - 1) * per_page
        
        # Get paginated products
        products = ProductQueries.get_products_paginated(offset, per_page) or []
        
        # Format dates
        for product in products:
            for key, value in list(product.items()):
                if hasattr(value, 'isoformat'):
                    product[key] = value.isoformat()
        
        return JSONResponse({
            "products": products,
            "pagination": {
                "current_page": page,
                "total_pages": total_pages,
                "total_count": total_count,
                "per_page": per_page,
                "has_prev": page > 1,
                "has_next": page < total_pages
            }
        })
    except Exception as e:
        return JSONResponse(status_code=500, content={"error": str(e)})

@router.post("/api/products")
async def create_product(
    ProductName: str = Form(...),
    ProductDescription: Optional[str] = Form(None)
):
    """Create new product"""
    try:
        product_data = {
            "ProductName": ProductName,
            "ProductDescription": ProductDescription
        }
        ProductQueries.create_product(product_data)
        return {"message": "Product created successfully"}
    except Exception as e:
        return JSONResponse(status_code=500, content={"error": str(e)})

@router.put("/api/products/{product_id}")
async def update_product(
    product_id: int,
    ProductName: str = Form(...),
    ProductDescription: Optional[str] = Form(None)
):
    """Update product"""
    try:
        product_data = {
            "ProductName": ProductName,
            "ProductDescription": ProductDescription
        }
        ProductQueries.update_product(product_id, product_data)
        return {"message": "Product updated successfully"}
    except Exception as e:
        return JSONResponse(status_code=500, content={"error": str(e)})

@router.delete("/api/products/{product_id}")
async def delete_product(product_id: int):
    """Delete product"""
    try:
        result = ProductQueries.delete_product(product_id)
        if result.get('success'):
            return {"message": result.get('message', "Product deleted successfully")}
        else:
            return JSONResponse(status_code=400, content={"error": result.get('message')})
    except Exception as e:
        return JSONResponse(status_code=500, content={"error": str(e)})