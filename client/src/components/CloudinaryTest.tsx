import { useEffect, useState } from 'react';
import { CheckCircle, XCircle, Cloud, AlertCircle } from 'lucide-react';

export default function CloudinaryTest() {
  const [testResults, setTestResults] = useState<Array<{
    url: string;
    status: 'testing' | 'success' | 'error';
    publicId: string;
  }>>([]);
  const [isRunning, setIsRunning] = useState(false);

  // Test URLs to verify Cloudinary connection
  const testUrls = [
    'https://res.cloudinary.com/dkhy201sx/video/upload/q_auto,f_auto/HYUNDAI_CARS/CRETA/CRETA',
    'https://res.cloudinary.com/dkhy201sx/video/upload/q_auto,f_auto/HYUNDAI_CARS/CRETA/CRETA1',
    'https://res.cloudinary.com/dkhy201sx/video/upload/q_auto,f_auto/HYUNDAI_CARS/ALCAZAR/ALCAZAR',
    'https://res.cloudinary.com/dkhy201sx/video/upload/q_auto,f_auto/HYUNDAI_CARS/I20/I20',
    'https://res.cloudinary.com/dkhy201sx/video/upload/q_auto,f_auto/HYUNDAI_CARS/VENUE/VENUE'
  ];

  const runTest = async () => {
    setIsRunning(true);
    const results: typeof testResults = [];

    for (const url of testUrls) {
      const publicId = url.split('/').slice(-3).join('/');
      
      // Initialize as testing
      const testItem = { url, status: 'testing' as const, publicId };
      results.push(testItem);
      setTestResults([...results]);

      try {
        // Test if video exists by creating a test video element
        const testVideo = document.createElement('video');
        testVideo.preload = 'metadata';
        
        const canPlay = await new Promise<boolean>((resolve) => {
          const timeout = setTimeout(() => resolve(false), 5000); // 5 second timeout
          
          testVideo.onloadedmetadata = () => {
            clearTimeout(timeout);
            console.log(`✓ SUCCESS: ${publicId} - Duration: ${testVideo.duration}s`);
            resolve(true);
          };
          
          testVideo.onerror = (error) => {
            clearTimeout(timeout);
            console.error(`✗ FAILED: ${publicId} - Error:`, error);
            resolve(false);
          };
          
          testVideo.src = url;
        });
        
        // Update result
        const newResults = [...results];
        const currentItem = newResults[newResults.length - 1];
        currentItem.status = canPlay ? 'success' : 'error';
        setTestResults(newResults);
        
      } catch (error) {
        console.error(`✗ EXCEPTION: ${publicId}`, error);
        const newResults = [...results];
        const currentItem = newResults[newResults.length - 1];
        currentItem.status = 'error';
        setTestResults(newResults);
      }

      // Small delay between tests
      await new Promise(resolve => setTimeout(resolve, 1000));
    }
    
    setIsRunning(false);
    
    // Summary
    const successful = results.filter(r => r.status === 'success').length;
    const failed = results.filter(r => r.status === 'error').length;
    
    console.log(`\n=== CLOUDINARY TEST SUMMARY ===`);
    console.log(`✓ Successfully loaded: ${successful} videos`);
    console.log(`✗ Failed to load: ${failed} videos`);
    console.log(`Total tested: ${results.length} videos`);
    
    if (successful > 0) {
      console.log(`\n🎉 CLOUDINARY CONNECTION IS WORKING!`);
      console.log(`Found ${successful} working videos in your account.`);
    } else {
      console.log(`\n❌ NO VIDEOS FOUND`);
      console.log(`Please check your Public IDs in Cloudinary dashboard.`);
    }
  };

  useEffect(() => {
    // Auto-run test when component loads
    runTest();
  }, []);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'testing':
        return <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-500"></div>;
      case 'success':
        return <CheckCircle size={16} className="text-green-500" />;
      case 'error':
        return <XCircle size={16} className="text-red-500" />;
      default:
        return <AlertCircle size={16} className="text-gray-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'testing':
        return 'bg-blue-50 border-blue-200';
      case 'success':
        return 'bg-green-50 border-green-200';
      case 'error':
        return 'bg-red-50 border-red-200';
      default:
        return 'bg-gray-50 border-gray-200';
    }
  };

  const successCount = testResults.filter(r => r.status === 'success').length;
  const errorCount = testResults.filter(r => r.status === 'error').length;

  return (
    <div className="max-w-4xl mx-auto p-6 bg-white rounded-lg shadow-lg">
      <div className="flex items-center space-x-3 mb-6">
        <Cloud size={24} className="text-blue-500" />
        <h2 className="text-2xl font-bold">Cloudinary Connection Test</h2>
        {isRunning && (
          <div className="animate-pulse text-blue-500 text-sm">Testing...</div>
        )}
      </div>

      {/* Summary */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-center">
          <div className="text-2xl font-bold text-blue-600">{testResults.length}</div>
          <div className="text-sm text-blue-700">Total Tests</div>
        </div>
        <div className="bg-green-50 border border-green-200 rounded-lg p-4 text-center">
          <div className="text-2xl font-bold text-green-600">{successCount}</div>
          <div className="text-sm text-green-700">Successful</div>
        </div>
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-center">
          <div className="text-2xl font-bold text-red-600">{errorCount}</div>
          <div className="text-sm text-red-700">Failed</div>
        </div>
      </div>

      {/* Test Results */}
      <div className="space-y-3">
        <h3 className="text-lg font-semibold mb-3">Test Results:</h3>
        {testResults.map((result, index) => (
          <div key={index} className={`border rounded-lg p-4 ${getStatusColor(result.status)}`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                {getStatusIcon(result.status)}
                <div>
                  <div className="font-medium">{result.publicId}</div>
                  <div className="text-sm opacity-75 font-mono">{result.url}</div>
                </div>
              </div>
              <div className="text-sm font-medium">
                {result.status === 'testing' && 'Testing...'}
                {result.status === 'success' && 'Video Found ✓'}
                {result.status === 'error' && 'Not Found ✗'}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Actions */}
      <div className="mt-6 flex justify-center">
        <button 
          onClick={runTest}
          disabled={isRunning}
          className="bg-blue-500 hover:bg-blue-600 disabled:bg-gray-400 text-white px-6 py-2 rounded-lg font-medium transition-colors"
        >
          {isRunning ? 'Testing...' : 'Run Test Again'}
        </button>
      </div>

      {/* Instructions */}
      <div className="mt-8 bg-gray-50 border border-gray-200 rounded-lg p-4">
        <h4 className="font-medium mb-2">What this test does:</h4>
        <ul className="text-sm space-y-1 text-gray-700">
          <li>• Tests connection to your Cloudinary account (SPARTAN359)</li>
          <li>• Checks if videos exist with the expected Public IDs</li>
          <li>• Shows exactly which videos are working and which are missing</li>
          <li>• Provides console logs with detailed information</li>
        </ul>
        
        <div className="mt-4 text-sm">
          <strong>If videos are missing:</strong> Upload them to Cloudinary with the exact Public IDs shown above.
        </div>
      </div>
    </div>
  );
}