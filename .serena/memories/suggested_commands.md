# Suggested Commands

## Development Commands

### Running the Application

#### Development Mode (with auto-reload)
```bash
python main.py
# Or explicitly with uvicorn:
uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

#### Production Mode
```bash
gunicorn main:app -w 4 -k uvicorn.workers.UvicornWorker --bind 0.0.0.0:8000
```

### Environment Setup

#### Create Virtual Environment
```bash
python -m venv venv

# Activate (Linux/Mac)
source venv/bin/activate

# Activate (Windows WSL - current system)
source venv/bin/activate

# Activate (Windows CMD)
venv\Scripts\activate.bat
```

#### Install Dependencies
```bash
pip install -r requirements.txt
```

#### Update Dependencies
```bash
pip freeze > requirements.txt
```

### Database Operations

#### Test Database Connection
```bash
python -c "from database import execute_query; print(execute_query('SELECT 1'))"
```

#### Run SQL Scripts
```bash
# Connect to database and run scripts (manual)
# Use Azure Data Studio or SQL Server Management Studio
```

### Testing

**Note**: No testing framework is currently configured. Recommended to add:
```bash
# Install pytest (not currently in requirements.txt)
pip install pytest pytest-asyncio httpx

# Run tests (once configured)
pytest
pytest -v  # Verbose
pytest --cov  # With coverage
```

### Code Quality

**Note**: No linting/formatting tools configured. Recommended:
```bash
# Install tools (not in requirements.txt)
pip install black isort flake8 mypy

# Format code
black .

# Sort imports
isort .

# Lint
flake8 .

# Type checking
mypy .
```

### Git Operations

```bash
# Status
git status

# Stage changes
git add .

# Commit
git commit -m "description"

# Push
git push origin main
```

## Deployment Commands

### Azure Deployment (if configured)
```bash
# Login
az login

# Deploy
az webapp up --name <app-name> --resource-group <rg-name>

# View logs
az webapp log tail --name <app-name> --resource-group <rg-name>
```

## Utility Commands

### Check Python Version
```bash
python --version
```

### List Installed Packages
```bash
pip list
```

### Find Files
```bash
find . -name "*.py"  # Find Python files
grep -r "search_term" .  # Search in files
```

### View Logs (if logging configured)
```bash
tail -f logs/app.log
```

## API Testing

### Using curl
```bash
# Health check
curl http://localhost:8000/

# Get contacts
curl http://localhost:8000/api/contacts

# Create contact
curl -X POST http://localhost:8000/api/contacts \
  -H "Content-Type: application/json" \
  -d '{"EmailAddress": "test@example.com", "FirstName": "Test"}'
```

### Using httpx (Python)
```python
import httpx
response = httpx.get("http://localhost:8000/api/contacts")
print(response.json())
```

## System Information (WSL2/Linux)
```bash
# Check OS
uname -a

# Disk usage
df -h

# Memory usage
free -h

# Process list
ps aux | grep python
```
