from sqlalchemy import Column, Integer, String, Float, ForeignKey, UniqueConstraint
from sqlalchemy.orm import relationship
from utils.database import Base
import uuid

class Budget(Base):
    __tablename__ = "budgets"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id = Column(String, ForeignKey("users.id"))
    month = Column(String)  # Format: YYYY-MM
    category = Column(String, default="Total") # "Total" or specific category
    amount = Column(Float, nullable=False)

    user = relationship("User")

    # Ensure one budget per user/month/category
    __table_args__ = (UniqueConstraint('user_id', 'month', 'category', name='_user_month_cat_uc'),)
