import { useState, useEffect } from 'react';
import { firebaseService } from '@/lib/firebase';

interface CarVideoUrls {
  videoUrls: string[];
  welcomeVideoUrls: string[];
}

interface VideoUrlsData {
  [carModel: string]: CarVideoUrls;
}

export function useVideoUrls() {
  const [videoUrls, setVideoUrls] = useState<VideoUrlsData>({});
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = firebaseService.getVideoUrls(async (urls) => {
      console.log('🔍 Firebase video URLs received:', urls);
      console.log('🔍 URL keys count:', urls ? Object.keys(urls).length : 0);
      
      // Check if URLs are actually video IDs (not full URLs)
      const hasInvalidUrls = urls && Object.values(urls).some((config: any) => 
        config.videoUrls && config.videoUrls.some((url: string) => 
          !url.includes('https://') && !url.includes('playlist.m3u8')
        )
      );
      
      // DISABLE AUTO-INITIALIZATION - Only manually initialize when explicitly requested
      // Accept whatever is in Firebase, including empty configurations
      
      if (!urls || Object.keys(urls).length === 0) {
        console.log('📋 Firebase video URLs empty - no auto-initialization');
        setVideoUrls({});
        setIsLoading(false);
        return;
      } else {
        console.log('✅ Firebase video URLs loaded successfully');
        console.log('📊 Available car models:', Object.keys(urls));
        
        // Accept ALL URLs exactly as they are - NO automatic changes
        setVideoUrls(urls || {});
        setIsLoading(false);
        return;
      }
      
      // This should only be reached if there was an error
      setVideoUrls({});
      setIsLoading(false);
    });

    return unsubscribe;
  }, []);

  const updateVideoUrls = async (newUrls: VideoUrlsData) => {
    try {
      console.log('💾 Saving edited URLs to Firebase:', newUrls);
      await firebaseService.setVideoUrls(newUrls);
      console.log('✅ Manual edit saved successfully to Firebase');
      
      // Immediately update local state to reflect the changes
      setVideoUrls(newUrls);
    } catch (error) {
      console.error('❌ Error updating video URLs:', error);
      throw error;
    }
  };

  const updateCarVideoUrls = async (carModel: string, urls: CarVideoUrls) => {
    try {
      await firebaseService.updateCarVideoUrls(carModel, urls);
    } catch (error) {
      console.error('Error updating car video URLs:', error);
      throw error;
    }
  };

  // Helper functions to get videos for specific car models
  const getRandomCommercialUrl = (carModel: string): string => {
    const config = videoUrls[carModel];
    if (!config || !config.videoUrls || config.videoUrls.length === 0) return '';
    
    const validUrls = config.videoUrls.filter(url => url.trim() !== '');
    if (validUrls.length === 0) return '';
    
    const randomIndex = Math.floor(Math.random() * validUrls.length);
    return validUrls[randomIndex];
  };

  const getWelcomeVideoUrl = (carModel: string): string => {
    const config = videoUrls[carModel];
    if (!config || !config.welcomeVideoUrls || config.welcomeVideoUrls.length === 0) return '';
    
    const validUrls = config.welcomeVideoUrls.filter(url => url.trim() !== '');
    if (validUrls.length === 0) return '';
    
    const randomIndex = Math.floor(Math.random() * validUrls.length);
    return validUrls[randomIndex];
  };

  const getAllVideosForCar = (carModel: string): string[] => {
    const config = videoUrls[carModel];
    if (!config) return [];
    
    const allUrls = [...(config.videoUrls || []), ...(config.welcomeVideoUrls || [])];
    return Array.from(new Set(allUrls)).filter(url => url.trim() !== ''); // Remove duplicates and empty strings
  };

  return {
    videoUrls,
    isLoading,
    updateVideoUrls,
    updateCarVideoUrls,
    getRandomCommercialUrl,
    getWelcomeVideoUrl,
    getAllVideosForCar
  };
}