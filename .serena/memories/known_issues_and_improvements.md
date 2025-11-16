# Known Issues and Improvements

This file documents known issues, technical debt, and recommended improvements based on the SECURITY_AND_ISSUES_ANALYSIS.md.

## Critical Issues (Priority 1)

### 1. Database Connection Pooling
**Status**: Not implemented
**Issue**: Creates new database connection for every request, leading to connection exhaustion under load
**Location**: `database.py:6-15`
**Reference**: See `CONNECTION_POOLING_GUIDE.md` for implementation options
**Recommendation**: Implement PyODBC connection pooling (Option 1 in guide)

### 2. Hardcoded Credentials
**Status**: Present in code
**Issue**: Database credentials hardcoded in `config.py`
**Location**: `config.py:5-8`
**Fix**: Remove defaults, require all credentials from environment variables

### 3. No Authentication System
**Status**: Missing
**Issue**: All API endpoints are publicly accessible
**Impact**: Anyone can access, modify, or delete data
**Recommendation**: Implement JWT-based authentication with FastAPI security utilities

### 4. SQL Injection in Dynamic Queries
**Status**: Partial vulnerability
**Issue**: Column names in UPDATE queries not validated
**Location**: `queries.py` (dynamic field updates)
**Fix**: Implement field whitelist validation

## High Priority Issues

### 5. Bare Exception Handlers
**Status**: Multiple instances
**Issue**: Catches all exceptions including system signals, masks real errors
**Locations**: Throughout codebase
**Fix**: Use specific exception types

### 6. CORS Too Permissive
**Status**: Allows all origins
**Issue**: `allow_origins=["*"]` with `allow_credentials=True`
**Location**: `main.py:27-33`
**Fix**: Restrict to specific domains

### 7. Webhook URLs Exposed
**Status**: Hardcoded in server code
**Issue**: n8n webhook URLs visible in codebase
**Location**: `contacts_router.py`
**Fix**: Move to environment variables, add signature verification

### 8. No Rate Limiting
**Status**: Missing
**Issue**: Webhook endpoints can be spammed
**Fix**: Implement slowapi or similar rate limiting

## Medium Priority Issues

### 9. CSV Upload Vulnerabilities
**Status**: Multiple issues
- No file size limit
- No row limit
- Weak email validation
**Location**: `ContactService.py:70-142`

### 10. SPA Navigation Edge Cases
**Status**: Several known issues
- Script re-execution memory leaks
- Modal state persistence
- Network failure handling
**Location**: `static/js/spa-navigation.js`

### 11. Email Validation Too Weak
**Status**: Only checks if not empty
**Location**: `ContactService.py:106-109`
**Fix**: Use proper email regex or email-validator library

### 12. Cascade Delete Without Warning
**Status**: Dangerous operation
**Issue**: Deleting contact deletes all sequences and emails without confirmation
**Fix**: Show impact statistics, implement soft delete

## Low Priority / Enhancements

### 13. No Logging/Monitoring
**Status**: Missing
**Recommendation**: Add structured logging with rotating file handlers

### 14. No API Versioning
**Status**: URLs like `/api/contacts` instead of `/api/v1/contacts`
**Impact**: Breaking changes affect all clients

### 15. No Health Check Endpoint
**Status**: Missing
**Recommendation**: Add `/health` endpoint for monitoring

### 16. No Testing Framework
**Status**: No tests configured
**Recommendation**: Add pytest with async support

### 17. No Linting/Formatting
**Status**: No black, flake8, isort, mypy configured
**Recommendation**: Add pre-commit hooks

### 18. Timezone Issues
**Status**: Using `GETDATE()` instead of `GETUTCDATE()`
**Impact**: Inconsistent timestamps across timezones

## Design Patterns and Best Practices

### Recommended Improvements

1. **Service Layer Pattern**
   - Currently: Mixed responsibilities
   - Recommended: Clear separation between routes, services, and data access

2. **Dependency Injection**
   - Use FastAPI's `Depends()` for database connections and services

3. **Response Models**
   - Explicitly define response models for all endpoints
   - Use Pydantic's `response_model` parameter

4. **Error Handling**
   - Centralized error handler middleware
   - Consistent error response format

5. **Background Tasks**
   - Use FastAPI's `BackgroundTasks` for async operations
   - Webhook calls, email sending, etc.

6. **Caching**
   - Consider Redis for frequently accessed data
   - Product/Campaign lookups, etc.

## Performance Optimizations Needed

1. **Database Indexes**
   - Review all queries and ensure proper indexing
   - Already has many indexes (see README_ORIGINAL.md)

2. **Query Optimization**
   - Use stored procedures for complex operations
   - Batch operations where possible

3. **Response Compression**
   - Already has GZip middleware ✓

4. **Static File CDN**
   - Consider CDN for production static assets

## Documentation Needs

1. API documentation (OpenAPI/Swagger is auto-generated ✓)
2. Database schema documentation
3. Deployment guide
4. User manual
5. Developer onboarding guide (this memory system helps!)

## Future Considerations

1. **Microservices**: If scaling, consider splitting into services
2. **Message Queue**: For reliable background job processing
3. **Real-time Updates**: WebSockets for live notifications
4. **Advanced Analytics**: Time-series database for metrics
5. **Multi-tenancy**: If supporting multiple organizations
