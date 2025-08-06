import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { useVideoUrls } from '@/hooks/use-video-urls';
import { firebaseService } from '@/lib/firebase';
import { Trash2, Plus, Save, RotateCcw } from 'lucide-react';

const carModels = [
  { id: 'alcazar', name: 'Alcazar' },
  { id: 'creta', name: 'Creta' },
  { id: 'i20', name: 'i20' },
  { id: 'verna', name: 'Verna' },
  { id: 'venue', name: 'Venue' },
  { id: 'exter', name: 'Exter' },
  { id: 'grand-i10', name: 'Grand i10' }
];

export default function FirebaseVideoManager() {
  const { videoUrls, isLoading, updateVideoUrls } = useVideoUrls();
  const [editedUrls, setEditedUrls] = useState<any>({});
  const [isSaving, setIsSaving] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    if (!isLoading && videoUrls) {
      setEditedUrls(JSON.parse(JSON.stringify(videoUrls)));
    }
  }, [videoUrls, isLoading]);

  const addVideoUrl = (carModel: string, type: 'videoUrls' | 'welcomeVideoUrls') => {
    setEditedUrls((prev: any) => ({
      ...prev,
      [carModel]: {
        ...prev[carModel],
        [type]: [...(prev[carModel]?.[type] || []), '']
      }
    }));
  };

  const removeVideoUrl = (carModel: string, type: 'videoUrls' | 'welcomeVideoUrls', index: number) => {
    setEditedUrls((prev: any) => ({
      ...prev,
      [carModel]: {
        ...prev[carModel],
        [type]: prev[carModel]?.[type]?.filter((_: any, i: number) => i !== index) || []
      }
    }));
  };

  const updateVideoUrl = (carModel: string, type: 'videoUrls' | 'welcomeVideoUrls', index: number, value: string) => {
    setEditedUrls((prev: any) => ({
      ...prev,
      [carModel]: {
        ...prev[carModel],
        [type]: prev[carModel]?.[type]?.map((url: string, i: number) => i === index ? value : url) || []
      }
    }));
  };

  const saveUrls = async () => {
    try {
      setIsSaving(true);
      await updateVideoUrls(editedUrls);
      toast({
        title: "Success",
        description: "Video URLs saved to Firebase successfully!",
        variant: "default",
      });
    } catch (error) {
      console.error('Error saving video URLs:', error);
      toast({
        title: "Error",
        description: "Failed to save video URLs. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const resetUrls = () => {
    setEditedUrls(JSON.parse(JSON.stringify(videoUrls)));
    toast({
      title: "Reset",
      description: "Changes reset to last saved state.",
      variant: "default",
    });
  };

  const initializeFirebaseUrls = async () => {
    try {
      setIsSaving(true);
      console.log('🔄 Manual Firebase initialization triggered...');
      await firebaseService.initializeVideoUrls();
      console.log('✅ Manual Firebase initialization completed');
      toast({
        title: "Initialized", 
        description: "Video URLs initialized in Firebase with production video IDs converted to full Bunny Stream URLs.",
        variant: "default",
      });
    } catch (error) {
      console.error('❌ Error initializing video URLs:', error);
      toast({
        title: "Error",
        description: "Failed to initialize video URLs. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Firebase Video URL Manager</CardTitle>
          <CardDescription>Loading video URLs from Firebase...</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <Card className="w-full max-w-4xl">
      <CardHeader>
        <CardTitle>Firebase Video URL Manager</CardTitle>
        <CardDescription>
          <div className="space-y-2">
            <p>Manage video URLs stored directly in Firebase. Changes are saved in real-time and automatically sync to all display screens.</p>
            <div className="text-sm text-muted-foreground bg-blue-50 p-3 rounded">
              <p><strong>How to add videos:</strong></p>
              <p>• Enter just the video ID: <code>97724309-1752-4964-bfc5-d9b0ccfe9e1c</code></p>
              <p>• Or enter the full URL: <code>https://vz-9cb80b94-50a.b-cdn.net/video-id/playlist.m3u8</code></p>
              <p><strong>Working video IDs:</strong> 97724309-1752-4964-bfc5-d9b0ccfe9e1c, e88d4833-d4ff-45c9-9dea-9ecc969b07ef</p>
            </div>
          </div>
        </CardDescription>
        <div className="flex gap-2">
          <Button onClick={saveUrls} disabled={isSaving} className="flex items-center gap-2">
            <Save className="h-4 w-4" />
            {isSaving ? 'Saving...' : 'Save to Firebase'}
          </Button>
          <Button variant="outline" onClick={resetUrls} disabled={isSaving} className="flex items-center gap-2">
            <RotateCcw className="h-4 w-4" />
            Reset Changes
          </Button>
          <Button variant="secondary" onClick={initializeFirebaseUrls} disabled={isSaving} className="flex items-center gap-2">
            Reset to Server Config
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {carModels.map((car) => (
          <div key={car.id} className="border rounded-lg p-4 space-y-4">
            <h3 className="text-lg font-semibold">{car.name}</h3>
            
            {/* Commercial Videos */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label className="text-sm font-medium">Commercial Video URLs</Label>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => addVideoUrl(car.id, 'videoUrls')}
                  className="flex items-center gap-1"
                >
                  <Plus className="h-3 w-3" />
                  Add URL
                </Button>
              </div>
              {(editedUrls[car.id]?.videoUrls || []).map((url: string, index: number) => (
                <div key={index} className="flex gap-2">
                  <Input
                    value={url}
                    onChange={(e) => updateVideoUrl(car.id, 'videoUrls', index, e.target.value)}
                    placeholder="Video ID (e.g. 97724309-1752-4964-bfc5-d9b0ccfe9e1c) or full URL"
                    className="flex-1"
                  />
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() => removeVideoUrl(car.id, 'videoUrls', index)}
                    className="flex items-center gap-1"
                  >
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </div>
              ))}
            </div>

            {/* Welcome Videos */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label className="text-sm font-medium">Welcome Video URLs</Label>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => addVideoUrl(car.id, 'welcomeVideoUrls')}
                  className="flex items-center gap-1"
                >
                  <Plus className="h-3 w-3" />
                  Add URL
                </Button>
              </div>
              {(editedUrls[car.id]?.welcomeVideoUrls || []).map((url: string, index: number) => (
                <div key={index} className="flex gap-2">
                  <Input
                    value={url}
                    onChange={(e) => updateVideoUrl(car.id, 'welcomeVideoUrls', index, e.target.value)}
                    placeholder="Video ID (e.g. e88d4833-d4ff-45c9-9dea-9ecc969b07ef) or full URL"
                    className="flex-1"
                  />
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() => removeVideoUrl(car.id, 'welcomeVideoUrls', index)}
                    className="flex items-center gap-1"
                  >
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </div>
              ))}
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}