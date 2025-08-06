# Hyundai Display System - Complete Deployment Guide

## Overview
Complete multi-branch dealership display system with authentication, video management, and real-time synchronization.

## Environment Setup

### Required Environment Variables
Create a `.env` file in the root directory with these variables:

```env
# Database Configuration
DATABASE_URL=postgresql://username:password@host:port/database

# Session Security
SESSION_SECRET=your_super_secure_session_secret_here

# Firebase Configuration
VITE_FIREBASE_API_KEY=your_firebase_api_key
VITE_FIREBASE_PROJECT_ID=your_firebase_project_id
VITE_FIREBASE_APP_ID=your_firebase_app_id

# PostgreSQL Connection Details (auto-populated if using managed PostgreSQL)
PGDATABASE=your_database_name
PGHOST=your_database_host
PGPASSWORD=your_database_password
PGPORT=5432
PGUSER=your_database_user
```

### Firebase Setup
1. Create a Firebase project at https://console.firebase.google.com
2. Enable Realtime Database
3. Get your configuration keys from Project Settings > General > Your apps
4. Update the environment variables above

### Database Setup
1. Create a PostgreSQL database
2. Run: `npm run db:push` to create tables
3. Default admin accounts will be created automatically

## Installation

```bash
# Install dependencies
npm install

# Setup database
npm run db:push

# Start development server
npm run dev

# Build for production
npm run build

# Start production server
npm start
```

## Default Login Credentials

### Branch Admins (Format: admin-[branchname] / admin123)
- Mandi: admin-mandi / admin123
- Shimla: admin-shimla / admin123
- Bilaspur: admin-bilaspur / admin123
- Karsog: admin-karsog / admin123
- Jogindernagar: admin-jogindernagar / admin123
- Sarkaghat: admin-sarkaghat / admin123
- Ghumarwein: admin-ghumarwein / admin123
- Rohru: admin-rohru / admin123
- Rampur: admin-rampur / admin123

### Master Admin
- Username: sanchit
- Password: Uncharted@4
- Access: All branches + Video URL management

## Features

### Core Functionality
- Multi-branch authentication system
- 70/30 split screen layout (video/welcome message)
- Real-time Firebase synchronization
- Bunny Stream video integration
- Automatic 3-day data cleanup
- Branch-specific data isolation

### Video System
- Bunny Stream CDN integration
- Auto-rotating commercials
- Car-specific welcome videos
- Error recovery and fallback
- Master admin video URL management

### Admin Features
- Customer entry form
- Display history tracking
- Branch selector
- Real-time display updates
- Manual data cleanup

## Deployment Options

### Replit Deployment
1. Import this project to Replit
2. Add environment variables in Secrets
3. Click Deploy button

### Traditional Hosting
1. Build the project: `npm run build`
2. Deploy `dist/` folder to your hosting service
3. Set up PostgreSQL database
4. Configure environment variables

### Docker Deployment
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build
EXPOSE 5000
CMD ["npm", "start"]
```

## Architecture

### Frontend (React + TypeScript)
- Vite build system
- Tailwind CSS styling
- Shadcn/ui components
- TanStack Query for state management
- Wouter for routing

### Backend (Express.js + TypeScript)
- RESTful API design
- PostgreSQL with Drizzle ORM
- Session-based authentication
- Firebase integration
- Bunny Stream API integration

### Database Schema
- branches: Dealership location data
- dealership_users: Staff authentication
- sessions: User session storage
- Firebase: Real-time display data

## Video Configuration

### Bunny Stream Setup
- Library ID: 473843
- CDN: vz-9cb80b94-50a.b-cdn.net
- API Key: 075922fd-0e6d-452e-825b-b095063f81bb

### Video URL Format
```
https://vz-9cb80b94-50a.b-cdn.net/[VIDEO_ID]/playlist.m3u8
```

## Security Features
- Branch-level access control
- Password hashing with bcrypt
- Secure session management
- Data isolation between branches
- Automatic data expiration

## Maintenance
- Automatic 3-day customer data cleanup
- Daily Firebase cleanup processes
- Video error recovery systems
- Session cleanup and rotation

## Support
For technical support or customization needs, refer to the comprehensive codebase included in this package.