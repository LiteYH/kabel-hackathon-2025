from functools import lru_cache
from typing import Literal, Optional

from pydantic import Field
from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    # Basic app settings
    project_name: str = Field(default="Kabel Hackathon Backend", description="Application name")
    environment: Literal["development", "staging", "production"] = Field(
        default="development", description="Current deployment environment"
    )

    # Server/runtime settings (from .env)
    debug: bool = Field(default=False, description="Enable debug mode")
    host: str = Field(default="127.0.0.1", description="Host to bind the server to")
    port: int = Field(default=8000, description="Port to bind the server to")

    # External integrations
    google_api_key: Optional[str] = Field(default=None, description="Google API Key for external services")

    # Uploads
    upload_dir: str = Field(default="temp_uploads", description="Directory for uploaded files")

    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"


@lru_cache()
def get_settings() -> Settings:
    return Settings()


settings = get_settings()
