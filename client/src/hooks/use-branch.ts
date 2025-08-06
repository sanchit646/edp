import { useState, useEffect } from 'react';
import { dealershipBranches, DealershipBranch } from '@shared/schema';

const BRANCH_STORAGE_KEY = 'selectedBranch';

export function useBranch() {
  const [selectedBranch, setSelectedBranch] = useState<DealershipBranch | null>(null);

  useEffect(() => {
    // Try to get branch from URL parameter first
    const urlParams = new URLSearchParams(window.location.search);
    const branchParam = urlParams.get('branch');
    
    if (branchParam && dealershipBranches[branchParam]) {
      const branch = dealershipBranches[branchParam];
      setSelectedBranch(branch);
      localStorage.setItem(BRANCH_STORAGE_KEY, branchParam);
      return;
    }

    // Try to get branch from localStorage
    const savedBranch = localStorage.getItem(BRANCH_STORAGE_KEY);
    if (savedBranch && dealershipBranches[savedBranch]) {
      setSelectedBranch(dealershipBranches[savedBranch]);
      return;
    }

    // Default to mandi branch
    setSelectedBranch(dealershipBranches['mandi']);
    localStorage.setItem(BRANCH_STORAGE_KEY, 'mandi');
  }, []);

  const selectBranch = (branchId: string) => {
    if (dealershipBranches[branchId]) {
      const branch = dealershipBranches[branchId];
      setSelectedBranch(branch);
      localStorage.setItem(BRANCH_STORAGE_KEY, branchId);
      
      // Update URL without refresh
      const url = new URL(window.location.href);
      url.searchParams.set('branch', branchId);
      window.history.replaceState({}, '', url.toString());
    }
  };

  const getBranchUrl = (branchId: string, path: string = '/') => {
    const url = new URL(window.location.origin);
    url.pathname = path;
    url.searchParams.set('branch', branchId);
    return url.toString();
  };

  return {
    selectedBranch,
    selectedBranchId: selectedBranch?.id || null,
    selectBranch,
    setBranch: selectBranch, // Alias for compatibility
    getBranchUrl,
    allBranches: Object.values(dealershipBranches).filter(branch => branch.isActive)
  };
}