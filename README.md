# Hyundai Display System

A comprehensive multi-branch digital display system for Hyundai dealerships with real-time content management, authentication, and video streaming capabilities.

## 🚀 Quick Start

1. **Clone and Install**
   ```bash
   npm install
   ```

2. **Environment Setup**
   ```bash
   cp .env.example .env
   # Edit .env with your database and Firebase credentials
   ```

3. **Database Setup**
   ```bash
   npm run db:push
   ```

4. **Start Development**
   ```bash
   npm run dev
   ```

5. **Access the System**
   - Display: `http://localhost:5000`
   - Admin Panel: `http://localhost:5000/admin`

## 🏢 Branch Locations

The system supports 9 dealership branches in Himachal Pradesh:
- Mandi, Karsog, Jogindernagar, Sarkaghat
- Bilaspur, Ghumarwein, Shimla, Rohru, Rampur

## 🔐 Default Credentials

**Branch Admins:** `admin-[branchname]` / `admin123`
**Master Admin:** `sanchit` / `Uncharted@4`

## 🎯 Features

- **70/30 Split Display**: Video commercials (70%) + Welcome message (30%)
- **Multi-Branch Authentication**: Secure branch-specific access
- **Real-Time Updates**: Firebase-powered instant synchronization
- **Video Management**: Bunny Stream integration with auto-rotation
- **Admin Dashboard**: Customer entry, history, and video management
- **Privacy Compliance**: Automatic 3-day data cleanup
- **Error Recovery**: Robust video playback with fallback systems

## 🛠 Technology Stack

- **Frontend**: React, TypeScript, Tailwind CSS, Vite
- **Backend**: Express.js, Node.js, PostgreSQL
- **Database**: Drizzle ORM, PostgreSQL
- **Real-time**: Firebase Realtime Database
- **Video**: Bunny Stream CDN
- **Authentication**: Session-based with bcrypt

## 📦 Deployment Options

### Replit (Recommended)
1. Import project to Replit
2. Add secrets in Environment panel
3. Click Deploy

### Docker
```bash
docker-compose up -d
```

### Traditional Hosting
```bash
npm run build
npm start
```

## 🎬 Video System

Uses Bunny Stream CDN for reliable video delivery:
- Auto-rotating commercials when idle
- Car-specific videos for customers
- Automatic error recovery
- Master admin video URL management

## 🔧 Configuration

### Environment Variables
See `.env.example` for all required variables including:
- Database connection
- Firebase credentials
- Session security
- Video CDN settings

### Firebase Setup
1. Create Firebase project
2. Enable Realtime Database
3. Add web app configuration
4. Update environment variables

## 📊 Database Schema

- **branches**: Dealership location data
- **dealership_users**: Staff authentication
- **sessions**: User session storage
- **Firebase**: Real-time display content

## 🚨 Security Features

- Branch-level data isolation
- Encrypted password storage
- Secure session management
- Automatic data expiration
- Role-based access control

## 📈 Monitoring

- Health check endpoint: `/health`
- Real-time error logging
- Video playback diagnostics
- Authentication audit trail

## 🤝 Support

For technical support, customization, or integration assistance, refer to the comprehensive documentation and codebase included in this package.

## 📄 License

Proprietary software for Dev Bhoomi Hyundai dealership network.