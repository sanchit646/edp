import { useEffect, useRef, useState } from 'react';
import { youtubeManager } from '@/lib/youtube';
import { carModelConfigs, CarModel } from '@shared/schema';
import { Play, Pause, SkipForward, SkipBack, Volume2 } from 'lucide-react';

interface YouTubePlayerProps {
  carModel: CarModel;
  autoplay?: boolean;
  className?: string;
}

export default function YouTubePlayer({ carModel, autoplay = true, className = "" }: YouTubePlayerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const playerIdRef = useRef(`youtube-player-${Date.now()}`);
  const [isPlaying, setIsPlaying] = useState(autoplay);
  const [currentVideo, setCurrentVideo] = useState<string>('');
  const [playerReady, setPlayerReady] = useState(false);

  useEffect(() => {
    if (!containerRef.current) return;

    const config = carModelConfigs[carModel];
    const videoIds = config.commercialIds;
    
    if (videoIds.length === 0) return;

    // Create container div for YouTube player
    const playerDiv = document.createElement('div');
    playerDiv.id = playerIdRef.current;
    playerDiv.style.width = '100%';
    playerDiv.style.height = '100%';
    
    containerRef.current.innerHTML = '';
    containerRef.current.appendChild(playerDiv);

    youtubeManager.initPlayer({
      videoId: videoIds[0],
      containerId: playerIdRef.current,
      onReady: (player) => {
        setPlayerReady(true);
        youtubeManager.setPlaylist(videoIds);
        setCurrentVideo(videoIds[0]);
        if (autoplay) {
          player.playVideo();
        }
      },
      onStateChange: (event) => {
        if (event.data === 1) { // Playing
          setIsPlaying(true);
        } else if (event.data === 2) { // Paused
          setIsPlaying(false);
        }
      },
      onEnd: () => {
        // Video ended, next video will auto-play
        const nextVideoId = youtubeManager.getCurrentVideoId();
        setCurrentVideo(nextVideoId);
      }
    });

    return () => {
      youtubeManager.destroy();
    };
  }, [carModel, autoplay]);

  const togglePlay = () => {
    if (isPlaying) {
      youtubeManager.pauseVideo();
    } else {
      youtubeManager.playVideo();
    }
  };

  const playNext = () => {
    youtubeManager.playNext();
    const nextVideoId = youtubeManager.getCurrentVideoId();
    setCurrentVideo(nextVideoId);
  };

  const playPrevious = () => {
    youtubeManager.playPrevious();
    const prevVideoId = youtubeManager.getCurrentVideoId();
    setCurrentVideo(prevVideoId);
  };

  const config = carModelConfigs[carModel];

  return (
    <div className={`relative w-full h-full bg-black ${className}`}>
      {/* YouTube Player Container */}
      <div ref={containerRef} className="w-full h-full" />

      {/* Video Queue Indicator */}
      <div className="absolute top-4 left-4 bg-black bg-opacity-60 rounded-lg p-3 text-white z-10">
        <div className="text-xs font-medium mb-2">PLAYING</div>
        <div className="space-y-1">
          <div className="text-sm font-medium">{config.displayName}</div>
          <div className="text-xs opacity-75">{config.tagline}</div>
        </div>
      </div>

      {/* Video Controls Overlay */}
      {playerReady && (
        <div className="absolute bottom-4 left-4 right-4 z-10">
          <div className="bg-black bg-opacity-60 rounded-lg p-4">
            <div className="flex items-center justify-between text-white">
              <div className="flex items-center space-x-3">
                <button 
                  onClick={playPrevious}
                  className="text-lg hover:text-blue-400 transition-colors"
                >
                  <SkipBack size={20} />
                </button>
                <button 
                  onClick={togglePlay}
                  className="text-xl hover:text-blue-400 transition-colors"
                >
                  {isPlaying ? <Pause size={24} /> : <Play size={24} />}
                </button>
                <button 
                  onClick={playNext}
                  className="text-lg hover:text-blue-400 transition-colors"
                >
                  <SkipForward size={20} />
                </button>
                <Volume2 size={20} className="text-gray-400" />
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-sm font-medium">{config.displayName} Commercial</span>
                <div className="bg-red-600 px-2 py-1 rounded text-xs font-medium">LIVE</div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
