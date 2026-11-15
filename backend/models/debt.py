from sqlalchemy import Column, String, Float, Boolean, ForeignKey
from sqlalchemy.orm import relationship
from utils.database import Base
import uuid

def generate_uuid():
    return str(uuid.uuid4())

class Debt(Base):
    __tablename__ = "debts"

    id = Column(String, primary_key=True, default=generate_uuid, index=True)
    user_id = Column(String, ForeignKey("users.id"), nullable=False)
    person_name = Column(String, nullable=False)
    amount = Column(Float, nullable=False)
    type = Column(String, nullable=False) # 'owe' or 'owed'
    description = Column(String, nullable=True)
    is_settled = Column(Boolean, default=False)
    date = Column(String, nullable=False)
    
    owner = relationship("User")
