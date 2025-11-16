from fastapi import APIRouter, Request
from fastapi.responses import HTMLResponse, JSONResponse
from fastapi.templating import Jinja2Templates

from queries import SequenceQueries

# ✅ Initialize router (NOT app)
router = APIRouter()

# Setup templates
templates = Jinja2Templates(directory="templates")


# ==================== SEQUENCE ROUTES ====================

@router.get("/sequences", response_class=HTMLResponse)
async def sequences_page(request: Request):
    """Display sequences management page"""
    try:
        sequences = SequenceQueries.get_all_sequences() or []
        return templates.TemplateResponse(
            "sequences.html",
            {"request": request, "sequences": sequences}
        )
    except Exception as e:
        print(f"Error loading sequences page: {str(e)}")
        return templates.TemplateResponse(
            "sequences.html",
            {"request": request, "sequences": []}
        )


@router.get("/sequences/{sequence_id}", response_class=HTMLResponse)
async def sequence_detail(request: Request, sequence_id: int):
    """Display sequence detail page"""
    try:
        sequence = SequenceQueries.get_sequence_detail(sequence_id)
        emails = SequenceQueries.get_sequence_emails(sequence_id) or []
        
        if not sequence:
            return JSONResponse(status_code=404, content={"error": "Sequence not found"})
        
        return templates.TemplateResponse(
            "sequence_detail.html",
            {
                "request": request,
                "sequence": sequence,
                "emails": emails
            }
        )
    except Exception as e:
        return JSONResponse(
            status_code=500,
            content={"error": f"Failed to load sequence: {str(e)}"}
        )


@router.get("/sequences/{sequence_id}/thread", response_class=HTMLResponse)
async def sequence_thread_view(request: Request, sequence_id: int):
    """Display sequence thread view"""
    try:
        sequence = SequenceQueries.get_sequence_detail(sequence_id)
        emails = SequenceQueries.get_sequence_emails(sequence_id) or []
        
        if not sequence:
            return JSONResponse(status_code=404, content={"error": "Sequence not found"})
        
        return templates.TemplateResponse(
            "thread_view.html",
            {
                "request": request,
                "emails": emails,
                "sequence": sequence,
                "sequence_id": sequence_id
            }
        )
    except Exception as e:
        return JSONResponse(
            status_code=500,
            content={"error": f"Failed to load sequence thread: {str(e)}"}
        )


@router.get("/threads/{thread_id}", response_class=HTMLResponse)
async def thread_view(request: Request, thread_id: str):
    """Display thread view (legacy support)"""
    try:
        emails = SequenceQueries.get_thread_emails(thread_id) or []
        
        return templates.TemplateResponse(
            "thread_view.html",
            {
                "request": request,
                "emails": emails,
                "thread_id": thread_id
            }
        )
    except Exception as e:
        return JSONResponse(
            status_code=500,
            content={"error": f"Failed to load thread: {str(e)}"}
        )


@router.get("/api/sequences/{sequence_id}/emails")
async def get_sequence_emails(sequence_id: int):
    """Retrieve emails for a specific sequence"""
    try:
        return SequenceQueries.get_sequence_emails(sequence_id)
    except Exception as e:
        return JSONResponse(
            status_code=500,
            content={"error": f"Failed to fetch sequence emails: {str(e)}"}
        )


@router.post("/api/sequences/{sequence_id}/pause")
async def pause_sequence(sequence_id: int):
    """Pause a sequence"""
    try:
        SequenceQueries.pause_sequence(sequence_id)
        return {"message": "Sequence paused successfully"}
    except Exception as e:
        return JSONResponse(
            status_code=500,
            content={"error": f"Failed to pause sequence: {str(e)}"}
        )


@router.post("/api/sequences/{sequence_id}/resume")
async def resume_sequence(sequence_id: int):
    """Resume a paused sequence"""
    try:
        SequenceQueries.resume_sequence(sequence_id)
        return {"message": "Sequence resumed successfully"}
    except Exception as e:
        return JSONResponse(
            status_code=500,
            content={"error": f"Failed to resume sequence: {str(e)}"}
        )

@router.get("/api/sequences")
async def get_sequences_api(
    page: int = 1,
    page_size: int = 20,
    search_term: str = None,
    status: str = None
):
    """API endpoint to get sequences with pagination and filtering"""
    try:
        # Get paginated sequences
        sequences = SequenceQueries.get_sequences_paginated(
            page=page, 
            page_size=page_size,
            search_term=search_term,
            status=status
        ) or []
        
        # Get total count for pagination
        total_count = SequenceQueries.get_sequences_count(
            search_term=search_term,
            status=status
        )
        
        print(f"Returning {len(sequences)} sequences (page {page}, size {page_size}) from total {total_count}")
        
        return {
            "sequences": sequences,
            "pagination": {
                "current_page": page,
                "page_size": page_size,
                "total_count": total_count,
                "total_pages": (total_count + page_size - 1) // page_size  # Ceiling division
            }
        }
        
    except Exception as e:
        print(f"Error fetching sequences: {str(e)}")
        return JSONResponse(
            status_code=500,
            content={"error": f"Failed to fetch sequences: {str(e)}"}
        )