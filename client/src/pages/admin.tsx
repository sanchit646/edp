import { useState, useEffect } from 'react';
import { useCurrentDisplay, useDisplayHistory } from '@/hooks/use-firebase';
import { useAutoCleanup, useManualCleanup } from '@/hooks/use-cleanup';
import AdminForm from '@/components/AdminForm';
import AdminLogin from '@/components/AdminLogin';
import BranchSelector from '@/components/BranchSelector';
import VideoUrlManager from '@/components/VideoUrlManager';
import FirebaseVideoManager from '@/components/FirebaseVideoManager';
import CloudinarySettings from '@/components/CloudinarySettings';
import CloudinaryTest from '@/components/CloudinaryTest';
import CloudinaryUrlTest from '@/components/CloudinaryUrlTest';
import DirectVideoTest from '@/components/DirectVideoTest';
import SimpleVideoPlayer from '@/components/SimpleVideoPlayer';
import VideoDebugger from '@/components/VideoDebugger';
import BunnyStreamDebug from '@/components/BunnyStreamDebug';
import BunnyVideoDebugger from '@/components/BunnyVideoDebugger';
import { useBranch } from '@/hooks/use-branch';
import { useAuth } from '@/hooks/use-auth';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { InsertDisplayEntry, carModelConfigs, BRANCH_CONFIGS } from '@shared/schema';
import { 
  ArrowLeft, 
  Monitor, 
  Users, 
  Car, 
  BarChart3, 
  Power, 
  Pause, 
  Clock,
  Video,
  Eye,
  TrendingUp,
  Activity,
  LogOut,
  Settings,
  Cloud,
  Trash2,
  Calendar,
  X
} from 'lucide-react';
import { Link } from 'wouter';

