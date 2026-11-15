from sqlalchemy import Column, String, Boolean, ForeignKey, DateTime
from utils.database import Base
import uuid
from datetime import datetime

class Notification(Base):
    __tablename__ = "notifications"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id = Column(String, ForeignKey("users.id"))
    title = Column(String)
    message = Column(String)
    type = Column(String) # 'info', 'warning', 'danger'
    is_read = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    # To prevent duplicate notifications for the same threshold in the same month
    # notification_key format: "budget_{threshold}_{month}"
    notification_key = Column(String, unique=True, nullable=True)
