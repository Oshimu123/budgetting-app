'use client';

import { X, LayoutGrid, Eye, EyeOff, RotateCcw } from 'lucide-react';
import type { WidgetConfig, LayoutPreset, WidgetId } from '@/types';

interface CustomizeModalProps {
  isOpen: boolean;
  onClose: () => void;
  widgets: WidgetConfig[];
  currentPreset: LayoutPreset;
  onToggleWidget: (widgetId: WidgetId) => void;
  onLoadPreset: (preset: LayoutPreset) => void;
  onReset: () => void;
}

const presetInfo: Record<LayoutPreset, { name: string; description: string; icon: string }> = {
  simple: {
    name: 'Simple',
    description: '4 essential widgets for quick overview',
    icon: '🎯',
  },
  advanced: {
    name: 'Advanced',
    description: '6 widgets for detailed tracking',
    icon: '📊',
  },
  investor: {
    name: 'Investor',
    description: 'All 8 widgets for complete control',
    icon: '🚀',
  },
};

export function CustomizeModal({
  isOpen,
  onClose,
  widgets,
  currentPreset,
  onToggleWidget,
  onLoadPreset,
  onReset,
}: CustomizeModalProps) {
  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div
          className="bg-card rounded-2xl shadow-2xl border border-border w-full max-w-lg max-h-[85vh] flex flex-col"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-border">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <LayoutGrid className="h-5 w-5 text-primary" />
              </div>
              <div>
                <h2 className="font-semibold text-lg">Customize Dashboard</h2>
                <p className="text-xs text-muted-foreground">Show, hide, and arrange widgets</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 rounded-lg hover:bg-secondary/80 transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            {/* Presets */}
            <div>
              <h3 className="font-medium text-sm mb-3">Layout Presets</h3>
              <div className="grid grid-cols-3 gap-3">
                {(Object.keys(presetInfo) as LayoutPreset[]).map((preset) => (
                  <button
                    key={preset}
                    onClick={() => onLoadPreset(preset)}
                    className={`p-3 rounded-xl border text-center transition-all ${
                      currentPreset === preset
                        ? 'border-primary bg-primary/10 ring-2 ring-primary/20'
                        : 'border-border hover:border-primary/50 hover:bg-secondary/50'
                    }`}
                  >
                    <span className="text-2xl block mb-1">{presetInfo[preset].icon}</span>
                    <span className="font-medium text-sm block">{presetInfo[preset].name}</span>
                    <span className="text-xs text-muted-foreground">{presetInfo[preset].description}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Widget Toggles */}
            <div>
              <h3 className="font-medium text-sm mb-3">Widgets</h3>
              <div className="space-y-2">
                {widgets.map((widget) => (
                  <button
                    key={widget.id}
                    onClick={() => onToggleWidget(widget.id)}
                    className={`w-full flex items-center justify-between p-3 rounded-lg border transition-all ${
                      widget.visible
                        ? 'border-primary/30 bg-primary/5'
                        : 'border-border/50 bg-secondary/30 opacity-60'
                    }`}
                  >
                    <div className="text-left">
                      <p className="font-medium text-sm">{widget.title}</p>
                      <p className="text-xs text-muted-foreground">{widget.description}</p>
                    </div>
                    {widget.visible ? (
                      <Eye className="h-5 w-5 text-primary" />
                    ) : (
                      <EyeOff className="h-5 w-5 text-muted-foreground" />
                    )}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="flex items-center justify-between px-6 py-4 border-t border-border bg-secondary/20">
            <button
              onClick={onReset}
              className="flex items-center gap-2 px-4 py-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              <RotateCcw className="h-4 w-4" />
              Reset to Default
            </button>
            <button
              onClick={onClose}
              className="px-6 py-2 bg-primary text-primary-foreground rounded-lg font-medium text-sm hover:bg-primary/90 transition-colors"
            >
              Done
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
