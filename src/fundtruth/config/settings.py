from __future__ import annotations

from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict

PROJECT_ROOT = Path(__file__).resolve().parents[3]


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=PROJECT_ROOT / ".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    database_url: str = "postgresql+psycopg://fundtruth:fundtruth_dev@localhost:5433/fundtruth"
    raw_data_dir: Path = PROJECT_ROOT / "data" / "raw"
    staging_data_dir: Path = PROJECT_ROOT / "data" / "staging"


settings = Settings()