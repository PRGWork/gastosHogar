from pydantic_settings import BaseSettings
from typing import List

class Settings(BaseSettings):
    port: int = 5001
    debug: bool = True
    database_url: str = "mongodb://localhost:27017"
    database_name: str = "gestion_hogar"
    cors_origins: List[str] = ["http://localhost:3001"]
    jwt_secret_key: str = "your_secret_key_here"
    jwt_algorithm: str = "HS256"
    
    class Config:
        env_file = ".env"
        case_sensitive = False

settings = Settings()
