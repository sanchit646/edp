import { useState } from 'react';
import { useBranch } from '@/hooks/use-branch';
import { Building2, MapPin, Phone, Clock, ChevronDown } from 'lucide-react';

interface BranchSelectorProps {
  showDetails?: boolean;
  className?: string;
}

export default function BranchSelector({ showDetails = false, className = "" }: BranchSelectorProps) {
  const { selectedBranch, selectBranch, allBranches } = useBranch();
  const [isOpen, setIsOpen] = useState(false);

  if (!selectedBranch) {
    return null;
  }

  return (
    <div className={`bg-white rounded-lg shadow-md ${className}`}>
      {/* Branch Selector Dropdown */}
      <div className="relative">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="w-full flex items-center justify-between p-4 text-left hover:bg-gray-50 transition-colors"
        >
          <div className="flex items-center space-x-3">
            <Building2 className="text-hyundai-blue text-xl" />
            <div>
              <h3 className="font-bold text-gray-800">{selectedBranch.displayName}</h3>
              <p className="text-sm text-gray-600">{selectedBranch.tagline}</p>
            </div>
          </div>
          <ChevronDown className={`text-gray-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
        </button>

        {/* Dropdown Menu */}
        {isOpen && (
          <div className="absolute top-full left-0 right-0 bg-white border border-gray-200 rounded-lg shadow-lg z-50 max-h-64 overflow-y-auto">
            {allBranches.map((branch) => (
              <button
                key={branch.id}
                onClick={() => {
                  selectBranch(branch.id);
                  setIsOpen(false);
                }}
                className={`w-full text-left p-3 hover:bg-gray-50 transition-colors border-b border-gray-100 last:border-b-0 ${
                  selectedBranch.id === branch.id ? 'bg-hyundai-light text-hyundai-blue' : ''
                }`}
              >
                <div className="font-medium">{branch.displayName}</div>
                <div className="text-sm text-gray-600">{branch.tagline}</div>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Branch Details */}
      {showDetails && (
        <div className="border-t border-gray-200 p-4 space-y-3">
          <div className="text-center">
            <p className="text-sm text-gray-600">{selectedBranch.tagline}</p>
          </div>
        </div>
      )}
    </div>
  );
}