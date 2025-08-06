import { useEffect, useRef, useState } from 'react';
import { carModels } from '@shared/schema';
import { Cloud, Shuffle } from 'lucide-react';

interface CloudWelcomePlayerProps {
  className?: string;
}

export default function CloudWelcomePlayer({ className = "" }: CloudWelcomePlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [availableVideos, setAvailableVideos] = useState<string[]>([]);
  const [currentVideoIndex, setCurrentVideoIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isDiscovering, setIsDiscovering] = useState(true);
  const [currentVehicle, setCurrentVehicle] = useState('');

  // Cloudinary configuration
  const CLOUD_NAME = 'dkhy201sx';
  const FOLDER_PREFIX = 'HYUNDAI CARS';

  // Discover all available commercials from all vehicle models
  const discoverAllCommercials = async () => {
    setIsDiscovering(true);
    const allVideos: string[] = [];
    
    console.log('Discovering all commercials for welcome screen...');
    
    for (const model of carModels) {
      const modelUpper = model.toUpperCase();
      const possiblePaths = [
        `${FOLDER_PREFIX}/${modelUpper}/${modelUpper}`,
        `${FOLDER_PREFIX}/${modelUpper}/${modelUpper}1`,
        `${FOLDER_PREFIX}/${modelUpper}/${modelUpper}2`,
        // Handle special cases like GRAND-I10
        `${FOLDER_PREFIX}/${modelUpper.replace('-', '')}/${modelUpper.replace('-', '')}`,
      ];

      for (const path of possiblePaths) {
        const url = `https://res.cloudinary.com/${CLOUD_NAME}/video/upload/q_auto,f_auto/${path}`;
        
        try {
          // Quick test if video exists
          const testVideo = document.createElement('video');
          testVideo.preload = 'none';
          
          const exists = await new Promise<boolean>((resolve) => {
            const timeout = setTimeout(() => resolve(false), 2000); // 2 second timeout
            
            testVideo.onloadedmetadata = () => {
              clearTimeout(timeout);
              resolve(true);
            };
            
            testVideo.onerror = () => {
              clearTimeout(timeout);
              resolve(false);
            };
            
            testVideo.src = url;
          });
          
          if (exists) {
            allVideos.push(url);
            console.log(`✓ Found welcome video: ${model}/${path.split('/').pop()}`);
            break; // Found one for this model, move to next
          }
        } catch (error) {
          // Continue to next video
        }
      }
    }

    if (allVideos.length > 0) {
      setAvailableVideos(allVideos);
      // Start with random video
      const randomIndex = Math.floor(Math.random() * allVideos.length);
      setCurrentVideoIndex(randomIndex);
      console.log(`Found ${allVideos.length} commercials for welcome screen`);
    } else {
      console.log('No commercials found for welcome screen');
    }
    
    setIsDiscovering(false);
  };

  // Initialize video discovery
  useEffect(() => {
    discoverAllCommercials();
  }, []);

  // Set up auto-rotation every 2 minutes
  useEffect(() => {
    if (availableVideos.length <= 1) return;

    const interval = setInterval(() => {
      setCurrentVideoIndex((prev) => (prev + 1) % availableVideos.length);
    }, 120000); // 2 minutes

    return () => clearInterval(interval);
  }, [availableVideos.length]);

  // Handle video playback
  useEffect(() => {
    const video = videoRef.current;
    if (!video || availableVideos.length === 0) return;

    const currentUrl = availableVideos[currentVideoIndex];
    
    // Extract vehicle name from URL for display
    const urlParts = currentUrl.split('/');
    const vehiclePart = urlParts.find(part => carModels.some(model => part.includes(model)));
    setCurrentVehicle(vehiclePart || 'Unknown');

    const handleCanPlay = () => {
      video.play().then(() => {
        setIsPlaying(true);
      }).catch(console.error);
    };

    const handleError = () => {
      console.error('Welcome video failed, trying next...');
      // Try next video on error
      setCurrentVideoIndex((prev) => (prev + 1) % availableVideos.length);
    };

    const handleEnded = () => {
      // Move to next video when current ends
      setCurrentVideoIndex((prev) => (prev + 1) % availableVideos.length);
    };

    video.addEventListener('canplay', handleCanPlay);
    video.addEventListener('error', handleError);
    video.addEventListener('ended', handleEnded);

    // Load current video
    video.src = currentUrl;
    video.load();

    return () => {
      video.removeEventListener('canplay', handleCanPlay);
      video.removeEventListener('error', handleError);
      video.removeEventListener('ended', handleEnded);
    };
  }, [currentVideoIndex, availableVideos]);

  // Loading/discovery state
  if (isDiscovering) {
    return (
      <div className={`relative w-full h-full bg-gradient-to-br from-blue-900 via-blue-800 to-blue-600 ${className}`}>
        <div className="absolute inset-0 flex items-center justify-center text-white">
          <div className="text-center">
            <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-white mx-auto mb-4"></div>
            <h1 className="text-4xl font-bold mb-2">Welcome to</h1>
            <h2 className="text-3xl font-bold text-blue-200 mb-6">Dev Bhoomi Hyundai</h2>
            <p className="text-lg opacity-90 mb-4">Discovering commercials from cloud...</p>
            <div className="flex items-center justify-center space-x-2 text-sm opacity-75">
              <Cloud size={16} />
              <span>Scanning all vehicle models</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // No videos found
  if (availableVideos.length === 0) {
    return (
      <div className={`relative w-full h-full bg-gradient-to-br from-gray-900 via-gray-800 to-gray-700 ${className}`}>
        <div className="absolute inset-0 flex items-center justify-center text-white">
          <div className="text-center px-8">
            <h1 className="text-6xl font-bold mb-4">Welcome to</h1>
            <h2 className="text-5xl font-bold text-blue-200 mb-6">Dev Bhoomi Hyundai</h2>
            <p className="text-2xl opacity-90 mb-8">Your trusted Hyundai partner</p>
            
            <div className="bg-black bg-opacity-30 rounded-lg p-6 mb-6">
              <div className="text-lg font-medium mb-2">Cloud System Ready</div>
              <div className="text-sm opacity-75">Upload commercials to see them here</div>
              <div className="flex items-center justify-center space-x-2 mt-3 text-xs opacity-50">
                <Cloud size={12} />
                <span>Cloudinary: SPARTAN359</span>
              </div>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl">
              {carModels.slice(0, 4).map((model) => (
                <div key={model} className="bg-white bg-opacity-20 rounded-lg p-4">
                  <div className="text-lg font-semibold">{model.toUpperCase()}</div>
                  <div className="text-sm opacity-75">Ready for commercials</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Playing videos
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
            <div className="flex items-center justify-center space-x-2 mb-2">
              <Shuffle size={16} />
              <span className="text-lg font-medium">Now Playing</span>
            </div>
            <div className="text-sm opacity-90">{currentVehicle.toUpperCase()} Commercial</div>
            <div className="text-xs opacity-75 mt-2">
              Video {currentVideoIndex + 1} of {availableVideos.length} • Auto-rotating every 2 minutes
            </div>
          </div>
          
          <div className="flex items-center justify-center space-x-2 text-sm">
            <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse"></div>
            <span>Cloud-powered commercial rotation</span>
          </div>
        </div>
      </div>

      {/* Cloud Status - Top Right */}
      <div className="absolute top-4 right-4 bg-black bg-opacity-70 text-white p-3 rounded">
        <div className="flex items-center space-x-2 mb-1">
          <Cloud size={14} className="text-green-400" />
          <span className="text-xs font-medium">CLOUD STREAMING</span>
        </div>
        <div className="text-xs opacity-75">Random Rotation</div>
        <div className="text-xs opacity-50">{availableVideos.length} commercials available</div>
      </div>
    </div>
  );
}