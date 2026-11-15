from sqlalchemy.orm import Session
from models.debt import Debt
from schemas.debt import DebtCreate

def get_debts(db: Session, user_id: str):
    return db.query(Debt).filter(Debt.user_id == user_id).all()

def create_debt(db: Session, debt: DebtCreate, user_id: str):
    db_debt = Debt(**debt.model_dump(), user_id=user_id)
    db.add(db_debt)
    db.commit()
    db.refresh(db_debt)
    return db_debt

def delete_debt(db: Session, debt_id: str, user_id: str):
    db_debt = db.query(Debt).filter(Debt.id == debt_id, Debt.user_id == user_id).first()
    if db_debt:
        db.delete(db_debt)
        db.commit()
        return True
    return False

def update_debt(db: Session, debt_id: str, debt: DebtCreate, user_id: str):
    db_debt = db.query(Debt).filter(Debt.id == debt_id, Debt.user_id == user_id).first()
    if not db_debt:
        return None
    
    for key, value in debt.model_dump().items():
        setattr(db_debt, key, value)
    
    db.commit()
    db.refresh(db_debt)
    return db_debt

def settle_debt(db: Session, debt_id: str, user_id: str):
    db_debt = db.query(Debt).filter(Debt.id == debt_id, Debt.user_id == user_id).first()
    if db_debt:
        db_debt.is_settled = not db_debt.is_settled
        db.commit()
        db.refresh(db_debt)
        return db_debt
    return None
