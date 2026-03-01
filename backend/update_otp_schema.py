import asyncio
from sqlalchemy import text
from app.database.connection import engine

async def update_otp_columns():
    async with engine.begin() as conn:
        print("Checking users table for OTP columns...")
        result = await conn.execute(text("DESCRIBE users"))
        columns = [row[0] for row in result.fetchall()]
        
        if 'current_otp' not in columns:
            print("Adding current_otp column...")
            await conn.execute(text("ALTER TABLE users ADD COLUMN current_otp VARCHAR(6)"))
        
        if 'otp_expires_at' not in columns:
            print("Adding otp_expires_at column...")
            await conn.execute(text("ALTER TABLE users ADD COLUMN otp_expires_at DATETIME"))
            
        print("Schema update complete!")

if __name__ == "__main__":
    asyncio.run(update_otp_columns())
