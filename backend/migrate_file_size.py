from app.database.connection import engine
from sqlalchemy import text
import asyncio

async def update_schema():
    async with engine.begin() as conn:
        try:
            await conn.execute(text("ALTER TABLE datasets ADD COLUMN file_size_bytes INTEGER DEFAULT 0"))
            print("Successfully added file_size_bytes to datasets table.")
        except Exception as e:
            if "Duplicate column name" in str(e) or "already exists" in str(e).lower():
                print("Column file_size_bytes already exists.")
            else:
                print(f"Error updating schema: {e}")

if __name__ == "__main__":
    asyncio.run(update_schema())
