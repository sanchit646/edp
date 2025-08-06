// Google Drive Integration for Vehicle Commercials
// Base Google Drive folder: https://drive.google.com/drive/folders/1h1bsCMdUOaxzgTfBV59hLA9_vSclWwrB?usp=share_link

export interface GoogleDriveVideo {
  id: string;
  name: string;
  webViewLink: string;
  thumbnailLink?: string;
  duration?: string;
}

export interface VehicleFolder {
  vehicleName: string;
  folderId: string;
  folderLink: string;
  videos: GoogleDriveVideo[];
}

// Vehicle folder mapping based on your Google Drive structure
export const vehicleFolderMapping: Record<string, VehicleFolder> = {
  "alcazar": {
    vehicleName: "Alcazar",
    folderId: "alcazar_folder_id", // Replace with actual folder ID from your drive
    folderLink: "https://drive.google.com/drive/folders/1h1bsCMdUOaxzgTfBV59hLA9_vSclWwrB?usp=share_link/alcazar",
    videos: [
      {
        id: "demo_alcazar_1",
        name: "Alcazar Premium Commercial",
        webViewLink: "https://drive.google.com/file/d/1example_alcazar_id/view",
        thumbnailLink: "",
        duration: "3:45"
      }
    ]
  },
  "creta": {
    vehicleName: "Creta",
    folderId: "creta_folder_id", // Replace with actual folder ID from your drive
    folderLink: "https://drive.google.com/drive/folders/1h1bsCMdUOaxzgTfBV59hLA9_vSclWwrB?usp=share_link/creta",
    videos: [
      {
        id: "demo_creta_1",
        name: "Creta Launch Commercial",
        webViewLink: "https://drive.google.com/file/d/1example_creta_id/view",
        thumbnailLink: "",
        duration: "2:30"
      }
    ]
  },
  "i20": {
    vehicleName: "i20",
    folderId: "i20_folder_id", // Replace with actual folder ID from your drive
    folderLink: "https://drive.google.com/drive/folders/1h1bsCMdUOaxzgTfBV59hLA9_vSclWwrB?usp=share_link/i20",
    videos: []
  },
  "grand-i10": {
    vehicleName: "Grand i10",
    folderId: "grand_i10_folder_id", // Replace with actual folder ID from your drive
    folderLink: "https://drive.google.com/drive/folders/1h1bsCMdUOaxzgTfBV59hLA9_vSclWwrB?usp=share_link/grand-i10",
    videos: []
  },
  "verna": {
    vehicleName: "Verna",
    folderId: "verna_folder_id", // Replace with actual folder ID from your drive
    folderLink: "https://drive.google.com/drive/folders/1h1bsCMdUOaxzgTfBV59hLA9_vSclWwrB?usp=share_link/verna",
    videos: []
  },
  "venue": {
    vehicleName: "Venue",
    folderId: "venue_folder_id", // Replace with actual folder ID from your drive
    folderLink: "https://drive.google.com/drive/folders/1h1bsCMdUOaxzgTfBV59hLA9_vSclWwrB?usp=share_link/venue",
    videos: []
  },
  "exter": {
    vehicleName: "Exter",
    folderId: "exter_folder_id", // Replace with actual folder ID from your drive
    folderLink: "https://drive.google.com/drive/folders/1h1bsCMdUOaxzgTfBV59hLA9_vSclWwrB?usp=share_link/exter",
    videos: []
  }
};

// Google Drive Video Player Manager
export class GoogleDriveVideoManager {
  private currentPlaylist: GoogleDriveVideo[] = [];
  private currentIndex: number = 0;
  private videoElement: HTMLVideoElement | null = null;
  private isLooping: boolean = true;

  constructor() {
    // No need for video element, using iframes
  }

