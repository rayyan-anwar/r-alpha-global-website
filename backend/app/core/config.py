from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")
    allowed_origins: list[str] = ["http://localhost:3000"]
    database_url: str = "postgresql+psycopg://postgres:postgres@localhost:5432/ralpha"
    jwt_secret_key: str = "local-development-only-change-before-deploy-000000000000"
    access_token_minutes: int = 20

settings = Settings()
