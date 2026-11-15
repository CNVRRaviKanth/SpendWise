from sqlalchemy import text
from utils.database import engine

def migrate():
    # Plain execution without the check first, or with better transaction handling
    with engine.begin() as connection:
        print("Attempting to add monthly_income column...")
        try:
            connection.execute(text("ALTER TABLE users ADD COLUMN monthly_income FLOAT DEFAULT 0.0;"))
            print("Successfully added monthly_income!")
        except Exception as e:
            if "already exists" in str(e).lower():
                print("Column already exists, skipping.")
            else:
                print(f"Error: {e}")

if __name__ == "__main__":
    migrate()
