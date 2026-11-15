from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from utils.database import get_db
from utils.auth import get_current_user
from models.user import User
from schemas.notification import Notification
import services.notification_service as notification_service

router = APIRouter()

@router.get("/", response_model=List[Notification])
def read_notifications(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return notification_service.get_notifications(db, user_id=current_user.id)

@router.get("/unread-count")
def get_unread_count(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return {"count": notification_service.get_unread_count(db, user_id=current_user.id)}

@router.put("/{notification_id}/read")
def mark_notification_read(notification_id: str, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    success = notification_service.mark_as_read(db, notification_id=notification_id, user_id=current_user.id)
    if not success:
        raise HTTPException(status_code=404, detail="Notification not found")
    return {"status": "success"}
