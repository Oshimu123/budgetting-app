'use client';

import React, { useEffect } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod'; // Ensure zod is installed or use from package
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { IconPicker } from '@/components/ui/IconPicker';
import { ColorPicker } from '@/components/ui/ColorPicker';
import { Category } from '@/types/category';


// -- Zod Schema --
const categorySchema = z.object({
  name: z.string().min(1, "Name is required"),
  type: z.enum(['income', 'expense']),
  icon_key: z.string().min(1, "Icon is required"),
  color: z.string().min(1, "Color is required"),
  parent_id: z.string().nullable().optional(),
  monthly_budget_limit: z.coerce.number().min(0, "Budget must be positive"),
});

type CategoryFormValues = z.infer<typeof categorySchema>;

interface CategoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: CategoryFormValues) => void;
  initialData?: Category | null;
  parentOptions: Category[]; // Only top-level categories
  isLoading?: boolean;
}

export const CategoryModal: React.FC<CategoryModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  initialData,
  parentOptions,
  isLoading
}) => {
  const {
    register,
    handleSubmit,
    control,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<CategoryFormValues>({
    resolver: zodResolver(categorySchema) as any,
    defaultValues: {
      name: '',
      type: 'expense',
      icon_key: 'HelpCircle',
      color: '#64748B',
      parent_id: null,
      monthly_budget_limit: 0,
    },
  });

  const selectedType = watch('type');

  // Filter parents by selected type so you can't have an Expense child of an Income parent
  const filteredParents = parentOptions.filter(p => p.type === selectedType);

  useEffect(() => {
    if (isOpen) {
        if (initialData) {
            reset({
                name: initialData.name,
                type: initialData.type,
                icon_key: initialData.icon_key,
                color: initialData.color,
                parent_id: initialData.parent_id,
                monthly_budget_limit: initialData.monthly_budget_limit,
            });
        } else {
            reset({
              name: '',
              type: 'expense',
              icon_key: 'HelpCircle',
              color: '#64748B',
              parent_id: null,
              monthly_budget_limit: 0,
            });
        }
    }
  }, [isOpen, initialData, reset]);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>{initialData ? 'Edit Category' : 'New Category'}</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit((data) => onSubmit(data))} className="space-y-4 py-2">
          
          {/* Name & Type Row */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="type">Type</Label>
              <Controller
                name="type"
                control={control}
                render={({ field }) => (
                  <Select onValueChange={field.onChange} value={field.value} disabled={!!initialData}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="income">Income</SelectItem>
                      <SelectItem value="expense">Expense</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
            </div>
            <div className="space-y-2">
               <Label htmlFor="name">Name</Label>
               <Input id="name" placeholder="e.g. Groceries" {...register('name')} />
               {errors.name && <p className="text-red-500 text-xs">{errors.name.message}</p>}
            </div>
          </div>

          {/* Parent Selection - Hidden if we are editing a Parent that has children? 
              Ideally we check if `initialData` has children. If yes, it cannot become a child.
              For simplicity, if initialData has children (check prop if needed) -> disable parent selector.
              We'll assume 'children' is not passed here but we can infer logical constraints. 
          */}
          <div className="space-y-2">
            <Label htmlFor="parent_id">Parent Category (Optional)</Label>
            <Controller
              name="parent_id"
              control={control}
              render={({ field }) => (
                <Select 
                    onValueChange={(val) => field.onChange(val === "none" ? null : val)} 
                    value={field.value || "none"}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="None (Top Level)" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">None (Top Level)</SelectItem>
                    {filteredParents.map((parent) => (
                        // Prevent creating a cycle: if editing Parent A, don't show Parent A in list
                        // Also logic: If editing Parent A, don't show its children? (Children shouldn't be in `parentOptions` anyway based on `buildCategoryTree` usage)
                        initialData?.id !== parent.id && (
                        <SelectItem key={parent.id} value={parent.id}>
                            <div className="flex items-center gap-2">
                                {/* We could render Icon here if we had the component map */}
                                <span>{parent.name}</span>
                            </div>
                        </SelectItem>
                        )
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
          </div>

          {/* Icon & Color Row */}
          <div className="space-y-2">
             <Label>Appearance</Label>
             <div className="flex gap-4">
                <div className="flex-1">
                    <Controller
                        name="icon_key"
                        control={control}
                        render={({ field }) => (
                            <IconPicker value={field.value} onChange={field.onChange} />
                        )}
                    />
                </div>
                <div className="flex-1">
                     {/* Color Picker could be a simple dropdown or popover. Using custom component. */}
                     <Controller
                        name="color"
                        control={control}
                        render={({ field }) => (
                             // Simplified color input if component too complex, but using the one we made
                            <div className="border rounded-md p-2 h-10 flex items-center justify-center cursor-pointer relative overflow-hidden">
                                <input 
                                    type="color" 
                                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                    value={field.value}
                                    onChange={field.onChange}
                                />
                                <div className="w-full h-full rounded flex items-center justify-center" style={{backgroundColor: field.value}}>
                                    <span className="text-xs text-white mix-blend-difference font-mono">{field.value}</span>
                                </div>
                            </div>
                        )}
                    />
                </div>
             </div>
          </div>
          
           {/* Detailed Color Picker (Optional expansion) */}
           <div className="pt-2">
                <Controller
                    name="color"
                    control={control}
                    render={({ field }) => (
                        <ColorPicker value={field.value} onChange={field.onChange} />
                    )}
                />
           </div>

          {/* Budget Limit */}
          <div className="space-y-2 pt-2">
            <Label htmlFor="budget">Monthly Budget Target</Label>
            <div className="relative">
                <span className="absolute left-3 top-2.5 text-gray-500">$</span>
                <Input 
                    id="budget" 
                    type="number" 
                    step="0.01" 
                    className="pl-7" 
                    {...register('monthly_budget_limit')} 
                />
            </div>
            <p className="text-xs text-muted-foreground">0 for no limit</p>
          </div>

          <DialogFooter className="mt-6">
             <Button type="button" variant="outline" onClick={onClose} disabled={isLoading}>Cancel</Button>
             <Button type="submit" disabled={isLoading}>{isLoading ? 'Saving...' : 'Save Category'}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
