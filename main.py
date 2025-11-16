from fastapi import FastAPI, Request
from fastapi.responses import HTMLResponse, RedirectResponse
from fastapi.staticfiles import StaticFiles
from fastapi.templating import Jinja2Templates
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.gzip import GZipMiddleware
import uvicorn
import os

# Import services and queries
from routes.campaign_routes import router as campaign_router
from routes.product_routes import router as products_router
from routes.sequence_routes import router as sequences_router
from routes.contacts_router import router as contacts_router


# Initialize FastAPI app
app = FastAPI(
    title="AI Cold Email Automation",
    description="Optimized Cold Email Outreach Platform",
    version="2.0.0"
)


# Add performance middleware
app.add_middleware(GZipMiddleware, minimum_size=1000)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Mount static files
static_dir = os.path.join(os.path.dirname(__file__), "static")
if os.path.exists(static_dir):
    app.mount("/static", StaticFiles(directory="static"), name="static")
else:
    print(f"Warning: Static directory not found at {static_dir}")

# Setup Jinja2 templates
templates = Jinja2Templates(directory="templates")


# Include routers for better organization
app.include_router(products_router)
app.include_router(campaign_router)
app.include_router(contacts_router)
app.include_router(sequences_router)

# ==================== ROOT ROUTES ====================

@app.get("/", response_class=HTMLResponse)
async def root(request: Request):
    """Root redirect to contacts page"""
    return RedirectResponse(url="/contacts")



# ==================== PRODUCT ROUTES ====================

# ==================== CAMPAIGN ROUTES ====================











# ==================== EMAIL ROUTES ====================


# ==================== APPLICATION STARTUP ====================

if __name__ == "__main__":
    port = int(os.environ.get("PORT", 8000))
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=port,
        reload=True
    )
