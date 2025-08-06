// Bunny Stream configuration and utilities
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
  if (!videoId || videoId.trim() === '') {
    return '';
  }
  
  // If it's already a full URL, return as-is
  if (videoId.includes('https://') && videoId.includes('playlist.m3u8')) {
    return videoId;
  }
  
  // Handle various Bunny Stream formats
  if (videoId.includes('vz-') && !videoId.includes('https://')) {
    // Handle CDN hostname format: vz-36c373e7-d9a7-4c5a-917e-425bc9b7f814
    return `https://${videoId}.b-cdn.net/playlist.m3u8`;
  }
  
  // Handle raw video IDs with default CDN
  return `https://${BUNNY_CONFIG.cdnHostname}/${videoId}/playlist.m3u8`;
}

// Generate Bunny Stream thumbnail URL
export function getBunnyThumbnailUrl(videoId: string): string {
  return `https://${BUNNY_CONFIG.cdnHostname}/${videoId}/thumbnail.jpg`;
}

// Generate direct MP4 URL for specific quality
export function getBunnyMp4Url(videoId: string, quality: '1080p' | '720p' | '480p' | '360p' = '720p'): string {
  return `https://${BUNNY_CONFIG.cdnHostname}/${videoId}/play_${quality}.mp4`;
}

// Fetch videos from Bunny Stream API
export async function fetchBunnyVideos(): Promise<BunnyVideo[]> {
  try {
    const response = await fetch(`https://video.bunnycdn.com/library/${BUNNY_CONFIG.libraryId}/videos`, {
      headers: {
        'AccessKey': BUNNY_CONFIG.apiKey,
        'Accept': 'application/json'
      }
    });

    if (!response.ok) {
      throw new Error(`Bunny API error: ${response.status}`);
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
export const bunnyVideoConfigs = {
  "test": "data"
};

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
}