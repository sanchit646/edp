import { useEffect } from 'react';
import { firebaseService } from '@/lib/firebase';

export function useAutoCleanup() {
  useEffect(() => {
    // Run cleanup on component mount
    const runInitialCleanup = async () => {
      try {
        await firebaseService.cleanupAllBranches();
      } catch (error) {
        console.error('Initial cleanup failed:', error);
      }
    };

    // Run cleanup every 24 hours (86400000 ms)
    const cleanupInterval = setInterval(async () => {
      try {
        console.log('🕐 Running scheduled cleanup of old customer data...');
        await firebaseService.cleanupAllBranches();
      } catch (error) {
        console.error('Scheduled cleanup failed:', error);
      }
    }, 86400000); // 24 hours

    // Run initial cleanup after a short delay
    const initialTimeout = setTimeout(runInitialCleanup, 5000); // 5 seconds after load

    return () => {
      clearInterval(cleanupInterval);
      clearTimeout(initialTimeout);
    };
  }, []);
}

export function useManualCleanup() {
  const runCleanup = async (branchId?: string) => {
    try {
      if (branchId) {
        console.log(`🗑️ Manual cleanup triggered for branch: ${branchId}`);
        await firebaseService.cleanupOldEntries(branchId);
      } else {
        console.log('🗑️ Manual cleanup triggered for all branches...');
        await firebaseService.cleanupAllBranches();
      }
      return true;
    } catch (error) {
      console.error('Manual cleanup failed:', error);
      throw error;
    }
  };

  return { runCleanup };
}