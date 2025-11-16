from fastapi import APIRouter, Request, Form, UploadFile, File, Query
from fastapi.responses import HTMLResponse, JSONResponse
from fastapi.templating import Jinja2Templates
from typing import Optional
import httpx

from queries import ContactQueries, CampaignQueries, ProductQueries, SequenceQueries
from services.ContactService import ContactService

# ✅ Initialize router (NOT app)
router = APIRouter()

# Setup templates
templates = Jinja2Templates(directory="templates")





@router.get("/contacts", response_class=HTMLResponse)
async def contacts_page(
    request: Request,
    page: int = Query(1, ge=1, description="Page number (min: 1)"),
    page_size: int = Query(10, ge=5, le=100, description="Items per page"),
    search_term: Optional[str] = None
):
    """Display contacts management page with pagination"""
    try:
        # Get paginated contacts using the paginated method
        contacts = ContactService.get_contacts_paginated(
            page=page,
            page_size=page_size,
            search_term=search_term,
            campaign_id=request.query_params.get('campaign_id'),
            product_id=request.query_params.get('product_id'),
            status=request.query_params.get('status')
        )
        
        # Get all products and campaigns for filters
        products = ProductQueries.get_all_products() or []
        campaigns = CampaignQueries.get_all_campaigns() or []
        
        # Get total count for pagination
        total_count = ContactService.get_contacts_count(
            search_term=search_term,
            campaign_id=request.query_params.get('campaign_id'),
            product_id=request.query_params.get('product_id'),
            status=request.query_params.get('status')
        )
        
        # Calculate total pages
        total_pages = (total_count + page_size - 1) // page_size if page_size > 0 else 1
        
    except Exception as e:
        print(f"Error loading contacts page: {str(e)}")
        # If database connection fails, return empty lists
        contacts_data = {'contacts': [], 'total_count': 0}
        products = []
        campaigns = []
        total_count = 0
        total_pages = 1
    
    return templates.TemplateResponse(
        "contacts.html",
        {
            "request": request,
            "contacts": contacts or [],
            "products": products,
            "campaigns": campaigns,
            "current_page": page,
            "page_size": page_size,
            "total_count": total_count,
            "total_pages": total_pages,
            "search_term": search_term or ""
        }
    )


@router.get("/contacts/{contact_id}", response_class=HTMLResponse)
async def contact_detail(request: Request, contact_id: int):
    """Display contact detail page with sequence information"""
    try:
        contact = ContactService.get_contact(contact_id)
        if not contact:
            return JSONResponse(status_code=404, content={"error": "Contact not found"})
        
        sequences = SequenceQueries.get_all_sequences(contact_id=contact_id) or []
        
        # Get email logs for each sequence
        sequence_details = []
        for seq in sequences:
            emails = SequenceQueries.get_sequence_emails(seq['SequenceID'])
            sequence_details.append({
                'sequence': seq,
                'emails': emails
            })
        
        return templates.TemplateResponse(
            "contact_detail.html",
            {
                "request": request,
                "contact": contact,
                "sequence_details": sequence_details
            }
        )
    except Exception as e:
        return JSONResponse(
            status_code=500,
            content={"error": f"Failed to load contact: {str(e)}"}
        )


# UPDATE the API endpoint parameters
@router.get("/api/contacts")
async def get_contacts(
     page: int = Query(1, ge=1, description="Page number (min: 1)"),                    # CHANGE: New parameter
    page_size: int = 20,
    search_term: Optional[str] = None,
    campaign_id: Optional[int] = None,
    product_id: Optional[int] = None,
    status: Optional[str] = None
):
    """Production-ready pagination with total counts"""
    try:
        # Get paginated contacts
        contacts = ContactService.get_contacts_paginated(
            page=page,
            page_size=page_size,
            search_term=search_term,
            campaign_id=campaign_id,
            product_id=product_id,
            status=status
        ) or []
        
        # Get total count
        total_count = ContactService.get_contacts_count(
            search_term=search_term,
            campaign_id=campaign_id,
            product_id=product_id,
            status=status
        )
        
        # Calculate pagination info
        total_pages = (total_count + page_size - 1) // page_size if total_count > 0 else 0
        
        return {
            "contacts": contacts,
            "pagination": {
                "current_page": page,
                "page_size": page_size,
                "total_count": total_count,
                "total_pages": total_pages,
                "has_previous": page > 1,
                "has_next": page < total_pages
            }
        }
        
    except Exception as e:
        return JSONResponse(
            status_code=500,
            content={"error": f"Failed to fetch contacts: {str(e)}"}
        )

