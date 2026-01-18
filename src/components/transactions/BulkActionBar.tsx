'use client';

import * as React from 'react';
import { Trash2, FolderEdit, CheckCircle2, Tag as TagIcon, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'; // Assuming Popover exists, if not we will fix.
import { Input } from '@/components/ui/input';
import { CategoryPicker } from '@/components/categories/CategoryPicker';
import { Category } from '@/types/category';
import { cn } from '@/lib/utils';
import { useBulkActions } from '@/hooks/useBulkActions';

interface BulkActionBarProps {
  selectedIds: string[];
  allTransactionsCount?: number; // For "Select All" logic if needed visual feedback
  onClearSelection: () => void;
  categories: Category[];
  onRefresh?: () => void;
}

export function BulkActionBar({
  selectedIds,
  onClearSelection,
  categories,
  onRefresh,
}: BulkActionBarProps) {
  const [showDeleteDialog, setShowDeleteDialog] = React.useState(false);
  const [showCategoryPopover, setShowCategoryPopover] = React.useState(false);
  const [showTagsPopover, setShowTagsPopover] = React.useState(false);
  
  const [selectedCategory, setSelectedCategory] = React.useState('');
  const [tagInput, setTagInput] = React.useState('');
  
  const { bulkUpdateCategory, bulkAddTags, bulkVerify, bulkDelete, isLoading } = useBulkActions();

  if (selectedIds.length === 0) return null;

  const handleCategoryUpdate = async () => {
    if (!selectedCategory) return;
    const success = await bulkUpdateCategory(selectedIds, selectedCategory);
    if (success) {
        setShowCategoryPopover(false);
        onClearSelection();
        onRefresh?.();
        setSelectedCategory('');
    }
  };

  const handleAddTag = async () => {
      // Split tags by comma
    const tags = tagInput.split(',').map(t => t.trim()).filter(Boolean);
    if (tags.length === 0) return;
    
    const success = await bulkAddTags(selectedIds, tags);
    if (success) {
        setShowTagsPopover(false);
        onClearSelection();
        onRefresh?.();
        setTagInput('');
    }
  };

  const handleVerify = async () => {
    const success = await bulkVerify(selectedIds);
    if (success) {
        onClearSelection();
        onRefresh?.();
    }
  };

  const handleDelete = async () => {
    const success = await bulkDelete(selectedIds);
    if (success) {
        setShowDeleteDialog(false);
        onClearSelection();
        onRefresh?.();
    }
  };

  return (
    <>
      <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 p-2 bg-background border shadow-2xl rounded-full animate-in slide-in-from-bottom-10 fade-in duration-300">
        <div className="flex items-center gap-3 pl-4 pr-2 border-r">
          <span className="text-sm font-medium whitespace-nowrap">
            {selectedIds.length} selected
          </span>
          <Button variant="ghost" size="sm" onClick={onClearSelection} className="h-8 w-8 p-0 rounded-full">
            <X className="h-4 w-4" />
          </Button>
        </div>

        <div className="flex items-center gap-1">
          {/* Edit Category */}
          <Popover open={showCategoryPopover} onOpenChange={setShowCategoryPopover}>
            <PopoverTrigger asChild>
              <Button variant="ghost" size="icon" className="h-9 w-9" title="Edit Category">
                <FolderEdit className="h-4 w-4" />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-72 p-4" side="top">
              <div className="space-y-4">
                <h4 className="font-medium leading-none">Move to Category</h4>
                <CategoryPicker 
                    categories={categories} 
                    value={selectedCategory} 
                    onChange={setSelectedCategory} 
                />
                <Button onClick={handleCategoryUpdate} disabled={isLoading || !selectedCategory} className="w-full">
                    {isLoading ? 'Updating...' : 'Update'}
                </Button>
              </div>
            </PopoverContent>
          </Popover>

          {/* Add Tags */}
          <Popover open={showTagsPopover} onOpenChange={setShowTagsPopover}>
            <PopoverTrigger asChild>
              <Button variant="ghost" size="icon" className="h-9 w-9" title="Add Tags">
                <TagIcon className="h-4 w-4" />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-72 p-4" side="top">
               <div className="space-y-4">
                <h4 className="font-medium leading-none">Add Tags</h4>
                <p className="text-xs text-muted-foreground">Comma separated</p>
                <Input 
                    placeholder="tag1, tag2" 
                    value={tagInput} 
                    onChange={(e) => setTagInput(e.target.value)} 
                />
                <Button onClick={handleAddTag} disabled={isLoading || !tagInput} className="w-full">
                    {isLoading ? 'Adding...' : 'Add Tags'}
                </Button>
              </div>
            </PopoverContent>
          </Popover>

          {/* Verify */}
           <Button variant="ghost" size="icon" className="h-9 w-9 text-green-600 hover:text-green-700 hover:bg-green-100 dark:hover:bg-green-900/20" title="Mark Verified" onClick={handleVerify}>
            <CheckCircle2 className="h-4 w-4" />
          </Button>

          {/* Delete */}
          <Button variant="ghost" size="icon" className="h-9 w-9 text-red-600 hover:text-red-700 hover:bg-red-100 dark:hover:bg-red-900/20" title="Delete" onClick={() => setShowDeleteDialog(true)}>
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </div>

       {/* Delete Confirmation Dialog */}
      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Transactions?</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete {selectedIds.length} transactions? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDeleteDialog(false)} disabled={isLoading}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleDelete} disabled={isLoading}>
              {isLoading ? 'Deleting...' : `Delete ${selectedIds.length} Items`}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
