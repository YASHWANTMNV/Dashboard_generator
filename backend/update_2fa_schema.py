import asyncio
from sqlalchemy import text
from app.database.connection import engine

async def update_users_table():
    async with engine.begin() as conn:
        print("Checking users table schema...")
        result = await conn.execute(text("DESCRIBE users"))
        columns = [row[0] for row in result.fetchall()]
        
        if 'two_factor_secret' not in columns:
            print("Adding two_factor_secret column...")
            await conn.execute(text("ALTER TABLE users ADD COLUMN two_factor_secret VARCHAR(255)"))
        
        if 'is_two_factor_enabled' not in columns:
            print("Adding is_two_factor_enabled column...")
            await conn.execute(text("ALTER TABLE users ADD COLUMN is_two_factor_enabled BOOLEAN DEFAULT FALSE"))
            
        print("Schema update complete!")

if __name__ == "__main__":
    asyncio.run(update_users_table())
