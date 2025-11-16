# Task Completion Checklist

When completing a task in this project, follow these steps:

## 1. Code Quality Checks

### Type Hints
- [ ] All functions have proper type hints for parameters
- [ ] All functions have return type annotations
- [ ] `Optional` used for nullable values

### Error Handling
- [ ] Specific exception types (not bare `except:`)
- [ ] Database operations wrapped in try/except with rollback
- [ ] Appropriate HTTP status codes returned

### Security
- [ ] No SQL injection vulnerabilities (use parameterized queries)
- [ ] Input validation with Pydantic models
- [ ] No hardcoded credentials
- [ ] Sensitive data not logged

## 2. Testing (Manual - No Framework Configured)

### API Endpoints
- [ ] Test with curl or httpx
- [ ] Verify response status codes
- [ ] Verify response data structure
- [ ] Test error cases (invalid input, missing data)

### Database Operations
- [ ] Verify data is correctly saved
- [ ] Check for data integrity issues
- [ ] Test rollback on errors

### Frontend (if applicable)
- [ ] Test in browser
- [ ] Verify SPA navigation works
- [ ] Check for JavaScript errors in console
- [ ] Test form submissions

## 3. Code Style Compliance

- [ ] Follow naming conventions (PascalCase for classes, snake_case for functions)
- [ ] Database columns use PascalCase (SQL Server convention)
- [ ] Consistent indentation (4 spaces)
- [ ] Remove unused imports
- [ ] Remove debug print statements

## 4. Documentation

- [ ] Update docstrings for complex functions
- [ ] Update README if architecture changed
- [ ] Document any new environment variables needed
- [ ] Update API documentation (OpenAPI auto-generated)

## 5. Performance Considerations

- [ ] Check for N+1 query problems
- [ ] Use bulk operations where possible
- [ ] Consider database indexing for new queries
- [ ] Review CONNECTION_POOLING_GUIDE.md if adding heavy DB operations

## 6. Security Review

- [ ] Review SECURITY_AND_ISSUES_ANALYSIS.md for relevant concerns
- [ ] Validate all user inputs
- [ ] Sanitize data before display (XSS prevention)
- [ ] Check authentication/authorization (if implemented)
- [ ] Review webhook security if adding integrations

## 7. Version Control

### Before Committing
```bash
# Check status
git status

# Review changes
git diff

# Stage relevant files only
git add <specific-files>
```

### Commit Message Format
```
<type>: <short description>

<optional detailed description>

<optional breaking changes>
```

Types: `feat`, `fix`, `refactor`, `docs`, `style`, `test`, `chore`

Example:
```
feat: Add bulk delete functionality for contacts

- Implemented /api/contacts/bulk-delete endpoint
- Added transaction support for atomic operations
- Updated frontend with bulk selection UI
```

### After Committing
```bash
# Push to remote
git push origin main

# Create backup branch (optional)
git branch backup-YYYYMMDD
```

## 8. Deployment Checklist (if deploying)

- [ ] Update requirements.txt if dependencies changed
- [ ] Set environment variables on production
- [ ] Test database connection on production
- [ ] Verify static files are accessible
- [ ] Check logs for errors after deployment
- [ ] Test critical user paths in production

## 9. Recommended (Currently Not Configured)

### Linting (Add if needed)
```bash
# Install: pip install black flake8 isort
black .
isort .
flake8 .
```

### Type Checking (Add if needed)
```bash
# Install: pip install mypy
mypy .
```

### Testing (Add if needed)
```bash
# Install: pip install pytest pytest-asyncio
pytest
```

## Common Gotchas

1. **Database connections**: Always use context manager (`with get_db_connection()`)
2. **Type hints**: Remember to import from `typing` module
3. **Pydantic**: Use `EmailStr` for emails, not plain `str`
4. **Async/Await**: Route handlers should be `async def`
5. **CORS**: Currently allows all origins (`*`) - may need restriction
6. **Environment variables**: Never commit `.env` file to git

## Emergency Rollback

If something breaks:
```bash
# View recent commits
git log --oneline -10

# Rollback to previous commit
git reset --hard HEAD~1

# Or rollback to specific commit
git reset --hard <commit-hash>

# Force push (if already pushed)
git push origin main --force
```
