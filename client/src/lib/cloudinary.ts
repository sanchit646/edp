// Cloudinary Integration for Hyundai Vehicle Commercials
// Cloud Name: dkhy201sx

export interface CloudinaryVideo {
  public_id: string;
  resource_type: string;
  format: string;
  url: string;
  secure_url: string;
  duration?: number;
  width?: number;
  height?: number;
}

export interface VehicleCommercials {
  vehicleName: string;
  folderPath: string;
  videos: CloudinaryVideo[];
}

// Cloudinary configuration
const CLOUD_NAME = 'dkhy201sx';
const API_KEY = '811898694176679';

// Vehicle folder mapping based on your Cloudinary folder structure
export const vehicleCommercialMapping: Record<string, VehicleCommercials> = {
  "alcazar": {
    vehicleName: "Alcazar",
    folderPath: "HYUNDAI_CARS/ALCAZAR",
    videos: []
  },
  "creta": {
    vehicleName: "Creta",
    folderPath: "HYUNDAI_CARS/CRETA",
    videos: []
  },
  "i20": {
    vehicleName: "i20",
    folderPath: "HYUNDAI_CARS/I20",
    videos: []
  },
  "verna": {
    vehicleName: "Verna",
    folderPath: "HYUNDAI_CARS/VERNA",
    videos: []
  },
  "venue": {
    vehicleName: "Venue",
    folderPath: "HYUNDAI_CARS/VENUE",
    videos: []
  },
  "exter": {
    vehicleName: "Exter",
    folderPath: "HYUNDAI_CARS/EXTER",
    videos: []
  }
};

// Cloudinary Video Player Manager
export class CloudinaryVideoManager {
  private currentPlaylist: CloudinaryVideo[] = [];
  private currentIndex: number = 0;
  private currentContainer: HTMLElement | null = null;
  private isLooping: boolean = true;
  private videoElement: HTMLVideoElement | null = null;
  private autoAdvanceTimer: NodeJS.Timeout | null = null;

  constructor() {
    this.setupVideoElement();
  }

  private setupVideoElement(): void {
    this.videoElement = document.createElement('video');
    this.videoElement.style.width = '100%';
    this.videoElement.style.height = '100%';
    this.videoElement.style.objectFit = 'cover';
    this.videoElement.autoplay = true;
    this.videoElement.muted = false;
    this.videoElement.controls = true;
    this.videoElement.playsInline = true;
    
    // Auto-play next video when current ends
    this.videoElement.addEventListener('ended', () => {
      if (this.isLooping) {
        this.playNext();
      }
    });

    // Handle loading errors
    this.videoElement.addEventListener('error', (e) => {
      console.error('Video playback error:', e);
      if (this.isLooping) {
        this.playNext();
      }
    });
  }

  public async loadVehicleCommercials(vehicleModel: string, container: HTMLElement): Promise<boolean> {
    this.currentContainer = container;
    const vehicleData = vehicleCommercialMapping[vehicleModel];
    
    if (!vehicleData) {
      this.showNoVideosMessage(container, vehicleModel);
      return false;
    }

    // If videos are not yet loaded, fetch from Cloudinary
    if (vehicleData.videos.length === 0) {
      try {
        await this.fetchCloudinaryVideos(vehicleModel);
      } catch (error) {
        console.error('Failed to fetch videos:', error);
        this.showErrorMessage(container, vehicleModel);
        return false;
      }
    }

    if (vehicleData.videos.length === 0) {
      this.showNoVideosMessage(container, vehicleModel);
      return false;
    }

    this.currentPlaylist = vehicleData.videos;
    this.currentIndex = 0;
    this.playVideo(container);
    return true;
  }

  private async fetchCloudinaryVideos(vehicleModel: string): Promise<void> {
    const vehicleData = vehicleCommercialMapping[vehicleModel];
    
    // Since you've uploaded commercials, let's directly assume they exist
    // and create direct Cloudinary URLs without testing first
    this.generateFallbackVideos(vehicleModel);
  }

  private generateFallbackVideos(vehicleModel: string): void {
    const vehicleData = vehicleCommercialMapping[vehicleModel];
    // Since you've uploaded commercials, let's assume standard naming
    const commonNames = [
      vehicleModel, // Direct model name
      `${vehicleModel}_commercial`,
      `${vehicleModel}commercial`,
      `commercial${vehicleModel}`,
      `${vehicleModel.replace('-', '')}_commercial`, // Remove hyphens for grand-i10
    ];

    vehicleData.videos = commonNames.map(name => ({
      public_id: `${vehicleData.folderPath}/${name}`,
      resource_type: 'video' as const,
      format: 'mp4',
      url: this.generateCloudinaryUrl(`${vehicleData.folderPath}/${name}`),
      secure_url: this.generateCloudinaryUrl(`${vehicleData.folderPath}/${name}`, true)
    }));
  }

