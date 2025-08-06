import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { loginSchema, BRANCH_CONFIGS, dealershipUsers } from "@shared/schema";
import { z } from "zod";
import { db } from "./db";
import { eq } from "drizzle-orm";
import bcrypt from "bcrypt";

export async function registerRoutes(app: Express): Promise<Server> {
  // Health check endpoint
  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
  });

  // Authentication routes
  app.post('/api/auth/login', async (req, res) => {
    try {
      console.log('🔐 Login route hit with body:', req.body);
      
      const { username, password, branchId } = loginSchema.extend({
        branchId: z.string().min(1, "Branch ID is required")
      }).parse(req.body);

      console.log('🔐 Parsed login data:', { username, branchId });

      // Validate branch ID
      if (!BRANCH_CONFIGS[branchId]) {
        console.log('🔐 Invalid branch ID:', branchId);
        return res.status(400).json({ message: "Invalid branch ID" });
      }

      // Authenticate user
      const [user] = await db.select().from(dealershipUsers).where(eq(dealershipUsers.username, username));
      
      if (!user) {
        return res.status(401).json({ message: "Invalid credentials" });
      }
      
      const isValid = await bcrypt.compare(password, user.password);
      if (!isValid) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      // Check if user belongs to the requested branch
      if (user.branchId !== branchId) {
        return res.status(403).json({ message: "Access denied for this location" });
      }

      // Don't send password in response
      const { password: _, ...userResponse } = user;
      res.json(userResponse);
    } catch (error) {
      console.error('🔐 Login error:', error);
      res.status(500).json({ message: "Authentication failed" });
    }
  });

  // Initialize demo users
  app.post('/api/setup-demo', async (req, res) => {
    try {
      // Create demo admin users for each branch
      for (const branch of Object.values(BRANCH_CONFIGS)) {
        const username = `admin-${branch.id}`;
        const existingUser = await storage.getUserByUsername(username);
        
        if (!existingUser) {
          await storage.createUser({
            username,
            password: 'admin123', // Will be hashed in DatabaseStorage
            branchId: branch.id,
            role: 'admin',
            isActive: true
          });
        }
      }

      // Create super admin user with master-admin branch
      const superAdminUsername = 'sanchit';
      const existingSuperAdmin = await storage.getUserByUsername(superAdminUsername);
      
      if (!existingSuperAdmin) {
        await storage.createUser({
          username: superAdminUsername,
          password: 'Uncharted@4', // Will be hashed in DatabaseStorage
          branchId: 'master-admin', // Master admin branch
          role: 'super_admin',
          isActive: true
        });
      }

      // Also create a general admin user
      const generalAdmin = await storage.getUserByUsername('admin');
      if (!generalAdmin) {
        await storage.createUser({
          username: 'admin',
          password: 'admin123',
          branchId: 'mandi', // Default branch
          role: 'admin',
          isActive: true
        });
      }

      res.json({ message: "Demo users created successfully" });
    } catch (error) {
      console.error('Setup error:', error);
      res.status(500).json({ message: "Failed to create demo users" });
    }
  });

  // Video URL management for super admin (deprecated - now using Firebase)
  app.get('/api/video-urls', async (req, res) => {
    try {
      // This endpoint is deprecated - video URLs are now stored in Firebase
      res.json({ message: "Video URLs are now managed through Firebase. Use the Firebase Video Manager in the admin portal." });
    } catch (error) {
      console.error('Error:', error);
      res.status(500).json({ message: "Deprecated endpoint" });
    }
  });

  app.post('/api/video-urls', async (req, res) => {
    try {
      const { carModel, videoUrls, welcomeVideoUrl } = req.body;
      
      // In a real app, you'd save this to a database
      // For now, we'll just return success
      console.log('Video URLs updated for', carModel, ':', { videoUrls, welcomeVideoUrl });
      
      res.json({ message: "Video URLs updated successfully" });
    } catch (error) {
      console.error('Error updating video URLs:', error);
      res.status(500).json({ message: "Failed to update video URLs" });
    }
  });

  // Branch information
  app.get('/api/branches', async (req, res) => {
    try {
      const branches = await storage.getAllBranches();
      res.json(branches);
    } catch (error) {
      console.error('Branches error:', error);
      res.status(500).json({ message: "Failed to fetch branches" });
    }
  });

  // Firebase will handle all real-time data operations
  // This server primarily serves the frontend application
  // All CRUD operations are handled through Firebase Realtime Database

  // Video configuration management (Master Admin only)
  // This endpoint returns production video IDs for Firebase initialization
  app.get('/api/video-configs', async (req, res) => {
    try {
      // Return diverse video ID configurations with multiple working videos per car
      const prodVideoIds = {
        "alcazar": {
          "videoIds": ["97724309-1752-4964-bfc5-d9b0ccfe9e1c", "e88d4833-d4ff-45c9-9dea-9ecc969b07ef"],
          "welcomeVideoIds": ["97724309-1752-4964-bfc5-d9b0ccfe9e1c"]
        },
        "grand-i10": {
          "videoIds": ["e88d4833-d4ff-45c9-9dea-9ecc969b07ef", "97724309-1752-4964-bfc5-d9b0ccfe9e1c"],
          "welcomeVideoIds": ["e88d4833-d4ff-45c9-9dea-9ecc969b07ef"]
        },
        "creta": {
          "videoIds": ["97724309-1752-4964-bfc5-d9b0ccfe9e1c", "e88d4833-d4ff-45c9-9dea-9ecc969b07ef"],
          "welcomeVideoIds": ["97724309-1752-4964-bfc5-d9b0ccfe9e1c"]
        },
        "i20": {
          "videoIds": ["e88d4833-d4ff-45c9-9dea-9ecc969b07ef", "97724309-1752-4964-bfc5-d9b0ccfe9e1c"],
          "welcomeVideoIds": ["e88d4833-d4ff-45c9-9dea-9ecc969b07ef"]
        },
        "verna": {
          "videoIds": ["97724309-1752-4964-bfc5-d9b0ccfe9e1c", "e88d4833-d4ff-45c9-9dea-9ecc969b07ef"],
          "welcomeVideoIds": ["97724309-1752-4964-bfc5-d9b0ccfe9e1c"]
        },
        "venue": {
          "videoIds": ["e88d4833-d4ff-45c9-9dea-9ecc969b07ef", "97724309-1752-4964-bfc5-d9b0ccfe9e1c"],
          "welcomeVideoIds": ["e88d4833-d4ff-45c9-9dea-9ecc969b07ef"]
        },
        "exter": {
          "videoIds": ["97724309-1752-4964-bfc5-d9b0ccfe9e1c", "e88d4833-d4ff-45c9-9dea-9ecc969b07ef"],
          "welcomeVideoIds": ["97724309-1752-4964-bfc5-d9b0ccfe9e1c"]
        }
      };
      res.json(prodVideoIds);
    } catch (error) {
      console.error('Error fetching video configs:', error);
      res.status(500).json({ message: "Failed to fetch video configs" });
    }
  });

  app.post('/api/video-configs', async (req, res) => {
    try {
      const { configs } = req.body;
      
      if (!configs) {
        return res.status(400).json({ message: "Configs are required" });
      }

      console.log('📝 Updating video configurations...', Object.keys(configs));

      // Generate proper file content on server side
      const fileContent = `// Bunny Stream configuration and utilities
export const BUNNY_CONFIG = {
  libraryId: '473843',
  cdnHostname: 'vz-9cb80b94-50a.b-cdn.net',
  apiKey: '075922fd-0e6d-452e-825b-b095063f81bb',
  pullZone: 'vz-9cb80b94-50a'
};

export interface BunnyVideo {
  guid: string;
  title: string;
  videoLibraryId: number;
  status: number;
  length: number;
  thumbnailUrl: string;
  previewUrl: string;
  playUrl: string;
}

// Generate Bunny Stream video URL
export function getBunnyVideoUrl(videoId: string, quality: 'auto' | '1080p' | '720p' | '480p' = 'auto'): string {
  return \`https://\${BUNNY_CONFIG.cdnHostname}/\${videoId}/playlist.m3u8\`;
}

// Generate Bunny Stream thumbnail URL
export function getBunnyThumbnailUrl(videoId: string): string {
  return \`https://\${BUNNY_CONFIG.cdnHostname}/\${videoId}/thumbnail.jpg\`;
}

// Generate direct MP4 URL for specific quality
export function getBunnyMp4Url(videoId: string, quality: '1080p' | '720p' | '480p' | '360p' = '720p'): string {
  return \`https://\${BUNNY_CONFIG.cdnHostname}/\${videoId}/play_\${quality}.mp4\`;
}

// Fetch videos from Bunny Stream API
export async function fetchBunnyVideos(): Promise<BunnyVideo[]> {
  try {
    const response = await fetch(\`https://video.bunnycdn.com/library/\${BUNNY_CONFIG.libraryId}/videos\`, {
      headers: {
        'AccessKey': BUNNY_CONFIG.apiKey,
        'Accept': 'application/json'
      }
    });

    if (!response.ok) {
      throw new Error(\`Bunny API error: \${response.status}\`);
    }

    const data = await response.json();
    return data.items || [];
  } catch (error) {
    console.error('Failed to fetch Bunny videos:', error);
    return [];
  }
}

// Video configurations for each car model using Bunny Stream video IDs
// Updated via Master Admin Portal
export const bunnyVideoConfigs = ${JSON.stringify(configs, null, 2)};

// Get random commercial video for car model
export function getRandomCommercialVideo(carModel: string): string {
  const config = bunnyVideoConfigs[carModel as keyof typeof bunnyVideoConfigs];
  if (!config || config.videoIds.length === 0) return '';
  
  const randomIndex = Math.floor(Math.random() * config.videoIds.length);
  const videoId = config.videoIds[randomIndex];
  return getBunnyVideoUrl(videoId);
}

// Get random welcome video for car model
export function getWelcomeVideo(carModel: string): string {
  const config = bunnyVideoConfigs[carModel as keyof typeof bunnyVideoConfigs];
  if (!config || !config.welcomeVideoIds || config.welcomeVideoIds.length === 0) return '';
  
  const validIds = config.welcomeVideoIds.filter(id => id.trim() !== '');
  if (validIds.length === 0) return '';
  
  const randomIndex = Math.floor(Math.random() * validIds.length);
  const videoId = validIds[randomIndex];
  return getBunnyVideoUrl(videoId);
}

// Get all videos for a car model
export function getAllVideosForCar(carModel: string): string[] {
  const config = bunnyVideoConfigs[carModel as keyof typeof bunnyVideoConfigs];
  if (!config) return [];
  
  return config.videoIds.map(id => getBunnyVideoUrl(id));
}

// Get all videos from all car models for home screen rotation
export function getAllHomeScreenVideos(): string[] {
  const allVideos: string[] = [];
  Object.values(bunnyVideoConfigs).forEach(config => {
    if (config && config.videoIds) {
      config.videoIds.forEach(id => {
        if (id && id.trim() !== '') {
          allVideos.push(getBunnyVideoUrl(id));
        }
      });
    }
  });
  return allVideos;
}`;

      // Write to bunny-stream.ts file
      const fs = await import('fs');
      const path = await import('path');
      
      const filePath = path.join(process.cwd(), 'client/src/lib/bunny-stream.ts');
      fs.writeFileSync(filePath, fileContent, 'utf8');
      
      console.log('📝 Video configurations updated successfully');
      res.json({ message: "Video configurations updated successfully" });
    } catch (error) {
      console.error("Error updating video configs:", error);
      res.status(500).json({ message: "Failed to update video configurations" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
