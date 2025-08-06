import { useEffect, useRef, useState } from 'react';
import { Car, Play, AlertCircle, Volume2, VolumeX } from 'lucide-react';
import { useVideoUrls } from '@/hooks/use-video-urls';
import Hls from 'hls.js';

interface BunnyWelcomePlayerProps {
  customerName?: string;
  carModel?: string;
  className?: string;
}

export default function BunnyWelcomePlayer({
  customerName,
  carModel,
  className = ''
}: BunnyWelcomePlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [currentVideo, setCurrentVideo] = useState<string>('');
  const [isPlaying, setIsPlaying] = useState(false);
  const [videoError, setVideoError] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isMuted, setIsMuted] = useState(false); // Start with sound ON
  const [videoKey, setVideoKey] = useState(0);
  const [lastCustomerData, setLastCustomerData] = useState<{customerName?: string, carModel?: string}>({});
  const hlsRef = useRef<Hls | null>(null);

  const { getRandomCommercialUrl, getAllVideosForCar, isLoading: videoUrlsLoading } = useVideoUrls();

  // Set video based on customer and car model - ONLY WHEN CUSTOMER DATA ACTUALLY CHANGES
  useEffect(() => {
    if (videoUrlsLoading) return;
    
    // Check if this is initial load or if customer data actually changed  
    const isInitialLoad = !lastCustomerData.customerName && !lastCustomerData.carModel && !currentVideo;
    const customerDataChanged = 
      lastCustomerData.customerName !== customerName || 
      lastCustomerData.carModel !== carModel;
    
    if (!isInitialLoad && !customerDataChanged) return;
    
    console.log(`🎬 ${isInitialLoad ? 'Initial load' : 'Customer data changed'}: "${customerName}" with car "${carModel}"`);
    setLastCustomerData({ customerName, carModel });
    
    let newVideo = '';
    
    if (customerName && carModel) {
      // Customer is present - get a stable car-specific video
      const carSpecificVideo = getRandomCommercialUrl(carModel);
      if (carSpecificVideo) {
        newVideo = carSpecificVideo;
        console.log(`🎬 Customer "${customerName}" with car "${carModel}" - setting car-specific video: ${newVideo}`);
      } else {
        console.log(`❌ No videos found for car model: ${carModel}`);
        return;
      }
    } else {
      // No customer - show general commercial from all available videos
      const allCommercialVideos = getAllVideosForCar('alcazar')
        .concat(getAllVideosForCar('creta'))
        .concat(getAllVideosForCar('i20'))
        .concat(getAllVideosForCar('verna'))
        .concat(getAllVideosForCar('venue'))
        .concat(getAllVideosForCar('exter'))
        .concat(getAllVideosForCar('grand-i10'));
      
      const uniqueCommercialVideos = Array.from(new Set(allCommercialVideos)).filter(url => url.trim() !== '');
      
      if (uniqueCommercialVideos.length > 0) {
        newVideo = uniqueCommercialVideos[Math.floor(Math.random() * uniqueCommercialVideos.length)];
        console.log(`🎬 No customer - showing general commercial: ${newVideo}`);
      }
    }
    
    if (newVideo && newVideo !== currentVideo) {
      setCurrentVideo(newVideo);
      setVideoKey(prev => prev + 1);
      console.log(`🎬 VIDEO CHANGED TO: "${newVideo}"`);
    }
  }, [videoUrlsLoading, customerName, carModel, lastCustomerData, currentVideo]); // Trigger on initial load and customer data changes

  // DISABLE AUTO-ROTATION FOR NOW - LET ONE VIDEO PLAY FIRST
  // Auto-rotate videos when no customer is displayed (home screen)
  // useEffect(() => {
  //   if (!customerName && !carModel && !videoUrlsLoading && currentVideo) {
  //     const allCommercialVideos = getAllVideosForCar('alcazar')
  //       .concat(getAllVideosForCar('creta'))
  //       .concat(getAllVideosForCar('i20'))
  //       .concat(getAllVideosForCar('verna'))
  //       .concat(getAllVideosForCar('venue'))
  //       .concat(getAllVideosForCar('exter'))
  //       .concat(getAllVideosForCar('grand-i10'));
      
  //     const uniqueCommercialVideos = Array.from(new Set(allCommercialVideos)).filter(url => url.trim() !== '');
      
  //     if (uniqueCommercialVideos.length > 1) {
  //       const interval = setInterval(() => {
  //         const randomVideo = uniqueCommercialVideos[Math.floor(Math.random() * uniqueCommercialVideos.length)];
  //         if (randomVideo !== currentVideo) {
  //           console.log('🔄 Auto-rotating to video:', randomVideo);
  //           setCurrentVideo(randomVideo);
  //           setVideoKey(prev => prev + 1);
  //         }
  //       }, 120000); // Change video every 2 minutes

  //       return () => clearInterval(interval);
  //     }
  //   }
  // }, [customerName, carModel, currentVideo, videoUrlsLoading, getAllVideosForCar]);

  // Video event handlers with HLS support
  useEffect(() => {
    const video = videoRef.current;
    if (!video || !currentVideo) return;

    console.log('🎬 Setting up video events for:', currentVideo);
    
    // Cleanup previous HLS instance
    if (hlsRef.current) {
      hlsRef.current.destroy();
      hlsRef.current = null;
    }

    const handleLoadStart = () => {
      console.log('🎬 Video load started');
      setIsLoading(true);
      setVideoError(false);
    };

    const handleCanPlay = () => {
      console.log('🎬 Video can play');
      setIsLoading(false);
    };

    const handleLoadedData = () => {
      console.log('🎬 Video loaded, attempting autoplay');
      // Don't auto-play here for HLS streams, they handle it in manifest parsed
      if (!currentVideo.includes('.m3u8')) {
        video.play()
          .then(() => {
            console.log('✅ Video playing successfully');
            setIsPlaying(true);
          })
          .catch(err => {
            console.error('❌ Video play failed:', err);
            setVideoError(true);
          });
      }
    };

    const handleError = (e: any) => {
      console.error('❌ Video error:', e);
      setVideoError(true);
      setIsLoading(false);
      setIsPlaying(false);
    };

    const handlePlay = () => {
      console.log('🎬 Video started playing');
      setIsPlaying(true);
    };

    const handlePause = () => {
      console.log('🎬 Video paused');
      setIsPlaying(false);
    };

    const handleEnded = () => {
      console.log('🎬 Video ended, selecting next video');
      
      // Get next video based on current context
      let nextVideo = '';
      
      if (customerName && carModel) {
        // Customer present - rotate through car-specific videos only
        const carVideos = getAllVideosForCar(carModel).filter(url => url.trim() !== '');
        if (carVideos.length > 1) {
          // Find next video (different from current)
          const otherVideos = carVideos.filter(url => url !== currentVideo);
          if (otherVideos.length > 0) {
            nextVideo = otherVideos[Math.floor(Math.random() * otherVideos.length)];
            console.log(`🎬 Customer video rotation: ${carModel} -> ${nextVideo}`);
          } else {
            nextVideo = carVideos[0]; // Fallback to first video
          }
        } else {
          // Only one video for this car, restart the same one
          nextVideo = currentVideo;
          console.log(`🎬 Only one ${carModel} video, restarting same video`);
        }
      } else {
        // No customer - rotate through all available videos
        const allCommercialVideos = getAllVideosForCar('alcazar')
          .concat(getAllVideosForCar('creta'))
          .concat(getAllVideosForCar('i20'))
          .concat(getAllVideosForCar('verna'))
          .concat(getAllVideosForCar('venue'))
          .concat(getAllVideosForCar('exter'))
          .concat(getAllVideosForCar('grand-i10'));
        
        const uniqueCommercialVideos = Array.from(new Set(allCommercialVideos)).filter(url => url.trim() !== '');
        if (uniqueCommercialVideos.length > 0) {
          const otherVideos = uniqueCommercialVideos.filter(url => url !== currentVideo);
          nextVideo = otherVideos.length > 0 
            ? otherVideos[Math.floor(Math.random() * otherVideos.length)]
            : uniqueCommercialVideos[0];
          console.log(`🎬 General video rotation -> ${nextVideo}`);
        }
      }
      
      if (nextVideo && nextVideo !== currentVideo) {
        // Debounce video switching to prevent rapid changes
        setTimeout(() => {
          setCurrentVideo(nextVideo);
          setVideoKey(prev => prev + 1);
          console.log(`🎬 SWITCHING TO NEXT VIDEO: "${nextVideo}"`);
        }, 200);
      } else {
        // Same video, just restart
        video.currentTime = 0;
        setTimeout(() => {
          video.play()
            .then(() => {
              console.log('✅ Video restarted successfully');
              setIsPlaying(true);
            })
            .catch(err => {
              console.error('❌ Video restart failed:', err);
              video.load();
              setTimeout(() => video.play().catch(console.error), 500);
            });
        }, 100);
      }
    };

    video.addEventListener('loadstart', handleLoadStart);
    video.addEventListener('canplay', handleCanPlay);
    video.addEventListener('loadeddata', handleLoadedData);
    video.addEventListener('error', handleError);
    video.addEventListener('play', handlePlay);
    video.addEventListener('pause', handlePause);
    video.addEventListener('ended', handleEnded);

    // Setup HLS or direct video loading
    if (currentVideo.includes('.m3u8')) {
      // HLS Stream
      if (Hls.isSupported()) {
        const hls = new Hls({
          debug: false,
          enableWorker: false,
          lowLatencyMode: true,
          maxBufferLength: 30,
          maxMaxBufferLength: 60
        });
        hlsRef.current = hls;
        hls.loadSource(currentVideo);
        hls.attachMedia(video);
        
        hls.on(Hls.Events.MANIFEST_PARSED, () => {
          console.log('🎬 HLS manifest parsed successfully, duration:', video.duration);
          setIsLoading(false);
          // Start muted for autoplay compliance
          video.muted = true;
          setIsMuted(true);
          // Auto-play after manifest is loaded
          video.play()
            .then(() => {
              console.log('✅ HLS video playing successfully');
              setIsPlaying(true);
              // Try to unmute after 1 second (may not work due to browser autoplay policy)
              setTimeout(() => {
                try {
                  video.muted = false;
                  video.volume = 0.8; // Set volume to 80%
                  setIsMuted(false);
                  console.log('🔊 Attempted automatic unmute (may be blocked by browser)');
                  console.log('🔊 Audio state - muted:', video.muted, 'volume:', video.volume, 'paused:', video.paused);
                  console.log('🔊 Note: Most browsers require user interaction for audio');
                } catch (error) {
                  console.error('❌ Error unmuting video:', error);
                }
              }, 1000);
            })
            .catch(err => {
              console.error('❌ HLS video play failed:', err);
              // Try to recover instead of showing error
              setTimeout(() => {
                console.log('🔄 Retrying video playback after error');
                video.load();
                video.play().catch(() => {
                  console.error('❌ Retry failed, will try next video rotation');
                });
              }, 3000);
            });
        });

        hls.on(Hls.Events.FRAG_LOADED, () => {
          console.log('🎬 HLS fragment loaded');
        });
        
        hls.on(Hls.Events.LEVEL_LOADED, () => {
          console.log('🎬 HLS level loaded');
        });
        
        hls.on(Hls.Events.ERROR, (event, data) => {
          console.error('❌ HLS error:', data);
          if (data.fatal) {
            console.error('❌ Fatal HLS error, switching to next video');
            // Try to recover by switching to next video instead of showing error
            setTimeout(() => {
              const allCommercialVideos = getAllVideosForCar('alcazar')
                .concat(getAllVideosForCar('creta'))
                .concat(getAllVideosForCar('i20'))
                .concat(getAllVideosForCar('verna'))
                .concat(getAllVideosForCar('venue'))
                .concat(getAllVideosForCar('exter'))
                .concat(getAllVideosForCar('grand-i10'));
              
              const uniqueCommercialVideos = Array.from(new Set(allCommercialVideos)).filter(url => url.trim() !== '');
              
              if (uniqueCommercialVideos.length > 0) {
                const nextVideo = uniqueCommercialVideos[Math.floor(Math.random() * uniqueCommercialVideos.length)];
                if (nextVideo !== currentVideo) {
                  console.log('🔄 Auto-recovery: switching to', nextVideo);
                  setCurrentVideo(nextVideo);
                  setVideoKey(prev => prev + 1);
                  setVideoError(false);
                  setIsLoading(true);
                }
              }
            }, 2000);
          }
        });
      } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
        // Native HLS support (Safari)
        video.muted = true;
        setIsMuted(true);
        video.src = currentVideo;
        video.load();
        video.play()
          .then(() => {
            console.log('✅ Native HLS video playing successfully');
            setIsPlaying(true);
            // Unmute after 1 second
            setTimeout(() => {
              video.muted = false;
              video.volume = 0.8; // Set volume to 80%
              setIsMuted(false);
              console.log('🔊 Native HLS video unmuted after successful autoplay, volume:', video.volume);
            }, 1000);
          })
          .catch(err => {
            console.error('❌ Native HLS video play failed:', err);
            // Try to recover instead of showing error
            setTimeout(() => {
              console.log('🔄 Retrying native HLS playback after error');
              video.load();
              video.play().catch(() => {
                console.error('❌ Native HLS retry failed');
              });
            }, 3000);
          });
      } else {
        console.error('❌ HLS not supported in this browser');
        setVideoError(true);
        setIsLoading(false);
      }
    } else {
      // Direct video file
      video.muted = true;
      setIsMuted(true);
      video.src = currentVideo;
      video.load();
      video.play()
        .then(() => {
          console.log('✅ Direct video playing successfully');
          setIsPlaying(true);
          // Unmute after 1 second
          setTimeout(() => {
            video.muted = false;
            video.volume = 0.8; // Set volume to 80%
            setIsMuted(false);
            console.log('🔊 Direct video unmuted after successful autoplay, volume:', video.volume);
          }, 1000);
        })
        .catch(err => {
          console.error('❌ Direct video play failed:', err);
          // Try to recover instead of showing error
          setTimeout(() => {
            console.log('🔄 Retrying direct video playback after error');
            video.load();
            video.play().catch(() => {
              console.error('❌ Direct video retry failed');
            });
          }, 3000);
        });
    }

    return () => {
      if (hlsRef.current) {
        hlsRef.current.destroy();
        hlsRef.current = null;
      }
      video.removeEventListener('loadstart', handleLoadStart);
      video.removeEventListener('canplay', handleCanPlay);
      video.removeEventListener('loadeddata', handleLoadedData);
      video.removeEventListener('error', handleError);
      video.removeEventListener('play', handlePlay);
      video.removeEventListener('pause', handlePause);
      video.removeEventListener('ended', handleEnded);
    };
  }, [currentVideo]);

  const toggleMute = () => {
    const video = videoRef.current;
    if (video) {
      video.muted = !video.muted;
      if (!video.muted) {
        video.volume = 0.8; // Ensure volume is set when unmuting
      }
      setIsMuted(video.muted);
      console.log('🔊 Manual toggle - muted:', video.muted, 'volume:', video.volume);
    }
  };

  const retryVideo = () => {
    console.log('🔄 Retrying video load');
    if (hlsRef.current) {
      hlsRef.current.destroy();
      hlsRef.current = null;
    }
    setVideoError(false);
    setIsLoading(true);
    setVideoKey(prev => prev + 1);
  };

  if (videoError) {
    return (
      <div className={`relative bg-gradient-to-br from-blue-900 to-blue-800 flex items-center justify-center ${className}`}>
        <div className="text-center text-white p-8">
          <AlertCircle className="w-16 h-16 mx-auto mb-4 text-red-400" />
          <h3 className="text-xl font-semibold mb-2">Video Unavailable</h3>
          <p className="text-blue-200 mb-4">Unable to load promotional content</p>
          <button 
            onClick={retryVideo}
            className="bg-hyundai-blue hover:bg-blue-700 text-white px-6 py-2 rounded-lg transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={`relative w-full h-full ${className}`}>
      {isLoading && (
        <div className="absolute inset-0 bg-gradient-to-br from-blue-900 to-blue-800 flex items-center justify-center z-10">
          <div className="text-center text-white">
            <Car className="w-12 h-12 mx-auto mb-3 animate-pulse" />
            <p className="text-lg">Loading Hyundai Experience...</p>
          </div>
        </div>
      )}
      
      <video
        key={videoKey}
        ref={videoRef}
        className="w-full h-full object-contain"
        muted={isMuted}
        loop={false}
        autoPlay
        playsInline
        preload="auto"
        onTimeUpdate={() => {
          const video = videoRef.current;
          if (video && video.duration > 0 && Math.floor(video.currentTime) % 2 === 0) {
            console.log(`🎬 Video progress: ${video.currentTime.toFixed(1)}/${video.duration.toFixed(1)}s`);
          }
        }}
        onWaiting={() => console.log('🎬 Video waiting/buffering')}
        onStalled={() => console.log('🎬 Video stalled')}
        onSuspend={() => console.log('🎬 Video suspended')}
        onAbort={() => console.log('🎬 Video aborted')}
        onEmptied={() => console.log('🎬 Video emptied')}
      />

      {/* Video Controls - Play button only if needed */}
      {!isPlaying && !isLoading && (
        <div className="absolute bottom-4 right-4">
          <button
            onClick={() => videoRef.current?.play()}
            className="bg-black/50 hover:bg-black/70 text-white p-2 rounded-full transition-colors"
            title="Play"
          >
            <Play size={20} />
          </button>
        </div>
      )}

      {/* Video Info Overlay */}
      {customerName && carModel && (
        <div className="absolute top-4 left-4 bg-black/70 text-white px-4 py-2 rounded-lg">
          <p className="text-sm">Now Playing: {carModel.toUpperCase()} Commercial</p>
        </div>
      )}
      

    </div>
  );
}