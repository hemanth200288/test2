from fastapi import APIRouter, Request, Form, Query
from fastapi.responses import HTMLResponse, JSONResponse
from fastapi.templating import Jinja2Templates
from typing import Optional

from queries import CampaignQueries
from services.ContactService import ContactService

# Initialize router (NOT app)
router = APIRouter()

# Setup templates
templates = Jinja2Templates(directory="templates")

@router.get("/campaigns", response_class=HTMLResponse)
async def campaigns_page(
    request: Request, 
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    search: Optional[str] = Query(None)
):
    """Display campaigns management page with pagination"""
    try:
        # Get paginated campaigns
        campaigns = CampaignQueries.get_campaigns_paginated(
            page=page, 
            page_size=page_size, 
            search_term=search
        ) or []
        
        # Get total count for pagination
        total_count = CampaignQueries.get_campaigns_count(search_term=search)
        total_pages = (total_count + page_size - 1) // page_size
        
        return templates.TemplateResponse(
            "campaigns.html",
            {
                "request": request, 
                "campaigns": campaigns,
                "current_page": page,
                "page_size": page_size,
                "total_count": total_count,
                "total_pages": total_pages,
                "search_term": search
            }
        )
    except Exception as e:
        print(f"Error loading campaigns page: {str(e)}")
        return templates.TemplateResponse(
            "campaigns.html",
            {
                "request": request, 
                "campaigns": [],
                "current_page": 1,
                "page_size": 20,
                "total_count": 0,
                "total_pages": 0,
                "search_term": None
            }
        )

# ... rest of your existing routes remain the same ...

# ✅ CORRECT: Use @router, NOT @app
@router.get("/campaigns", response_class=HTMLResponse)
async def campaigns_page(
    request: Request, 
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    search: Optional[str] = Query(None)
):
    """Display campaigns management page with pagination"""
    try:
        # Get paginated campaigns
        campaigns = CampaignQueries.get_campaigns_paginated(
            page=page, 
            page_size=page_size, 
            search_term=search
        )
        
        # Get total count for pagination
        total_count = CampaignQueries.get_campaigns_count(search_term=search)
        total_pages = max(1, (total_count + page_size - 1) // page_size) if total_count > 0 else 1
        
        return templates.TemplateResponse(
            "campaigns.html",
            {
                "request": request, 
                "campaigns": campaigns,
                "current_page": page,
                "page_size": page_size,
                "total_count": total_count,
                "total_pages": total_pages,
                "search_term": search
            }
        )
    except Exception as e:
        print(f"Error loading campaigns page: {str(e)}")
        return templates.TemplateResponse(
            "campaigns.html",
            {
                "request": request, 
                "campaigns": [],
                "current_page": 1,
                "page_size": 20,
                "total_count": 0,
                "total_pages": 1,
                "search_term": None
            }
        )

@router.get("/campaigns/{campaign_id}", response_class=HTMLResponse)
async def campaign_detail(request: Request, campaign_id: int):
    """Display campaign detail page with performance metrics"""
    try:
        campaign = CampaignQueries.get_campaign_by_id(campaign_id)
        
        if not campaign:
            return JSONResponse(status_code=404, content={"error": "Campaign not found"})
        
        # Get campaign performance metrics
        performance = CampaignQueries.get_campaign_performance(campaign_id)
        
        # Get associated contacts
        contacts = ContactService.get_contacts(campaign_id=campaign_id) or []
        
        return templates.TemplateResponse(
            "campaign_detail.html",
            {
                "request": request,
                "campaign": campaign,
                "performance": performance,
                "contacts": contacts
            }
        )
    except Exception as e:
        print(f"Error loading campaign detail: {str(e)}")
        return JSONResponse(
            status_code=500,
            content={"error": f"Failed to load campaign: {str(e)}"}
        )


@router.get("/api/campaigns")
async def get_campaigns():
    """Retrieve all campaigns"""
    try:
        campaigns = CampaignQueries.get_all_campaigns()
        # Convert all datetime objects to strings for JSON serialization
        if campaigns:
            for campaign in campaigns:
                for key, value in list(campaign.items()):
                    if hasattr(value, 'isoformat'):  # Check if it's a datetime object
                        campaign[key] = value.isoformat()
        return JSONResponse(content=campaigns)
    except Exception as e:
        return JSONResponse(
            status_code=500,
            content={"error": f"Failed to fetch campaigns: {str(e)}"}
        )


@router.get("/api/campaigns/{campaign_id}")
async def get_campaign(campaign_id: int):
    """Retrieve a single campaign by ID"""
    try:
        campaign = CampaignQueries.get_campaign_by_id(campaign_id)
        if not campaign:
            return JSONResponse(
                status_code=404,
                content={"error": "Campaign not found"}
            )
        # Convert datetime objects to strings for JSON serialization
        if campaign:
            for key, value in list(campaign.items()):
                if hasattr(value, 'isoformat'):  # Check if it's a datetime object
                    campaign[key] = value.isoformat()
        return JSONResponse(content=campaign)
    except Exception as e:
        return JSONResponse(
            status_code=500,
            content={"error": f"Failed to fetch campaign: {str(e)}"}
        )


@router.post("/api/campaigns")
async def create_campaign(
    CampaignName: str = Form(...),
    CampaignDescription: Optional[str] = Form(None)
):
    """Create a new campaign"""
    try:
        campaign_data = {
            "CampaignName": CampaignName,
            "CampaignDescription": CampaignDescription
        }
        CampaignQueries.create_campaign(campaign_data)
        return {"message": "Campaign created successfully"}
    except Exception as e:
        return JSONResponse(
            status_code=500,
            content={"error": f"Failed to create campaign: {str(e)}"}
        )


@router.put("/api/campaigns/{campaign_id}")
async def update_campaign(
    campaign_id: int,
    CampaignName: str = Form(...),
    CampaignDescription: Optional[str] = Form(None)
):
    """Update campaign details"""
    try:
        campaign_data = {
            "CampaignName": CampaignName,
            "CampaignDescription": CampaignDescription
        }
        CampaignQueries.update_campaign(campaign_id, campaign_data)
        return {"message": "Campaign updated successfully"}
    except Exception as e:
        return JSONResponse(
            status_code=500,
            content={"error": f"Failed to update campaign: {str(e)}"}
        )


@router.delete("/api/campaigns/{campaign_id}")
async def delete_campaign(campaign_id: int):
    """Delete a campaign"""
    try:
        result = CampaignQueries.delete_campaign(campaign_id)
        if result.get('success'):
            return {
                "message": result.get('message', "Campaign deleted successfully")
            }
        else:
            return JSONResponse(
                status_code=400,
                content={
                    "error": result.get('message', "Failed to delete campaign")
                }
            )
    except Exception as e:
        return JSONResponse(
            status_code=500,
            content={"error": str(e)}
        )