  private generateCloudinaryUrl(publicId: string, secure: boolean = true): string {
    const baseUrl = secure ? 'https://res.cloudinary.com' : 'http://res.cloudinary.com';
    // Remove any existing file extension from publicId
    const cleanPublicId = publicId.replace(/\.(mp4|mov|avi|mkv)$/i, '');
    return `${baseUrl}/${CLOUD_NAME}/video/upload/q_auto,f_auto/${cleanPublicId}`;
  }

  private playVideo(container: HTMLElement): void {
    if (!this.videoElement || this.currentPlaylist.length === 0) return;

    const currentVideo = this.currentPlaylist[this.currentIndex];
    
    // Clear container and add video element
    container.innerHTML = '';
    container.appendChild(this.videoElement);

    // Set video source to Cloudinary URL
    this.videoElement.src = currentVideo.secure_url;
    this.videoElement.load();
    
    // Add video info overlay
    this.addVideoOverlay(container, currentVideo);

    // Start playback with better error handling
    this.videoElement.play().catch((error) => {
      console.error('Failed to play video:', error);
      console.error('Video URL:', currentVideo.secure_url);
      
      // Show error message if video fails to load
      this.showVideoError(container, currentVideo, error.message);
      
      // Try next video if current fails
      if (this.isLooping && this.currentPlaylist.length > 1) {
        setTimeout(() => this.playNext(), 3000);
      }
    });
  }

  private addVideoOverlay(container: HTMLElement, video: CloudinaryVideo): void {
    const overlay = document.createElement('div');
    overlay.className = 'absolute top-4 left-4 bg-black bg-opacity-60 rounded-lg p-3 text-white z-10 pointer-events-none';
    
    const vehicleName = this.getVehicleNameFromPublicId(video.public_id);
    const videoNumber = this.currentIndex + 1;
    const totalVideos = this.currentPlaylist.length;
    
    overlay.innerHTML = `
      <div class="text-xs font-medium mb-2 flex items-center space-x-2">
        <div class="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
        <span>LIVE COMMERCIAL</span>
      </div>
      <div class="text-sm font-medium">${vehicleName}</div>
      <div class="text-xs opacity-75 mt-1">Video ${videoNumber} of ${totalVideos}</div>
      ${video.duration ? `<div class="text-xs opacity-75">Duration: ${Math.floor(video.duration / 60)}:${String(Math.floor(video.duration % 60)).padStart(2, '0')}</div>` : ''}
    `;
    
    container.style.position = 'relative';
    container.appendChild(overlay);
  }

  private getVehicleNameFromPublicId(publicId: string): string {
    const parts = publicId.split('/');
    const modelName = parts[parts.length - 1] || parts[parts.length - 2];
    return modelName.replace('_', ' ').replace('-', ' ').toUpperCase();
  }

  private showNoVideosMessage(container: HTMLElement, vehicleModel: string): void {
    // Test direct video URLs for your uploaded commercials
    const testUrls = [
      `https://res.cloudinary.com/SPARTAN359/video/upload/q_auto,f_auto/hyundai_cars/${vehicleModel}/${vehicleModel}`,
      `https://res.cloudinary.com/SPARTAN359/video/upload/q_auto,f_auto/hyundai_cars/${vehicleModel}/${vehicleModel}_commercial`,
      `https://res.cloudinary.com/SPARTAN359/video/upload/q_auto,f_auto/hyundai_cars/${vehicleModel}/commercial`
    ];

    let currentTestIndex = 0;

    const createVideoTest = (url: string, index: number) => {
      return `
        <div class="w-full h-full relative bg-black">
          <video 
            id="testVideo${index}" 
            class="w-full h-full object-cover" 
            autoplay 
            muted 
            loop
            controls
            style="display: block;"
          >
            <source src="${url}" type="video/mp4">
          </video>
          
          <div class="absolute top-4 left-4 bg-black bg-opacity-70 text-white p-3 rounded z-10">
            <div class="text-sm font-medium">${vehicleModel.toUpperCase()} Commercial Test</div>
            <div class="text-xs opacity-75">Testing URL ${index + 1}/3</div>
            <div class="text-xs opacity-50 mt-1 font-mono">${url.split('/').slice(-2).join('/')}</div>
          </div>
          
          <div id="loading${index}" class="absolute inset-0 bg-blue-900 bg-opacity-90 flex items-center justify-center text-white">
            <div class="text-center">
              <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-4"></div>
              <div class="text-lg font-medium">Testing Commercial ${index + 1}</div>
              <div class="text-sm opacity-75">Loading from Cloudinary...</div>
            </div>
          </div>
          
          <div id="error${index}" class="absolute inset-0 bg-red-900 bg-opacity-90 flex items-center justify-center text-white hidden">
            <div class="text-center p-8">
              <h3 class="text-xl font-bold mb-2">Video ${index + 1} Failed</h3>
              <p class="text-sm mb-4">Trying next URL in 3 seconds...</p>
              <div class="text-xs opacity-75 font-mono break-all">${url}</div>
            </div>
          </div>
        </div>
      `;
    };

    const tryNextVideo = () => {
      if (currentTestIndex >= testUrls.length) {
        // All videos failed, show final error
        container.innerHTML = `
          <div class="flex flex-col items-center justify-center h-full bg-gradient-to-br from-red-900 to-red-600 text-white p-8">
            <div class="text-center max-w-2xl">
              <h2 class="text-4xl font-bold mb-4">No Videos Found</h2>
              <p class="text-xl mb-6">${vehicleModel.toUpperCase()} commercials not found</p>
              <div class="bg-black bg-opacity-30 rounded-lg p-6 mb-6">
                <h3 class="text-lg font-semibold mb-3">Expected Locations:</h3>
                <div class="space-y-2 text-xs font-mono">
                  ${testUrls.map(url => `<div class="bg-white bg-opacity-20 rounded p-2">${url.split('/').slice(-2).join('/')}</div>`).join('')}
                </div>
              </div>
              <div class="text-sm opacity-90">
                <p>Upload videos to your Cloudinary account</p>
                <p>Cloud: SPARTAN359 | Folder: hyundai_cars/${vehicleModel}</p>
              </div>
            </div>
          </div>
        `;
        return;
      }

      const url = testUrls[currentTestIndex];
      container.innerHTML = createVideoTest(url, currentTestIndex);

      const video = container.querySelector(`#testVideo${currentTestIndex}`) as HTMLVideoElement;
      const loading = container.querySelector(`#loading${currentTestIndex}`) as HTMLElement;
      const error = container.querySelector(`#error${currentTestIndex}`) as HTMLElement;

      if (video && loading && error) {
        video.addEventListener('loadstart', () => {
          console.log(`Testing ${vehicleModel} video ${currentTestIndex + 1}:`, url);
        });

        video.addEventListener('canplay', () => {
          console.log(`${vehicleModel} video ${currentTestIndex + 1} loaded successfully!`);
          loading.style.display = 'none';
        });

        video.addEventListener('error', () => {
          console.log(`${vehicleModel} video ${currentTestIndex + 1} failed, trying next...`);
          loading.style.display = 'none';
          error.classList.remove('hidden');
          
          setTimeout(() => {
            currentTestIndex++;
            tryNextVideo();
          }, 3000);
        });
      }
    };

    tryNextVideo();
  }