@router.get("/api/contacts/{contact_id}")
async def get_contact(contact_id: int):
    """Retrieve a specific contact by ID"""
    try:
        contact = ContactService.get_contact(contact_id)
        if not contact:
            return JSONResponse(status_code=404, content={"error": "Contact not found"})
        return contact
    except Exception as e:
        return JSONResponse(
            status_code=500,
            content={"error": f"Failed to fetch contact: {str(e)}"}
        )


@router.post("/api/contacts")
async def create_contact(
    EmailAddress: str = Form(...),
    FirstName: Optional[str] = Form(None),
    LastName: Optional[str] = Form(None),
    LinkedInURL: Optional[str] = Form(None),
    ProductID: Optional[int] = Form(None),
    CampaignID: Optional[int] = Form(None)
):
    """Create contact using optimized stored procedure"""
    try:
        contact_data = {
            "EmailAddress": EmailAddress,
            "FirstName": FirstName,
            "LastName": LastName,
            "LinkedInURL": LinkedInURL,
            "ProductID": ProductID,
            "CampaignID": CampaignID
        }
        result = ContactService.create_contact(contact_data)
        return {"message": "Contact processed", "result": result}
    except Exception as e:
        return JSONResponse(
            status_code=500,
            content={"error": f"Failed to create contact: {str(e)}"}
        )


@router.post("/api/contacts/bulk-upload")
async def bulk_upload_contacts(
    file: UploadFile = File(...),
    campaign_id: Optional[int] = Form(None),
    product_id: Optional[int] = Form(None)
):
    """Bulk upload contacts from CSV file with optional campaign and product assignment"""
    try:
        content = await file.read()
        result = await ContactService.bulk_upload_csv(content, campaign_id=campaign_id, product_id=product_id)
        return result
    except Exception as e:
        return JSONResponse(
            status_code=500,
            content={"error": f"Failed to bulk upload contacts: {str(e)}"}
        )


@router.put("/api/contacts/{contact_id}")
async def update_contact(contact_id: int, contact_data: dict):
    """Update contact details"""
    try:
        ContactService.update_contact(contact_id, contact_data)
        return {"message": "Contact updated successfully"}
    except Exception as e:
        return JSONResponse(
            status_code=500,
            content={"error": f"Failed to update contact: {str(e)}"}
        )


@router.delete("/api/contacts/bulk")
async def bulk_delete_contacts(request: Request):
    """Delete multiple contacts"""
    try:
        data = await request.json()
        contact_ids = data if isinstance(data, list) else data.get('contact_ids', [])
        
        if not contact_ids:
            return JSONResponse(
                status_code=400,
                content={"error": "No contact IDs provided"}
            )
        
        success_count = 0
        failed_count = 0
        
        for contact_id in contact_ids:
            try:
                result = ContactQueries.delete_contact(contact_id)
                if result:
                    success_count += 1
                else:
                    failed_count += 1
            except:
                failed_count += 1
        
        return {
            "message": f"Deleted {success_count} contacts successfully. {failed_count} failed.",
            "success_count": success_count,
            "failed_count": failed_count
        }
    except Exception as e:
        return JSONResponse(
            status_code=500,
            content={"error": f"Failed to bulk delete contacts: {str(e)}"}
        )


