'use client';

import React, { useState } from 'react';
import { Category } from '@/types/category';
import { Button } from '@/components/ui/button';
import { Edit2, Trash2, ChevronRight, ChevronDown } from 'lucide-react';
import * as LucideIcons from 'lucide-react';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge'; // Assuming badge exists or will fallback to div

interface CategoryListProps {
  categories: Category[]; // These should be the nested tree roots
  onEdit: (category: Category) => void;
  onDelete: (id: string) => void;
}

const CategoryRow = ({ 
  category, 
  level = 0, 
  onEdit, 
  onDelete 
}: { 
  category: Category; 
  level?: number; 
  onEdit: (c: Category) => void; 
  onDelete: (id: string) => void;
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const hasChildren = category.children && category.children.length > 0;
  
  const Icon = (LucideIcons as any)[category.icon_key] || LucideIcons.HelpCircle;

  return (
    <div className="w-full">
      <div 
        className={cn(
            "flex items-center p-3 border-b hover:bg-muted/50 transition-colors",
            level > 0 && "bg-muted/20 pl-8"
        )}
      >
        <div className="flex items-center gap-3 flex-1">
            {/* Expand Toggle */}
            <button 
                onClick={() => setIsExpanded(!isExpanded)}
                className={cn("p-1 rounded-sm hover:bg-muted text-muted-foreground", !hasChildren && "invisible")}
            >
                {isExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
            </button>

            {/* Icon */}
            <div 
                className="w-8 h-8 rounded-full flex items-center justify-center text-white shadow-sm"
                style={{ backgroundColor: category.color }}
            >
                <Icon className="w-4 h-4" />
            </div>

            {/* Details */}
            <div className="flex flex-col">
                <span className="font-medium text-sm">{category.name}</span>
                {category.monthly_budget_limit > 0 && (
                    <span className="text-xs text-muted-foreground">Budget: ${category.monthly_budget_limit}</span>
                )}
            </div>
            
            {/* Type Badge */}
            {level === 0 && (
                 <span className={cn(
                    "text-[10px] px-2 py-0.5 rounded-full font-semibold ml-2",
                    category.type === 'income' ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-700"
                 )}>
                    {category.type}
                 </span>
            )}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" onClick={() => onEdit(category)}>
                <Edit2 className="w-4 h-4 text-muted-foreground" />
            </Button>
            {/* Only allow deleting if no children (or handle cascading in prompt) */}
            <Button variant="ghost" size="icon" onClick={() => onDelete(category.id)}>
                <Trash2 className="w-4 h-4 text-red-400" />
            </Button>
        </div>
      </div>

      {/* Children */}
      {isExpanded && hasChildren && (
        <div className="flex flex-col">
            {category.children!.map(child => (
                <CategoryRow 
                    key={child.id} 
                    category={child} 
                    level={level + 1} 
                    onEdit={onEdit} 
                    onDelete={onDelete} 
                />
            ))}
        </div>
      )}
    </div>
  );
};

export const CategoryList: React.FC<CategoryListProps> = ({ categories, onEdit, onDelete }) => {
  if (categories.length === 0) {
    return (
        <div className="text-center py-10 text-muted-foreground">
            No categories found. Create one to get started.
        </div>
    );
  }

  return (
    <div className="border rounded-md divide-y">
      {categories.map(cat => (
        <CategoryRow 
            key={cat.id} 
            category={cat} 
            onEdit={onEdit} 
            onDelete={onDelete} 
        />
      ))}
    </div>
  );
};
