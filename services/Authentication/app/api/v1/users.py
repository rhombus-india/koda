from fastapi import APIRouter, Depends
from app.core.security import get_current_user, ClerkUser
from app.schemas.user import UserRead
from app.db.session import get_session
from sqlalchemy.ext.asyncio import AsyncSession
from sqlmodel import select
from app.models.user import User

router = APIRouter(prefix="/users", tags=["Users"])

@router.get("/me", response_model=UserRead)
async def get_me(
    current_user: ClerkUser = Depends(get_current_user),
    session: AsyncSession = Depends(get_session)
):
    statement = select(User).where(User.email == current_user.email)
    result = await session.execute(statement)
    user = result.scalar_one_or_none()
    return user
