import asyncio
import os
from sqlalchemy import text
from app.database.connection import engine

async def fix_schema_and_list_users():
    async with engine.begin() as conn:
        # 1. Add user_id to datasets table if it doesn't exist
        print("Checking datasets table schema...")
        result = await conn.execute(text("DESCRIBE datasets"))
        columns = [row[0] for row in result.fetchall()]
        
        if 'user_id' not in columns:
            print("Adding user_id column to datasets table...")
            await conn.execute(text("ALTER TABLE datasets ADD COLUMN user_id INT"))
            await conn.execute(text("ALTER TABLE datasets ADD CONSTRAINT fk_user_dataset FOREIGN KEY (user_id) REFERENCES users(id)"))
            print("Column added successfully!")
        else:
            print("user_id column already exists.")

        # 2. List all users
        print("\n--- Registered Users ---")
        result = await conn.execute(text("SELECT id, full_name, email, created_at FROM users"))
        users = result.fetchall()
        
        if not users:
            print("No users found.")
        for user in users:
            print(f"ID: {user[0]} | Name: {user[1]} | Email: {user[2]} | Created: {user[3]}")

if __name__ == "__main__":
    asyncio.run(fix_schema_and_list_users())
