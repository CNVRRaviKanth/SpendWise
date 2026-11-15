from fastapi import APIRouter, Depends
from pydantic import BaseModel
import os
import requests
from dotenv import load_dotenv
from utils.auth import get_current_user
from models.user import User

load_dotenv()

router = APIRouter()

class ChatMessage(BaseModel):
    message: str

from sqlalchemy.orm import Session
from utils.database import get_db
import services.expense_service as expense_service

@router.post("/")
def chat_advisor(msg: ChatMessage, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    api_key = os.environ.get("GROQ_API_KEY")
    
    if not api_key:
        return {"response": "⚠️ Groq is not configured!"}

    try:
        # 1. Fetch user context (Expenses and Income)
        expenses = expense_service.get_expenses(db, user_id=current_user.id, limit=1000)
        total_spent = sum(e.amount for e in expenses)
        income = current_user.monthly_income or 0
        balance = income - total_spent
        
        # Categorized breakdown
        categories = {}
        for e in expenses:
            categories[e.category] = categories.get(e.category, 0) + e.amount
        cat_summary = ", ".join([f"{k}: ₹{v}" for k, v in categories.items()])

        # 2. Construct context-aware system prompt
        system_prompt = (
            f"You are SpendWise AI, a personal financial advisor. The user's current profile:\n"
            f"- Monthly Income: ₹{income}\n"
            f"- Total Spent: ₹{total_spent}\n"
            f"- Remaining Balance: ₹{balance}\n"
            f"- Spending by Category: {cat_summary}\n\n"
            "Use this data to provide highly personalized, actionable advice. If the user asks 'how am I doing?', "
            "be specific about their categories and balance. Be concise and professional."
        )

        headers = {
            "Authorization": f"Bearer {api_key}",
            "Content-Type": "application/json"
        }
        
        payload = {
            "model": "llama-3.1-8b-instant",
            "messages": [
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": msg.message}
            ],
            "max_tokens": 500,
            "temperature": 0.7
        }

        response = requests.post(
            "https://api.groq.com/openai/v1/chat/completions",
            headers=headers,
            json=payload,
            timeout=10
        )
        
        if response.status_code == 200:
            data = response.json()
            reply = data["choices"][0]["message"]["content"]
            return {"response": reply}
        else:
            return {"response": "Failed to get a response from Groq."}

    except Exception as e:
        return {"response": f"An error occurred: {str(e)}"}
