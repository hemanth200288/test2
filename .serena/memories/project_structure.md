# Project Structure

## Directory Layout

```
deploy/
├── .env                          # Environment variables (not in git)
├── .serena/                      # Serena configuration
├── main.py                       # Application entry point
├── config.py                     # Configuration settings (Pydantic)
├── database.py                   # Database connection utilities
├── queries.py                    # Database queries
├── schemas.py                    # Pydantic data models
├── requirements.txt              # Python dependencies
├── README_ORIGINAL.md            # Project documentation
├── CONNECTION_POOLING_GUIDE.md   # DB pooling implementation guide
├── SECURITY_AND_ISSUES_ANALYSIS.md  # Security audit & issues
│
├── routes/                       # FastAPI route handlers
│   ├── campaign_routes.py        # Campaign management endpoints
│   ├── contacts_router.py        # Contact management endpoints
│   ├── product_routes.py         # Product management endpoints
│   ├── sequence_routes.py        # Email sequence endpoints
│   └── analytics_routes.py       # Analytics endpoints
│
├── services/                     # Business logic layer
│   ├── campaign_service.py       # Campaign operations
│   ├── ContactService.py         # Contact operations (CSV upload, etc.)
│   ├── product_service.py        # Product operations
│   ├── sequence_service.py       # Sequence operations
│   ├── email_service.py          # Email operations
│   └── analytics_service.py      # Analytics operations
│
├── templates/                    # Jinja2 HTML templates
│   ├── base.html                 # Base template with common elements
│   ├── contacts.html             # Contact list page
│   ├── contact_detail.html       # Single contact view
│   ├── campaigns.html            # Campaign management
│   ├── products.html             # Product management
│   ├── sequences.html            # Sequence list
│   ├── sequence_detail.html      # Sequence details
│   ├── thread_view.html          # Email thread view
│   ├── analytics.html            # Analytics dashboard
│   └── login.html                # Login page (if auth implemented)
│
├── static/                       # Static assets
│   ├── css/                      # Stylesheets
│   ├── js/                       # JavaScript files
│   │   ├── contacts.js
│   │   ├── contacts-fixed.js
│   │   ├── campaigns.js
│   │   ├── products.js
│   │   ├── sequences.js
│   │   ├── sequence_detail.js
│   │   └── spa-navigation.js     # Single-page app navigation
│   └── images/                   # Image assets
│
├── models/                       # (if exists) SQLAlchemy models
├── ai/                           # AI/ML related code
├── venv9/                        # Virtual environment
└── __pycache__/                  # Python bytecode cache
```

## Key Files

### Application Entry
- **`main.py`**: FastAPI application initialization, middleware setup, router registration

### Configuration
- **`config.py`**: Pydantic settings, database connection strings
- **`.env`**: Environment variables (DATABASE_SERVER, DATABASE_NAME, etc.)

### Database Layer
- **`database.py`**: Connection management, query execution utilities
- **`queries.py`**: SQL queries organized by domain
- **`schemas.py`**: Pydantic models for request/response validation

### Routes (API Endpoints)
All routes follow pattern: `/api/{resource}/{action}`
- **Campaign routes**: `/api/campaigns/*`
- **Contact routes**: `/api/contacts/*`
- **Product routes**: `/api/products/*`
- **Sequence routes**: `/api/sequences/*`
- **Analytics routes**: `/api/analytics/*`

### Services (Business Logic)
- Separate service per domain
- Handle complex operations, data transformation
- Called by route handlers

### Frontend
- **Templates**: Server-rendered HTML with Jinja2
- **Static files**: CSS, JS for interactivity
- **SPA Navigation**: Custom JavaScript for seamless page transitions

## Data Flow

```
Request → Route Handler → Service Layer → Database Queries → Database
                                    ↓
                                Pydantic Validation
                                    ↓
                                Response
```

## Important Notes

1. **Database schema** is defined in SQL Server, not in Python ORM
2. **No migrations tool** configured (would need Alembic if switching to SQLAlchemy)
3. **Static files** served directly by FastAPI
4. **Templates** rendered server-side, enhanced with JavaScript
5. **Virtual environment** (`venv9/`) should not be committed to git
