import { useState } from 'react';
import { Play, CheckCircle, XCircle } from 'lucide-react';

export default function CloudinaryUrlTest() {
  const [testResults, setTestResults] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const testUrls = [
    // Different URL formats to test with correct cloud name "dkhy201sx"
    'https://res.cloudinary.com/dkhy201sx/video/upload/HYUNDAI_CARS/CRETA/CRETA',
    'https://res.cloudinary.com/dkhy201sx/video/upload/v1/HYUNDAI_CARS/CRETA/CRETA',
    'https://res.cloudinary.com/dkhy201sx/video/upload/HYUNDAI%20CARS/CRETA/CRETA',
    'https://res.cloudinary.com/dkhy201sx/video/upload/q_auto,f_auto/HYUNDAI_CARS/CRETA/CRETA',
    'https://res.cloudinary.com/dkhy201sx/video/upload/f_auto/HYUNDAI_CARS/CRETA/CRETA',
    'https://res.cloudinary.com/dkhy201sx/video/upload/HYUNDAI_CARS/CRETA/CRETA.mp4',
    'https://res.cloudinary.com/dkhy201sx/video/upload/v1/HYUNDAI_CARS/CRETA/CRETA.mp4',
    'https://res.cloudinary.com/dkhy201sx/video/upload/creta',
    'https://res.cloudinary.com/dkhy201sx/video/upload/CRETA',
    'https://res.cloudinary.com/dkhy201sx/video/upload/hyundai_cars/creta/creta'
  ];

  const testUrl = async (url: string): Promise<boolean> => {
    return new Promise((resolve) => {
      const video = document.createElement('video');
      video.preload = 'metadata';
      
      const timeout = setTimeout(() => {
        resolve(false);
      }, 3000);
      
      video.onloadedmetadata = () => {
        clearTimeout(timeout);
        console.log(`✓ SUCCESS: ${url}`);
        resolve(true);
      };
      
      video.onerror = () => {
        clearTimeout(timeout);
        console.log(`✗ FAILED: ${url}`);
        resolve(false);
      };
      
      video.src = url;
    });
  };

  const runTests = async () => {
    setIsLoading(true);
    setTestResults([]);
    const results: string[] = [];
    
    console.log('=== TESTING CLOUDINARY URL FORMATS ===');
    
    for (const url of testUrls) {
      const works = await testUrl(url);
      const result = `${works ? '✓' : '✗'} ${url}`;
      results.push(result);
      setTestResults([...results]);
      
      if (works) {
        console.log(`🎉 WORKING URL FOUND: ${url}`);
        break; // Found working URL, no need to test more
      }
      
      // Small delay between tests
      await new Promise(resolve => setTimeout(resolve, 500));
    }
    
    setIsLoading(false);
    console.log('=== TEST COMPLETE ===');
  };

  return (
    <div className="bg-white border rounded-lg p-4">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold">URL Format Test</h3>
        <button 
          onClick={runTests}
          disabled={isLoading}
          className="bg-blue-500 hover:bg-blue-600 disabled:bg-gray-400 text-white px-4 py-2 rounded text-sm"
        >
          {isLoading ? 'Testing...' : 'Test URLs'}
        </button>
      </div>
      
      <div className="space-y-2 max-h-64 overflow-y-auto">
        {testResults.map((result, index) => (
          <div key={index} className="flex items-center space-x-2 text-sm font-mono">
            {result.startsWith('✓') ? (
              <CheckCircle size={14} className="text-green-500" />
            ) : (
              <XCircle size={14} className="text-red-500" />
            )}
            <span className={result.startsWith('✓') ? 'text-green-700' : 'text-red-700'}>
              {result.substring(2)}
            </span>
          </div>
        ))}
      </div>
      
      {testResults.length === 0 && !isLoading && (
        <div className="text-gray-500 text-sm">
          Click "Test URLs" to check different Cloudinary URL formats
        </div>
      )}
    </div>
  );
}