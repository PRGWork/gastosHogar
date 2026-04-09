from pydantic_settings import BaseSettings
from typing import List

class Settings(BaseSettings):
    port: int = 5004
    debug: bool = True
    database_url: str = "mongodb://localhost:27017"
    database_name: str = "gestion_hogar"
    cors_origins: List[str] = ["http://localhost:3004"]
    
    # JWT Settings
    jwt_secret_key: str = "your-secret-key-change-in-production"
    jwt_algorithm: str = "HS256"
    access_token_expire_minutes: int = 30
    refresh_token_expire_days: int = 7
    
    class Config:
        env_file = ".env"
        case_sensitive = False

settings = Settings()
