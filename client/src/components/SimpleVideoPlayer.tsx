import { useState, useRef, useEffect } from 'react';

export default function SimpleVideoPlayer() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [status, setStatus] = useState<'loading' | 'playing' | 'error'>('loading');
  const [errorDetails, setErrorDetails] = useState<string>('');

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const handleCanPlay = () => {
      console.log('✅ Video can play');
      setStatus('playing');
      video.play().catch(e => {
        console.error('Play failed:', e);
        setErrorDetails(`Play failed: ${e.message}`);
        setStatus('error');
      });
    };

    const handleError = () => {
      console.error('❌ Video error:', video.error);
      setErrorDetails(`Video error: ${video.error?.message || 'Unknown error'}`);
      setStatus('error');
    };

    const handleLoadStart = () => {
      console.log('🔄 Video loading started');
      setStatus('loading');
    };

    video.addEventListener('canplay', handleCanPlay);
    video.addEventListener('error', handleError);
    video.addEventListener('loadstart', handleLoadStart);

    return () => {
      video.removeEventListener('canplay', handleCanPlay);
      video.removeEventListener('error', handleError);
      video.removeEventListener('loadstart', handleLoadStart);
    };
  }, []);

  return (
    <div className="bg-gray-100 p-4 rounded-lg">
      <h3 className="text-lg font-semibold mb-4">Direct Video Test</h3>
      
      <div className="bg-black rounded-lg overflow-hidden mb-4">
        <video
          ref={videoRef}
          src="https://res.cloudinary.com/dkhy201sx/video/upload/HYUNDAI_CARS/CRETA/CRETA"
          className="w-full h-48 object-cover"
          muted
          controls
        />
      </div>
      
      <div className={`p-3 rounded-lg text-sm ${
        status === 'loading' ? 'bg-blue-50 text-blue-800' :
        status === 'playing' ? 'bg-green-50 text-green-800' :
        'bg-red-50 text-red-800'
      }`}>
        <strong>Status:</strong> {status}
        {errorDetails && (
          <div className="mt-1">
            <strong>Error:</strong> {errorDetails}
          </div>
        )}
      </div>
      
      <div className="mt-4 text-xs text-gray-600 font-mono">
        URL: https://res.cloudinary.com/dkhy201sx/video/upload/HYUNDAI_CARS/CRETA/CRETA
      </div>
    </div>
  );
}