import { type DisplayEntry, carModelConfigs } from "@shared/schema";
import { Shield, Wrench } from "lucide-react";
import { useBranch } from "@/hooks/use-branch";

interface WelcomeMessageProps {
  displayEntry?: DisplayEntry | null;
  className?: string;
}

export default function WelcomeMessage({ displayEntry, className = "" }: WelcomeMessageProps) {
  const { selectedBranch } = useBranch();

  if (!displayEntry) {
    return (
      <div className={`flex flex-col justify-center p-8 ${className}`}>
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-hyundai-blue mb-4">
            {selectedBranch?.welcomeMessage} {selectedBranch?.displayName || 'Dev Bhoomi Hyundai'}
          </h1>
          <p className="text-xl text-gray-600 mb-6">
            {selectedBranch?.tagline || 'Your trusted Hyundai partner'}
          </p>
          
          {/* Premium Platinum Club Badge */}
          <div className="relative mx-auto max-w-lg">
            <div className="bg-gradient-to-br from-slate-800 via-slate-900 to-black text-white p-8 rounded-3xl shadow-2xl border border-slate-700">
              <div className="text-center space-y-4">
                {/* Platinum Icon */}
                <div className="mx-auto w-16 h-16 bg-gradient-to-br from-gray-200 via-gray-100 to-white rounded-full flex items-center justify-center shadow-lg">
                  <div className="w-8 h-8 bg-gradient-to-br from-gray-400 to-gray-600 rounded-full"></div>
                </div>
                
                {/* Text */}
                <div className="space-y-2">
                  <div className="text-gray-300 text-lg font-medium tracking-wider">MEMBER OF HYUNDAI'S</div>
                  <div className="text-white text-2xl font-bold tracking-widest bg-gradient-to-r from-gray-200 to-white bg-clip-text text-transparent">
                    PRESTIGIOUS PLATINUM CLUB
                  </div>
                </div>
                
                {/* Decorative line */}
                <div className="mx-auto w-24 h-px bg-gradient-to-r from-transparent via-gray-400 to-transparent"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const config = carModelConfigs[displayEntry.carModel as keyof typeof carModelConfigs];

  return (
    <div className={`flex flex-col h-full ${className}`}>
      {/* Welcome Message Section */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="text-center max-w-lg">
          {/* Dynamic Welcome Text */}
          <div className="mb-6">
            <h1 className="text-4xl font-bold text-hyundai-blue mb-4 leading-tight">
              Welcome {displayEntry.customerName}
            </h1>
            <p className="text-2xl text-gray-700 font-medium mb-6">
              to your new journey with{' '}
              <span className="text-hyundai-blue font-bold">
                {config?.displayName || displayEntry.carModel}!
              </span>
            </p>
            

          </div>

          {/* Car Details */}
          <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
            <h3 className="text-xl font-bold text-hyundai-blue mb-2">
              {config?.displayName || displayEntry.carModel}
            </h3>
            <p className="text-gray-600 text-sm mb-4">{config?.tagline || 'Premium Hyundai Vehicle'}</p>
            
            {/* Features */}
            {config?.features && (
              <div className="flex flex-wrap gap-2">
                {config.features.slice(0, 3).map((feature: string, index: number) => (
                  <span 
                    key={index}
                    className="bg-hyundai-light text-hyundai-blue px-2 py-1 rounded text-xs font-medium"
                  >
                    {feature}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Feature Highlights */}
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-white rounded-lg p-4 shadow">
              <Shield className="text-hyundai-blue text-2xl mb-2 mx-auto" />
              <div className="text-sm font-medium">5-Year Warranty</div>
            </div>
            <div className="bg-white rounded-lg p-4 shadow">
              <Wrench className="text-hyundai-blue text-2xl mb-2 mx-auto" />
              <div className="text-sm font-medium">Free Service</div>
            </div>
          </div>

          {/* Accessories */}
          {displayEntry.accessories && displayEntry.accessories.length > 0 && (
            <div className="mt-6 bg-white rounded-lg p-4 shadow">
              <h4 className="text-sm font-bold text-gray-800 mb-2">Selected Accessories</h4>
              <div className="flex flex-wrap gap-2">
                {displayEntry.accessories.map((accessory: string, index: number) => (
                  <span 
                    key={index}
                    className="bg-green-100 text-green-800 px-2 py-1 rounded text-xs"
                  >
                    {accessory.replace('-', ' ').replace(/\b\w/g, (l: string) => l.toUpperCase())}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Footer Info */}
      <div className="bg-hyundai-blue text-white p-4 text-center">
        <div className="text-sm font-medium">
          Thank you for choosing {selectedBranch?.displayName || 'Dev Bhoomi Hyundai'}
        </div>
        <div className="text-xs opacity-75 mt-1">
          {selectedBranch?.contactInfo || 'Your trusted automotive partner'}
        </div>
      </div>
    </div>
  );
}