import { useEffect, useRef, useState } from 'react';
import { carModels } from '@shared/schema';

// All available commercial URLs - you can update these with your actual video URLs
const ALL_COMMERCIAL_URLS = [
  "https://res.cloudinary.com/SPARTAN359/video/upload/v1/hyundai_cars/alcazar/alcazar.mp4",
  "https://res.cloudinary.com/SPARTAN359/video/upload/v1/hyundai_cars/creta/creta.mp4",
  "https://res.cloudinary.com/SPARTAN359/video/upload/v1/hyundai_cars/i20/i20.mp4",
  "https://res.cloudinary.com/SPARTAN359/video/upload/v1/hyundai_cars/verna/verna.mp4",
  "https://res.cloudinary.com/SPARTAN359/video/upload/v1/hyundai_cars/venue/venue.mp4",
  "https://res.cloudinary.com/SPARTAN359/video/upload/v1/hyundai_cars/exter/exter.mp4"
];

interface SimpleWelcomePlayerProps {
  className?: string;
}

export default function SimpleWelcomePlayer({ className = "" }: SimpleWelcomePlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [currentVideoIndex, setCurrentVideoIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    // Start with a random video
    const randomIndex = Math.floor(Math.random() * ALL_COMMERCIAL_URLS.length);
    setCurrentVideoIndex(randomIndex);

    // Set up interval to change videos every 2 minutes
    const interval = setInterval(() => {
      setCurrentVideoIndex((prev) => (prev + 1) % ALL_COMMERCIAL_URLS.length);
    }, 120000); // 2 minutes

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const handleCanPlay = () => {
      video.play().then(() => {
        setIsPlaying(true);
      }).catch(console.error);
    };

    const handleEnded = () => {
      // Move to next video when current ends
      setCurrentVideoIndex((prev) => (prev + 1) % ALL_COMMERCIAL_URLS.length);
    };

    const handleError = () => {
      console.error('Welcome video failed, trying next...');
      // Try next video on error
      setCurrentVideoIndex((prev) => (prev + 1) % ALL_COMMERCIAL_URLS.length);
    };

    video.addEventListener('canplay', handleCanPlay);
    video.addEventListener('ended', handleEnded);
    video.addEventListener('error', handleError);

    // Load current video
    video.src = ALL_COMMERCIAL_URLS[currentVideoIndex];
    video.load();

    return () => {
      video.removeEventListener('canplay', handleCanPlay);
      video.removeEventListener('ended', handleEnded);
      video.removeEventListener('error', handleError);
    };
  }, [currentVideoIndex]);

  const getCurrentVehicleName = () => {
    const url = ALL_COMMERCIAL_URLS[currentVideoIndex];
    const vehicleName = url.split('/').slice(-2, -1)[0]; // Get folder name
    return vehicleName.toUpperCase();
  };

  return (
    <div className={`relative w-full h-full bg-black ${className}`}>
      <video
        ref={videoRef}
        className="w-full h-full object-cover"
        muted
        playsInline
        preload="metadata"
      />

      {/* Welcome Overlay */}
      <div className="absolute inset-0 bg-black bg-opacity-40 flex items-center justify-center">
        <div className="text-center text-white px-8">
          <h1 className="text-6xl font-bold mb-4">Welcome to</h1>
          <h2 className="text-5xl font-bold text-blue-200 mb-6">Dev Bhoomi Hyundai</h2>
          <p className="text-2xl opacity-90 mb-8">Your trusted Hyundai partner</p>
          
          <div className="bg-black bg-opacity-50 rounded-lg p-4 mb-6">
            <div className="text-lg font-medium mb-2">Now Playing</div>
            <div className="text-sm opacity-90">{getCurrentVehicleName()} Commercial</div>
            <div className="text-xs opacity-75 mt-2">
              Video {currentVideoIndex + 1} of {ALL_COMMERCIAL_URLS.length} • Auto-rotating
            </div>
          </div>
          
          <div className="flex items-center justify-center space-x-2 text-sm">
            <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse"></div>
            <span>Showcasing our complete vehicle range</span>
          </div>
        </div>
      </div>

      {/* Video Info - Top Right */}
      <div className="absolute top-4 right-4 bg-black bg-opacity-70 text-white p-3 rounded">
        <div className="text-sm font-medium">Random Commercial</div>
        <div className="text-xs opacity-75">Changes every 2 minutes</div>
      </div>
    </div>
  );
}