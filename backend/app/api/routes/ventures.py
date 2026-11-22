from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.models.venture import Venture
from app.schemas.venture import VenturePublic

router = APIRouter(prefix="/ventures", tags=["ventures"])

@router.get("", response_model=list[VenturePublic])
def list_ventures(db: Session = Depends(get_db)) -> list[Venture]:
    statement = select(Venture).order_by(Venture.name.asc())
    return list(db.scalars(statement).all())
