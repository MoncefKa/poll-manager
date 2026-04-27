import os
import msal

CLIENT_ID = os.getenv("CLIENT_ID")
TENANT_ID = os.getenv("TENANT_ID")
CLIENT_SECRET = os.getenv("CLIENT_SECRET")


USER_EMAIL = "moncefkarmaoui@outlook.com"

def handle_msal_token():

    authority = f"https://login.microsoftonline.com/{TENANT_ID}"
    msal_app = msal.ConfidentialClientApplication(
        CLIENT_ID, authority=authority, client_credential=CLIENT_SECRET
    )
    result = msal_app.acquire_token_for_client(scopes=["https://graph.microsoft.com/.default"])
    if isinstance(result, dict) and "access_token" in result:
        return result["access_token"]
    raise Exception("Could not get Microsoft token")