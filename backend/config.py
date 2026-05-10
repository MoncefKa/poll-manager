from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):

    MSAL_CLIENT_ID: str
    MSAL_TENANT_ID: str
    MSAL_CLIENT_SECRET: str
    TEAMS_ORGANIZER_USER_ID: str
    SUPABASE_URL: str
    SUPABASE_PUBLISHABLE: str
    SUPABASE_SECRET: str  # service role key — bypasses RLS for server-side queries

    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8")


settings = Settings()  # type: ignore
