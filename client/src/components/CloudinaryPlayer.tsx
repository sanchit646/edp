import { useEffect, useRef, useState } from 'react';
import { cloudinaryVideoManager, vehicleCommercialMapping } from '@/lib/cloudinary';
import { CarModel } from '@shared/schema';
import { Play, Pause, SkipForward, SkipBack, Volume2, Cloud } from 'lucide-react';

interface CloudinaryPlayerProps {
  carModel: CarModel;
  autoplay?: boolean;
  className?: string;
}

export default function CloudinaryPlayer({ carModel, autoplay = true, className = "" }: CloudinaryPlayerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [hasVideos, setHasVideos] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [currentVideoIndex, setCurrentVideoIndex] = useState(0);

  useEffect(() => {
    if (!containerRef.current) return;

    const loadVideos = async () => {
      setIsLoading(true);
      try {
        const success = await cloudinaryVideoManager.loadVehicleCommercials(carModel, containerRef.current!);
        setHasVideos(success);
        if (success) {
          setIsPlaying(autoplay);
        }
      } catch (error) {
        console.error('Error loading commercials:', error);
        setHasVideos(false);
      } finally {
        setIsLoading(false);
      }
    };

    loadVideos();

    return () => {
      cloudinaryVideoManager.destroy();
    };
  }, [carModel, autoplay]);

  const togglePlay = () => {
    // Implementation will depend on the video element state
    setIsPlaying(!isPlaying);
  };

  const playNext = () => {
    cloudinaryVideoManager.playNext();
    const vehicleData = vehicleCommercialMapping[carModel];
    if (vehicleData.videos.length > 0) {
      setCurrentVideoIndex((prev) => (prev + 1) % vehicleData.videos.length);
    }
  };

  const playPrevious = () => {
    cloudinaryVideoManager.playPrevious();
    const vehicleData = vehicleCommercialMapping[carModel];
    if (vehicleData.videos.length > 0) {
      setCurrentVideoIndex((prev) => 
        prev === 0 ? vehicleData.videos.length - 1 : prev - 1
      );
    }
  };

  const vehicleData = vehicleCommercialMapping[carModel];

  if (isLoading) {
    return (
      <div className={`relative w-full h-full bg-gradient-to-br from-blue-900 to-blue-700 ${className}`}>
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center text-white">
            <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-white mx-auto mb-4"></div>
            <h3 className="text-xl font-semibold mb-2">Loading {carModel.toUpperCase()} Commercial</h3>
            <p className="text-sm opacity-75">Testing Cloudinary connection...</p>
            <div className="text-xs opacity-50 mt-2 font-mono">
              hyundai_cars/{carModel}/{carModel}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`relative w-full h-full bg-gradient-to-br from-gray-900 to-gray-700 ${className}`}>
      {/* Cloudinary Video Container */}
      <div ref={containerRef} className="w-full h-full" />

      {/* Cloudinary Branding */}
      <div className="absolute top-4 right-4 bg-black bg-opacity-60 rounded-lg p-3 text-white z-10">
        <div className="text-xs font-medium mb-2 flex items-center space-x-2">
          <Cloud size={14} />
          <span>CLOUDINARY</span>
        </div>
        <div className="space-y-1">
          <div className="text-sm font-medium">{vehicleData?.vehicleName || carModel.toUpperCase()}</div>
          <div className="text-xs opacity-75">Premium Streaming</div>
        </div>
      </div>

      {/* Video Controls - Only show if videos are available */}
      {hasVideos && (
        <div className="absolute bottom-4 left-4 right-4 z-10">
          <div className="bg-black bg-opacity-60 rounded-lg p-4">
            <div className="flex items-center justify-between text-white">
              <div className="flex items-center space-x-3">
                <button 
                  onClick={playPrevious}
                  className="text-lg hover:text-blue-400 transition-colors"
                  title="Previous Commercial"
                >
                  <SkipBack size={20} />
                </button>
                <button 
                  onClick={togglePlay}
                  className="text-xl hover:text-blue-400 transition-colors"
                  title={isPlaying ? "Pause" : "Play"}
                >
                  {isPlaying ? <Pause size={24} /> : <Play size={24} />}
                </button>
                <button 
                  onClick={playNext}
                  className="text-lg hover:text-blue-400 transition-colors"
                  title="Next Commercial"
                >
                  <SkipForward size={20} />
                </button>
                <Volume2 size={20} className="text-gray-400" />
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-sm font-medium">
                  {vehicleData?.vehicleName || carModel.toUpperCase()} Commercial
                </span>
                <div className="bg-blue-600 px-2 py-1 rounded text-xs font-medium">
                  STREAM
                </div>
              </div>
            </div>
            
            {vehicleData.videos.length > 0 && (
              <div className="mt-2 pt-2 border-t border-gray-600">
                <div className="text-xs text-gray-300 flex items-center justify-between">
                  <span>
                    Playing: {currentVideoIndex + 1} of {vehicleData.videos.length}
                  </span>
                  <span className="opacity-75">Auto-loop enabled</span>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Setup Status - Show when no videos */}
      {!hasVideos && !isLoading && (
        <div className="absolute bottom-4 left-4 right-4 z-10">
          <div className="bg-orange-600 bg-opacity-90 rounded-lg p-4 text-white">
            <div className="text-sm font-medium mb-2">
              📁 Ready for {vehicleData?.vehicleName || carModel.toUpperCase()} commercials
            </div>
            <div className="text-xs opacity-90">
              Upload videos to Cloudinary folder: hyundai_cars/{carModel}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}