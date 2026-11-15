from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from utils.database import get_db
from utils.auth import get_current_user
from models.user import User
from schemas.debt import Debt, DebtCreate
import services.debt_service as debt_service

router = APIRouter()

@router.get("/", response_model=List[Debt])
def read_debts(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return debt_service.get_debts(db, user_id=current_user.id)

@router.post("/", response_model=Debt)
def create_debt(debt: DebtCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return debt_service.create_debt(db=db, debt=debt, user_id=current_user.id)

@router.put("/{debt_id}", response_model=Debt)
def update_debt(debt_id: str, debt: DebtCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    updated = debt_service.update_debt(db=db, debt_id=debt_id, debt=debt, user_id=current_user.id)
    if not updated:
        raise HTTPException(status_code=404, detail="Debt not found")
    return updated

@router.patch("/{debt_id}/settle", response_model=Debt)
def settle_debt(debt_id: str, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    settled = debt_service.settle_debt(db=db, debt_id=debt_id, user_id=current_user.id)
    if not settled:
        raise HTTPException(status_code=404, detail="Debt not found")
    return settled

@router.delete("/{debt_id}")
def delete_debt(debt_id: str, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    success = debt_service.delete_debt(db=db, debt_id=debt_id, user_id=current_user.id)
    if not success:
        raise HTTPException(status_code=404, detail="Debt not found")
    return {"status": "deleted"}
