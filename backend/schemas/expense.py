from pydantic import BaseModel
from typing import Optional

class ExpenseBase(BaseModel):
    amount: float
    date: str
    category: Optional[str] = "Food"
    description: Optional[str] = ""
    payment_method: Optional[str] = "Credit Card"
    merchant: Optional[str] = ""
    type: Optional[str] = "Variable"
    recurring: Optional[bool] = False

class ExpenseCreate(ExpenseBase):
    pass

class Expense(ExpenseBase):
    id: str

    class Config:
        from_attributes = True
