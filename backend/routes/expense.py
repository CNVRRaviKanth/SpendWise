from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from utils.database import get_db
from utils.auth import get_current_user
from models.user import User
from schemas.expense import Expense, ExpenseCreate
import services.expense_service as expense_service

router = APIRouter()

@router.get("/", response_model=List[Expense])
def read_expenses(skip: int = 0, limit: int = 100, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    expenses = expense_service.get_expenses(db, user_id=current_user.id, skip=skip, limit=limit)
    return expenses

@router.post("/", response_model=Expense)
def create_expense(expense: ExpenseCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return expense_service.create_expense(db=db, expense=expense, user_id=current_user.id)

@router.delete("/{expense_id}")
def delete_expense(expense_id: str, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    success = expense_service.delete_expense(db=db, expense_id=expense_id, user_id=current_user.id)
    if not success:
        raise HTTPException(status_code=404, detail="Expense not found or unauthorized")
    return {"status": "deleted"}

@router.put("/{expense_id}", response_model=Expense)
def update_expense(expense_id: str, expense: ExpenseCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    updated_expense = expense_service.update_expense(db=db, expense_id=expense_id, expense=expense, user_id=current_user.id)
    if not updated_expense:
        raise HTTPException(status_code=404, detail="Expense not found or unauthorized")
    return updated_expense
