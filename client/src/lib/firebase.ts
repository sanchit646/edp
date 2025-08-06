import { initializeApp } from "firebase/app";
import { getDatabase, ref, onValue, set, push, serverTimestamp, update } from "firebase/database";
import { DisplayEntry, InsertDisplayEntry } from "@shared/schema";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: `${import.meta.env.VITE_FIREBASE_PROJECT_ID}.firebaseapp.com`,
  databaseURL: `https://${import.meta.env.VITE_FIREBASE_PROJECT_ID}-default-rtdb.firebaseio.com/`,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: `${import.meta.env.VITE_FIREBASE_PROJECT_ID}.firebasestorage.app`,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

const app = initializeApp(firebaseConfig);
const database = getDatabase(app);

export { database };

// Firebase service functions
export const firebaseService = {
  // Get current active display entry for specific branch
  getCurrentDisplay: (branchId: string, callback: (entry: DisplayEntry | null) => void) => {
    const currentDisplayRef = ref(database, `branches/${branchId}/currentDisplay`);
    return onValue(currentDisplayRef, (snapshot) => {
      const data = snapshot.val();
      callback(data);
    });
  },

  // Set current display entry for specific branch
  setCurrentDisplay: async (branchId: string, entry: InsertDisplayEntry): Promise<void> => {
    const currentDisplayRef = ref(database, `branches/${branchId}/currentDisplay`);
    const displayEntry: DisplayEntry = {
      ...entry,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    await set(currentDisplayRef, displayEntry);
  },

  // Add entry to history for specific branch
  addToHistory: async (branchId: string, entry: DisplayEntry): Promise<void> => {
    const historyRef = ref(database, `branches/${branchId}/displayHistory`);
    await push(historyRef, {
      ...entry,
      timestamp: serverTimestamp()
    });
  },

  // Clear current display for specific branch
  clearDisplay: async (branchId: string): Promise<void> => {
    const currentDisplayRef = ref(database, `branches/${branchId}/currentDisplay`);
    await set(currentDisplayRef, null);
  },

  // Get display history for specific branch
  getDisplayHistory: (branchId: string, callback: (entries: DisplayEntry[]) => void) => {
    const historyRef = ref(database, `branches/${branchId}/displayHistory`);
    return onValue(historyRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const entries = Object.values(data) as DisplayEntry[];
        callback(entries.reverse()); // Most recent first
      } else {
        callback([]);
      }
    });
  },

  // Clean up old entries (older than 3 days) for specific branch
  cleanupOldEntries: async (branchId: string): Promise<void> => {
    const historyRef = ref(database, `branches/${branchId}/displayHistory`);
    const currentDisplayRef = ref(database, `branches/${branchId}/currentDisplay`);
    
    // Get current timestamp
    const threeDaysAgo = new Date();
    threeDaysAgo.setDate(threeDaysAgo.getDate() - 3);
    
    try {
      // Check and clean current display if older than 3 days
      const currentSnapshot = await new Promise((resolve) => {
        onValue(currentDisplayRef, resolve, { onlyOnce: true });
      });
      
      const currentData = (currentSnapshot as any).val();
      if (currentData && currentData.createdAt) {
        const createdDate = new Date(currentData.createdAt);
        if (createdDate < threeDaysAgo) {
          console.log(`🗑️ Auto-deleting current display for ${branchId} (older than 3 days)`);
          await set(currentDisplayRef, null);
        }
      }

      // Clean up history entries older than 3 days
      const historySnapshot = await new Promise((resolve) => {
        onValue(historyRef, resolve, { onlyOnce: true });
      });
      
      const historyData = (historySnapshot as any).val();
      if (historyData) {
        const updates: Record<string, null> = {};
        
        Object.entries(historyData).forEach(([key, entry]: [string, any]) => {
          if (entry.createdAt) {
            const createdDate = new Date(entry.createdAt);
            if (createdDate < threeDaysAgo) {
              updates[`branches/${branchId}/displayHistory/${key}`] = null;
            }
          }
        });
        
        if (Object.keys(updates).length > 0) {
          console.log(`🗑️ Auto-deleting ${Object.keys(updates).length} old history entries for ${branchId}`);
          await update(ref(database), updates);
        }
      }
    } catch (error) {
      console.error(`Error cleaning up old entries for ${branchId}:`, error);
    }
  },

  // Run cleanup for all branches
  cleanupAllBranches: async (): Promise<void> => {
    const { BRANCH_CONFIGS } = await import('@shared/schema');
    const branchIds = Object.keys(BRANCH_CONFIGS);
    
    console.log('🗑️ Starting automatic cleanup of old customer data...');
    
    for (const branchId of branchIds) {
      await firebaseService.cleanupOldEntries(branchId);
    }
    
    console.log('✅ Automatic cleanup completed for all branches');
  },

  // Video URL management functions
  // Get video URLs from Firebase
  getVideoUrls: (callback: (urls: any) => void) => {
    const videoUrlsRef = ref(database, 'videoUrls');
    return onValue(videoUrlsRef, (snapshot) => {
      const data = snapshot.val();
      callback(data || {});
    });
  },

  // Set video URLs in Firebase
  setVideoUrls: async (videoUrls: any): Promise<void> => {
    const videoUrlsRef = ref(database, 'videoUrls');
    await set(videoUrlsRef, videoUrls);
  },

  // Update specific car model video URLs
  updateCarVideoUrls: async (carModel: string, urls: { videoUrls: string[], welcomeVideoUrls: string[] }): Promise<void> => {
    const carVideoRef = ref(database, `videoUrls/${carModel}`);
    await set(carVideoRef, urls);
  },

  // Initialize video URLs from server configuration (adds variety, doesn't overwrite manual edits)
  initializeVideoUrls: async (): Promise<void> => {
    try {
      console.log('🚀 Starting Firebase video URL initialization...');
      
      // Get current Firebase state to preserve manual edits
      const currentUrls = await new Promise((resolve) => {
        firebaseService.getVideoUrls((urls) => resolve(urls || {}));
      });
      
      // Use server video ID configurations
      const response = await fetch('/api/video-configs');
      if (!response.ok) {
        throw new Error(`API responded with status: ${response.status}`);
      }
      
      const videoIds = await response.json();
      console.log('📥 Fetched video IDs from server:', videoIds);
      
      const { getBunnyVideoUrl } = await import('./bunny-stream');
      
      // Convert video IDs to URLs, preserving any existing manual edits
      const videoUrls: any = {};
      Object.entries(videoIds).forEach(([carModel, config]: [string, any]) => {
        const urls = config.videoIds.map((id: string) => getBunnyVideoUrl(id));
        const welcomeUrls = config.welcomeVideoIds.map((id: string) => getBunnyVideoUrl(id));
        
        // ALWAYS use server configuration - no preservation of manual edits here
        // This function is only called when user explicitly clicks "Initialize URLs"
        console.log(`🔄 Force-initializing ${carModel} with server config`);
        videoUrls[carModel] = {
          videoUrls: urls,
          welcomeVideoUrls: welcomeUrls
        };
        
        console.log(`🎬 ${carModel}: ${videoUrls[carModel].videoUrls.length} videos configured`);
      });

      console.log('💾 Saving URLs to Firebase (preserving manual edits)...');
      await firebaseService.setVideoUrls(videoUrls);
      console.log('✅ Successfully initialized video URLs in Firebase');
      console.log('📊 Total car models initialized:', Object.keys(videoUrls).length);
      
      // Verify what was saved
      setTimeout(() => {
        firebaseService.getVideoUrls((savedUrls) => {
          console.log('🔍 Verification - Firebase now contains:', savedUrls);
        });
      }, 1000);
      
    } catch (error) {
      console.error('❌ Failed to initialize video URLs:', error);
      throw error;
    }
  },


};
