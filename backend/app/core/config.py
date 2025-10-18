from functools import lru_cache
from typing import Literal

from pydantic import Field
from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    project_name: str = Field(default="Kabel Hackathon Backend", description="Application name")
    environment: Literal["development", "staging", "production"] = Field(
        default="development", description="Current deployment environment"
    )
    GOOGLE_API_KEY: str = Field(..., description="API key for Google Generative AI")
    UPLOAD_DIR: str = Field(default="temp_uploads", description="Directory for temporary file uploads")

    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"


@lru_cache()
def get_settings() -> Settings:
    return Settings()


settings = get_settings()
