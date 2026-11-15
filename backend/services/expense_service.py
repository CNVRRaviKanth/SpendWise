from sqlalchemy.orm import Session
from sqlalchemy import func
from models.expense import Expense
from models.budget import Budget
from models.user import User
from schemas.expense import ExpenseCreate
from schemas.notification import NotificationCreate
import services.notification_service as notification_service
import services.email_service as email_service
from datetime import datetime

def get_expenses(db: Session, user_id: str, skip: int = 0, limit: int = 100):
    return db.query(Expense).filter(Expense.user_id == user_id).offset(skip).limit(limit).all()

def check_budget_thresholds(db: Session, user_id: str, category: str = "Total"):
    current_month = datetime.now().strftime("%Y-%m")
    
    # Get total expenses for the month
    total_spent = db.query(func.sum(Expense.amount)).filter(
        Expense.user_id == user_id,
        Expense.date.like(f"{current_month}%")
    ).scalar() or 0.0

    # Get budget for the month
    budget = db.query(Budget).filter(
        Budget.user_id == user_id,
        Budget.month == current_month,
        Budget.category == category
    ).first()

    if not budget or budget.amount <= 0:
        return

    percent = (total_spent / budget.amount) * 100
    
    thresholds = [
        (100, "danger", "Budget Exceeded!", f"You have exceeded your monthly budget of ₹{budget.amount:.2f}."),
        (95, "warning", "Budget Almost Reached (95%)", f"You have used 95% of your monthly budget of ₹{budget.amount:.2f}."),
        (80, "info", "Budget Milestone (80%)", f"You have reached 80% of your monthly budget of ₹{budget.amount:.2f}.")
    ]

    for threshold, n_type, title, message in thresholds:
        if percent >= threshold:
            key = f"budget_{threshold}_{current_month}_{user_id}"
            _, created = notification_service.create_notification(db, NotificationCreate(
                user_id=user_id,
                title=title,
                message=message,
                type=n_type,
                notification_key=key
            ))
            
            # Send email only if a NEW notification was created
            if created:
                user = db.query(User).filter(User.id == user_id).first()
                if user and user.email:
                    email_service.send_budget_alert(user.email, title, message)
            
            # Only trigger the highest threshold reached
            break

def create_expense(db: Session, expense: ExpenseCreate, user_id: str):
    db_expense = Expense(**expense.model_dump(), user_id=user_id)
    db.add(db_expense)
    db.commit()
    db.refresh(db_expense)
    
    # Check budget thresholds
    check_budget_thresholds(db, user_id)
    
    return db_expense

def delete_expense(db: Session, expense_id: str, user_id: str):
    db_expense = db.query(Expense).filter(Expense.id == expense_id, Expense.user_id == user_id).first()
    if db_expense:
        db.delete(db_expense)
        db.commit()
        return True
    return False

def update_expense(db: Session, expense_id: str, expense: ExpenseCreate, user_id: str):
    db_expense = db.query(Expense).filter(Expense.id == expense_id, Expense.user_id == user_id).first()
    if not db_expense:
        return None
    
    for key, value in expense.model_dump().items():
        setattr(db_expense, key, value)
    
    db.commit()
    db.refresh(db_expense)
    
    # Check budget thresholds
    check_budget_thresholds(db, user_id)
    
    return db_expense