  private showErrorMessage(container: HTMLElement, vehicleModel: string): void {
    container.innerHTML = `
      <div class="flex flex-col items-center justify-center h-full bg-gradient-to-br from-red-900 to-red-600 text-white p-8">
        <div class="text-center max-w-2xl">
          <h2 class="text-4xl font-bold mb-4">Connection Issue</h2>
          <p class="text-xl mb-6">Unable to load ${vehicleModel.toUpperCase()} commercials</p>
          <div class="text-sm opacity-90">
            <p>Checking Cloudinary connection...</p>
            <p>Expected folder: hyundai_cars/${vehicleModel}</p>
            <p class="mt-2">Cloudinary account: SPARTAN359</p>
          </div>
        </div>
      </div>
    `;
  }

  private showVideoError(container: HTMLElement, video: CloudinaryVideo, errorMessage: string): void {
    const errorDiv = document.createElement('div');
    errorDiv.className = 'absolute inset-0 bg-red-900 bg-opacity-90 flex items-center justify-center text-white z-20';
    errorDiv.innerHTML = `
      <div class="text-center p-8">
        <h3 class="text-2xl font-bold mb-4">Video Load Error</h3>
        <p class="text-lg mb-4">Failed to load commercial</p>
        <div class="text-sm bg-black bg-opacity-50 p-4 rounded mb-4">
          <p><strong>URL:</strong> ${video.secure_url}</p>
          <p><strong>Error:</strong> ${errorMessage}</p>
        </div>
        <p class="text-sm opacity-75">Trying next commercial...</p>
      </div>
    `;
    container.appendChild(errorDiv);
  }

  public playNext(): void {
    if (this.currentPlaylist.length === 0) return;
    this.currentIndex = (this.currentIndex + 1) % this.currentPlaylist.length;
    if (this.currentContainer) {
      this.playVideo(this.currentContainer);
    }
  }

  public playPrevious(): void {
    if (this.currentPlaylist.length === 0) return;
    this.currentIndex = this.currentIndex === 0 ? this.currentPlaylist.length - 1 : this.currentIndex - 1;
    if (this.currentContainer) {
      this.playVideo(this.currentContainer);
    }
  }

  public setLooping(loop: boolean): void {
    this.isLooping = loop;
  }

  public stop(): void {
    if (this.videoElement) {
      this.videoElement.pause();
      this.videoElement.currentTime = 0;
    }
    if (this.autoAdvanceTimer) {
      clearTimeout(this.autoAdvanceTimer);
      this.autoAdvanceTimer = null;
    }
  }

  public destroy(): void {
    this.stop();
    if (this.videoElement) {
      this.videoElement.remove();
      this.videoElement = null;
    }
    if (this.currentContainer) {
      this.currentContainer.innerHTML = '';
    }
    this.currentPlaylist = [];
    this.currentIndex = 0;
    this.currentContainer = null;
  }
}

export const cloudinaryVideoManager = new CloudinaryVideoManager();