@router.delete("/api/contacts/{contact_id}")
async def delete_contact(contact_id: int):
    """Delete a contact"""
    try:
        result = ContactQueries.delete_contact(contact_id)
        if result:
            return {"message": "Contact deleted successfully"}
        else:
            return JSONResponse(
                status_code=500,
                content={"error": "Failed to delete contact"}
            )
    except Exception as e:
        return JSONResponse(
            status_code=500,
            content={"error": f"Failed to delete contact: {str(e)}"}
        )


@router.patch("/api/contacts/bulk-status")
async def bulk_update_status(request: Request):
    """Update status for multiple contacts"""
    try:
        data = await request.json()
        contact_ids = data.get('contact_ids', [])
        status = data.get('status', '')
        
        success_count = 0
        failed_count = 0
        
        for contact_id in contact_ids:
            try:
                result = ContactQueries.update_contact_status(contact_id, status)
                if result:
                    success_count += 1
                else:
                    failed_count += 1
            except:
                failed_count += 1
        
        return {
            "message": f"Updated {success_count} contacts successfully. {failed_count} failed.",
            "success_count": success_count,
            "failed_count": failed_count
        }
    except Exception as e:
        return JSONResponse(
            status_code=500,
            content={"error": f"Failed to bulk update status: {str(e)}"}
        )


@router.get("/api/contacts/search")
async def search_contacts(q: str):
    """Search contacts by query"""
    try:
        return ContactService.search(q)
    except Exception as e:
        return JSONResponse(
            status_code=500,
            content={"error": f"Search failed: {str(e)}"}
        )


# ==================== WEBHOOK PROXY ROUTES ====================

@router.get("/api/webhooks/start-scraping")
async def start_scraping_webhook():
    """Proxy endpoint to call scraping webhook (avoids CORS issues)"""
    webhook_url = "https://quasivo.app.n8n.cloud/webhook/1ad75ccd-aaec-4f54-becc-310355a42b14"
    try:
        async with httpx.AsyncClient(timeout=30.0) as client:
            response = await client.get(webhook_url)
            response.raise_for_status()
            
            # Try to parse as JSON
            try:
                data = response.json()
                return JSONResponse(content=data, status_code=response.status_code)
            except (ValueError, TypeError):
                # If not JSON, return as text
                return JSONResponse(
                    content={"message": response.text, "status": "success"},
                    status_code=response.status_code
                )
    except httpx.TimeoutException:
        return JSONResponse(
            status_code=504,
            content={"error": "Webhook request timed out"}
        )
    except httpx.HTTPStatusError as e:
        return JSONResponse(
            status_code=e.response.status_code,
            content={"error": f"Webhook returned error: {e.response.status_code}"}
        )
    except Exception as e:
        return JSONResponse(
            status_code=500,
            content={"error": f"Failed to call webhook: {str(e)}"}
        )


@router.get("/api/webhooks/start-email-campaign")
async def start_email_campaign_webhook():
    """Proxy endpoint to call email campaign webhook (avoids CORS issues)"""
    webhook_url = "https://quasivo.app.n8n.cloud/webhook/ef653d57-f3dd-45b5-ac58-93876d714eb8"
    try:
        async with httpx.AsyncClient(timeout=30.0) as client:
            response = await client.get(webhook_url)
            response.raise_for_status()
            
            # Try to parse as JSON
            try:
                data = response.json()
                return JSONResponse(content=data, status_code=response.status_code)
            except (ValueError, TypeError):
                # If not JSON, return as text
                return JSONResponse(
                    content={"message": response.text, "status": "success"},
                    status_code=response.status_code
                )
    except httpx.TimeoutException:
        return JSONResponse(
            status_code=504,
            content={"error": "Webhook request timed out"}
        )
    except httpx.HTTPStatusError as e:
        return JSONResponse(
            status_code=e.response.status_code,
            content={"error": f"Webhook returned error: {e.response.status_code}"}
        )
    except Exception as e:
        return JSONResponse(
            status_code=500,
            content={"error": f"Failed to call webhook: {str(e)}"}
        )
