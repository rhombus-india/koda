import os
import jwt
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from jwt import PyJWKClient
from pydantic import BaseModel
from dotenv import load_dotenv

load_dotenv()

CLERK_JWKS_URL = os.getenv("CLERK_JWKS_URL") # Typically https://clerk.your-domain.com/.well-known/jwks.json
CLERK_AUDIENCE = os.getenv("CLERK_AUDIENCE")

security = HTTPBearer()

jwks_client = None
if CLERK_JWKS_URL:
    jwks_client = PyJWKClient(CLERK_JWKS_URL)

class ClerkUser(BaseModel):
    id: str
    email: str
    metadata: dict = {}

async def get_current_user(token: HTTPAuthorizationCredentials = Depends(security)) -> ClerkUser:
    if not CLERK_JWKS_URL:
        raise HTTPException(status_code=500, detail="Clerk JWKS URL not configured")

    try:
        signing_key = jwks_client.get_signing_key_from_jwt(token.credentials)
        data = jwt.decode(
            token.credentials,
            signing_key.key,
            algorithms=["RS256"],
            audience=CLERK_AUDIENCE,
        )
        
        return ClerkUser(
            id=data.get("sub"),
            email=data.get("email"),
            metadata=data.get("public_metadata", {})
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=f"Invalid or expired Clerk token: {str(e)}",
            headers={"WWW-Authenticate": "Bearer"},
        )

def has_permission(permission: str):
    async def permission_dependency(user: ClerkUser = Depends(get_current_user)):
        permissions = user.metadata.get("permissions", [])
        if permission not in permissions:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Not enough permissions"
            )
        return user
    return permission_dependency
