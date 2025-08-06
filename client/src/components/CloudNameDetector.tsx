import { useState } from 'react';
import { Search, CheckCircle, XCircle } from 'lucide-react';

export default function CloudNameDetector() {
  const [results, setResults] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [foundCloudName, setFoundCloudName] = useState<string | null>(null);

  // Common cloud name patterns to test
  const possibleCloudNames = [
    'root',
    'dhz7k7vvh',
    'dqo1fzzhp',
    'spartan359',
    'hyundai',
    'devbhoomi',
    'dev-bhoomi-hyundai'
  ];

  const testCloudName = async (cloudName: string): Promise<boolean> => {
    const testUrl = `https://res.cloudinary.com/${cloudName}/video/upload/sample`;
    
    return new Promise((resolve) => {
      const video = document.createElement('video');
      video.preload = 'metadata';
      
      const timeout = setTimeout(() => resolve(false), 2000);
      
      video.onloadedmetadata = () => {
        clearTimeout(timeout);
        resolve(true);
      };
      
      video.onerror = () => {
        clearTimeout(timeout);
        resolve(false);
      };
      
      video.src = testUrl;
    });
  };

  const detectCloudName = async () => {
    setIsLoading(true);
    setResults([]);
    setFoundCloudName(null);
    
    console.log('=== DETECTING CORRECT CLOUDINARY CLOUD NAME ===');
    
    for (const cloudName of possibleCloudNames) {
      const works = await testCloudName(cloudName);
      const result = `${works ? '✅' : '❌'} ${cloudName}`;
      
      setResults(prev => [...prev, result]);
      
      if (works) {
        setFoundCloudName(cloudName);
        console.log(`🎉 FOUND WORKING CLOUD NAME: ${cloudName}`);
        console.log(`Your correct Cloudinary URL should be: https://res.cloudinary.com/${cloudName}/video/upload/...`);
        break;
      }
      
      await new Promise(resolve => setTimeout(resolve, 1000));
    }
    
    setIsLoading(false);
  };

  return (
    <div className="bg-white border rounded-lg p-4">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold flex items-center space-x-2">
          <Search size={20} />
          <span>Cloud Name Detector</span>
        </h3>
        <button 
          onClick={detectCloudName}
          disabled={isLoading}
          className="bg-blue-500 hover:bg-blue-600 disabled:bg-gray-400 text-white px-4 py-2 rounded text-sm"
        >
          {isLoading ? 'Detecting...' : 'Detect Cloud Name'}
        </button>
      </div>
      
      {foundCloudName && (
        <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg">
          <div className="flex items-center space-x-2 text-green-800">
            <CheckCircle size={16} />
            <span className="font-medium">Found Cloud Name: {foundCloudName}</span>
          </div>
          <div className="text-sm text-green-700 mt-1">
            Your videos should use: https://res.cloudinary.com/{foundCloudName}/video/upload/...
          </div>
        </div>
      )}
      
      <div className="space-y-2 max-h-48 overflow-y-auto">
        {results.map((result, index) => (
          <div key={index} className="flex items-center space-x-2 text-sm font-mono">
            {result.startsWith('✅') ? (
              <CheckCircle size={14} className="text-green-500" />
            ) : (
              <XCircle size={14} className="text-red-500" />
            )}
            <span className={result.startsWith('✅') ? 'text-green-700' : 'text-red-700'}>
              {result.substring(2)}
            </span>
          </div>
        ))}
      </div>
      
      {results.length === 0 && !isLoading && (
        <div className="text-gray-500 text-sm">
          Click "Detect Cloud Name" to find your correct Cloudinary cloud name
        </div>
      )}
      
      <div className="mt-4 text-xs text-gray-600">
        <strong>API Key:</strong> 142794649657158 | <strong>Testing different cloud names...</strong>
      </div>
    </div>
  );
}