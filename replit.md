# Hyundai Display System

## Overview

This is a cloud-based full-stack web application designed for multi-location Hyundai dealership display systems. The application provides a customer-facing display that shows personalized welcome messages with car information and promotional videos, along with an admin panel for managing the display content. The system supports multiple dealership branches with unique branding and automatically discovers and streams video commercials from Cloudinary cloud storage. Built with React frontend, Express.js backend, Firebase Realtime Database for real-time data synchronization, and Cloudinary for scalable video delivery across all locations.

**Multi-Screen Setup**: Designed for main TV display with separate admin control from other computers. Admin changes instantly update the main display via real-time Firebase synchronization.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite for fast development and optimized builds
- **UI Components**: Shadcn/ui component library with Radix UI primitives
- **Styling**: Tailwind CSS with custom Hyundai brand colors
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack Query for server state and custom hooks for Firebase integration
- **Form Handling**: React Hook Form with Zod validation

### Backend Architecture
- **Runtime**: Node.js with Express.js
- **Language**: TypeScript with ES modules
- **API Design**: RESTful endpoints with minimal server logic (most data operations handled by Firebase)
- **Development**: Hot reload with Vite integration in development mode

### Data Storage Solutions
- **Primary Database**: Firebase Realtime Database for real-time synchronization
- **Schema**: Zod schemas for type-safe data validation
- **Data Structure**: 
  - Current display entry for active customer information
  - Display history for tracking past entries
  - Car model configurations with YouTube playlist integration

### Authentication and Authorization
- **Branch-Based Authentication**: Each dealership location has separate admin access
- **User Management**: PostgreSQL database with encrypted passwords using bcrypt
- **Access Control**: Users can only access their assigned dealership branch
- **Demo System**: Pre-configured admin accounts for each of the 9 locations
- **Security**: Password hashing, branch-level access restrictions, and Zod validation

## Key Components

### Multi-Branch System (NEW)
- **Branch Selection**: URL-based branch switching with ?branch=branch-id parameter
- **Branch Management**: 9 Himachal Pradesh dealership branches (Mandi, Karsog, Jogindernagar, Sarkaghat, Bilaspur, Ghumarwein, Shimla, Rohru, Rampur)
- **Per-Branch Branding**: Custom display names, taglines, contact information per location
- **Branch Selector**: Interactive dropdown component for easy branch switching
- **Persistent Selection**: Branch preference saved in localStorage and URL

### Display System
- **Customer Display**: Full-screen welcome interface with personalized messaging
- **Branch-Aware Branding**: Dynamic header showing selected branch information
- **Cloud Video Discovery**: Automatically discovers and streams commercials from Cloudinary cloud storage
- **Multi-Location Scalability**: Zero configuration needed for new locations - videos auto-discovered
- **Intelligent Fallback**: Graceful handling when videos are unavailable with clear status indicators
- **Auto-Rotating Welcome**: Random commercial rotation every 2 minutes when idle
- **Real-time Updates**: Automatic display updates when admin changes content
- **Responsive Design**: Optimized for large display screens

### Admin Panel
- **Branch Selector**: Admin can switch between different dealership branches
- **Form Interface**: Easy-to-use form for entering customer information
- **Car Model Selection**: Dropdown with predefined Hyundai models
- **Cloud Video Management**: Automatic discovery and status monitoring of Cloudinary commercials
- **Zero Configuration**: No manual URL management - system discovers videos automatically
- **Real-time Discovery**: Instantly detects newly uploaded commercials from cloud storage
- **Multi-Location Ready**: Same admin interface works across all dealership locations
- **Accessory Management**: Checkbox selection for car accessories
- **Display History**: View past customer entries and statistics

### External Integrations
- **Bunny Stream**: Primary video streaming service for vehicle commercials with CDN delivery
- **YouTube API**: Legacy fallback video system for embedding and controlling video playback  
- **Firebase**: Real-time database for instant content synchronization

## Data Flow

1. **Authentication**: Branch-specific admin login required before accessing display
2. **Admin Input**: Staff enters customer information through admin form
3. **Validation**: Data validated using Zod schemas before submission
4. **Firebase Sync**: Data instantly synchronized to Firebase Realtime Database with branch isolation
5. **Display Update**: Customer display automatically updates with new content
6. **History Tracking**: Previous entries moved to history collection
7. **Video Playback**: Bunny Stream videos automatically play based on selected car model

## Recent Updates (January 2025)

