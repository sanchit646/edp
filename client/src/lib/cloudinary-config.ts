// Cloudinary Public IDs for each vehicle model
// Just set the Public ID for each video you upload to Cloudinary

export const CLOUDINARY_CONFIG = {
  CLOUD_NAME: 'dkhy201sx',
  // Base URL for Cloudinary videos
  BASE_URL: 'https://res.cloudinary.com/dkhy201sx/video/upload'
};

// Configure your Public IDs here - just copy-paste the Public ID from Cloudinary
export const VEHICLE_VIDEOS: Record<string, string[]> = {
  'alcazar': [
    'HYUNDAI_CARS/ALCAZAR/ALCAZAR',           // Set this to your actual Public ID
    'HYUNDAI_CARS/ALCAZAR/ALCAZAR1',          // Second video confirmed to exist
  ],
  'creta': [
    'HYUNDAI_CARS/CRETA/CRETA',               // Set this to your actual Public ID  
    'HYUNDAI_CARS/CRETA/CRETA1',              // Second video confirmed to exist
  ],
  'i20': [
    'HYUNDAI_CARS/I20/I20',                   // Matches your actual Public ID
  ],
  // 'grand-i10': [
  //   'HYUNDAI_CARS/GRAND_I10/GRAND_I10',     // Commented out - no Grand i10 videos uploaded yet
  // ],
  'verna': [
    'HYUNDAI_CARS/VERNA/VERNA',               // Confirmed working video
  ],
  'venue': [
    'HYUNDAI_CARS/VENUE/VENUE',               // Confirmed working video
  ],
  'exter': [
    'HYUNDAI_CARS/EXTER/EXTER',               // Set this to your actual Public ID
  ]
};

// Helper function to get video URLs for a model
export function getVideoUrlsForModel(model: string): string[] {
  const publicIds = VEHICLE_VIDEOS[model] || [];
  return publicIds.map(publicId => `${CLOUDINARY_CONFIG.BASE_URL}/fl_streaming_attachment,f_mp4,q_auto:good,br_2000k/${publicId}.mp4`);
}

// Get all available video URLs for welcome screen (high quality)
export function getAllVideoUrls(): string[] {
  const allUrls: string[] = [];
  Object.values(VEHICLE_VIDEOS).forEach(publicIds => {
    publicIds.forEach(publicId => {
      allUrls.push(`${CLOUDINARY_CONFIG.BASE_URL}/fl_streaming_attachment,f_mp4,q_auto:best,br_3000k/${publicId}.mp4`);
    });
  });
  return allUrls;
}