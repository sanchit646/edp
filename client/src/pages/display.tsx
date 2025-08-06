import { useEffect, useState } from 'react';
import { useCurrentDisplay } from '@/hooks/use-firebase';
import BunnyWelcomePlayer from '@/components/BunnyWelcomePlayer';
import WelcomeMessage from '@/components/WelcomeMessage';
import { useBranch } from '@/hooks/use-branch';
import { useAuth } from '@/hooks/use-auth';
import AdminLogin from '@/components/AdminLogin';
import { BRANCH_CONFIGS } from '@shared/schema';
import { Settings, Clock, LogOut } from 'lucide-react';
import { Link } from 'wouter';
import { Button } from '@/components/ui/button';

export default function DisplayPage() {
  const { user, isAuthenticated, logout, login } = useAuth();
  const { currentDisplay, isLoading } = useCurrentDisplay();
  const { selectedBranch, selectedBranchId, setBranch } = useBranch();
  const [currentTime, setCurrentTime] = useState(new Date());


  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // Set branch based on authenticated user
  useEffect(() => {
    if (user && user.branchId !== selectedBranchId) {
      setBranch(user.branchId);
    }
  }, [user, selectedBranchId, setBranch]);

  // Handle successful login
  const handleLogin = (userData: { username: string; branchId: string; role: string; displayName?: string }) => {
    console.log('🔐 Display page handling login:', userData);
    
    const branchConfig = BRANCH_CONFIGS[userData.branchId];
    const userWithDisplay = {
      ...userData,
      displayName: userData.displayName || branchConfig?.displayName || userData.branchId
    };
    
    console.log('🔐 Calling login with:', userWithDisplay);
    login(userWithDisplay);
  };

  // Display page requires authentication for proper branch isolation and video functionality
  const showLoginPrompt = !isAuthenticated;



  if (isLoading) {
    return (
      <div className="h-screen w-full flex items-center justify-center bg-hyundai-light">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-hyundai-blue mx-auto mb-4"></div>
          <p className="text-hyundai-blue font-medium">Loading display...</p>
        </div>
      </div>
    );
  }

  // Show login screen if not authenticated
  if (showLoginPrompt) {
    return (
      <div className="h-screen w-full flex items-center justify-center bg-gradient-to-br from-hyundai-light to-white">
        <div className="max-w-md w-full mx-4">
          <div className="text-center mb-8">
            <div className="bg-hyundai-blue text-white px-6 py-3 rounded-lg inline-block mb-4">
              <span className="font-bold text-xl">HYUNDAI</span>
            </div>
            <h1 className="text-2xl font-bold text-hyundai-blue mb-2">Display System</h1>
            <p className="text-gray-600">Staff login required to access display</p>
          </div>
          
          <AdminLogin onLogin={handleLogin} />
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen w-full relative overflow-hidden">
      {/* Admin Panel Toggle - Only show if authenticated */}
      {isAuthenticated && (
        <div className="fixed top-12 right-4 z-50">
          <Link href="/admin">
            <button className="bg-hyundai-blue/90 text-white px-3 py-1 rounded shadow-lg hover:bg-blue-800 transition-colors text-sm">
              <Settings className="mr-1 inline" size={14} />
              Admin
            </button>
          </Link>
        </div>
      )}

      {/* Header Bar with Hyundai Branding - Overlaid */}
      <div className="absolute top-0 left-0 right-0 bg-hyundai-blue/90 text-white p-2 z-30">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="bg-white text-hyundai-blue px-3 py-1 rounded font-bold text-sm">
              HYUNDAI
            </div>
            <div>
              <span className="text-sm font-medium">
                {user?.displayName || selectedBranch?.displayName || 'Dev Bhoomi Hyundai'}
              </span>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            <div className="flex items-center space-x-2 text-xs opacity-90">
              <Clock size={14} />
              <span>
                {currentTime.toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                  second: '2-digit'
                })}
              </span>
            </div>
            <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" title="Live"></div>
            
            {/* User info and logout - Only show if authenticated */}
            {isAuthenticated && (
              <div className="flex items-center space-x-2 text-xs">
                <span className="opacity-75">{user?.username}</span>
                <button 
                  onClick={logout}
                  className="bg-white/10 hover:bg-white/20 px-2 py-1 rounded text-xs transition-colors"
                  title="Logout"
                >
                  <LogOut size={12} />
                </button>
              </div>
            )}
            
            {/* Login prompt for unauthenticated users */}
            {!isAuthenticated && (
              <div className="flex items-center space-x-2 text-xs">
                <Link href="/admin">
                  <button className="bg-white/20 hover:bg-white/30 px-3 py-1 rounded text-xs transition-colors">
                    Staff Login
                  </button>
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Main Display Area - Full Height */}
      <div className="flex h-full">
        {/* Left Section: Video/Commercial Area (70%) */}
        <div className="w-[70%] bg-black relative flex items-center justify-center">
          {currentDisplay ? (
            <BunnyWelcomePlayer 
              customerName={currentDisplay.customerName}
              carModel={currentDisplay.carModel}
              className=""
            />
          ) : (
            <BunnyWelcomePlayer className="" />
          )}
        </div>

        {/* Right Section: Welcome Message & Info (30%) */}
        <div className="w-[30%] bg-gradient-to-br from-hyundai-light to-white relative">
          <WelcomeMessage 
            displayEntry={currentDisplay}
            className="h-full"
          />
        </div>
      </div>
    </div>
  );
}
