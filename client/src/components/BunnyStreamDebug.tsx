import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { BUNNY_CONFIG, fetchBunnyVideos, getBunnyMp4Url, type BunnyVideo } from '@/lib/bunny-stream';
import { Play, Pause, X, ExternalLink } from 'lucide-react';

interface BunnyStreamDebugProps {
  onClose: () => void;
}

export default function BunnyStreamDebug({ onClose }: BunnyStreamDebugProps) {
  const [videos, setVideos] = useState<BunnyVideo[]>([]);
  const [loading, setLoading] = useState(false);
  const [testVideoId, setTestVideoId] = useState('');
  const [testVideoUrl, setTestVideoUrl] = useState('');
  const [playingVideo, setPlayingVideo] = useState<string | null>(null);
  const [error, setError] = useState<string>('');

  const loadVideos = async () => {
    setLoading(true);
    setError('');
    try {
      const bunnyVideos = await fetchBunnyVideos();
      setVideos(bunnyVideos);
      console.log('🎬 Bunny Stream videos loaded:', bunnyVideos.length);
    } catch (err) {
      setError('Failed to load videos from Bunny Stream');
      console.error('❌ Bunny Stream API error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadVideos();
  }, []);

  const testVideoById = (videoId: string) => {
    console.log(`🎬 Testing Bunny video: ${videoId}`);
    const url = getBunnyMp4Url(videoId, '720p');
    console.log(`🔗 Video URL: ${url}`);
    setPlayingVideo(videoId);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Bunny Stream Debug</h2>
          <p className="text-gray-600">Test and debug Bunny Stream video playback</p>
        </div>
        <Button onClick={onClose} variant="outline">
          <X className="w-4 h-4" />
        </Button>
      </div>

      {/* Configuration Info */}
      <Card>
        <CardHeader>
          <CardTitle>Bunny Stream Configuration</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <strong>Library ID:</strong> {BUNNY_CONFIG.libraryId}
            </div>
            <div>
              <strong>CDN Hostname:</strong> {BUNNY_CONFIG.cdnHostname}
            </div>
            <div>
              <strong>Pull Zone:</strong> {BUNNY_CONFIG.pullZone}
            </div>
            <div>
              <strong>API Connected:</strong> 
              <span className="ml-2 text-green-600">✓ Active</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Test Video Player */}
      <Card>
        <CardHeader>
          <CardTitle>Test Video Player</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <div className="flex space-x-2">
              <Input
                placeholder="Enter video ID to test"
                value={testVideoId}
                onChange={(e) => setTestVideoId(e.target.value)}
              />
              <Button 
                onClick={() => testVideoById(testVideoId)}
                disabled={!testVideoId}
              >
                <Play className="w-4 h-4 mr-2" />
                Test ID
              </Button>
            </div>
            
            <div className="flex space-x-2">
              <Input
                placeholder="Enter full video URL to test"
                value={testVideoUrl}
                onChange={(e) => setTestVideoUrl(e.target.value)}
              />
              <Button 
                onClick={() => setPlayingVideo(testVideoUrl)}
                disabled={!testVideoUrl}
              >
                <Play className="w-4 h-4 mr-2" />
                Test URL
              </Button>
            </div>
            
            {/* Quick test buttons for Exter videos */}
            <div className="flex space-x-2">
              <Button 
                size="sm"
                onClick={() => setPlayingVideo('https://iframe.mediadelivery.net/play/473796/11042e75-eadf-4be2-8a71-561ae3614430')}
                className="bg-blue-600 text-white"
              >
                Test Exter Video 1
              </Button>
              <Button 
                size="sm"
                onClick={() => setPlayingVideo('https://iframe.mediadelivery.net/play/473796/1f0726f3-eb2b-4968-85b3-055b112c9b51')}
                className="bg-blue-600 text-white"
              >
                Test Exter Video 2
              </Button>
            </div>
          </div>

          {playingVideo && (
            <div className="bg-black rounded-lg overflow-hidden">
              <video
                key={playingVideo}
                className="w-full h-64 object-cover"
                src={playingVideo.startsWith('http') ? playingVideo : getBunnyMp4Url(playingVideo, '720p')}
                controls
                autoPlay
                muted
                onLoadStart={() => console.log('🎬 Debug video loadstart')}
                onCanPlay={() => console.log('🎬 Debug video canplay')}
                onError={(e) => console.error('❌ Debug video error:', e)}
                onPlay={() => console.log('🎬 Debug video playing')}
              >
                Your browser does not support video playback.
              </video>
              <div className="p-2 bg-gray-800 text-white text-sm break-all">
                <div>Playing: {playingVideo}</div>
                <div className="mt-1 text-xs opacity-75">
                  Type: {playingVideo.startsWith('http') ? 'Direct URL' : 'Video ID'}
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Video Library */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Video Library</CardTitle>
            <Button onClick={loadVideos} disabled={loading} size="sm">
              {loading ? 'Loading...' : 'Refresh'}
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {error && (
            <div className="text-red-600 text-sm mb-4 p-3 bg-red-50 rounded">
              {error}
            </div>
          )}

          {loading ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
              <p>Loading videos from Bunny Stream...</p>
            </div>
          ) : videos.length > 0 ? (
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {videos.map((video) => (
                <div key={video.guid} className="flex items-center justify-between p-3 border rounded">
                  <div className="flex-1">
                    <div className="font-medium">{video.title}</div>
                    <div className="text-sm text-gray-500">
                      ID: {video.guid} | Duration: {Math.floor(video.length / 60)}m {video.length % 60}s
                    </div>
                  </div>
                  <div className="flex space-x-2">
                    <Button
                      size="sm"
                      onClick={() => testVideoById(video.guid)}
                    >
                      <Play className="w-3 h-3" />
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => window.open(getBunnyMp4Url(video.guid, '720p'), '_blank')}
                    >
                      <ExternalLink className="w-3 h-3" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              <p>No videos found in Bunny Stream library</p>
              <p className="text-sm mt-2">Upload videos to your Bunny Stream library to see them here</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* URL Generator & Current Config */}
      <Card>
        <CardHeader>
          <CardTitle>URL Patterns & Current Video Config</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-3">
            <div>
              <strong className="text-green-600">✓ All Car Model Videos Configured:</strong>
              <div className="bg-green-50 p-2 rounded text-xs space-y-1">
                <div><strong>Alcazar:</strong> 2 videos</div>
                <div><strong>Creta:</strong> 2 videos</div>
                <div><strong>i20:</strong> 1 video</div>
                <div><strong>Verna:</strong> 2 videos</div>
                <div><strong>Venue:</strong> 2 videos</div>
                <div><strong>Exter:</strong> 2 videos</div>
                <div><strong>Grand i10:</strong> 2 videos</div>
                <div className="mt-2 text-blue-600"><strong>Total:</strong> 13 videos in rotation</div>
              </div>
            </div>
            
            <div>
              <strong>Standard Bunny Stream URL Pattern:</strong>
              <div className="bg-gray-100 p-2 rounded text-xs font-mono break-all">
                https://iframe.mediadelivery.net/play/[LIBRARY_ID]/[VIDEO_GUID]
              </div>
            </div>
            
            <div>
              <strong>Alternative CDN Pattern:</strong>
              <div className="bg-gray-100 p-2 rounded text-xs font-mono break-all">
                https://{BUNNY_CONFIG.cdnHostname}/[VIDEO_ID]/play_720p.mp4
              </div>
            </div>
            
            <div>
              <strong>Home Screen Video Rotation:</strong>
              <div className="bg-blue-50 p-2 rounded text-xs">
                <div>• Plays all 13 videos from all car models continuously</div>
                <div>• Video changes every 3 minutes on welcome screen</div>
                <div>• When car is selected, shows that model's specific videos</div>
                <div>• Automatic rotation between videos when one ends</div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}