export default function AdminPage() {
  const { user, isAuthenticated, logout, login } = useAuth();
  const [showVideoSettings, setShowVideoSettings] = useState(false);
  const [showDebugPanel, setShowDebugPanel] = useState(false);
  const { toast } = useToast();
  const { selectedBranch, setBranch } = useBranch();
  const { currentDisplay, updateDisplay, clearDisplay, isLoading: displayLoading } = useCurrentDisplay();
  const { history, isLoading: historyLoading } = useDisplayHistory();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { runCleanup } = useManualCleanup();
  const [isCleaningUp, setIsCleaningUp] = useState(false);
  const [showVideoManager, setShowVideoManager] = useState(false);

  // Check if user is super admin
  const isSuperAdmin = user?.role === 'super_admin';

  // Auto cleanup runs in background
  useAutoCleanup();

  // Set branch based on authenticated user - restrict to their branch only
  useEffect(() => {
    if (user && user.branchId) {
      setBranch(user.branchId);
    }
  }, [user, setBranch]);

  // Handle successful login
  const handleLogin = (userData: { username: string; branchId: string; role: string; displayName?: string }) => {
    console.log('🔐 Admin page handling login:', userData);
    
    const branchConfig = BRANCH_CONFIGS[userData.branchId];
    const userWithDisplay = {
      ...userData,
      displayName: userData.displayName || branchConfig?.displayName || userData.branchId
    };
    
    login(userWithDisplay);
  };

  const handleFormSubmit = async (data: InsertDisplayEntry) => {
    setIsSubmitting(true);
    try {
      await updateDisplay(data);
      toast({
        title: "Success",
        description: "Display updated successfully!",
      });
    } catch (error) {
      toast({
        title: "Error", 
        description: "Failed to update display. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetDisplay = async () => {
    try {
      await clearDisplay();
      toast({
        title: "Display Reset",
        description: "Display has been cleared successfully.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to reset display. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleManualCleanup = async () => {
    if (!user?.branchId) return;
    
    setIsCleaningUp(true);
    try {
      await runCleanup(user.branchId);
      const branchName = BRANCH_CONFIGS[user.branchId]?.displayName || user.branchId;
      toast({
        title: "Cleanup Complete",
        description: `Old customer data (3+ days) has been removed from ${branchName}.`,
      });
    } catch (error) {
      toast({
        title: "Cleanup Failed",
        description: "Failed to clean up old data. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsCleaningUp(false);
    }
  };

  // Analytics calculations
  const todayEntries = history.filter(entry => {
    if (!entry.createdAt) return false;
    const entryDate = new Date(entry.createdAt).toDateString();
    const today = new Date().toDateString();
    return entryDate === today;
  });

  const popularModel = history.length > 0 
    ? history.reduce((acc, entry) => {
        acc[entry.carModel] = (acc[entry.carModel] || 0) + 1;
        return acc;
      }, {} as Record<string, number>)
    : {};

  const mostPopular = Object.entries(popularModel).sort(([,a], [,b]) => b - a)[0];

  // Show login screen if not authenticated
  if (!isAuthenticated) {
    return <AdminLogin onLogin={handleLogin} />;
  }

  return (
    <div className="min-h-screen bg-hyundai-silver">
      {/* Admin Header */}
      <div className="bg-hyundai-blue text-white p-6">
        <div className="flex items-center justify-between max-w-7xl mx-auto">
          <div>
            <h1 className="text-2xl font-bold">Admin Control Panel</h1>
            <p className="text-hyundai-light">
              {BRANCH_CONFIGS[user?.branchId || '']?.displayName || 'Dev Bhoomi Hyundai'} - {user?.username}
            </p>
          </div>
          <div className="flex items-center space-x-3">
            <Button 
              variant="outline" 
              onClick={() => setShowVideoSettings(true)}
              className="bg-white text-hyundai-blue hover:bg-gray-100"
            >
              <Video className="mr-2" size={16} />
              Bunny Stream Settings
            </Button>
            <Button 
              variant="outline" 
              onClick={() => setShowVideoSettings(true)}
              className="bg-green-50 text-green-600 hover:bg-green-100 border-green-200"
            >
              <Cloud className="mr-2" size={16} />
              Test Connection
            </Button>
            <Button 
              variant="outline" 
              onClick={() => setShowDebugPanel(true)}
              className="bg-red-50 text-red-600 hover:bg-red-100 border-red-200"
            >
              <Settings className="mr-2" size={16} />
              Bunny Stream Debug
            </Button>
            <Button 
              variant="outline" 
              onClick={logout}
              className="bg-white text-hyundai-blue hover:bg-gray-100"
            >
              <LogOut className="mr-2" size={16} />
              Logout
            </Button>
            <Link href="/">
              <Button variant="outline" className="bg-white text-hyundai-blue hover:bg-gray-100">
                <ArrowLeft className="mr-2" size={16} />
                Back to Display
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Branch Info (Read-only for admin users) */}
      <div className="bg-white border-b p-4">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center space-x-3">
            <div className="bg-hyundai-blue text-white px-3 py-1 rounded font-medium text-sm">
              Your Branch: {BRANCH_CONFIGS[user?.branchId || '']?.displayName || 'Unknown'}
            </div>
            <Badge variant="secondary" className="text-xs">
              Access restricted to your branch only
            </Badge>
            <div className="ml-auto flex items-center gap-3">
              <Button 
                variant="outline" 
                size="sm"
                onClick={handleManualCleanup}
                disabled={isCleaningUp}
                className="text-red-600 border-red-200 hover:bg-red-50"
              >
                {isCleaningUp ? (
                  <>
                    <div className="w-3 h-3 border border-red-600 border-t-transparent rounded-full animate-spin mr-2" />
                    Cleaning...
                  </>
                ) : (
                  <>
                    <Trash2 className="mr-2" size={14} />
                    Clean Old Data - {BRANCH_CONFIGS[user?.branchId || '']?.displayName || 'This Branch'}
                  </>
                )}
              </Button>

              {isSuperAdmin && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowVideoManager(true)}
                  className="text-blue-600 border-blue-200 hover:bg-blue-50"
                >
                  <Settings className="mr-2" size={14} />
                  Manage Video URLs
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="p-6 max-w-7xl mx-auto">
        {/* Premium Platinum Club Badge for Admin */}
        <div className="flex justify-center mb-8">
          <div className="bg-gradient-to-br from-slate-800 via-slate-900 to-black text-white px-10 py-6 rounded-3xl shadow-2xl border border-slate-700">
            <div className="text-center space-y-4">
              <div className="mx-auto w-14 h-14 bg-gradient-to-br from-gray-200 via-gray-100 to-white rounded-full flex items-center justify-center shadow-lg">
                <div className="w-7 h-7 bg-gradient-to-br from-gray-400 to-gray-600 rounded-full"></div>
              </div>
              <div className="space-y-2">
                <div className="text-gray-300 text-lg font-medium tracking-wider">MEMBER OF HYUNDAI'S</div>
                <div className="text-white text-2xl font-bold tracking-widest">PRESTIGIOUS PLATINUM CLUB</div>
              </div>
              <div className="mx-auto w-32 h-px bg-gradient-to-r from-transparent via-gray-400 to-transparent"></div>
            </div>
          </div>
        </div>

        {/* Data Privacy Notice */}
        <div className="mb-6">
          <Card className="border-blue-200 bg-blue-50">
            <CardContent className="p-4">
              <div className="flex items-start space-x-3">
                <Calendar className="text-blue-600 mt-0.5" size={16} />
                <div className="text-sm">
                  <p className="text-blue-800 font-medium">Automatic Data Cleanup</p>
                  <p className="text-blue-700 mt-1">
                    Customer delivery information is automatically deleted after 3 days for privacy protection. 
                    System runs cleanup daily at midnight. Manual cleanup only affects your branch.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
        
        {/* Analytics Dashboard */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center space-x-2">
                <Eye className="text-hyundai-blue" size={20} />
                <div>
                  <div className="text-2xl font-bold text-hyundai-blue">
                    {todayEntries.length}
                  </div>
                  <div className="text-sm text-gray-600">Displays Today</div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center space-x-2">
                <TrendingUp className="text-green-600" size={20} />
                <div>
                  <div className="text-2xl font-bold text-green-600">
                    {mostPopular ? carModelConfigs[mostPopular[0] as keyof typeof carModelConfigs]?.displayName.split(' ')[1] || 'N/A' : 'N/A'}
                  </div>
                  <div className="text-sm text-gray-600">Most Popular</div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center space-x-2">
                <Clock className="text-yellow-600" size={20} />
                <div>
                  <div className="text-2xl font-bold text-yellow-600">
                    {currentDisplay ? '4:32' : '0:00'}
                  </div>
                  <div className="text-sm text-gray-600">Avg. Duration</div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center space-x-2">
                <Activity className="text-purple-600" size={20} />
                <div>
                  <div className="text-2xl font-bold text-purple-600">
                    {currentDisplay ? '1' : '0'}
                  </div>
                  <div className="text-sm text-gray-600">Active Display</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          {/* Current Display Status */}
          <Card className="xl:col-span-1">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Monitor className="text-hyundai-blue" size={24} />
                <span>Current Display</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {displayLoading ? (
                <div className="animate-pulse space-y-2">
                  <div className="h-4 bg-gray-200 rounded"></div>
                  <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                </div>
              ) : currentDisplay ? (
                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                  <div className="flex items-center space-x-2 mb-3">
                    <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                    <span className="font-medium text-green-800">Active Display</span>
                  </div>
                  <div className="space-y-2 text-sm">
                    <div>
                      <span className="text-gray-600">Customer:</span>{' '}
                      <span className="font-medium">{currentDisplay.customerName}</span>
                    </div>
                    <div>
                      <span className="text-gray-600">Car Model:</span>{' '}
                      <Badge variant="outline" className="text-hyundai-blue border-hyundai-blue">
                        {carModelConfigs[currentDisplay.carModel]?.displayName || currentDisplay.carModel}
                      </Badge>
                    </div>
                    <div>
                      <span className="text-gray-600">Last Updated:</span>{' '}
                      <span className="font-medium">
                        {currentDisplay.updatedAt 
                          ? new Date(currentDisplay.updatedAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})
                          : 'Just now'
                        }
                      </span>
                    </div>
                    {currentDisplay.accessories && currentDisplay.accessories.length > 0 && (
                      <div>
                        <span className="text-gray-600">Accessories:</span>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {currentDisplay.accessories.slice(0, 3).map((accessory, index) => (
                            <Badge key={index} variant="secondary" className="text-xs">
                              {accessory.replace('-', ' ')}
                            </Badge>
                          ))}
                          {currentDisplay.accessories.length > 3 && (
                            <Badge variant="secondary" className="text-xs">
                              +{currentDisplay.accessories.length - 3} more
                            </Badge>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center space-x-2 mb-2">
                    <div className="w-3 h-3 bg-gray-400 rounded-full"></div>
                    <span className="font-medium text-gray-600">No Active Display</span>
                  </div>
                  <p className="text-sm text-gray-500">
                    No customer is currently being displayed.
                  </p>
                </div>
              )}

              {/* Quick Actions */}
              <div className="grid grid-cols-2 gap-2">
                <Button 
                  variant="destructive"
                  size="sm"
                  onClick={handleResetDisplay}
                  disabled={!currentDisplay}
                >
                  <Power className="mr-2" size={14} />
                  Reset
                </Button>
                <Button 
                  variant="outline"
                  size="sm"
                  disabled={!currentDisplay}
                >
                  <Pause className="mr-2" size={14} />
                  Pause
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* New Entry Form */}
          <div className="xl:col-span-2">
            <AdminForm 
              onSubmit={handleFormSubmit}
              isLoading={isSubmitting}
            />
          </div>
        </div>

        {/* Display History */}
        <Card className="mt-6">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <BarChart3 className="text-hyundai-blue" size={24} />
              <span>Recent Display History</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {historyLoading ? (
              <div className="space-y-2">
                {[...Array(5)].map((_, i) => (
                  <div key={i} className="animate-pulse flex space-x-4 p-3">
                    <div className="h-4 bg-gray-200 rounded w-1/4"></div>
                    <div className="h-4 bg-gray-200 rounded w-1/4"></div>
                    <div className="h-4 bg-gray-200 rounded w-1/4"></div>
                    <div className="h-4 bg-gray-200 rounded w-1/4"></div>
                  </div>
                ))}
              </div>
            ) : history.length > 0 ? (
              <div className="space-y-2">
                {history.slice(0, 10).map((entry, index) => (
                  <div key={entry.id || index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-4">
                      <Users size={16} className="text-gray-400" />
                      <span className="font-medium">{entry.customerName}</span>
                      <Badge variant="outline">
                        {carModelConfigs[entry.carModel]?.displayName || entry.carModel}
                      </Badge>
                    </div>
                    <div className="text-sm text-gray-500">
                      {entry.createdAt 
                        ? new Date(entry.createdAt).toLocaleDateString()
                        : 'Unknown date'
                      }
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                <Users size={48} className="mx-auto mb-4 opacity-50" />
                <p>No display history available</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Video Settings Modal */}
      {showVideoSettings && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 space-y-6">
              <VideoDebugger />
              <SimpleVideoPlayer />
              <DirectVideoTest />
              <CloudinaryUrlTest />
              <CloudinarySettings onClose={() => setShowVideoSettings(false)} />
            </div>
          </div>
        </div>
      )}

      {showDebugPanel && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-6xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 space-y-6">
              <BunnyVideoDebugger />
              <BunnyStreamDebug onClose={() => setShowDebugPanel(false)} />
            </div>
          </div>
        </div>
      )}

      {/* Firebase Video URL Manager Modal */}
      {showVideoManager && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-6xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold">Firebase Video URL Manager</h2>
                <Button
                  variant="outline"
                  onClick={() => setShowVideoManager(false)}
                  className="text-gray-600 hover:text-gray-900"
                >
                  <X className="h-4 w-4 mr-2" />
                  Close
                </Button>
              </div>
              <FirebaseVideoManager />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
