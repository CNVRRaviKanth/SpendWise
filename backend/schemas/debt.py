from pydantic import BaseModel
from typing import Optional

class DebtBase(BaseModel):
    person_name: str
    amount: float
    type: str  # 'owe' (I owe them) or 'owed' (They owe me)
    description: Optional[str] = ""
    is_settled: Optional[bool] = False
    date: str

class DebtCreate(DebtBase):
    pass

class Debt(DebtBase):
    id: str
    user_id: str

    class Config:
        from_attributes = True
