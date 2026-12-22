# SpendWise — Smart Expense Tracker

SpendWise is a full-stack personal finance and expense tracking web application that helps users log expenses, scan receipts with OCR + LLM parsing, monitor monthly budgets with automated alerts, track personal debts, and get personalized financial insights from an AI advisor.

## What It Does

- **Expense Management:** Log, update, view, and delete daily expenses across categories, with interactive dashboard charts powered by Chart.js.
- **OCR Receipt Scanning:** Upload a receipt image or capture one via webcam (`react-webcam`). The backend extracts text with **EasyOCR** (grouping words into lines by bounding-box coordinates) and parses the merchant name, grand total, and itemized entries using **Groq LLM** (`llama-3.1-8b-instant`).
- **AI Financial Advisor:** An integrated chat assistant (`/api/chat`) that reads the user's monthly income, total spending, remaining balance, and category breakdown to provide tailored, actionable financial advice.
- **Monthly Budgets & Alerts:** Set monthly spending budgets and automatically receive deduplicated in-app notifications and SMTP email alerts when spending reaches **80%**, **95%**, and **100%** of the budget.
- **Debt Tracking:** Track money owed or lent, update records, and mark debts as settled.
- **Authentication & Income Profile:** JWT-based user registration and login (`/api/auth`) with configurable monthly income.

## Tech Stack

- **Frontend:** React 19, Vite, React Router, Chart.js (`react-chartjs-2`), `react-webcam`, Lucide React
- **Backend:** Python, FastAPI, Uvicorn, SQLAlchemy, Alembic
- **Database:** PostgreSQL
- **AI & OCR:** EasyOCR, Pillow, NumPy, Groq API (`llama-3.1-8b-instant`)
- **Notifications:** In-app notification system + SMTP email alerts

## Project Structure

```text
SpendWise/
├── backend/
│   ├── main.py              # FastAPI app entry point and router registration
│   ├── models/              # SQLAlchemy models (User, Expense, Budget, Debt, Notification)
│   ├── routes/              # API routes (auth, expenses, budgets, debts, ocr, chat, notifications)
│   ├── schemas/             # Pydantic request/response schemas
│   ├── services/            # Business logic (budget thresholds, expenses, debts, email, notifications)
│   ├── utils/               # Database session & JWT auth utilities
│   └── requirements.txt
└── frontend/
    ├── src/
    │   ├── pages/           # Landing, Login, Register, Dashboard, Expenses, Debts, AIAdvisor
    │   ├── context/         # React context providers
    │   └── App.jsx
    └── package.json
```

## Getting Started

### Prerequisites

- Python 3.10+
- Node.js 18+
- PostgreSQL

### 1. Backend Setup

```bash
cd backend
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
```

Create a `backend/.env` file with your configuration:

```env
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/spendwise
SECRET_KEY=your_jwt_secret_key
GROQ_API_KEY=your_groq_api_key

# Optional: SMTP settings for budget alert emails
SMTP_SERVER=smtp.gmail.com
SMTP_PORT=587
SMTP_USERNAME=your-email@gmail.com
SMTP_PASSWORD=your-app-password
SENDER_EMAIL=your-email@gmail.com
```

Run the FastAPI server:

```bash
uvicorn main:app --reload
```

### 2. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

The frontend dev server will start via Vite (typically at `http://localhost:5173`) and connect to the FastAPI backend.
