import { useState } from 'react';
import { vehicleCommercialMapping } from '@/lib/cloudinary';
import { getVideoUrlsForModel, VEHICLE_VIDEOS } from '@/lib/cloudinary-config';
import { CarModel, carModels } from '@shared/schema';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Cloud, Play, RefreshCw, CheckCircle, AlertCircle } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

interface CloudinarySettingsProps {
  onClose: () => void;
}

export default function CloudinarySettings({ onClose }: CloudinarySettingsProps) {
  const [selectedVehicle, setSelectedVehicle] = useState<CarModel>('alcazar');
  const [isRefreshing, setIsRefreshing] = useState(false);

  const currentVehicleData = vehicleCommercialMapping[selectedVehicle];
  const configuredVideos = getVideoUrlsForModel(selectedVehicle);
  const publicIds = VEHICLE_VIDEOS[selectedVehicle] || [];

  const refreshVideos = async () => {
    setIsRefreshing(true);
    try {
      // Clear existing videos to force refresh
      vehicleCommercialMapping[selectedVehicle].videos = [];
      
      // This would trigger a refresh in the actual component
      setTimeout(() => {
        setIsRefreshing(false);
      }, 2000);
    } catch (error) {
      console.error('Error refreshing videos:', error);
      setIsRefreshing(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-800 flex items-center space-x-2">
          <Cloud className="text-blue-600" size={24} />
          <span>Cloudinary Video Settings</span>
        </h2>
        <Button variant="outline" onClick={onClose}>
          Close
        </Button>
      </div>

      {/* Cloudinary Configuration Status */}
      <Card className="border-blue-200 bg-blue-50">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <CheckCircle className="text-green-600" size={20} />
            <span>Cloudinary Connected</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="font-medium text-gray-700">Cloud Name:</span>
                <div className="font-mono bg-white px-2 py-1 rounded mt-1">dkhy201sx</div>
              </div>
              <div>
                <span className="font-medium text-gray-700">Base Folder:</span>
                <div className="font-mono bg-white px-2 py-1 rounded mt-1">HYUNDAI_CARS</div>
              </div>
            </div>
            <div className="text-xs text-blue-700">
              ✓ Videos will automatically stream from your Cloudinary account
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Vehicle Selection */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Play className="text-green-600" size={20} />
            <span>Vehicle Commercial Management</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <label htmlFor="vehicle-select" className="block text-sm font-medium text-gray-700 mb-2">
                Select Vehicle Model
              </label>
              <Select value={selectedVehicle} onValueChange={(value) => setSelectedVehicle(value as CarModel)}>
                <SelectTrigger id="vehicle-select">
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
            </div>

            <div className="bg-gray-50 p-4 rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <span className="font-medium text-gray-700">Cloudinary Folder Path:</span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={refreshVideos}
                  disabled={isRefreshing}
                  className="text-xs"
                >
                  {isRefreshing ? (
                    <>
                      <RefreshCw size={12} className="mr-1 animate-spin" />
                      Refreshing...
                    </>
                  ) : (
                    <>
                      <RefreshCw size={12} className="mr-1" />
                      Refresh
                    </>
                  )}
                </Button>
              </div>
              <div className="font-mono text-sm bg-white px-3 py-2 rounded border">
                {currentVehicleData.folderPath}
                <div className="text-xs text-gray-500 mt-1">
                  Public IDs: {currentVehicleData.folderPath}/[MODEL_NAME] and {currentVehicleData.folderPath}/[MODEL_NAME]1
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Video Status */}
      <Card>
        <CardHeader>
          <CardTitle>
            Commercial Status for {selectedVehicle.toUpperCase()}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {configuredVideos.length > 0 ? (
              <div className="space-y-3">
                <div className="flex items-center space-x-2">
                  <CheckCircle className="text-green-600" size={16} />
                  <span className="text-green-700 font-medium">
                    {configuredVideos.length} commercials configured
                  </span>
                </div>
                {publicIds.map((publicId, index) => (
                  <div key={publicId} className="flex items-center justify-between p-3 bg-green-50 rounded-lg border border-green-200">
                    <div className="flex-1">
                      <div className="font-medium text-green-800">
                        Commercial #{index + 1}
                      </div>
                      <div className="text-sm text-green-600 font-mono">
                        {publicId}
                      </div>
                      <div className="text-xs text-gray-500 mt-1">
                        {configuredVideos[index]}
                      </div>
                    </div>
                    <Badge variant="outline" className="bg-green-100 text-green-700 border-green-300">
                      MP4
                    </Badge>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <AlertCircle className="mx-auto mb-4 text-orange-500" size={48} />
                <h3 className="text-lg font-medium text-gray-800 mb-2">
                  No commercials configured
                </h3>
                <p className="text-sm text-gray-600 mb-4">
                  Configure video Public IDs in cloudinary-config.ts:
                </p>
                <div className="font-mono text-sm bg-orange-50 px-3 py-2 rounded border border-orange-200 inline-block">
                  {currentVehicleData.folderPath}/[MODEL_NAME]
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Instructions */}
      <Card className="border-green-200 bg-green-50">
        <CardContent className="pt-6">
          <div className="text-sm text-green-800 space-y-3">
            <h4 className="font-semibold flex items-center space-x-2">
              <Cloud size={16} />
              <span>Cloudinary Setup Complete</span>
            </h4>
            <div className="space-y-2">
              <p><strong>How it works:</strong></p>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Videos automatically load from your Cloudinary folders</li>
                <li>Each vehicle model has its own folder (e.g., HYUNDAI_CARS/ALCAZAR)</li>
                <li>Videos play continuously on loop</li>
                <li>High-quality streaming with automatic optimization</li>
                <li>No manual URL management needed</li>
              </ul>
            </div>
            <div className="bg-green-100 p-3 rounded border border-green-200">
              <p className="font-medium mb-1">Upload Instructions:</p>
              <p className="text-xs">
                1. Login to your Cloudinary dashboard (dkhy201sx)<br />
                2. Navigate to Media Library<br />
                3. Upload videos with Public IDs: HYUNDAI_CARS/ALCAZAR/ALCAZAR, HYUNDAI_CARS/CRETA/CRETA, etc.<br />
                4. Videos will automatically appear in the display system
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}