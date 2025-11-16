# Code Style and Conventions

## Python Style

### Type Hints
- **Required** for all function parameters and return types
- Use `Optional[Type]` for nullable values
- Use `typing` module types (List, Dict, Optional, etc.)

Example:
```python
def get_contact_by_id(contact_id: int) -> Optional[Dict]:
    ...
```

### Pydantic Models
- Use Pydantic `BaseModel` for all data schemas
- Define separate models for Create, Update, and Response
- Use `EmailStr` for email validation
- Default values with `Optional` types

Example:
```python
class ContactBase(BaseModel):
    FirstName: Optional[str] = None
    LastName: Optional[str] = None
    EmailAddress: EmailStr
    Status: Optional[str] = "Active"
```

### Database Operations
- Use context managers (`@contextmanager`) for database connections
- Always handle transactions with commit/rollback
- Use parameterized queries (?) to prevent SQL injection
- Return dictionaries from queries for JSON serialization

Example:
```python
@contextmanager
def get_db_connection():
    conn = pyodbc.connect(get_connection_string())
    try:
        yield conn
        conn.commit()
    except Exception as e:
        conn.rollback()
        raise e
    finally:
        conn.close()
```

### Route Organization
- Routes organized in separate modules under `routes/` directory
- Use FastAPI APIRouter for modular routing
- Async route handlers: `async def`
- RESTful naming conventions:
  - GET `/api/contacts` - List
  - GET `/api/contacts/{id}` - Detail
  - POST `/api/contacts` - Create
  - PUT `/api/contacts/{id}` - Update
  - DELETE `/api/contacts/{id}` - Delete

### Service Layer
- Business logic in `services/` directory
- Separate service modules for each domain (contacts, campaigns, products, etc.)
- Services call database queries, not routes directly

### Naming Conventions
- **PascalCase**: Classes, Pydantic models (e.g., `ContactBase`, `ProductCreate`)
- **snake_case**: Functions, variables, module names (e.g., `get_contact_by_id`, `contact_service`)
- **UPPERCASE**: Constants and environment variables (e.g., `DATABASE_SERVER`)
- **Database columns**: PascalCase to match SQL Server conventions (e.g., `ContactID`, `FirstName`)

### Error Handling
- Use FastAPI `HTTPException` for API errors
- Specific exception types over bare `except:`
- Log errors before raising
- Return appropriate HTTP status codes

### Configuration
- Use `pydantic-settings` for configuration management
- Environment variables loaded from `.env` file
- Settings cached with `@lru_cache()`
- Never hardcode credentials (use env vars)

### Documentation
- Use FastAPI's automatic OpenAPI documentation
- Docstrings for complex functions
- Type hints serve as inline documentation
