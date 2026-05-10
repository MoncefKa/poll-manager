import logging
from fastapi import HTTPException, Security
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from services.supabase_svc import supabase_conn

logger = logging.getLogger(__name__)
security = HTTPBearer()

def get_current_admin_user(credentials: HTTPAuthorizationCredentials = Security(security)):
    token = credentials.credentials
    try:
        user_response = supabase_conn.auth.get_user(token)
    except Exception as e:
        logger.exception("Supabase get_user failed")
        raise HTTPException(status_code=401, detail=f"Authentication failed: {e}")

    if user_response is None or user_response.user is None:
        raise HTTPException(status_code=401, detail="Invalid authentication token")

    return user_response.user
