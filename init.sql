-- Initial database setup for Hyundai Display System
-- This file is used by Docker to initialize the PostgreSQL database

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create database if it doesn't exist (for manual setup)
-- Note: In Docker, the database is created automatically via environment variables

-- The application tables will be created automatically via Drizzle ORM migrations
-- when the application starts up using: npm run db:push

-- Default admin users will be created programmatically
-- See server/storage.ts for user creation logic

-- Grant necessary permissions
GRANT ALL PRIVILEGES ON DATABASE hyundai_display TO postgres;