### Promotional Content Loading Fixed (January 29, 2025)
- **Root Cause Identified**: System was using placeholder video IDs that returned HTTP 404 errors on Bunny Stream
- **Video ID Verification**: Confirmed working video IDs (97724309-1752-4964-bfc5-d9b0ccfe9e1c, e88d4833-d4ff-45c9-9dea-9ecc969b07ef) return HTTP 200
- **Rapid Video Switching Fixed**: Eliminated rapid URL changes that prevented HLS manifest loading
- **Firebase URL Conversion**: Implemented automatic conversion of video IDs to complete Bunny Stream M3U8 playlist URLs
- **Production Video Configuration**: Updated server to use only verified working video IDs across all car models
- **HLS Streaming Confirmed**: Videos now load, buffer, and play correctly with progress tracking (0.0s to 12.7s duration)
- **Auto-loop Functionality**: Videos automatically restart after completion for continuous promotional display
- **Error Handling**: Non-fatal HLS buffering errors handled gracefully without interrupting playback

### Final Production Features Completed
- **Video Reset Fix**: Car-specific videos now properly switch to general commercials when customer display is reset
- **Automatic Data Cleanup**: Customer delivery information automatically deleted after 3 days for privacy protection
- **Branch-Specific Manual Cleanup**: Admin panel cleanup button only affects the logged-in admin's branch data
- **Access Control**: Shimla admin only cleans Shimla data, Mandi admin only cleans Mandi data
- **Privacy Protection**: System runs daily cleanup across all branches to maintain data compliance
- **Super Admin Portal**: Special admin account (sanchit/Uncharted@4) with comprehensive video URL management
- **Video URL Manager**: Clear buttons, helpful placeholders, and usage explanations for easy video management
- **Multiple Welcome Videos**: Each car model supports multiple welcome video URLs with random selection
- **Video URL Management**: Master admin can update video URLs, system includes working placeholder videos for testing
- **Updated Bunny Stream Config**: Library ID 473843, CDN vz-9cb80b94-50a.b-cdn.net, API key 075922fd-0e6d-452e-825b-b095063f81bb
- **Working Video Confirmed**: Video ID 97724309-1752-4964-bfc5-d9b0ccfe9e1c verified working with M3U8 format
- **Video ID Management**: Normal video IDs work directly in video URL section through master admin portal
- **Admin Video Editor Fixed**: Resolved save functionality where changes were being overwritten by auto-reinitialization
- **Manual Edit Protection**: System now preserves user-edited video URLs and prevents automatic overwrites
- **Production Ready**: All authentication, video playback, branch isolation, cleanup systems, and admin editing fully functional

## Recent Updates (January 2025)

### Authentication System Implemented
- **Branch-Based Login**: Complete authentication system for 9 dealership locations
- **Database Setup**: PostgreSQL with branches and dealership_users tables
- **Password Security**: Bcrypt hashing for secure password storage
- **Session Management**: User sessions with branch-specific data isolation
- **Demo Accounts**: Pre-configured admin accounts (admin-[branchname] / admin123)

### Video System Overhaul
- **Bunny Stream Integration**: Replaced complex video discovery with direct Bunny Stream URLs
- **Reliable Playback**: Fixed video loading and autoplay issues
- **Error Handling**: Comprehensive error states with retry functionality
- **Mute Controls**: Browser-compliant autoplay with mute/unmute controls
- **Car-Specific Videos**: Different video content based on selected car model

### Display Requirements
- **Login Required**: Display page now requires authentication before showing content
- **Branch Isolation**: Each branch can only access their own customer data
- **Real-time Updates**: Firebase integration maintains real-time synchronization
- **70/30 Layout**: Video content (70%) with welcome message and branding (30%)

## External Dependencies

### Core Dependencies
- **@neondatabase/serverless**: Database connection (currently using PostgreSQL dialect with Drizzle)
- **firebase**: Real-time database and hosting services
- **@tanstack/react-query**: Server state management
- **drizzle-orm & drizzle-kit**: Database ORM and migration tools
- **wouter**: Lightweight routing solution

### UI Dependencies
- **@radix-ui/***: Accessible UI primitives
- **tailwindcss**: Utility-first CSS framework
- **lucide-react**: Icon library
- **react-hook-form**: Form state management
- **zod**: Schema validation

### Development Dependencies
- **vite**: Build tool and dev server
- **typescript**: Type safety
- **tsx**: TypeScript execution
- **esbuild**: Fast JavaScript bundler

## Deployment Strategy

### Build Process
1. **Frontend Build**: Vite builds React application to `dist/public`
2. **Backend Build**: esbuild bundles server code to `dist/index.js`
3. **Database**: Drizzle handles schema migrations and database setup

### Environment Configuration
- **Development**: Local development with hot reload
- **Production**: Single-command deployment with `npm start`
- **Database**: PostgreSQL with environment-based connection string

### Hosting Requirements
- **Node.js Environment**: For Express server
- **Static File Serving**: For built React application
- **Database Access**: PostgreSQL connection
- **Firebase Access**: For real-time features

### Scripts
- `npm run dev`: Development with hot reload
- `npm run build`: Production build
- `npm start`: Production server
- `npm run db:push`: Database schema deployment

The application is designed for easy deployment on platforms like Replit, with built-in support for the Replit development environment including cartographer integration and runtime error overlays.