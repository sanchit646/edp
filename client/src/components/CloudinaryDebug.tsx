import { useState } from 'react';
import { vehicleCommercialMapping } from '@/lib/cloudinary';
import { CarModel, carModels } from '@shared/schema';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ExternalLink, Play } from 'lucide-react';

interface CloudinaryDebugProps {
  onClose: () => void;
}

export default function CloudinaryDebug({ onClose }: CloudinaryDebugProps) {
  const [selectedVehicle, setSelectedVehicle] = useState<CarModel>('alcazar');
  const [testResults, setTestResults] = useState<Record<string, boolean>>({});
  const [isTestingVideos, setIsTestingVideos] = useState(false);

  const currentVehicleData = vehicleCommercialMapping[selectedVehicle];

  // Generate test URLs for this vehicle
  const generateTestUrls = () => {
    const folderPath = currentVehicleData.folderPath;
    const testNames = [
      selectedVehicle,
      `${selectedVehicle}_commercial`,
      `${selectedVehicle}commercial`,
      `commercial_${selectedVehicle}`,
      `${selectedVehicle}_launch`,
      `${selectedVehicle}_promo`,
      `${selectedVehicle}_ad`,
      `${selectedVehicle.replace('-', '')}_commercial`
    ];

    return testNames.map(name => ({
      name,
      url: `https://res.cloudinary.com/SPARTAN359/video/upload/q_auto,f_auto/${folderPath}/${name}`
    }));
  };

  const testVideoUrls = async () => {
    setIsTestingVideos(true);
    const urls = generateTestUrls();
    const results: Record<string, boolean> = {};

    for (const { name, url } of urls) {
      try {
        // Test if video exists by making a HEAD request
        const response = await fetch(url, { method: 'HEAD' });
        results[name] = response.ok;
        console.log(`Testing ${name}: ${response.ok ? 'SUCCESS' : 'FAILED'} (${response.status})`);
      } catch (error) {
        results[name] = false;
        console.log(`Testing ${name}: ERROR`, error);
      }
    }

    setTestResults(results);
    setIsTestingVideos(false);
  };

  const testUrls = generateTestUrls();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-800">Cloudinary Video Debug</h2>
        <Button variant="outline" onClick={onClose}>
          Close
        </Button>
      </div>

      {/* Vehicle Selection */}
      <Card>
        <CardHeader>
          <CardTitle>Select Vehicle to Test</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <Select value={selectedVehicle} onValueChange={(value) => setSelectedVehicle(value as CarModel)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {carModels.map((model) => (
                  <SelectItem key={model} value={model}>
                    {model.toUpperCase()}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Button 
              onClick={testVideoUrls} 
              disabled={isTestingVideos}
              className="w-full"
            >
              {isTestingVideos ? 'Testing Videos...' : 'Test Video URLs'}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Current Folder Info */}
      <Card>
        <CardHeader>
          <CardTitle>Cloudinary Folder Information</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div>
              <strong>Cloud Name:</strong> SPARTAN359
            </div>
            <div>
              <strong>Vehicle:</strong> {selectedVehicle.toUpperCase()}
            </div>
            <div>
              <strong>Expected Folder:</strong> {currentVehicleData.folderPath}
            </div>
            <div className="text-sm text-gray-600">
              Videos should be uploaded to this exact folder path in your Cloudinary media library.
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Test URLs */}
      <Card>
        <CardHeader>
          <CardTitle>Test Video URLs</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {testUrls.map(({ name, url }) => (
              <div key={name} className="flex items-center justify-between p-3 bg-gray-50 rounded border">
                <div className="flex-1">
                  <div className="font-medium">{name}</div>
                  <div className="text-xs text-gray-600 font-mono break-all">{url}</div>
                </div>
                <div className="flex items-center space-x-2">
                  {testResults[name] !== undefined && (
                    <div className={`px-2 py-1 rounded text-xs font-medium ${
                      testResults[name] 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-red-100 text-red-800'
                    }`}>
                      {testResults[name] ? 'EXISTS' : 'NOT FOUND'}
                    </div>
                  )}
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => window.open(url, '_blank')}
                  >
                    <ExternalLink size={12} />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Manual Video Test */}
      <Card>
        <CardHeader>
          <CardTitle>Manual Video Test</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <p className="text-sm text-gray-600">
              Try playing one of the working URLs to test video playback:
            </p>
            {Object.entries(testResults).filter(([_, exists]) => exists).map(([name]) => {
              const url = testUrls.find(u => u.name === name)?.url;
              return url ? (
                <div key={name} className="bg-green-50 p-4 rounded border border-green-200">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-medium text-green-800">{name}</span>
                    <Button size="sm" variant="outline">
                      <Play size={12} className="mr-1" />
                      Test Play
                    </Button>
                  </div>
                  <video 
                    controls 
                    className="w-full max-w-md"
                    onError={(e) => console.error('Video error:', e)}
                    onLoadStart={() => console.log('Video loading started')}
                    onCanPlay={() => console.log('Video can play')}
                  >
                    <source src={url} type="video/mp4" />
                    Your browser does not support the video tag.
                  </video>
                </div>
              ) : null;
            })}
          </div>
        </CardContent>
      </Card>

      {/* Instructions */}
      <Card className="border-blue-200 bg-blue-50">
        <CardContent className="pt-6">
          <div className="text-sm text-blue-800 space-y-3">
            <h4 className="font-semibold">Debug Steps:</h4>
            <ol className="list-decimal list-inside space-y-1 ml-4">
              <li>Click "Test Video URLs" to check which videos exist</li>
              <li>Green "EXISTS" means the video is found at that URL</li>
              <li>Red "NOT FOUND" means you need to upload a video with that exact name</li>
              <li>Use the manual video test to verify playback works</li>
              <li>Make sure videos are uploaded to the exact folder path shown above</li>
            </ol>
            
            <div className="bg-blue-100 p-3 rounded border border-blue-200 mt-4">
              <p className="font-medium mb-1">Common Issues:</p>
              <ul className="text-xs space-y-1">
                <li>• Video file names don't match expected patterns</li>
                <li>• Videos uploaded to wrong folder in Cloudinary</li>
                <li>• Video format not supported (use MP4)</li>
                <li>• Cloudinary account permissions</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}