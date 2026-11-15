from sqlalchemy.orm import Session
from models.budget import Budget
from schemas.budget import BudgetCreate

def get_budgets(db: Session, user_id: str):
    return db.query(Budget).filter(Budget.user_id == user_id).all()

def set_budget(db: Session, budget: BudgetCreate, user_id: str):
    # Check if budget already exists for this month/category
    db_budget = db.query(Budget).filter(
        Budget.user_id == user_id,
        Budget.month == budget.month,
        Budget.category == budget.category
    ).first()

    if db_budget:
        db_budget.amount = budget.amount
    else:
        db_budget = Budget(**budget.model_dump(), user_id=user_id)
        db.add(db_budget)
    
    db.commit()
    db.refresh(db_budget)
    return db_budget

def get_monthly_budget(db: Session, user_id: str, month: str):
    return db.query(Budget).filter(
        Budget.user_id == user_id,
        Budget.month == month,
        Budget.category == "Total"
    ).first()
