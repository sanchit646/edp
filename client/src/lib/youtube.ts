declare global {
  interface Window {
    YT: any;
    onYouTubeIframeAPIReady: () => void;
  }
}

export interface YouTubePlayerConfig {
  videoId: string;
  containerId: string;
  onReady?: (player: any) => void;
  onStateChange?: (event: any) => void;
  onEnd?: () => void;
}

export class YouTubePlayerManager {
  private player: any = null;
  private playlist: string[] = [];
  private currentIndex: number = 0;
  private isApiReady: boolean = false;
  private config: YouTubePlayerConfig | null = null;

  constructor() {
    this.loadYouTubeAPI();
  }

  private loadYouTubeAPI(): void {
    if (window.YT && window.YT.Player) {
      this.isApiReady = true;
      return;
    }

    // Load YouTube IFrame API
    const tag = document.createElement('script');
    tag.src = 'https://www.youtube.com/iframe_api';
    const firstScriptTag = document.getElementsByTagName('script')[0];
    firstScriptTag.parentNode?.insertBefore(tag, firstScriptTag);

    window.onYouTubeIframeAPIReady = () => {
      this.isApiReady = true;
      if (this.config) {
        this.createPlayer(this.config);
      }
    };
  }

  public initPlayer(config: YouTubePlayerConfig): void {
    this.config = config;
    if (this.isApiReady) {
      this.createPlayer(config);
    }
  }

  private createPlayer(config: YouTubePlayerConfig): void {
    this.player = new window.YT.Player(config.containerId, {
      height: '100%',
      width: '100%',
      videoId: config.videoId,
      playerVars: {
        autoplay: 1,
        controls: 1,
        showinfo: 0,
        rel: 0,
        modestbranding: 1,
        iv_load_policy: 3,
        fs: 1,
        cc_load_policy: 0,
        playsinline: 1
      },
      events: {
        onReady: (event: any) => {
          config.onReady?.(this.player);
        },
        onStateChange: (event: any) => {
          config.onStateChange?.(event);
          
          // Auto-play next video when current ends
          if (event.data === window.YT.PlayerState.ENDED) {
            this.playNext();
            config.onEnd?.();
          }
        }
      }
    });
  }

  public setPlaylist(videoIds: string[]): void {
    this.playlist = videoIds;
    this.currentIndex = 0;
  }

  public playNext(): void {
    if (this.playlist.length === 0) return;
    
    this.currentIndex = (this.currentIndex + 1) % this.playlist.length;
    const nextVideoId = this.playlist[this.currentIndex];
    
    if (this.player && this.player.loadVideoById) {
      this.player.loadVideoById(nextVideoId);
    }
  }

  public playPrevious(): void {
    if (this.playlist.length === 0) return;
    
    this.currentIndex = this.currentIndex === 0 ? this.playlist.length - 1 : this.currentIndex - 1;
    const prevVideoId = this.playlist[this.currentIndex];
    
    if (this.player && this.player.loadVideoById) {
      this.player.loadVideoById(prevVideoId);
    }
  }

  public loadVideo(videoId: string): void {
    if (this.player && this.player.loadVideoById) {
      this.player.loadVideoById(videoId);
    }
  }

  public pauseVideo(): void {
    if (this.player && this.player.pauseVideo) {
      this.player.pauseVideo();
    }
  }

  public playVideo(): void {
    if (this.player && this.player.playVideo) {
      this.player.playVideo();
    }
  }

  public getPlayer(): any {
    return this.player;
  }

  public getCurrentVideoId(): string {
    if (this.playlist.length > 0) {
      return this.playlist[this.currentIndex];
    }
    return '';
  }

  public destroy(): void {
    if (this.player && this.player.destroy) {
      this.player.destroy();
    }
    this.player = null;
  }
}

export const youtubeManager = new YouTubePlayerManager();
