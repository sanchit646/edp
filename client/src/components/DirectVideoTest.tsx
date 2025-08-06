import { useState, useEffect } from 'react';
import { Play, AlertCircle, CheckCircle } from 'lucide-react';

export default function DirectVideoTest() {
  const [videoStatus, setVideoStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [videoUrl] = useState('https://res.cloudinary.com/dkhy201sx/video/upload/q_auto,f_auto/HYUNDAI_CARS/CRETA/CRETA');

  useEffect(() => {
    console.log('=== DIRECT VIDEO TEST ===');
    console.log('Testing URL:', videoUrl);
    
    const video = document.createElement('video');
    video.preload = 'metadata';
    
    const timeout = setTimeout(() => {
      console.log('❌ Video load timeout');
      setVideoStatus('error');
    }, 5000);
    
    video.onloadedmetadata = () => {
      clearTimeout(timeout);
      console.log('✅ Video loaded successfully');
      console.log('Duration:', video.duration, 'seconds');
      console.log('Dimensions:', video.videoWidth, 'x', video.videoHeight);
      setVideoStatus('success');
    };
    
    video.onerror = (error) => {
      clearTimeout(timeout);
      console.log('❌ Video load error:', error);
      setVideoStatus('error');
    };
    
    video.src = videoUrl;
  }, [videoUrl]);

  return (
    <div className="bg-black w-full h-64 rounded-lg overflow-hidden relative">
      {videoStatus === 'loading' && (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-900">
          <div className="text-center text-white">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white mx-auto mb-2"></div>
            <p className="text-sm">Testing video load...</p>
          </div>
        </div>
      )}
      
      {videoStatus === 'success' && (
        <div className="absolute inset-0 flex items-center justify-center bg-green-900">
          <div className="text-center text-white">
            <CheckCircle size={32} className="mx-auto mb-2" />
            <p className="text-sm font-medium">Video Loaded Successfully!</p>
            <p className="text-xs opacity-75 mt-1">Check browser console for details</p>
          </div>
        </div>
      )}
      
      {videoStatus === 'error' && (
        <div className="absolute inset-0 flex items-center justify-center bg-red-900">
          <div className="text-center text-white">
            <AlertCircle size={32} className="mx-auto mb-2" />
            <p className="text-sm font-medium">Video Failed to Load</p>
            <p className="text-xs opacity-75 mt-1">Check browser console for errors</p>
          </div>
        </div>
      )}
      
      {/* Actual video element for testing */}
      <video 
        src={videoUrl}
        className="w-full h-full object-cover"
        muted
        autoPlay
        loop
        onLoadedMetadata={() => console.log('✅ Actual video element loaded')}
        onError={(e) => console.log('❌ Actual video element error:', e)}
      />
      
      <div className="absolute bottom-2 left-2 bg-black bg-opacity-50 text-white text-xs px-2 py-1 rounded">
        Status: {videoStatus}
      </div>
    </div>
  );
}