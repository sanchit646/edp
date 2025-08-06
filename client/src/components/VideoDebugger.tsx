import { useState, useEffect } from 'react';
import { getVideoUrlsForModel, getAllVideoUrls, VEHICLE_VIDEOS } from '@/lib/cloudinary-config';

export default function VideoDebugger() {
  const [debugInfo, setDebugInfo] = useState<string[]>([]);

  useEffect(() => {
    const info: string[] = [];
    
    info.push('=== VIDEO CONFIGURATION DEBUG ===');
    info.push('');
    
    // Test each car model
    const carModels = ['creta', 'alcazar', 'i20', 'verna', 'venue', 'exter'];
    
    carModels.forEach(model => {
      info.push(`${model.toUpperCase()}:`);
      const urls = getVideoUrlsForModel(model);
      const publicIds = VEHICLE_VIDEOS[model] || [];
      
      info.push(`  Public IDs: ${JSON.stringify(publicIds)}`);
      info.push(`  Generated URLs: ${urls.length} video(s)`);
      urls.forEach((url, index) => {
        info.push(`    ${index + 1}. ${url}`);
      });
      info.push('');
    });
    
    info.push('=== ALL VIDEOS FOR WELCOME SCREEN ===');
    const allUrls = getAllVideoUrls();
    info.push(`Total videos: ${allUrls.length}`);
    allUrls.forEach((url, index) => {
      info.push(`${index + 1}. ${url}`);
    });
    
    setDebugInfo(info);
    
    // Also log to console
    info.forEach(line => console.log(line));
  }, []);

  return (
    <div className="bg-gray-100 p-4 rounded-lg">
      <h3 className="text-lg font-semibold mb-4">Video Configuration Debug</h3>
      <div className="bg-black text-green-400 p-4 rounded-lg font-mono text-xs max-h-96 overflow-y-auto">
        {debugInfo.map((line, index) => (
          <div key={index} className="whitespace-pre-wrap">
            {line}
          </div>
        ))}
      </div>
    </div>
  );
}