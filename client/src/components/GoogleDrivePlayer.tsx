import { useEffect, useRef, useState } from 'react';
import { googleDriveVideoManager, vehicleFolderMapping } from '@/lib/google-drive';
import { CarModel } from '@shared/schema';
import { Play, Pause, SkipForward, SkipBack, Volume2, FolderOpen } from 'lucide-react';

interface GoogleDrivePlayerProps {
  carModel: CarModel;
  autoplay?: boolean;
  className?: string;
}

export default function GoogleDrivePlayer({ carModel, autoplay = true, className = "" }: GoogleDrivePlayerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [hasVideos, setHasVideos] = useState(false);
  const [currentVideoName, setCurrentVideoName] = useState<string>('');

  useEffect(() => {
    if (!containerRef.current) return;

    // Check if vehicle has videos available
    const vehicleFolder = vehicleFolderMapping[carModel];
    const videosAvailable = vehicleFolder && vehicleFolder.videos.length > 0;
    setHasVideos(videosAvailable);

    // Load commercials for the selected vehicle
    const success = googleDriveVideoManager.loadVehicleCommercials(carModel, containerRef.current);
    
    if (success) {
      setIsPlaying(autoplay);
      // Get current video name
      const videos = vehicleFolder.videos;
      if (videos.length > 0) {
        setCurrentVideoName(videos[0].name);
      }
    }

    return () => {
      googleDriveVideoManager.destroy();
    };
  }, [carModel, autoplay]);

  const togglePlay = () => {
    // Implementation depends on the video element
    setIsPlaying(!isPlaying);
  };

  const playNext = () => {
    googleDriveVideoManager.playNext();
    // Update current video name if needed
  };

  const playPrevious = () => {
    googleDriveVideoManager.playPrevious();
    // Update current video name if needed
  };

  const vehicleFolder = vehicleFolderMapping[carModel];

  return (
    <div className={`relative w-full h-full bg-gradient-to-br from-gray-900 to-gray-700 ${className}`}>
      {/* Google Drive Video Container */}
      <div ref={containerRef} className="w-full h-full" />

      {/* Vehicle Info Overlay - Always show for branding */}
      <div className="absolute top-4 right-4 bg-black bg-opacity-60 rounded-lg p-3 text-white z-10">
        <div className="text-xs font-medium mb-2 flex items-center space-x-2">
          <FolderOpen size={14} />
          <span>GOOGLE DRIVE</span>
        </div>
        <div className="space-y-1">
          <div className="text-sm font-medium">{vehicleFolder?.vehicleName || carModel.toUpperCase()}</div>
          <div className="text-xs opacity-75">Commercial Library</div>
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
                  {vehicleFolder?.vehicleName || carModel.toUpperCase()} Commercial
                </span>
                <div className="bg-green-600 px-2 py-1 rounded text-xs font-medium">
                  DRIVE
                </div>
              </div>
            </div>
            
            {currentVideoName && (
              <div className="mt-2 pt-2 border-t border-gray-600">
                <div className="text-xs text-gray-300">
                  Playing: {currentVideoName}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Setup Instructions - Show when no videos */}
      {!hasVideos && (
        <div className="absolute bottom-4 left-4 right-4 z-10">
          <div className="bg-blue-600 bg-opacity-90 rounded-lg p-4 text-white">
            <div className="text-sm font-medium mb-2">
              📁 Ready for {vehicleFolder?.vehicleName || carModel.toUpperCase()} commercials
            </div>
            <div className="text-xs opacity-90">
              System configured to play videos from your Google Drive folder. 
              Videos will loop automatically when available.
            </div>
          </div>
        </div>
      )}
    </div>
  );
}