from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from utils.database import get_db
from utils.auth import get_current_user
from models.user import User
from schemas.budget import Budget, BudgetCreate
import services.budget_service as budget_service

router = APIRouter()

@router.get("/", response_model=List[Budget])
def read_budgets(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return budget_service.get_budgets(db, user_id=current_user.id)

@router.post("/", response_model=Budget)
def set_budget(budget: BudgetCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return budget_service.set_budget(db=db, budget=budget, user_id=current_user.id)

@router.get("/{month}", response_model=Budget)
def get_budget_by_month(month: str, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    budget = budget_service.get_monthly_budget(db=db, user_id=current_user.id, month=month)
    if not budget:
        # Return a dummy budget with 0 if not set
        return {"id": "none", "user_id": current_user.id, "month": month, "amount": 0, "category": "Total"}
    return budget
