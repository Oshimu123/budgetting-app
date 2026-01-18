'use client';

import React, { useState, useMemo } from 'react';
import * as LucideIcons from 'lucide-react'; // Imports all icons (warning: heavy bundle, but required for "500+" without complex dynamic loading infra)
import { Search } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';

interface IconPickerProps {
  value: string;
  onChange: (iconKey: string) => void;
  trigger?: React.ReactNode;
}

export const IconPicker: React.FC<IconPickerProps> = ({ value, onChange, trigger }) => {
  const [open, setOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  // Get all valid icon names from the library
  const allIcons = useMemo(() => {
    return Object.keys(LucideIcons).filter(
      (key) => key !== 'icons' && isNaN(Number(key)) && key !== 'createLucideIcon' && key !== 'default'
    );
  }, []);

  const filteredIcons = useMemo(() => {
    if (!searchTerm) return allIcons.slice(0, 100); // Limit initial view for perf
    const lower = searchTerm.toLowerCase();
    return allIcons.filter((iconName) => iconName.toLowerCase().includes(lower)).slice(0, 100);
  }, [allIcons, searchTerm]);

  const SelectedIcon = (LucideIcons as any)[value] || LucideIcons.HelpCircle;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button variant="outline" className="w-full flex justify-between items-center">
            <span className="flex items-center gap-2">
              <SelectedIcon className="w-4 h-4" />
              {value || 'Select Icon'}
            </span>
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-w-2xl h-[80vh] flex flex-col p-6">
        <DialogHeader>
          <DialogTitle>Choose an Icon</DialogTitle>
        </DialogHeader>
        
        <div className="relative mb-4">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search icons..."
            className="pl-8"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="flex-1 overflow-y-auto grid grid-cols-6 sm:grid-cols-8 md:grid-cols-10 gap-4 p-2">
          {filteredIcons.map((iconName) => {
            const Icon = (LucideIcons as any)[iconName];
            if (!Icon) return null;

            return (
              <button
                key={iconName}
                onClick={() => {
                  onChange(iconName);
                  setOpen(false);
                }}
                className={cn(
                  "flex flex-col items-center justify-center p-2 rounded-lg hover:bg-accent hover:text-accent-foreground transition-colors aspect-square",
                  value === iconName && "bg-primary text-primary-foreground hover:bg-primary/90"
                )}
                title={iconName}
              >
                <Icon className="w-6 h-6 mb-1" />
              </button>
            );
          })}
          {filteredIcons.length === 0 && (
            <div className="col-span-full text-center text-muted-foreground p-4">
              No icons found.
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};
