import React from 'react';
import { useFormContext, Controller } from 'react-hook-form';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { UpdateFrequency } from '@/types/account';
import { cn } from '@/lib/utils';
import { 
  Landmark, 
  Wallet, 
  CreditCard, 
  PiggyBank, 
  TrendingUp, 
  Banknote,
  DollarSign,
  Euro,
  Briefcase,
  Gem,
  Gift,
  ShoppingCart
} from 'lucide-react';

export const ConfigurationForm: React.FC = () => {
  const { control, watch, setValue, register } = useFormContext();
  const isAutoSync = watch('isAutoSync');
  const selectedColor = watch('visuals.color');
  const selectedIcon = watch('visuals.icon');

  const COLORS = [
    '#000000', // Black
    '#EF4444', // Red
    '#F97316', // Orange
    '#F59E0B', // Amber
    '#10B981', // Emerald
    '#06B6D4', // Cyan
    '#3B82F6', // Blue
    '#6366F1', // Indigo
    '#8B5CF6', // Violet
    '#EC4899', // Pink
  ];

  const ICONS = [
    { name: 'landmark', icon: Landmark },
    { name: 'wallet', icon: Wallet },
    { name: 'credit-card', icon: CreditCard },
    { name: 'piggy-bank', icon: PiggyBank },
    { name: 'trending-up', icon: TrendingUp },
    { name: 'banknote', icon: Banknote },
    { name: 'shopping-cart', icon: ShoppingCart },
    { name: 'briefcase', icon: Briefcase },
    { name: 'gem', icon: Gem },
    { name: 'gift', icon: Gift },
  ];

  return (
    <div className="space-y-6">
      <div className="space-y-4 rounded-lg border p-4">
        <h3 className="font-medium text-sm text-foreground">Sync Settings</h3>
        
        <div className="flex items-center justify-between">
          <div className="space-y-0.5">
            <Label>Automatic Sync</Label>
            <p className="text-xs text-muted-foreground">Automatically fetch new transactions</p>
          </div>
          <Controller
            control={control}
            name="isAutoSync"
            render={({ field }) => (
              <Switch
                checked={field.value}
                onCheckedChange={field.onChange}
              />
            )}
          />
        </div>

        <div className="space-y-2">
          <Label className={!isAutoSync ? 'text-muted-foreground' : ''}>Update Frequency</Label>
          <select 
            disabled={!isAutoSync}
            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background disabled:cursor-not-allowed disabled:opacity-50"
            {...register('updateFrequency')}
          >
            <option value={UpdateFrequency.DAILY}>Daily</option>
            <option value={UpdateFrequency.WEEKLY}>Weekly</option>
            <option value={UpdateFrequency.MONTHLY}>Monthly</option>
            <option value={UpdateFrequency.MANUAL}>Manual</option>
          </select>
        </div>
      </div>

      <div className="space-y-4 rounded-lg border p-4">
        <h3 className="font-medium text-sm text-foreground">Visual Customization</h3>
        
        <div className="space-y-3">
          <Label>Account Color</Label>
          <div className="flex flex-wrap gap-2">
            {COLORS.map((color) => (
              <button
                key={color}
                type="button"
                className={cn(
                  "w-8 h-8 rounded-full border-2 transition-all",
                  selectedColor === color ? "border-primary scale-110" : "border-transparent opacity-80 hover:opacity-100"
                )}
                style={{ backgroundColor: color }}
                onClick={() => setValue('visuals.color', color)}
              />
            ))}
          </div>
        </div>

        <div className="space-y-3">
          <Label>Account Icon</Label>
          <div className="grid grid-cols-5 gap-2">
            {ICONS.map(({ name, icon: Icon }) => (
              <button
                key={name}
                type="button"
                className={cn(
                  "flex items-center justify-center p-2 rounded-md border transition-all",
                  selectedIcon === name ? "border-primary bg-primary/10 text-primary" : "border-transparent hover:bg-accent"
                )}
                onClick={() => setValue('visuals.icon', name)}
              >
                <Icon size={20} />
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
