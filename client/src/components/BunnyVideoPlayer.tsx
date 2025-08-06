import { useEffect, useRef, useState } from 'react';
import { getBunnyMp4Url, getBunnyThumbnailUrl } from '@/lib/bunny-stream';

interface BunnyVideoPlayerProps {
  videoUrl: string;
  autoplay?: boolean;
  muted?: boolean;
  loop?: boolean;
  controls?: boolean;
  className?: string;
  onLoadStart?: () => void;
  onCanPlay?: () => void;
  onPlay?: () => void;
  onError?: (error: any) => void;
}

export default function BunnyVideoPlayer({
  videoUrl,
  autoplay = false,
  muted = true,
  loop = false,
  controls = false,
  className = '',
  onLoadStart,
  onCanPlay,
  onPlay,
  onError
}: BunnyVideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const handleLoadStart = () => {
      console.log(`🎬 Bunny video loadstart: ${videoUrl}`);
      setIsLoading(true);
      setHasError(false);
      onLoadStart?.();
    };

    const handleCanPlay = () => {
      console.log(`🎬 Bunny video canplay: ${videoUrl}`);
      setIsLoading(false);
      onCanPlay?.();
      
      if (autoplay) {
        console.log(`🎬 Bunny video ready, attempting autoplay...`);
        video.play().then(() => {
          console.log(`🎉 Bunny video playing successfully!`);
          onPlay?.();
        }).catch(err => {
          console.error(`❌ Bunny video autoplay failed:`, err);
          onError?.(err);
        });
      }
    };

    const handleError = (event: any) => {
      console.error(`❌ Bunny video error:`, event);
      setHasError(true);
      setIsLoading(false);
      onError?.(event);
    };

    const handlePlay = () => {
      console.log(`▶️ Bunny video started playing`);
      onPlay?.();
    };

    video.addEventListener('loadstart', handleLoadStart);
    video.addEventListener('canplay', handleCanPlay);
    video.addEventListener('error', handleError);
    video.addEventListener('play', handlePlay);

    return () => {
      video.removeEventListener('loadstart', handleLoadStart);
      video.removeEventListener('canplay', handleCanPlay);
      video.removeEventListener('error', handleError);
      video.removeEventListener('play', handlePlay);
    };
  }, [videoUrl, autoplay, onLoadStart, onCanPlay, onPlay, onError]);

  // Update video source when URL changes
  useEffect(() => {
    const video = videoRef.current;
    if (!video || !videoUrl) return;

    if (video.src !== videoUrl) {
      video.src = videoUrl;
      video.load();
    }
  }, [videoUrl]);

  if (hasError) {
    return (
      <div className={`flex items-center justify-center bg-gray-100 ${className}`}>
        <div className="text-center p-8">
          <div className="text-gray-400 mb-2">
            <svg className="w-16 h-16 mx-auto" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm3 2h6v4H7V5zm8 8v2h1v-2h-1zm-2-2H7v4h6v-4z" clipRule="evenodd" />
            </svg>
          </div>
          <p className="text-gray-500 text-sm">Video unavailable</p>
          <p className="text-xs text-gray-400 mt-1 break-all">{videoUrl}</p>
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
        loop={loop}
        controls={controls}
        playsInline
      >
        Your browser does not support the video tag.
      </video>
      
      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-20">
          <div className="bg-white rounded-lg p-4 shadow-lg">
            <div className="flex items-center space-x-3">
              <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
              <span className="text-sm text-gray-600">Loading video...</span>
            </div>
          </div>
        </div>
      )}

      {/* Status indicator */}
      <div className="absolute top-2 right-2 bg-black bg-opacity-50 text-white text-xs px-2 py-1 rounded">
        Bunny Stream
      </div>
    </div>
  );
}