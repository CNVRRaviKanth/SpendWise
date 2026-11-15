from sqlalchemy import Column, String, Float, Boolean, ForeignKey
from sqlalchemy.orm import relationship
from utils.database import Base
import uuid

def generate_uuid():
    return str(uuid.uuid4())

class Expense(Base):
    __tablename__ = "expenses"

    id = Column(String, primary_key=True, default=generate_uuid, index=True)
    user_id = Column(String, ForeignKey("users.id"), nullable=False)
    amount = Column(Float, nullable=False)
    date = Column(String, nullable=False)
    category = Column(String, nullable=True)
    description = Column(String, nullable=True)
    payment_method = Column(String, nullable=True)
    merchant = Column(String, nullable=True)
    type = Column(String, nullable=True)
    recurring = Column(Boolean, default=False)
    
    owner = relationship("User")
