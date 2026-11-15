from pydantic import BaseModel
from typing import Optional

class BudgetBase(BaseModel):
    month: str
    amount: float
    category: Optional[str] = "Total"

class BudgetCreate(BudgetBase):
    pass

class Budget(BudgetBase):
    id: str
    user_id: str

    class Config:
        from_attributes = True
