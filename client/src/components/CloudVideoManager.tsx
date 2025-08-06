import { useEffect, useRef, useState } from 'react';
import { CarModel } from '@shared/schema';
import { Play, Pause, Volume2, Cloud, Wifi } from 'lucide-react';

interface CloudVideoManagerProps {
  carModel: CarModel;
  autoplay?: boolean;
  className?: string;
}

// Cloud-based video management using Cloudinary's API
export default function CloudVideoManager({ carModel, autoplay = true, className = "" }: CloudVideoManagerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [videoUrls, setVideoUrls] = useState<string[]>([]);
  const [currentVideoIndex, setCurrentVideoIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Cloudinary configuration
  const CLOUD_NAME = 'SPARTAN359';
  const FOLDER_PREFIX = 'HYUNDAI CARS';

  // Function to discover videos from Cloudinary
  const discoverVideos = async (model: CarModel) => {
    setIsLoading(true);
    setError(null);
    
    try {
      // Generate possible video paths based on your folder structure
      const modelUpper = model.toUpperCase();
      const possiblePaths = [
        `${FOLDER_PREFIX}/${modelUpper}/${modelUpper}`,
        `${FOLDER_PREFIX}/${modelUpper}/${modelUpper}1`,
        `${FOLDER_PREFIX}/${modelUpper}/${modelUpper}2`,
        `${FOLDER_PREFIX}/${modelUpper}/${modelUpper}3`,
        `${FOLDER_PREFIX}/${modelUpper}/${modelUpper}4`,
        `${FOLDER_PREFIX}/${modelUpper}/${modelUpper}5`,
        // Handle special cases like GRAND-I10
        `${FOLDER_PREFIX}/${modelUpper.replace('-', '')}/${modelUpper.replace('-', '')}`,
        `${FOLDER_PREFIX}/${modelUpper.replace('-', '')}/${modelUpper.replace('-', '')}1`,
      ];

      const workingUrls: string[] = [];
      
      console.log(`Discovering videos for ${model}...`);
      
      // Test each possible path
      for (const path of possiblePaths) {
        const url = `https://res.cloudinary.com/${CLOUD_NAME}/video/upload/q_auto,f_auto/${path}`;
        
        try {
          // Test if video exists by creating a test video element
          const testVideo = document.createElement('video');
          testVideo.preload = 'none';
          
          const canPlay = await new Promise<boolean>((resolve) => {
            const timeout = setTimeout(() => resolve(false), 3000); // 3 second timeout
            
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
          
          if (canPlay) {
            workingUrls.push(url);
            console.log(`✓ Found video: ${path}`);
          } else {
            console.log(`✗ Not found: ${path}`);
          }
        } catch (error) {
          console.log(`✗ Error testing: ${path}`);
        }
      }

      if (workingUrls.length > 0) {
        setVideoUrls(workingUrls);
        setCurrentVideoIndex(0);
        console.log(`Found ${workingUrls.length} videos for ${model}`);
      } else {
        throw new Error(`No videos found for ${model}`);
      }
      
    } catch (error) {
      console.error('Error discovering videos:', error);
      setError(`No commercials found for ${model.toUpperCase()}`);
      setVideoUrls([]);
    } finally {
      setIsLoading(false);
    }
  };

  // Initialize video discovery
  useEffect(() => {
    discoverVideos(carModel);
  }, [carModel]);

  // Handle video loading and playback
  useEffect(() => {
    const video = videoRef.current;
    if (!video || videoUrls.length === 0) return;

    const currentUrl = videoUrls[currentVideoIndex];
    
    const handleCanPlay = () => {
      console.log(`${carModel} video ready:`, currentUrl);
      if (autoplay) {
        video.play().then(() => {
          setIsPlaying(true);
        }).catch(console.error);
      }
    };

    const handleError = () => {
      console.error(`Failed to load video:`, currentUrl);
      // Try next video if available
      if (currentVideoIndex < videoUrls.length - 1) {
        setTimeout(() => {
          setCurrentVideoIndex(prev => prev + 1);
        }, 2000);
      } else {
        setError('All videos failed to load');
      }
    };

    const handleEnded = () => {
      // Loop to next video or restart
      const nextIndex = (currentVideoIndex + 1) % videoUrls.length;
      setCurrentVideoIndex(nextIndex);
    };

    const handlePlay = () => setIsPlaying(true);
    const handlePause = () => setIsPlaying(false);

    video.addEventListener('canplay', handleCanPlay);
    video.addEventListener('error', handleError);
    video.addEventListener('ended', handleEnded);
    video.addEventListener('play', handlePlay);
    video.addEventListener('pause', handlePause);

    // Load the video
    video.src = currentUrl;
    video.load();

    return () => {
      video.removeEventListener('canplay', handleCanPlay);
      video.removeEventListener('error', handleError);
      video.removeEventListener('ended', handleEnded);
      video.removeEventListener('play', handlePlay);
      video.removeEventListener('pause', handlePause);
    };
  }, [currentVideoIndex, carModel, autoplay, videoUrls]);

  const togglePlayPause = () => {
    const video = videoRef.current;
    if (!video) return;

    if (isPlaying) {
      video.pause();
    } else {
      video.play().catch(console.error);
    }
  };

  const playNext = () => {
    if (videoUrls.length > 1) {
      setCurrentVideoIndex((prev) => (prev + 1) % videoUrls.length);
    }
  };

  const retry = () => {
    discoverVideos(carModel);
  };

  // Loading state
  if (isLoading) {
    return (
      <div className={`relative w-full h-full bg-gradient-to-br from-blue-900 to-blue-700 ${className}`}>
        <div className="absolute inset-0 flex items-center justify-center text-white">
          <div className="text-center">
            <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-white mx-auto mb-4"></div>
            <h3 className="text-xl font-semibold mb-2">Discovering {carModel.toUpperCase()} Commercials</h3>
            <p className="text-sm opacity-75">Scanning Cloudinary for available videos...</p>
            <div className="flex items-center justify-center space-x-1 mt-2 text-xs opacity-50">
              <Cloud size={12} />
              <span>Cloud: SPARTAN359</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Error state
  if (error || videoUrls.length === 0) {
    return (
      <div className={`relative w-full h-full bg-gradient-to-br from-red-900 to-red-700 ${className}`}>
        <div className="absolute inset-0 flex items-center justify-center text-white">
          <div className="text-center p-8">
            <Wifi className="mx-auto mb-4" size={48} />
            <h3 className="text-2xl font-bold mb-4">Videos Not Available</h3>
            <p className="text-lg mb-6">{error}</p>
            <div className="bg-black bg-opacity-30 rounded-lg p-4 mb-6">
              <div className="text-sm mb-2">Expected cloud locations:</div>
              <div className="space-y-1 text-xs font-mono opacity-75">
                <div className="bg-white bg-opacity-20 rounded p-2">HYUNDAI CARS/{carModel.toUpperCase()}/{carModel.toUpperCase()}</div>
                <div className="bg-white bg-opacity-20 rounded p-2">HYUNDAI CARS/{carModel.toUpperCase()}/{carModel.toUpperCase()}1</div>
                <div className="bg-white bg-opacity-20 rounded p-2">HYUNDAI CARS/{carModel.toUpperCase()}/{carModel.toUpperCase()}2</div>
              </div>
            </div>
            <button 
              onClick={retry}
              className="bg-white bg-opacity-20 hover:bg-opacity-30 px-4 py-2 rounded transition-colors"
            >
              Retry Discovery
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Video player
  return (
    <div className={`relative w-full h-full bg-black ${className}`}>
      <video
        ref={videoRef}
        className="w-full h-full object-cover"
        muted
        playsInline
        preload="metadata"
      />

      {/* Cloud Status Indicator */}
      <div className="absolute top-4 right-4 bg-black bg-opacity-70 text-white p-3 rounded">
        <div className="flex items-center space-x-2 mb-1">
          <Cloud size={14} className="text-green-400" />
          <span className="text-xs font-medium">CLOUD STREAMING</span>
        </div>
        <div className="text-xs opacity-75">{carModel.toUpperCase()} Commercial</div>
        <div className="text-xs opacity-50">Video {currentVideoIndex + 1} of {videoUrls.length}</div>
      </div>

      {/* Video Controls */}
      <div className="absolute bottom-4 left-4 right-4">
        <div className="bg-black bg-opacity-60 rounded-lg p-3">
          <div className="flex items-center justify-between text-white">
            <div className="flex items-center space-x-3">
              <button 
                onClick={togglePlayPause}
                className="text-xl hover:text-blue-400 transition-colors"
              >
                {isPlaying ? <Pause size={20} /> : <Play size={20} />}
              </button>
              {videoUrls.length > 1 && (
                <button 
                  onClick={playNext}
                  className="text-sm hover:text-blue-400 transition-colors px-2 py-1 rounded bg-white bg-opacity-10"
                >
                  Next ({videoUrls.length})
                </button>
              )}
              <Volume2 size={16} className="text-gray-400" />
            </div>
            <div className="flex items-center space-x-2 text-sm">
              <span>{carModel.toUpperCase()}</span>
              <span className="text-green-400">● LIVE</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}