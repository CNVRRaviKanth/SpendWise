from sqlalchemy.orm import Session
from models.notification import Notification
from schemas.notification import NotificationCreate

def get_notifications(db: Session, user_id: str, limit: int = 10):
    return db.query(Notification).filter(Notification.user_id == user_id).order_by(Notification.created_at.desc()).limit(limit).all()

def mark_as_read(db: Session, notification_id: str, user_id: str):
    notification = db.query(Notification).filter(Notification.id == notification_id, Notification.user_id == user_id).first()
    if notification:
        notification.is_read = True
        db.commit()
        return True
    return False

def create_notification(db: Session, notification: NotificationCreate):
    # Check for existing notification key to avoid duplicates
    if notification.notification_key:
        existing = db.query(Notification).filter(Notification.notification_key == notification.notification_key).first()
        if existing:
            return existing, False

    db_notification = Notification(**notification.model_dump())
    db.add(db_notification)
    db.commit()
    db.refresh(db_notification)
    return db_notification, True

def get_unread_count(db: Session, user_id: str):
    return db.query(Notification).filter(Notification.user_id == user_id, Notification.is_read == False).count()
