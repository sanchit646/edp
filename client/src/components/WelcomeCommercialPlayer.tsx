import { useEffect, useRef, useState } from 'react';
import { cloudinaryVideoManager, vehicleCommercialMapping } from '@/lib/cloudinary';
import { carModels } from '@shared/schema';
import { Cloud, Shuffle } from 'lucide-react';

interface WelcomeCommercialPlayerProps {
  className?: string;
}

export default function WelcomeCommercialPlayer({ className = "" }: WelcomeCommercialPlayerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [currentModel, setCurrentModel] = useState<string>('');
  const [isPlaying, setIsPlaying] = useState(false);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    // Start random commercial rotation
    startRandomCommercials();

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
      cloudinaryVideoManager.destroy();
    };
  }, []);

  const startRandomCommercials = async () => {
    if (!containerRef.current) return;

    // Get all available vehicle models with commercials
    const availableModels = await getModelsWithCommercials();
    
    if (availableModels.length === 0) {
      showWelcomeMessage();
      return;
    }

    // Play random commercials
    playRandomCommercial(availableModels);
    
    // Set interval to change commercials every 2 minutes
    intervalRef.current = setInterval(() => {
      playRandomCommercial(availableModels);
    }, 120000); // 2 minutes
  };

  const getModelsWithCommercials = async (): Promise<string[]> => {
    const modelsWithVideos: string[] = [];
    
    for (const model of carModels) {
      const vehicleData = vehicleCommercialMapping[model];
      
      // Try to load commercials if not already loaded
      if (vehicleData.videos.length === 0) {
        try {
          await loadModelCommercials(model);
        } catch (error) {
          console.log(`No commercials found for ${model}`);
        }
      }
      
      if (vehicleData.videos.length > 0) {
        modelsWithVideos.push(model);
      }
    }
    
    return modelsWithVideos;
  };

  const loadModelCommercials = async (model: string): Promise<void> => {
    const vehicleData = vehicleCommercialMapping[model];
    const folderPath = vehicleData.folderPath;

    try {
      // Since you've uploaded commercials, let's assume they exist with these names
      const commonNames = [
        model, // Direct model name
        `${model}_commercial`,
        `${model}commercial`,
        `commercial_${model}`,
        `${model}_launch`,
        `${model}_features`,
        `${model}_promo`,
        `${model}_ad`
      ];

      const videos = commonNames.map(name => ({
        public_id: `${folderPath}/${name}`,
        resource_type: 'video' as const,
        format: 'mp4',
        url: `https://res.cloudinary.com/SPARTAN359/video/upload/q_auto,f_auto/${folderPath}/${name}`,
        secure_url: `https://res.cloudinary.com/SPARTAN359/video/upload/q_auto,f_auto/${folderPath}/${name}`
      }));

      // Assume at least the first video exists for each model
      vehicleData.videos = videos.slice(0, 2); // Take first 2 potential videos
    } catch (error) {
      console.error(`Error loading commercials for ${model}:`, error);
    }
  };

  const playRandomCommercial = async (availableModels: string[]) => {
    if (!containerRef.current || availableModels.length === 0) return;

    // Select random model
    const randomModel = availableModels[Math.floor(Math.random() * availableModels.length)];
    setCurrentModel(randomModel);

    try {
      const success = await cloudinaryVideoManager.loadVehicleCommercials(randomModel, containerRef.current);
      setIsPlaying(success);
      
      if (success) {
        // Add welcome overlay
        addWelcomeOverlay();
      }
    } catch (error) {
      console.error('Error playing commercial:', error);
      showWelcomeMessage();
    }
  };

  const addWelcomeOverlay = () => {
    if (!containerRef.current) return;

    const overlay = document.createElement('div');
    overlay.className = 'absolute inset-0 bg-black bg-opacity-40 flex items-center justify-center z-10 pointer-events-none';
    overlay.innerHTML = `
      <div class="text-center text-white">
        <h1 class="text-6xl font-bold mb-4">Welcome to</h1>
        <h2 class="text-4xl font-bold text-blue-300 mb-2">Dev Bhoomi Hyundai</h2>
        <p class="text-xl opacity-90 mb-8">Your trusted Hyundai partner across all branches</p>
        <div class="flex items-center justify-center space-x-2 text-sm">
          <div class="w-3 h-3 bg-green-400 rounded-full animate-pulse"></div>
          <span>Playing ${currentModel.toUpperCase()} Commercial</span>
        </div>
      </div>
    `;
    
    containerRef.current.appendChild(overlay);
  };

  const showWelcomeMessage = () => {
    if (!containerRef.current) return;

    // Create a simple video test first
    const testVideoUrl = "https://res.cloudinary.com/SPARTAN359/video/upload/q_auto,f_auto/hyundai_cars/alcazar/alcazar";
    
    containerRef.current.innerHTML = `
      <div class="w-full h-full relative bg-gradient-to-br from-blue-900 via-blue-800 to-blue-600">
        <video 
          id="welcomeVideo" 
          class="w-full h-full object-cover" 
          autoplay 
          muted 
          loop
          onloadstart="console.log('Video loading started')"
          oncanplay="console.log('Video can play')"
          onerror="console.log('Video error:', this.error)"
        >
          <source src="${testVideoUrl}" type="video/mp4">
        </video>
        
        <div class="absolute inset-0 bg-black bg-opacity-40 flex items-center justify-center">
          <div class="text-center text-white px-8">
            <h1 class="text-6xl font-bold mb-4">Welcome to</h1>
            <h2 class="text-5xl font-bold text-blue-200 mb-6">Dev Bhoomi Hyundai</h2>
            <p class="text-2xl opacity-90 mb-8">Your trusted Hyundai partner</p>
            
            <div class="bg-black bg-opacity-50 rounded-lg p-4 mb-6">
              <div class="text-sm opacity-90">Testing Cloudinary Video</div>
              <div class="text-xs font-mono opacity-75 mt-2">hyundai_cars/alcazar/alcazar</div>
            </div>
            
            <div class="flex items-center justify-center space-x-2 text-sm">
              <div class="w-3 h-3 bg-green-400 rounded-full animate-pulse"></div>
              <span>Playing commercial in background</span>
            </div>
          </div>
        </div>
      </div>
    `;

    // Add error handling for the video
    const video = containerRef.current.querySelector('#welcomeVideo') as HTMLVideoElement;
    if (video) {
      video.addEventListener('error', (e) => {
        console.error('Video failed to load:', e);
        // Fallback to welcome message without video
        this.showStaticWelcome();
      });
      
      video.addEventListener('loadstart', () => {
        console.log('Video loading started:', testVideoUrl);
      });
      
      video.addEventListener('canplay', () => {
        console.log('Video can play successfully');
      });
    }
  };

  const showStaticWelcome = () => {
    if (!containerRef.current) return;

    containerRef.current.innerHTML = `
      <div class="w-full h-full bg-gradient-to-br from-blue-900 via-blue-800 to-blue-600 flex items-center justify-center">
        <div class="text-center text-white px-8">
          <div class="mb-8">
            <div class="text-8xl mb-4">🚗</div>
            <h1 class="text-6xl font-bold mb-4">Welcome to</h1>
            <h2 class="text-5xl font-bold text-blue-200 mb-6">Dev Bhoomi Hyundai</h2>
            <p class="text-2xl opacity-90 mb-8">Your trusted Hyundai partner</p>
          </div>
          
          <div class="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8 max-w-4xl">
            <div class="bg-white bg-opacity-20 rounded-lg p-4">
              <div class="text-lg font-semibold">Alcazar</div>
              <div class="text-sm opacity-75">Premium SUV</div>
            </div>
            <div class="bg-white bg-opacity-20 rounded-lg p-4">
              <div class="text-lg font-semibold">Creta</div>
              <div class="text-sm opacity-75">Compact SUV</div>
            </div>
            <div class="bg-white bg-opacity-20 rounded-lg p-4">
              <div class="text-lg font-semibold">i20</div>
              <div class="text-sm opacity-75">Premium Hatchback</div>
            </div>
            <div class="bg-white bg-opacity-20 rounded-lg p-4">
              <div class="text-lg font-semibold">Verna</div>
              <div class="text-sm opacity-75">Executive Sedan</div>
            </div>
          </div>

          <div class="text-lg opacity-80 mb-4">
            Experience our complete range of vehicles
          </div>
          
          <div class="flex items-center justify-center space-x-2 text-sm">
            <div class="w-3 h-3 bg-red-400 rounded-full animate-pulse"></div>
            <span>Video not available - Static welcome display</span>
          </div>
        </div>
      </div>
    `;
  };

  return (
    <div className={`relative w-full h-full ${className}`}>
      <div ref={containerRef} className="w-full h-full" />
      
      {/* Random Play Indicator */}
      {isPlaying && (
        <div className="absolute top-4 right-4 bg-black bg-opacity-60 rounded-lg p-3 text-white z-20">
          <div className="text-xs font-medium mb-1 flex items-center space-x-2">
            <Shuffle size={12} />
            <span>RANDOM PLAY</span>
          </div>
          <div className="text-xs opacity-75">
            Auto-rotating commercials
          </div>
        </div>
      )}
    </div>
  );
}