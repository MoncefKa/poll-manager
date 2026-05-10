import msal
from config import settings


def msal_conn()-> str:
    
    authority = f"https://login.microsoftonline.com/{settings.MSAL_TENANT_ID}"

    conn=msal.ConfidentialClientApplication(
        client_id=settings.MSAL_CLIENT_ID,
        authority=authority,
        client_credential=settings.MSAL_CLIENT_SECRET
    )

    scopes = ["https://graph.microsoft.com/.default"]
    result = conn.acquire_token_for_client(scopes=scopes)

    if isinstance(result,dict) and "access_token" in result:
        return result["access_token"]
        
    error_msg = result.get('error_description', 'Unknown error') if isinstance(result, dict) else 'Result was None'
    raise Exception(f"Failed to acquire MSAL token: {error_msg}")