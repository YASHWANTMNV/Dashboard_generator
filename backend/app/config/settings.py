from functools import lru_cache
from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    app_name: str = "Integrated AI Dashboard Generator"
    backend_cors_origins: str | None = "*"

    mysql_user: str = "root"
    mysql_password: str = "0586"
    mysql_host: str = "localhost"
    mysql_port: int = 3306
    mysql_db: str = "ai_dashboard"

    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"

    @property
    def database_url(self) -> str:
        return (
            f"mysql+aiomysql://{self.mysql_user}:{self.mysql_password}"
            f"@{self.mysql_host}:{self.mysql_port}/{self.mysql_db}"
        )


@lru_cache
def get_settings() -> Settings:
    return Settings()

