import { useEffect, useRef, useState } from 'react';
import { Cloud, Shuffle, CheckCircle } from 'lucide-react';
import { getAllVideoUrls } from '@/lib/cloudinary-config';

interface SimpleCloudWelcomeProps {
  className?: string;
}

export default function SimpleCloudWelcome({ className = "" }: SimpleCloudWelcomeProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [videoUrls, setVideoUrls] = useState<string[]>([]);
  const [currentVideoIndex, setCurrentVideoIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  // Get all configured video URLs
  useEffect(() => {
    const urls = getAllVideoUrls();
    setVideoUrls(urls);
    
    if (urls.length > 0) {
      // Start with random video
      const randomIndex = Math.floor(Math.random() * urls.length);
      setCurrentVideoIndex(randomIndex);
    }
    
    console.log(`Welcome screen: ${urls.length} commercials configured`);
  }, []);

  // Set up auto-rotation every 2 minutes
  useEffect(() => {
    if (videoUrls.length <= 1) return;

    const interval = setInterval(() => {
      setCurrentVideoIndex((prev) => (prev + 1) % videoUrls.length);
    }, 120000); // 2 minutes

    return () => clearInterval(interval);
  }, [videoUrls.length]);

  // Handle video playback
  useEffect(() => {
    const video = videoRef.current;
    if (!video || videoUrls.length === 0) return;

    const currentUrl = videoUrls[currentVideoIndex];
    
    const handleCanPlay = () => {
      console.log(`🎬 Welcome video ready, attempting autoplay...`);
      video.play().then(() => {
        console.log(`🎉 Welcome video playing successfully!`);
        setIsPlaying(true);
      }).catch((error) => {
        console.error(`❌ Welcome video autoplay failed:`, error);
        console.error('Error name:', error.name);
        console.error('Error message:', error.message);
        setIsPlaying(false);
      });
    };

    const handleError = (event: any) => {
      console.error('Welcome video failed:', currentUrl);
      console.error('Error details:', event);
      console.error('Video element error:', video.error);
      // Try next video on error
      setCurrentVideoIndex((prev) => (prev + 1) % videoUrls.length);
    };

    const handleEnded = () => {
      // Move to next video when current ends
      setCurrentVideoIndex((prev) => (prev + 1) % videoUrls.length);
    };

    video.addEventListener('canplay', handleCanPlay);
    video.addEventListener('error', handleError);
    video.addEventListener('ended', handleEnded);

    // Enable audio and load current video
    video.muted = false;
    video.volume = 1.0;
    video.src = currentUrl;
    video.load();

    return () => {
      video.removeEventListener('canplay', handleCanPlay);
      video.removeEventListener('error', handleError);
      video.removeEventListener('ended', handleEnded);
    };
  }, [currentVideoIndex, videoUrls]);

  const getCurrentVehicleName = () => {
    if (videoUrls.length === 0) return 'No Videos';
    const url = videoUrls[currentVideoIndex];
    const publicId = url.split('upload/')[1];
    // Extract vehicle name from Public ID path (HYUNDAI_CARS/ALCAZAR/ALCAZAR)
    const parts = publicId?.split('/') || [];
    if (parts.length >= 2) {
      return parts[1]; // Gets "ALCAZAR" from "HYUNDAI_CARS/ALCAZAR/ALCAZAR"
    }
    return 'Commercial';
  };

  // No videos configured
  if (videoUrls.length === 0) {
    return (
      <div className={`relative w-full h-full bg-gradient-to-br from-blue-900 via-blue-800 to-blue-600 ${className}`}>
        <div className="absolute inset-0 flex items-center justify-center text-white">
          <div className="text-center px-8">
            <h1 className="text-6xl font-bold mb-4">Welcome to</h1>
            <h2 className="text-5xl font-bold text-blue-200 mb-6">Dev Bhoomi Hyundai</h2>
            <p className="text-2xl opacity-90 mb-8">Your trusted Hyundai partner</p>
            
            <div className="bg-black bg-opacity-30 rounded-lg p-6 mb-6">
              <div className="text-lg font-medium mb-2">Cloud System Ready</div>
              <div className="text-sm opacity-75">Configure Public IDs in cloudinary-config.ts</div>
              <div className="flex items-center justify-center space-x-2 mt-3 text-xs opacity-50">
                <Cloud size={12} />
                <span>Cloudinary: dkhy201sx</span>
              </div>
            </div>
            
            <div className="text-sm opacity-75">
              Add your video Public IDs to see commercials here
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Clean video playback without any overlays
  return (
    <div className={`relative w-full h-full bg-black ${className}`}>
      <video
        ref={videoRef}
        className="w-full h-full object-cover"
        autoPlay
        playsInline
        preload="metadata"
        onLoadStart={() => console.log('🎬 Welcome video loadstart')}
        onCanPlay={() => console.log('🎬 Welcome video canplay')}
        onError={(e) => console.error('🎬 Welcome video error:', e)}
      />
    </div>
  );
}