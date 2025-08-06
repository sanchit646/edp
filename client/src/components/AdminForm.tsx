import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { displayEntrySchema, carModels, carModelConfigs, accessoryOptions, InsertDisplayEntry } from '@shared/schema';
import { Save, Users, Car } from 'lucide-react';

interface AdminFormProps {
  onSubmit: (data: InsertDisplayEntry) => Promise<void>;
  isLoading?: boolean;
}

export default function AdminForm({ onSubmit, isLoading = false }: AdminFormProps) {
  const { toast } = useToast();
  const [selectedAccessories, setSelectedAccessories] = useState<string[]>([]);

  const form = useForm<InsertDisplayEntry>({
    resolver: zodResolver(displayEntrySchema.omit({ id: true, createdAt: true, updatedAt: true })),
    defaultValues: {
      customerName: '',
      carModel: 'creta',
      accessories: [],
      displayNow: true
    }
  });

  const handleSubmit = async (data: InsertDisplayEntry) => {
    try {
      await onSubmit({
        ...data,
        accessories: selectedAccessories
      });
      
      toast({
        title: "Display Updated",
        description: "Customer display has been updated successfully.",
      });

      // Reset form
      form.reset();
      setSelectedAccessories([]);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update display. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleAccessoryChange = (accessory: string, checked: boolean) => {
    if (checked) {
      setSelectedAccessories(prev => [...prev, accessory]);
    } else {
      setSelectedAccessories(prev => prev.filter(a => a !== accessory));
    }
  };

  const selectedCarModel = form.watch('carModel');
  const carConfig = selectedCarModel ? carModelConfigs[selectedCarModel] : null;

  return (
    <Card className="w-full max-w-2xl">
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <Users className="text-hyundai-blue" size={24} />
          <span>New Customer Entry</span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
          {/* Customer Name */}
          <div className="space-y-2">
            <Label htmlFor="customerName">Customer Name</Label>
            <Input
              id="customerName"
              placeholder="e.g., Mr. Sachin & Family"
              {...form.register('customerName')}
              className="focus:ring-hyundai-blue focus:border-hyundai-blue"
            />
            {form.formState.errors.customerName && (
              <p className="text-sm text-red-600">{form.formState.errors.customerName.message}</p>
            )}
          </div>

          {/* Car Model Selection */}
          <div className="space-y-2">
            <Label htmlFor="carModel">Car Model</Label>
            <Select 
              value={form.watch('carModel')} 
              onValueChange={(value) => form.setValue('carModel', value as any)}
            >
              <SelectTrigger className="focus:ring-hyundai-blue">
                <SelectValue placeholder="Select Car Model" />
              </SelectTrigger>
              <SelectContent>
                {carModels.map((model) => (
                  <SelectItem key={model} value={model}>
                    {carModelConfigs[model].displayName}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {form.formState.errors.carModel && (
              <p className="text-sm text-red-600">{form.formState.errors.carModel.message}</p>
            )}
          </div>

          {/* Car Model Preview */}
          {carConfig && (
            <div className="bg-hyundai-light rounded-lg p-4">
              <div className="flex items-center space-x-3 mb-2">
                <Car className="text-hyundai-blue" size={20} />
                <h3 className="font-medium text-hyundai-blue">{carConfig.displayName}</h3>
              </div>
              <p className="text-sm text-gray-600 mb-2">{carConfig.tagline}</p>
              <div className="flex flex-wrap gap-1">
                {carConfig.features.map((feature, index) => (
                  <span 
                    key={index}
                    className="bg-white text-hyundai-blue px-2 py-1 rounded text-xs"
                  >
                    {feature}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Accessories */}
          <div className="space-y-3">
            <Label>Accessories Interested</Label>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {accessoryOptions.map((accessory) => (
                <div key={accessory} className="flex items-center space-x-2">
                  <Checkbox
                    id={accessory}
                    checked={selectedAccessories.includes(accessory)}
                    onCheckedChange={(checked) => 
                      handleAccessoryChange(accessory, checked as boolean)
                    }
                    className="data-[state=checked]:bg-hyundai-blue"
                  />
                  <Label 
                    htmlFor={accessory} 
                    className="text-sm cursor-pointer"
                  >
                    {accessory.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                  </Label>
                </div>
              ))}
            </div>
          </div>

          {/* Display Now Option */}
          <div className="flex items-center space-x-2">
            <Checkbox
              id="displayNow"
              checked={form.watch('displayNow')}
              onCheckedChange={(checked) => form.setValue('displayNow', checked as boolean)}
              className="data-[state=checked]:bg-hyundai-blue"
            />
            <Label htmlFor="displayNow" className="font-medium">
              Display Now
            </Label>
          </div>

          {/* Submit Button */}
          <Button 
            type="submit" 
            className="w-full bg-hyundai-blue hover:bg-blue-800 text-white"
            disabled={isLoading}
          >
            {isLoading ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                Updating...
              </>
            ) : (
              <>
                <Save className="mr-2" size={16} />
                Update Display
              </>
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
