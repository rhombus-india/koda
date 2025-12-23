from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlmodel import select

from app.db.session import get_session
from app.models.user import User
from app.schemas.user import UserCreate, UserRead, SignInRequest, TokenResponse, UserAuthResponse
from app.core.clerk import clerk_client

router = APIRouter(prefix="/auth", tags=["Authentication"])

@router.post("/signup", response_model=UserAuthResponse)
async def signup(user_data: UserCreate, session: AsyncSession = Depends(get_session)):
    statement = select(User).where(User.email == user_data.email)
    result = await session.execute(statement)
    existing_user = result.scalar_one_or_none()
    
    if existing_user:
        raise HTTPException(status_code=400, detail="Email already registered")

    try:
        # Create user in Clerk
        clerk_user = clerk_client.users.create(
            email_address=[user_data.email],
            password=user_data.password,
            first_name=user_data.full_name.split()[0] if user_data.full_name else None,
            last_name=" ".join(user_data.full_name.split()[1:]) if user_data.full_name and len(user_data.full_name.split()) > 1 else None
        )
        
        # Sync with local DB
        new_user = User(
            email=user_data.email,
            password_hash="[CLERK_MANAGED]",
            full_name=user_data.full_name,
            email_verified=False
        )
        session.add(new_user)
        await session.commit()
        await session.refresh(new_user)
        
        # Generate native Clerk token for immediate login
        clerk_session = clerk_client.sessions.create(request={'user_id': clerk_user.id})
        token_resp = clerk_client.sessions.create_token(session_id=clerk_session.id)
        
        return {
            "user": new_user,
            "token": {"access_token": token_resp.jwt, "token_type": "bearer"}
        }
        
    except Exception as e:
        await session.rollback()
        # Keep logging for now but make it cleaner
        print(f"Signup error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Clerk/DB Sync Error: {str(e)}")


@router.post("/signin", response_model=UserAuthResponse)
async def signin(credentials: SignInRequest, session: AsyncSession = Depends(get_session)):
    try:
        # 1. Find user in Clerk by email
        users = clerk_client.users.list(request={'email_address': [credentials.email]})
        if not users:
            raise HTTPException(status_code=401, detail="Invalid email or password")
        
        clerk_user = users[0]
        
        # 2. Verify password via Clerk Backend API
        # The SDK requires keyword-only arguments for verify_password
        try:
            clerk_client.users.verify_password(user_id=clerk_user.id, password=credentials.password)
        except Exception:
            raise HTTPException(status_code=401, detail="Invalid email or password")
        
        # 3. Get local user info
        statement = select(User).where(User.email == credentials.email)
        result = await session.execute(statement)
        local_user = result.scalar_one_or_none()
        
        if not local_user:
            # Sync back if user exists in Clerk but not in DB
            local_user = User(
                email=credentials.email,
                password_hash="[CLERK_MANAGED]",
                full_name=clerk_user.first_name + " " + (clerk_user.last_name or "") if clerk_user.first_name else credentials.email,
                email_verified=True
            )
            session.add(local_user)
            await session.commit()
            await session.refresh(local_user)

        # 4. Generate native Clerk token
        clerk_session = clerk_client.sessions.create(request={'user_id': clerk_user.id})
        token_resp = clerk_client.sessions.create_token(session_id=clerk_session.id)
        
        return {
            "user": local_user,
            "token": {"access_token": token_resp.jwt, "token_type": "bearer"}
        }
        
    except HTTPException:
        raise
    except Exception as e:
        print(f"Signin error: {str(e)}")
        raise HTTPException(status_code=500, detail="Internal server error during sign-in")

@router.get("/permissions")
async def get_permissions(current_user: dict = Depends(lambda: {"permissions": ["read:users", "write:users"]})):
    # This is a placeholder for retrieving user permissions
    return {"permissions": ["read:users", "write:users"]}
