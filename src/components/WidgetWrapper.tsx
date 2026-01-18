'use client';

import { ReactNode } from 'react';
import { GripVertical, MoreHorizontal, Loader2 } from 'lucide-react';

interface WidgetWrapperProps {
  title: string;
  children: ReactNode;
  isLoading?: boolean;
  isEmpty?: boolean;
  emptyMessage?: string;
  headerAction?: ReactNode;
  className?: string;
  noPadding?: boolean;
}

export function WidgetWrapper({
  title,
  children,
  isLoading = false,
  isEmpty = false,
  emptyMessage = 'No data available',
  headerAction,
  className = '',
  noPadding = false,
}: WidgetWrapperProps) {
  return (
    <div
      className={`h-full flex flex-col bg-card/80 backdrop-blur-sm border border-border/50 rounded-xl shadow-sm overflow-hidden transition-all hover:shadow-md hover:border-border ${className}`}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-border/30 bg-card/50">
        <div className="flex items-center gap-2">
          <div className="widget-drag-handle cursor-grab active:cursor-grabbing p-1 -ml-1 rounded hover:bg-secondary/80 transition-colors">
            <GripVertical className="h-4 w-4 text-muted-foreground" />
          </div>
          <h3 className="font-semibold text-sm">{title}</h3>
        </div>
        <div className="flex items-center gap-1">
          {headerAction}
          <button className="p-1 rounded hover:bg-secondary/80 transition-colors">
            <MoreHorizontal className="h-4 w-4 text-muted-foreground" />
          </button>
        </div>
      </div>

      {/* Content */}
      <div className={`flex-1 overflow-auto ${noPadding ? '' : 'p-4'}`}>
        {isLoading ? (
          <div className="h-full flex items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        ) : isEmpty ? (
          <div className="h-full flex flex-col items-center justify-center text-center p-4">
            <div className="w-16 h-16 rounded-full bg-secondary/50 flex items-center justify-center mb-3">
              <span className="text-2xl">📊</span>
            </div>
            <p className="text-sm text-muted-foreground">{emptyMessage}</p>
          </div>
        ) : (
          children
        )}
      </div>
    </div>
  );
}