  public loadVehicleCommercials(vehicleModel: string, container: HTMLElement): boolean {
    this.currentContainer = container;
    const vehicleFolder = vehicleFolderMapping[vehicleModel];
    if (!vehicleFolder || vehicleFolder.videos.length === 0) {
      this.showFolderMessage(container, vehicleFolder?.folderLink || '', vehicleModel);
      return false;
    }

    this.currentPlaylist = vehicleFolder.videos;
    this.currentIndex = 0;
    this.playVideo(container);
    return true;
  }

  private showFolderMessage(container: HTMLElement, folderLink: string, vehicleModel: string): void {
    container.innerHTML = `
      <div class="flex flex-col items-center justify-center h-full bg-gradient-to-br from-blue-900 to-blue-600 text-white p-8">
        <div class="text-center max-w-2xl">
          <h2 class="text-4xl font-bold mb-4">Vehicle Commercials</h2>
          <p class="text-xl mb-6">Ready to play ${vehicleModel.toUpperCase()} commercials</p>
          <div class="bg-black bg-opacity-30 rounded-lg p-6 mb-6">
            <h3 class="text-lg font-semibold mb-3">Google Drive Integration</h3>
            <p class="text-sm mb-4">Videos will be loaded from your Google Drive folder:</p>
            <div class="bg-white bg-opacity-20 rounded p-3 text-xs font-mono break-all">
              ${folderLink}
            </div>
          </div>
          <div class="text-sm opacity-90">
            <p>✓ Automatic looping enabled</p>
            <p>✓ Seamless commercial transitions</p>
            <p>✓ Full-screen commercial display</p>
          </div>
        </div>
      </div>
    `;
  }

  private playVideo(container: HTMLElement): void {
    if (this.currentPlaylist.length === 0) return;

    const currentVideo = this.currentPlaylist[this.currentIndex];
    
    // Clear container and create iframe for Google Drive preview
    container.innerHTML = '';
    
    const iframe = document.createElement('iframe');
    iframe.src = this.convertToDirectLink(currentVideo.webViewLink);
    iframe.style.width = '100%';
    iframe.style.height = '100%';
    iframe.style.border = 'none';
    iframe.allow = 'autoplay';
    iframe.setAttribute('allowfullscreen', 'true');
    
    container.appendChild(iframe);

    // Add video info overlay
    this.addVideoOverlay(container, currentVideo);
    
    // Auto-advance to next video after estimated duration (5 minutes default)
    setTimeout(() => {
      if (this.isLooping) {
        this.playNext();
      }
    }, 5 * 60 * 1000); // 5 minutes
  }

  private convertToDirectLink(shareLink: string): string {
    // Convert Google Drive share link to embeddable format
    // Example: https://drive.google.com/file/d/FILE_ID/view -> https://drive.google.com/file/d/FILE_ID/preview
    const fileIdMatch = shareLink.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
    if (fileIdMatch) {
      return `https://drive.google.com/file/d/${fileIdMatch[1]}/preview`;
    }
    return shareLink;
  }

  private addVideoOverlay(container: HTMLElement, video: GoogleDriveVideo): void {
    const overlay = document.createElement('div');
    overlay.className = 'absolute top-4 left-4 bg-black bg-opacity-60 rounded-lg p-3 text-white z-10 pointer-events-none';
    overlay.innerHTML = `
      <div class="text-xs font-medium mb-2">NOW PLAYING</div>
      <div class="text-sm font-medium">${video.name}</div>
      <div class="text-xs opacity-75 mt-1">Video ${this.currentIndex + 1} of ${this.currentPlaylist.length}</div>
    `;
    
    container.style.position = 'relative';
    container.appendChild(overlay);
  }

  private currentContainer: HTMLElement | null = null;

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
    if (this.currentContainer) {
      this.currentContainer.innerHTML = '';
    }
  }

  public destroy(): void {
    if (this.currentContainer) {
      this.currentContainer.innerHTML = '';
    }
    this.currentPlaylist = [];
    this.currentIndex = 0;
    this.currentContainer = null;
  }
}

export const googleDriveVideoManager = new GoogleDriveVideoManager();