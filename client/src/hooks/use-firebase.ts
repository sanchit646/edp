import { useState, useEffect } from 'react';
import { firebaseService } from '@/lib/firebase';
import { DisplayEntry, InsertDisplayEntry } from '@shared/schema';
import { useBranch } from '@/hooks/use-branch';

export function useCurrentDisplay() {
  const [currentDisplay, setCurrentDisplay] = useState<DisplayEntry | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const { selectedBranchId } = useBranch();

  useEffect(() => {
    if (!selectedBranchId) {
      // If no branch selected, show home screen (no customer display)
      setCurrentDisplay(null);
      setIsLoading(false);
      return;
    }

    // Try to get current display from Firebase
    try {
      const unsubscribe = firebaseService.getCurrentDisplay(selectedBranchId, (entry) => {
        setCurrentDisplay(entry);
        setIsLoading(false);
      });

      return unsubscribe;
    } catch (error) {
      // If Firebase fails, show home screen (no customer display)
      console.log('Firebase not available, showing home screen');
      setCurrentDisplay(null);
      setIsLoading(false);
    }
  }, [selectedBranchId]);

  const updateDisplay = async (entry: InsertDisplayEntry) => {
    if (!selectedBranchId) {
      throw new Error('No branch selected');
    }
    
    try {
      await firebaseService.setCurrentDisplay(selectedBranchId, entry);
      if (currentDisplay) {
        await firebaseService.addToHistory(selectedBranchId, currentDisplay);
      }
    } catch (error) {
      console.error('Error updating display:', error);
      throw error;
    }
  };

  const clearDisplay = async () => {
    if (!selectedBranchId) {
      throw new Error('No branch selected');
    }
    
    try {
      if (currentDisplay) {
        await firebaseService.addToHistory(selectedBranchId, currentDisplay);
      }
      await firebaseService.clearDisplay(selectedBranchId);
    } catch (error) {
      console.error('Error clearing display:', error);
      throw error;
    }
  };

  return {
    currentDisplay,
    isLoading,
    updateDisplay,
    clearDisplay
  };
}

export function useDisplayHistory() {
  const [history, setHistory] = useState<DisplayEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { selectedBranchId } = useBranch();

  useEffect(() => {
    if (!selectedBranchId) {
      setHistory([]);
      setIsLoading(false);
      return;
    }

    const unsubscribe = firebaseService.getDisplayHistory(selectedBranchId, (entries) => {
      setHistory(entries);
      setIsLoading(false);
    });

    return unsubscribe;
  }, [selectedBranchId]);

  return {
    history,
    isLoading
  };
}
