import * as React from 'react';
import { Check, ChevronsUpDown } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Category } from '@/types/category';

interface CategoryPickerProps {
  categories: Category[];
  value?: string;
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
}

export function CategoryPicker({
  categories,
  value,
  onChange,
  placeholder = 'Select category',
  disabled,
}: CategoryPickerProps) {
  // Organize categories into hierarchy
  const hierarchy = React.useMemo(() => {
    const parents = categories.filter((c) => !c.parent_id);
    const childrenMap = new Map<string, Category[]>();
    
    categories.forEach((c) => {
      if (c.parent_id) {
        const existing = childrenMap.get(c.parent_id) || [];
        existing.push(c);
        childrenMap.set(c.parent_id, existing);
      }
    });

    return parents.map((parent) => ({
      ...parent,
      children: childrenMap.get(parent.id) || [],
    }));
  }, [categories]);

  return (
    <Select value={value} onValueChange={onChange} disabled={disabled}>
      <SelectTrigger className="w-full">
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent>
        {hierarchy.map((parent) => (
          <React.Fragment key={parent.id}>
            <SelectItem value={parent.id} className="font-semibold">
               <span className="flex items-center gap-2">
                  {/* Icon could be rendered here if we had a map */}
                  {parent.name}
               </span>
            </SelectItem>
            {parent.children.map((child) => (
              <SelectItem key={child.id} value={child.id} className="pl-6 text-muted-foreground">
                 <span className="flex items-center gap-2">
                    {child.name}
                 </span>
              </SelectItem>
            ))}
          </React.Fragment>
        ))}
        {hierarchy.length === 0 && (
          <div className="p-2 text-sm text-muted-foreground text-center">No categories found</div>
        )}
      </SelectContent>
    </Select>
  );
}
