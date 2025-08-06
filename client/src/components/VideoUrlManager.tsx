import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Settings, Save, Plus, Minus, X } from 'lucide-react';
import { bunnyVideoConfigs } from '@/lib/bunny-stream';

interface VideoUrlManagerProps {
  onClose: () => void;
}

export default function VideoUrlManager({ onClose }: VideoUrlManagerProps) {
  const { toast } = useToast();
  const [configs, setConfigs] = useState(bunnyVideoConfigs);
  const [isLoading, setIsLoading] = useState(false);

  const handleIdChange = (carModel: string, index: number, newId: string) => {
    setConfigs(prev => ({
      ...prev,
      [carModel]: {
        ...prev[carModel as keyof typeof prev],
        videoIds: prev[carModel as keyof typeof prev].videoIds.map((id, i) => 
          i === index ? newId : id
        )
      }
    }));
  };

  const handleWelcomeIdChange = (carModel: string, index: number, newId: string) => {
    setConfigs(prev => ({
      ...prev,
      [carModel]: {
        ...prev[carModel as keyof typeof prev],
        welcomeVideoIds: prev[carModel as keyof typeof prev].welcomeVideoIds.map((id, i) => 
          i === index ? newId : id
        )
      }
    }));
  };

  const addWelcomeVideoId = (carModel: string) => {
    setConfigs(prev => ({
      ...prev,
      [carModel]: {
        ...prev[carModel as keyof typeof prev],
        welcomeVideoIds: [...prev[carModel as keyof typeof prev].welcomeVideoIds, '']
      }
    }));
  };

  const removeWelcomeVideoId = (carModel: string, index: number) => {
    setConfigs(prev => ({
      ...prev,
      [carModel]: {
        ...prev[carModel as keyof typeof prev],
        welcomeVideoIds: prev[carModel as keyof typeof prev].welcomeVideoIds.filter((_, i) => i !== index)
      }
    }));
  };

  const addVideoId = (carModel: string) => {
    setConfigs(prev => ({
      ...prev,
      [carModel]: {
        ...prev[carModel as keyof typeof prev],
        videoIds: [...prev[carModel as keyof typeof prev].videoIds, '']
      }
    }));
  };

  const removeVideoId = (carModel: string, index: number) => {
    setConfigs(prev => ({
      ...prev,
      [carModel]: {
        ...prev[carModel as keyof typeof prev],
        videoIds: prev[carModel as keyof typeof prev].videoIds.filter((_, i) => i !== index)
      }
    }));
  };

  const handleSave = async () => {
    setIsLoading(true);
    try {
      console.log('💾 Saving video configurations...', configs);
      
      const response = await fetch('/api/video-configs', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ configs }),
      });

      if (!response.ok) {
        throw new Error('Failed to save configurations');
      }

      toast({
        title: "URLs Updated",
        description: "Video URLs have been updated successfully.",
      });
      onClose();
    } catch (error) {
      console.error('Save error:', error);
      toast({
        title: "Update Failed",
        description: "Failed to update video URLs. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-hidden">
        <div className="p-6 border-b flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Settings className="text-blue-600" size={24} />
            <h2 className="text-xl font-semibold">Video URL Manager</h2>
          </div>
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
        </div>
        
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-200px)]">
          <div className="grid gap-6">
            {Object.entries(configs).map(([carModel, config]) => (
              <Card key={carModel}>
                <CardHeader>
                  <CardTitle className="capitalize flex items-center gap-2">
                    <span>{carModel.replace('-', ' ')}</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Welcome Video IDs */}
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <Label className="text-sm font-medium text-gray-700">
                        Welcome Video IDs
                      </Label>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => addWelcomeVideoId(carModel)}
                      >
                        <Plus size={14} className="mr-1" />
                        Add ID
                      </Button>
                    </div>
                    
                    <div className="space-y-2">
                      {config.welcomeVideoIds.map((id, index) => (
                        <div key={index} className="flex gap-2">
                          <Input
                            value={id}
                            onChange={(e) => handleWelcomeIdChange(carModel, index, e.target.value)}
                            placeholder="97724309-1752-4964-bfc5-d9b0ccfe9e1c"
                            className="flex-1"
                          />
                          {config.welcomeVideoIds.length > 1 && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => removeWelcomeVideoId(carModel, index)}
                            >
                              <Minus size={14} />
                            </Button>
                          )}
                        </div>
                      ))}
                    </div>
                    <p className="text-xs text-gray-500 mt-1">
                      Enter Bunny Stream video IDs - URLs are generated automatically
                    </p>
                  </div>

                  {/* Commercial Video IDs */}
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <Label className="text-sm font-medium text-gray-700">
                        Commercial Video IDs
                      </Label>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => addVideoId(carModel)}
                      >
                        <Plus size={14} className="mr-1" />
                        Add ID
                      </Button>
                    </div>
                    
                    <div className="space-y-2">
                      {config.videoIds.map((id, index) => (
                        <div key={index} className="flex gap-2">
                          <Input
                            value={id}
                            onChange={(e) => handleIdChange(carModel, index, e.target.value)}
                            placeholder="97724309-1752-4964-bfc5-d9b0ccfe9e1c"
                            className="flex-1"
                          />
                          {config.videoIds.length > 1 && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => removeVideoId(carModel, index)}
                            >
                              <Minus size={14} />
                            </Button>
                          )}
                        </div>
                      ))}
                    </div>
                    <p className="text-xs text-gray-500 mt-1">
                      Enter Bunny Stream video IDs - URLs are generated automatically
                    </p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
        
        <div className="p-6 border-t flex items-center justify-between bg-gray-50">
          <p className="text-sm text-gray-600">
            Changes will be saved immediately and applied to the display system.
          </p>
          <div className="flex gap-3">
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button onClick={handleSave} disabled={isLoading}>
              <Save size={16} className="mr-2" />
              {isLoading ? 'Saving...' : 'Save URLs'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}