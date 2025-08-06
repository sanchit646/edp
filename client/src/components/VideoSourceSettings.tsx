import { useState } from 'react';
import { vehicleFolderMapping, GoogleDriveVideo } from '@/lib/google-drive';
import { CarModel, carModels } from '@shared/schema';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { FolderOpen, Plus, Trash2, ExternalLink, Play } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

interface VideoSourceSettingsProps {
  onClose: () => void;
}

export default function VideoSourceSettings({ onClose }: VideoSourceSettingsProps) {
  const [selectedVehicle, setSelectedVehicle] = useState<CarModel>('alcazar');
  const [newVideoName, setNewVideoName] = useState('');
  const [newVideoUrl, setNewVideoUrl] = useState('');

  const currentFolder = vehicleFolderMapping[selectedVehicle];

  const addVideo = () => {
    if (!newVideoName.trim() || !newVideoUrl.trim()) return;

    const newVideo: GoogleDriveVideo = {
      id: `video_${Date.now()}`,
      name: newVideoName.trim(),
      webViewLink: newVideoUrl.trim()
    };

    // Add to the vehicle folder
    vehicleFolderMapping[selectedVehicle].videos.push(newVideo);
    
    // Clear inputs
    setNewVideoName('');
    setNewVideoUrl('');
  };

  const removeVideo = (videoId: string) => {
    vehicleFolderMapping[selectedVehicle].videos = 
      vehicleFolderMapping[selectedVehicle].videos.filter(v => v.id !== videoId);
  };

  const convertShareLinkToEmbed = (shareLink: string): string => {
    // Convert Google Drive share link to embed format
    if (shareLink.includes('drive.google.com/file/d/')) {
      const fileId = shareLink.match(/\/file\/d\/([a-zA-Z0-9_-]+)/)?.[1];
      return fileId ? `https://drive.google.com/file/d/${fileId}/preview` : shareLink;
    }
    return shareLink;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-800">Google Drive Video Settings</h2>
        <Button variant="outline" onClick={onClose}>
          Close
        </Button>
      </div>

      {/* Vehicle Selection */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <FolderOpen className="text-blue-600" size={20} />
            <span>Vehicle Commercial Library</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <Label htmlFor="vehicle-select">Select Vehicle Model</Label>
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

            <div className="bg-blue-50 p-4 rounded-lg">
              <div className="flex items-center space-x-2 mb-2">
                <ExternalLink size={16} className="text-blue-600" />
                <span className="font-medium text-blue-800">Google Drive Folder</span>
              </div>
              <p className="text-sm text-blue-700 font-mono break-all">
                {currentFolder.folderLink}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Current Videos */}
      <Card>
        <CardHeader>
          <CardTitle>
            Current Videos ({currentFolder.videos.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {currentFolder.videos.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <Play size={48} className="mx-auto mb-4 opacity-50" />
              <p>No videos added yet for {selectedVehicle.toUpperCase()}</p>
              <p className="text-sm">Add Google Drive video links below</p>
            </div>
          ) : (
            <div className="space-y-3">
              {currentFolder.videos.map((video, index) => (
                <div key={video.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex-1">
                    <div className="font-medium text-gray-800">{video.name}</div>
                    <div className="text-sm text-gray-500 break-all">{video.webViewLink}</div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Badge variant="outline">
                      #{index + 1}
                    </Badge>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => removeVideo(video.id)}
                      className="text-red-600 hover:text-red-800"
                    >
                      <Trash2 size={16} />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Add New Video */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Plus className="text-green-600" size={20} />
            <span>Add New Commercial Video</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <Label htmlFor="video-name">Video Name</Label>
              <Input
                id="video-name"
                placeholder="e.g., Alcazar Launch Commercial"
                value={newVideoName}
                onChange={(e) => setNewVideoName(e.target.value)}
              />
            </div>
            
            <div>
              <Label htmlFor="video-url">Google Drive Video URL</Label>
              <Input
                id="video-url"
                placeholder="https://drive.google.com/file/d/..."
                value={newVideoUrl}
                onChange={(e) => setNewVideoUrl(e.target.value)}
              />
              <div className="mt-2 text-sm text-gray-600">
                <p>How to get the URL:</p>
                <ol className="list-decimal list-inside space-y-1 mt-1">
                  <li>Right-click the video file in Google Drive</li>
                  <li>Select "Get link" or "Share"</li>
                  <li>Set permission to "Anyone with the link can view"</li>
                  <li>Copy and paste the link here</li>
                </ol>
              </div>
            </div>

            <Button 
              onClick={addVideo}
              disabled={!newVideoName.trim() || !newVideoUrl.trim()}
              className="w-full"
            >
              <Plus size={16} className="mr-2" />
              Add Video to {selectedVehicle.toUpperCase()} Library
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Instructions */}
      <Card className="border-blue-200 bg-blue-50">
        <CardContent className="pt-6">
          <div className="text-sm text-blue-800 space-y-2">
            <h4 className="font-semibold">💡 Setup Instructions:</h4>
            <ul className="list-disc list-inside space-y-1">
              <li>Add video URLs for each vehicle model</li>
              <li>Videos will play in the order they're added</li>
              <li>System automatically loops through all videos</li>
              <li>Videos start playing when admin selects a vehicle</li>
              <li>Each vehicle model can have multiple commercials</li>
            </ul>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}