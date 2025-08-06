import React, { useRef, useEffect, useState } from 'react';
import { CheckCircle, XCircle, Cloud } from 'lucide-react';
import { getVideoUrlsForModel } from '../lib/cloudinary-config';

interface SimpleCloudPlayerProps {
  carModel: string;
  autoplay?: boolean;
  className?: string;
}

export default function SimpleCloudPlayer({ carModel, autoplay = true, className = "" }: SimpleCloudPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [videoUrls, setVideoUrls] = useState<string[]>([]);
  const [currentVideoIndex, setCurrentVideoIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  // Get video URLs for this model
  useEffect(() => {
    const urls = getVideoUrlsForModel(carModel);
    console.log(`=== ${carModel.toUpperCase()} VIDEO CONFIGURATION DEBUG ===`);
    console.log(`Car model key: "${carModel}"`);
    console.log(`Generated URLs (${urls.length}):`, urls);
    
    if (urls.length === 0) {
      console.error(`❌ NO VIDEOS CONFIGURED for ${carModel}`);
      setVideoUrls([]);
      setIsLoading(false);
      setHasError(true);
      return;
    }
    
    console.log(`✅ Found ${urls.length} video(s) for ${carModel}`);
    console.log(`First URL to test:`, urls[0]);
    
    setVideoUrls(urls);
    setCurrentVideoIndex(0);
    setIsLoading(true);
    setHasError(false);
  }, [carModel]);

  // Handle video loading and playback when URLs change
  useEffect(() => {
    if (videoUrls.length === 0) return;
    
    const video = videoRef.current;
    if (!video) {
      console.error(`❌ Video element not available`);
      return;
    }

    const currentUrl = videoUrls[currentVideoIndex];
    console.log(`✅ Starting video load for ${carModel}`);
    console.log(`🎯 Setting video source to:`, currentUrl);
    console.log(`🔍 URL check - HTTPS:`, currentUrl.startsWith('https://'));
    console.log(`🔍 URL check - MP4 format:`, currentUrl.includes('.mp4'));
    console.log(`🔍 URL check - Streaming optimized:`, currentUrl.includes('fl_streaming'));
    
    const handleLoadStart = () => {
      setIsLoading(true);
      console.log(`🔄 LOADSTART event fired for ${carModel}`);
      console.log(`NetworkState: ${video.networkState}, ReadyState: ${video.readyState}`);
    };

    const handleLoadedData = () => {
      console.log(`📊 LOADEDDATA event fired for ${carModel}`);
      console.log(`Video properties:`, {
        duration: video.duration,
        videoWidth: video.videoWidth,
        videoHeight: video.videoHeight,
        readyState: video.readyState,
        networkState: video.networkState
      });
    };

    const handleCanPlay = () => {
      setIsLoading(false);
      setHasError(false);
      console.log(`✅ ${carModel} video ready for playback!`);
      console.log(`Video element properties:`, {
        readyState: video.readyState,
        networkState: video.networkState,
        duration: video.duration,
        videoWidth: video.videoWidth,
        videoHeight: video.videoHeight,
        paused: video.paused,
        muted: video.muted,
        volume: video.volume
      });
      
      console.log(`🎬 CANPLAY event fired - attempting play for ${carModel}...`);
      video.play().then(() => {
        console.log(`🎉 SUCCESS! ${carModel} video is now playing!`);
        setIsPlaying(true);
      }).catch((error) => {
        console.error(`❌ PLAY FAILED for ${carModel}:`, error);
        console.error('Error name:', error.name);
        console.error('Error message:', error.message);
        console.error('Video element error state:', video.error);
        console.error('Will show video with controls for manual play');
        setIsPlaying(false);
      });
    };

    const handleError = (event: any) => {
      console.error(`❌ CRITICAL: Failed to load ${carModel} video:`, currentUrl);
      console.error('Event details:', event);
      console.error('Video error object:', video.error);
      console.error('Video error code:', video.error?.code);
      console.error('Video error message:', video.error?.message);
      console.error('Network state:', video.networkState);
      console.error('Ready state:', video.readyState);
      
      setIsLoading(false);
      
      // Try next video if available
      if (currentVideoIndex < videoUrls.length - 1) {
        console.log(`⏭️ Trying next video in 1 second... (${currentVideoIndex + 1}/${videoUrls.length})`);
        setTimeout(() => {
          setCurrentVideoIndex(prev => prev + 1);
        }, 1000);
      } else {
        setHasError(true);
        console.error(`🚫 ALL VIDEOS FAILED for ${carModel} - no more options`);
      }
    };

    const handleEnded = () => {
      // Loop to next video or restart
      const nextIndex = (currentVideoIndex + 1) % videoUrls.length;
      setCurrentVideoIndex(nextIndex);
    };

    const handlePlay = () => setIsPlaying(true);
    const handlePause = () => setIsPlaying(false);

    video.addEventListener('loadstart', handleLoadStart);
    video.addEventListener('loadeddata', handleLoadedData);
    video.addEventListener('canplay', handleCanPlay);
    video.addEventListener('error', handleError);
    video.addEventListener('ended', handleEnded);
    video.addEventListener('play', handlePlay);
    video.addEventListener('pause', handlePause);

    // Clear any existing source first
    video.src = '';
    video.load();
    
    // Ensure audio is enabled
    video.muted = false;
    video.volume = 1.0;
    
    // Set new source and load
    video.src = currentUrl;
    video.load();
    
    // Force immediate status check
    setTimeout(() => {
      console.log(`📊 IMMEDIATE STATUS CHECK for ${carModel}:`);
      console.log('ReadyState:', video.readyState, '(0=HAVE_NOTHING, 1=HAVE_METADATA, 2=HAVE_CURRENT_DATA, 3=HAVE_FUTURE_DATA, 4=HAVE_ENOUGH_DATA)');
      console.log('NetworkState:', video.networkState, '(0=EMPTY, 1=IDLE, 2=LOADING, 3=NO_SOURCE)');
      console.log('Error:', video.error);
      console.log('CurrentSrc:', video.currentSrc);
      console.log('Duration:', video.duration);
    }, 100);
    
    // Add a timeout to catch hanging loads
    const loadTimeout = setTimeout(() => {
      if (video.readyState < 3) { // HAVE_FUTURE_DATA
        console.error(`❌ VIDEO LOAD TIMEOUT for ${carModel} after 5 seconds`);
        console.error('Final readyState:', video.readyState);
        console.error('Final networkState:', video.networkState);
        console.error('Final error:', video.error);
        console.error('Trying manual error trigger...');
        handleError(new Event('timeout'));
      }
    }, 5000);

    return () => {
      clearTimeout(loadTimeout);
      video.removeEventListener('loadstart', handleLoadStart);
      video.removeEventListener('loadeddata', handleLoadedData);
      video.removeEventListener('canplay', handleCanPlay);
      video.removeEventListener('error', handleError);
      video.removeEventListener('ended', handleEnded);
      video.removeEventListener('play', handlePlay);
      video.removeEventListener('pause', handlePause);
    };
  }, [currentVideoIndex, carModel, videoUrls]);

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

  // Always render video element with overlays
  const showNoVideosOverlay = videoUrls.length === 0;
  const showLoadingOverlay = isLoading && !hasError && videoUrls.length > 0;
  const showErrorOverlay = hasError && videoUrls.length > 0;

  return (
    <div className={`relative w-full h-full bg-black ${className}`}>
      {/* Video element - always present */}
      <video
        ref={videoRef}
        className="w-full h-full object-cover"
        playsInline
        preload="auto"
        controls={true}
        onLoadStart={() => console.log('🎬 Video element loadstart')}
        onCanPlay={() => console.log('🎬 Video element canplay')}
        onError={(e) => console.error('🎬 Video element error:', e)}
      >
        {videoUrls[currentVideoIndex] && (
          <source src={videoUrls[currentVideoIndex]} type="video/mp4" />
        )}
        Your browser does not support the video tag.
      </video>

      {/* No videos overlay */}
      {showNoVideosOverlay && (
        <div className="absolute inset-0 bg-gradient-to-br from-orange-900 to-orange-700 flex items-center justify-center text-white">
          <div className="text-center p-8">
            <XCircle size={48} className="mx-auto mb-4 text-orange-400" />
            <h3 className="text-2xl font-bold mb-4">No Videos Configured</h3>
            <p className="text-lg mb-4">{carModel.toUpperCase()} commercials not set up</p>
            <div className="bg-black bg-opacity-30 rounded-lg p-4 text-sm">
              <div className="mb-2">Add Public IDs to cloudinary-config.ts:</div>
              <div className="font-mono text-xs opacity-75">
                '{carModel}': ['YOUR_PUBLIC_ID_1', 'YOUR_PUBLIC_ID_2']
              </div>
            </div>
            <div className="flex items-center justify-center space-x-2 mt-4 text-xs opacity-50">
              <Cloud size={12} />
              <span>Cloudinary: dkhy201sx</span>
            </div>
          </div>
        </div>
      )}
      
      {/* Loading overlay */}
      {showLoadingOverlay && (
        <div className="absolute inset-0 bg-gradient-to-br from-blue-900 to-blue-700 flex items-center justify-center text-white">
          <div className="text-center">
            <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-white mx-auto mb-4"></div>
            <h3 className="text-xl font-semibold mb-2">Loading {carModel.toUpperCase()}</h3>
            <p className="text-sm opacity-75">Stream: {videoUrls[currentVideoIndex]?.split('upload/')[1]}</p>
            <div className="flex items-center justify-center space-x-1 mt-2 text-xs opacity-50">
              <Cloud size={12} />
              <span>Cloudinary: dkhy201sx</span>
            </div>
          </div>
        </div>
      )}

      {/* Error overlay */}
      {showErrorOverlay && (
        <div className="absolute inset-0 bg-gradient-to-br from-red-900 to-red-700 flex items-center justify-center text-white">
          <div className="text-center p-8">
            <XCircle size={48} className="mx-auto mb-4" />
            <h3 className="text-2xl font-bold mb-4">Videos Not Found</h3>
            <p className="text-lg mb-4">{carModel.toUpperCase()} commercials failed to load</p>
            <div className="bg-black bg-opacity-30 rounded-lg p-4 mb-4">
              <div className="text-sm mb-2">Tried Streaming URLs:</div>
              <div className="space-y-1 text-xs font-mono opacity-75">
                {videoUrls.map((url, index) => (
                  <div key={index} className={`p-1 rounded ${index === currentVideoIndex ? 'bg-red-500 bg-opacity-30' : ''}`}>
                    {url.split('upload/')[1]}
                  </div>
                ))}
              </div>
            </div>
            <div className="text-sm opacity-75">
              Check your Public IDs in cloudinary-config.ts
            </div>
          </div>
        </div>
      )}

      {/* Success indicator - Top Right (only when playing) */}
      {!showNoVideosOverlay && !showLoadingOverlay && !showErrorOverlay && (
        <div className="absolute top-4 right-4 bg-black bg-opacity-70 text-white p-3 rounded">
          <div className="flex items-center space-x-2 mb-1">
            <CheckCircle size={14} className="text-green-400" />
            <span className="text-xs font-medium">STREAMING</span>
          </div>
          <div className="text-xs opacity-75">{carModel.toUpperCase()} Commercial</div>
          <div className="text-xs opacity-50">
            Video {currentVideoIndex + 1} of {videoUrls.length}
          </div>
        </div>
      )}

      {/* Video Info - Top Left (only when playing) */}
      {!showNoVideosOverlay && !showLoadingOverlay && !showErrorOverlay && (
        <div className="absolute top-4 left-4 bg-black bg-opacity-70 text-white p-3 rounded">
          <div className="text-sm font-medium mb-1">{carModel.toUpperCase()}</div>
          <div className="text-xs opacity-75">
            Public ID: {videoUrls[currentVideoIndex]?.split('upload/')[1]}
          </div>
        </div>
      )}
    </div>
  );
}