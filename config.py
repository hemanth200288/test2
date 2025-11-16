from pydantic_settings import BaseSettings
from functools import lru_cache

class Settings(BaseSettings):
    DATABASE_SERVER: str = "knackhookdev.database.windows.net"
    DATABASE_NAME: str = "KnackHookDev"
    DATABASE_USERNAME: str = "knackhookdev"
    DATABASE_PASSWORD: str = "KnackHook@$"
    
    # Map from .env file
    AZURE_DB_SERVER: str = ""
    AZURE_DB_NAME: str = ""
    DATABASE_USER: str = ""
    
    def __init__(self, **kwargs):
        super().__init__(**kwargs)
        # Use Azure settings if available
        if self.AZURE_DB_SERVER:
            self.DATABASE_SERVER = self.AZURE_DB_SERVER
        if self.AZURE_DB_NAME:
            self.DATABASE_NAME = self.AZURE_DB_NAME
        if self.DATABASE_USER:
            self.DATABASE_USERNAME = self.DATABASE_USER
    
    class Config:
        env_file = ".env"
        extra = "ignore"  # Ignore extra fields from .env file

@lru_cache()
def get_settings():
    return Settings()

def get_connection_string():
    settings = get_settings()
    return (
        f"DRIVER={{ODBC Driver 18 for SQL Server}};"
        f"SERVER={settings.DATABASE_SERVER};"
        f"DATABASE={settings.DATABASE_NAME};"
        f"UID={settings.DATABASE_USERNAME};"
        f"PWD={settings.DATABASE_PASSWORD};"
        f"Encrypt=yes;"
        f"TrustServerCertificate=no;"
        f"Connection Timeout=30;"
    )
