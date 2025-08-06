import { useEffect, useRef, useState } from 'react';
import { useVideoUrls } from '@/hooks/use-video-urls';

interface BunnyCarPlayerProps {
  carModel: string;
  autoplay?: boolean;
  muted?: boolean;
  className?: string;
}

export default function BunnyCarPlayer({
  carModel,
  autoplay = true,
  muted = true,
  className = ''
}: BunnyCarPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [currentVideoIndex, setCurrentVideoIndex] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [videoUrls, setVideoUrls] = useState<string[]>([]);
  const { getAllVideosForCar, isLoading: videoUrlsLoading } = useVideoUrls();

  // Get video URLs for the car model
  useEffect(() => {
    if (videoUrlsLoading) return;
    
    const urls = getAllVideosForCar(carModel);
    setVideoUrls(urls);
    setCurrentVideoIndex(0);
    setHasError(urls.length === 0);
  }, [carModel, getAllVideosForCar, videoUrlsLoading]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || videoUrls.length === 0) return;

    const handleLoadStart = () => {
      console.log(`🎬 Bunny car video loadstart: ${carModel} - ${currentVideoIndex}`);
      setIsLoading(true);
      setHasError(false);
    };

    const handleCanPlay = () => {
      console.log(`🎬 Bunny car video canplay: ${carModel} - ${currentVideoIndex}`);
      setIsLoading(false);
      
      if (autoplay) {
        video.play().then(() => {
          console.log(`🎉 Bunny car video playing: ${carModel}`);
        }).catch(err => {
          console.error(`❌ Bunny car video autoplay failed:`, err);
          setHasError(true);
        });
      }
    };

    const handleError = (event: any) => {
      console.error(`❌ Bunny car video error:`, event);
      setHasError(true);
      setIsLoading(false);
      
      // Try next video if available
      if (currentVideoIndex < videoUrls.length - 1) {
        setCurrentVideoIndex(prev => prev + 1);
      }
    };

    const handleEnded = () => {
      console.log(`🎬 Bunny car video ended, rotating to next...`);
      // Rotate to next video or loop back to first
      setCurrentVideoIndex(prev => (prev + 1) % videoUrls.length);
    };

    video.addEventListener('loadstart', handleLoadStart);
    video.addEventListener('canplay', handleCanPlay);
    video.addEventListener('error', handleError);
    video.addEventListener('ended', handleEnded);

    return () => {
      video.removeEventListener('loadstart', handleLoadStart);
      video.removeEventListener('canplay', handleCanPlay);
      video.removeEventListener('error', handleError);
      video.removeEventListener('ended', handleEnded);
    };
  }, [carModel, currentVideoIndex, videoUrls, autoplay]);

  // Update video source when index changes
  useEffect(() => {
    const video = videoRef.current;
    if (!video || videoUrls.length === 0) return;

    const currentUrl = videoUrls[currentVideoIndex];
    if (currentUrl && video.src !== currentUrl) {
      video.src = currentUrl;
      video.load();
    }
  }, [currentVideoIndex, videoUrls]);

  if (hasError || videoUrls.length === 0) {
    return (
      <div className={`flex items-center justify-center bg-gradient-to-br from-blue-900 to-blue-700 ${className}`}>
        <div className="text-center text-white">
          <div className="text-6xl font-bold mb-4">HYUNDAI</div>
          <div className="text-2xl mb-2">{carModel.toUpperCase()}</div>
          <div className="text-lg opacity-90">Experience Excellence</div>
          {videoUrls.length === 0 && (
            <div className="text-sm mt-4 opacity-70">No videos configured for this model</div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className={`relative ${className}`}>
      <video
        ref={videoRef}
        className="w-full h-full object-cover"
        autoPlay={autoplay}
        muted={muted}
        playsInline
      >
        Your browser does not support the video tag.
      </video>
      
      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-20">
          <div className="bg-white rounded-lg p-4 shadow-lg">
            <div className="flex items-center space-x-3">
              <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
              <span className="text-sm text-gray-600">Loading {carModel} video...</span>
            </div>
          </div>
        </div>
      )}

      {/* Video info overlay */}
      <div className="absolute bottom-4 left-4 bg-black bg-opacity-50 text-white text-xs px-3 py-2 rounded">
        {carModel.toUpperCase()} • Video {currentVideoIndex + 1} of {videoUrls.length}
      </div>

      {/* Bunny Stream indicator */}
      <div className="absolute top-2 right-2 bg-black bg-opacity-50 text-white text-xs px-2 py-1 rounded">
        Bunny Stream
      </div>
    </div>
  );
}