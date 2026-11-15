from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from utils.database import engine, Base
from routes import expense, chat, auth, ocr, debt, budget, notification
import models.user
import models.expense
import models.debt
import models.budget
import models.notification

# Create database tables
Base.metadata.create_all(bind=engine)

app = FastAPI(title="SpendWise API")

# Allow CORS for local frontend testing
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include Routers
app.include_router(auth.router, prefix="/api/auth", tags=["Auth"])
app.include_router(expense.router, prefix="/api/expenses", tags=["Expenses"])
app.include_router(debt.router, prefix="/api/debts", tags=["Debts"])
app.include_router(budget.router, prefix="/api/budgets", tags=["Budgets"])
app.include_router(ocr.router, prefix="/api/ocr", tags=["OCR"])
app.include_router(chat.router, prefix="/api/chat", tags=["AI Advisor"])
app.include_router(notification.router, prefix="/api/notifications", tags=["Notifications"])

@app.get("/")
def read_root():
    return {"message": "Welcome to SpendWise API"}
