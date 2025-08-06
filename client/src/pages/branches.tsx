import { dealershipBranches } from '@shared/schema';
import { useBranch } from '@/hooks/use-branch';
import BranchSelector from '@/components/BranchSelector';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Building2, MapPin, Phone, Clock, Users, ExternalLink } from 'lucide-react';
import { Link } from 'wouter';

export default function BranchesPage() {
  const { selectedBranch, getBranchUrl } = useBranch();
  const allBranches = Object.values(dealershipBranches).filter(branch => branch.isActive);

  return (
    <div className="min-h-screen bg-hyundai-silver">
      {/* Header */}
      <div className="bg-hyundai-blue text-white p-6">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-3xl font-bold mb-2">Dev Bhoomi Hyundai Branches</h1>
          <p className="text-hyundai-light">Select any branch to customize the display system</p>
        </div>
      </div>

      <div className="p-6 max-w-7xl mx-auto">
        {/* Current Branch Selector */}
        <div className="mb-8">
          <h2 className="text-xl font-bold text-gray-800 mb-4">Current Branch</h2>
          <BranchSelector showDetails={true} className="max-w-md" />
        </div>

        {/* Branch Grid */}
        <div className="mb-8">
          <h2 className="text-xl font-bold text-gray-800 mb-4">All Branches ({allBranches.length})</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {allBranches.map((branch) => (
              <Card key={branch.id} className={`hover:shadow-lg transition-shadow ${
                selectedBranch?.id === branch.id ? 'ring-2 ring-hyundai-blue' : ''
              }`}>
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <Building2 className="text-hyundai-blue text-xl" />
                    {selectedBranch?.id === branch.id && (
                      <Badge className="bg-hyundai-blue text-white">Current</Badge>
                    )}
                  </div>
                  <CardTitle className="text-lg">{branch.displayName}</CardTitle>
                  <p className="text-sm text-gray-600">{branch.tagline}</p>
                </CardHeader>
                
                <CardContent className="pt-0">
                  <div className="space-y-3">
                    <div className="text-center">
                      <p className="text-sm text-gray-600">{branch.tagline}</p>
                    </div>
                    
                    <div className="flex space-x-2 pt-3">
                      <Button
                        size="sm"
                        variant={selectedBranch?.id === branch.id ? "default" : "outline"}
                        onClick={() => window.open(getBranchUrl(branch.id, '/'), '_blank')}
                        className="flex-1"
                      >
                        <ExternalLink className="mr-1 w-3 h-3" />
                        View Display
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => window.open(getBranchUrl(branch.id, '/admin'), '_blank')}
                      >
                        Admin
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Usage Instructions */}
        <Card className="bg-blue-50 border-blue-200">
          <CardHeader>
            <CardTitle className="text-lg text-blue-800">Multi-Branch System Usage</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3 text-sm text-blue-700">
              <p><strong>URL-based Branch Selection:</strong></p>
              <ul className="list-disc ml-5 space-y-1">
                <li>Add <code className="bg-white px-1 rounded">?branch=dev-bhoomi-north</code> to any URL to switch branches</li>
                <li>Each branch has unique branding, contact info, and customization</li>
                <li>Perfect for multiple dealership locations using the same system</li>
              </ul>
              
              <p className="mt-4"><strong>Examples:</strong></p>
              <ul className="list-disc ml-5 space-y-1">
                <li><code className="bg-white px-1 rounded">yoursite.com/?branch=dev-bhoomi-main</code> - Main Branch</li>
                <li><code className="bg-white px-1 rounded">yoursite.com/admin?branch=dev-bhoomi-north</code> - North Branch Admin</li>
                <li><code className="bg-white px-1 rounded">yoursite.com/?branch=dev-bhoomi-mall</code> - Mall Branch Display</li>
              </ul>
            </div>
          </CardContent>
        </Card>

        {/* Navigation */}
        <div className="mt-8 text-center">
          <Link href="/">
            <Button>
              Back to Display
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}