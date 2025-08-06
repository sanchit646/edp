import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useVideoUrls } from '@/hooks/use-video-urls';

export default function BunnyVideoDebugger() {
  const [testingVideo, setTestingVideo] = useState<string>('');
  const [videoStatus, setVideoStatus] = useState<'idle' | 'loading' | 'playing' | 'error'>('idle');
  const { videoUrls, isLoading: videoUrlsLoading } = useVideoUrls();

  // Get all videos from all car models
  const allVideos = !videoUrlsLoading ? 
    Object.values(videoUrls).flatMap(config => [...(config.videoUrls || []), ...(config.welcomeVideoUrls || [])]).filter(url => url.trim() !== '') :
    [];
  
  const testVideo = (videoUrl: string) => {
    console.log(`🧪 Testing video: ${videoUrl}`);
    setTestingVideo(videoUrl);
    setVideoStatus('loading');
  };

  const handleVideoLoad = () => {
    console.log('✅ Video loaded successfully');
    setVideoStatus('playing');
  };

  const handleVideoError = (error: any) => {
    console.error('❌ Video failed to load:', error);
    setVideoStatus('error');
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>Bunny Stream Video Debugger</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Video Summary */}
        <div className="bg-blue-50 p-3 rounded">
          <div className="font-medium mb-2">Video Configuration Summary:</div>
          <div className="text-sm space-y-1">
            <div>Total videos available: {allVideos.length}</div>
            {Object.entries(videoUrls).map(([model, config]) => (
              <div key={model}>
                {model}: {(config.videoUrls || []).length} video{(config.videoUrls || []).length !== 1 ? 's' : ''}
              </div>
            ))}
          </div>
        </div>

        {/* Quick Test Buttons */}
        <div className="space-y-2">
          <div className="font-medium">Quick Tests:</div>
          <div className="flex flex-wrap gap-2">
            <Button 
              size="sm" 
              onClick={() => testVideo('https://vz-06499794-c1e.b-cdn.net/11042e75-eadf-4be2-8a71-561ae3614430/play_720p.mp4')}
            >
              Test Exter Video 1
            </Button>
            <Button 
              size="sm" 
              onClick={() => testVideo('https://vz-06499794-c1e.b-cdn.net/1f0726f3-eb2b-4968-85b3-055b112c9b51/play_720p.mp4')}
            >
              Test Exter Video 2
            </Button>
            <Button 
              size="sm" 
              onClick={() => testVideo('https://vz-06499794-c1e.b-cdn.net/142ce181-e42e-4500-b094-086cb0c962d6/play_720p.mp4')}
            >
              Test Creta Video 1
            </Button>
          </div>
        </div>

        {/* Video Tester */}
        {testingVideo && (
          <div className="space-y-2">
            <div className="font-medium">Testing Video:</div>
            <div className="bg-gray-100 p-2 rounded text-sm font-mono break-all">
              {testingVideo}
            </div>
            <div className="flex items-center space-x-2">
              <div className="text-sm">Status:</div>
              <div className={`text-sm font-medium ${
                videoStatus === 'loading' ? 'text-yellow-600' :
                videoStatus === 'playing' ? 'text-green-600' :
                videoStatus === 'error' ? 'text-red-600' : 'text-gray-600'
              }`}>
                {videoStatus.toUpperCase()}
              </div>
            </div>
            
            <div className="bg-black rounded overflow-hidden">
              <video
                key={testingVideo}
                className="w-full h-48 object-cover"
                src={testingVideo}
                controls
                autoPlay
                muted
                onLoadStart={() => {
                  console.log('🎬 Video loadstart');
                  setVideoStatus('loading');
                }}
                onCanPlay={() => {
                  console.log('🎬 Video canplay');
                  handleVideoLoad();
                }}
                onPlay={() => {
                  console.log('🎬 Video playing');
                  setVideoStatus('playing');
                }}
                onError={(e) => {
                  console.error('🎬 Video error:', e);
                  handleVideoError(e);
                }}
              >
                Your browser does not support video playback.
              </video>
            </div>
          </div>
        )}

        {/* All Videos List */}
        <div className="space-y-2">
          <div className="font-medium">All Available Videos ({allVideos.length}):</div>
          <div className="max-h-40 overflow-y-auto space-y-1">
            {allVideos.map((videoUrl, index) => (
              <div key={index} className="flex items-center justify-between p-2 border rounded text-sm">
                <div className="flex-1 truncate mr-2 font-mono text-xs">
                  {videoUrl}
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => testVideo(videoUrl)}
                >
                  Test
                </Button>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}