'use client';

import { useState, useEffect, useCallback } from 'react';
import type { DashboardLayout, WidgetConfig, LayoutPreset, WidgetId } from '@/types';

const STORAGE_KEY = 'dashboard-layout';

// Default widget configurations
const defaultWidgets: WidgetConfig[] = [
  { id: 'netWorth', title: 'Net Worth', description: 'Your total assets and liabilities', visible: true },
  { id: 'monthlyOverview', title: 'Monthly Overview', description: 'Income vs expenses this month', visible: true },
  { id: 'accounts', title: 'Accounts', description: 'All your connected accounts', visible: true },
  { id: 'transactions', title: 'Recent Transactions', description: 'Your latest transactions', visible: true },
  { id: 'budgets', title: 'Budget Progress', description: 'Track your spending by category', visible: true },
  { id: 'goals', title: 'Goals Progress', description: 'Track your savings goals', visible: true },
  { id: 'bills', title: 'Upcoming Bills', description: 'Bills due in the next 7 days', visible: true },
  { id: 'aiInsights', title: 'AI Insights', description: 'Personalized financial advice', visible: true },
];

// Layout presets
const layoutPresets: Record<LayoutPreset, { widgets: WidgetId[]; layout: DashboardLayout }> = {
  simple: {
    widgets: ['netWorth', 'monthlyOverview', 'accounts', 'transactions'],
    layout: {
      lg: [
        { i: 'netWorth', x: 0, y: 0, w: 6, h: 4, minW: 4, minH: 3 },
        { i: 'monthlyOverview', x: 6, y: 0, w: 6, h: 4, minW: 4, minH: 3 },
        { i: 'accounts', x: 0, y: 4, w: 6, h: 5, minW: 4, minH: 4 },
        { i: 'transactions', x: 6, y: 4, w: 6, h: 5, minW: 4, minH: 4 },
      ],
      md: [
        { i: 'netWorth', x: 0, y: 0, w: 6, h: 4, minW: 3, minH: 3 },
        { i: 'monthlyOverview', x: 6, y: 0, w: 6, h: 4, minW: 3, minH: 3 },
        { i: 'accounts', x: 0, y: 4, w: 6, h: 5, minW: 3, minH: 4 },
        { i: 'transactions', x: 6, y: 4, w: 6, h: 5, minW: 3, minH: 4 },
      ],
      sm: [
        { i: 'netWorth', x: 0, y: 0, w: 12, h: 4, minW: 12, minH: 3 },
        { i: 'monthlyOverview', x: 0, y: 4, w: 12, h: 4, minW: 12, minH: 3 },
        { i: 'accounts', x: 0, y: 8, w: 12, h: 5, minW: 12, minH: 4 },
        { i: 'transactions', x: 0, y: 13, w: 12, h: 5, minW: 12, minH: 4 },
      ],
    },
  },
  advanced: {
    widgets: ['netWorth', 'monthlyOverview', 'accounts', 'transactions', 'budgets', 'goals'],
    layout: {
      lg: [
        { i: 'netWorth', x: 0, y: 0, w: 4, h: 4, minW: 3, minH: 3 },
        { i: 'monthlyOverview', x: 4, y: 0, w: 4, h: 4, minW: 3, minH: 3 },
        { i: 'budgets', x: 8, y: 0, w: 4, h: 4, minW: 3, minH: 3 },
        { i: 'accounts', x: 0, y: 4, w: 4, h: 5, minW: 3, minH: 4 },
        { i: 'transactions', x: 4, y: 4, w: 4, h: 5, minW: 3, minH: 4 },
        { i: 'goals', x: 8, y: 4, w: 4, h: 5, minW: 3, minH: 4 },
      ],
      md: [
        { i: 'netWorth', x: 0, y: 0, w: 6, h: 4, minW: 3, minH: 3 },
        { i: 'monthlyOverview', x: 6, y: 0, w: 6, h: 4, minW: 3, minH: 3 },
        { i: 'budgets', x: 0, y: 4, w: 6, h: 4, minW: 3, minH: 3 },
        { i: 'accounts', x: 6, y: 4, w: 6, h: 5, minW: 3, minH: 4 },
        { i: 'transactions', x: 0, y: 9, w: 6, h: 5, minW: 3, minH: 4 },
        { i: 'goals', x: 6, y: 9, w: 6, h: 5, minW: 3, minH: 4 },
      ],
      sm: [
        { i: 'netWorth', x: 0, y: 0, w: 12, h: 4, minW: 12, minH: 3 },
        { i: 'monthlyOverview', x: 0, y: 4, w: 12, h: 4, minW: 12, minH: 3 },
        { i: 'budgets', x: 0, y: 8, w: 12, h: 4, minW: 12, minH: 3 },
        { i: 'accounts', x: 0, y: 12, w: 12, h: 5, minW: 12, minH: 4 },
        { i: 'transactions', x: 0, y: 17, w: 12, h: 5, minW: 12, minH: 4 },
        { i: 'goals', x: 0, y: 22, w: 12, h: 5, minW: 12, minH: 4 },
      ],
    },
  },
  investor: {
    widgets: ['netWorth', 'monthlyOverview', 'accounts', 'transactions', 'budgets', 'goals', 'bills', 'aiInsights'],
    layout: {
      lg: [
        { i: 'netWorth', x: 0, y: 0, w: 6, h: 4, minW: 4, minH: 3 },
        { i: 'monthlyOverview', x: 6, y: 0, w: 6, h: 4, minW: 4, minH: 3 },
        { i: 'accounts', x: 0, y: 4, w: 4, h: 5, minW: 3, minH: 4 },
        { i: 'transactions', x: 4, y: 4, w: 4, h: 5, minW: 3, minH: 4 },
        { i: 'budgets', x: 8, y: 4, w: 4, h: 5, minW: 3, minH: 4 },
        { i: 'goals', x: 0, y: 9, w: 4, h: 5, minW: 3, minH: 4 },
        { i: 'bills', x: 4, y: 9, w: 4, h: 5, minW: 3, minH: 4 },
        { i: 'aiInsights', x: 8, y: 9, w: 4, h: 5, minW: 3, minH: 4 },
      ],
      md: [
        { i: 'netWorth', x: 0, y: 0, w: 6, h: 4, minW: 3, minH: 3 },
        { i: 'monthlyOverview', x: 6, y: 0, w: 6, h: 4, minW: 3, minH: 3 },
        { i: 'accounts', x: 0, y: 4, w: 6, h: 5, minW: 3, minH: 4 },
        { i: 'transactions', x: 6, y: 4, w: 6, h: 5, minW: 3, minH: 4 },
        { i: 'budgets', x: 0, y: 9, w: 6, h: 5, minW: 3, minH: 4 },
        { i: 'goals', x: 6, y: 9, w: 6, h: 5, minW: 3, minH: 4 },
        { i: 'bills', x: 0, y: 14, w: 6, h: 5, minW: 3, minH: 4 },
        { i: 'aiInsights', x: 6, y: 14, w: 6, h: 5, minW: 3, minH: 4 },
      ],
      sm: [
        { i: 'netWorth', x: 0, y: 0, w: 12, h: 4, minW: 12, minH: 3 },
        { i: 'monthlyOverview', x: 0, y: 4, w: 12, h: 4, minW: 12, minH: 3 },
        { i: 'accounts', x: 0, y: 8, w: 12, h: 5, minW: 12, minH: 4 },
        { i: 'transactions', x: 0, y: 13, w: 12, h: 5, minW: 12, minH: 4 },
        { i: 'budgets', x: 0, y: 18, w: 12, h: 5, minW: 12, minH: 4 },
        { i: 'goals', x: 0, y: 23, w: 12, h: 5, minW: 12, minH: 4 },
        { i: 'bills', x: 0, y: 28, w: 12, h: 5, minW: 12, minH: 4 },
        { i: 'aiInsights', x: 0, y: 33, w: 12, h: 5, minW: 12, minH: 4 },
      ],
    },
  },
};

interface DashboardState {
  layout: DashboardLayout;
  widgets: WidgetConfig[];
  preset: LayoutPreset;
}

export function useDashboard() {
  const [state, setState] = useState<DashboardState>(() => ({
    layout: layoutPresets.investor.layout,
    widgets: defaultWidgets,
    preset: 'investor',
  }));
  const [isLoaded, setIsLoaded] = useState(false);

  // Load from localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        setState(parsed);
      }
    } catch (error) {
      console.error('Failed to load dashboard state:', error);
    }
    setIsLoaded(true);
  }, []);

  // Save to localStorage on state change
  useEffect(() => {
    if (isLoaded) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      } catch (error) {
        console.error('Failed to save dashboard state:', error);
      }
    }
  }, [state, isLoaded]);

  // Update layout (from drag-and-drop)
  const updateLayout = useCallback((newLayout: DashboardLayout) => {
    setState((prev) => ({ ...prev, layout: newLayout }));
  }, []);

  // Toggle widget visibility
  const toggleWidget = useCallback((widgetId: WidgetId) => {
    setState((prev) => ({
      ...prev,
      widgets: prev.widgets.map((w) =>
        w.id === widgetId ? { ...w, visible: !w.visible } : w
      ),
    }));
  }, []);

  // Load a preset
  const loadPreset = useCallback((preset: LayoutPreset) => {
    const presetConfig = layoutPresets[preset];
    setState((prev) => ({
      ...prev,
      preset,
      layout: presetConfig.layout,
      widgets: prev.widgets.map((w) => ({
        ...w,
        visible: presetConfig.widgets.includes(w.id),
      })),
    }));
  }, []);

  // Reset to default
  const resetLayout = useCallback(() => {
    loadPreset('investor');
  }, [loadPreset]);

  // Get visible widgets
  const visibleWidgets = state.widgets.filter((w) => w.visible);

  // Get current layout for visible widgets only
  const currentLayout: DashboardLayout = {
    lg: state.layout.lg.filter((item) => visibleWidgets.some((w) => w.id === item.i)),
    md: state.layout.md.filter((item) => visibleWidgets.some((w) => w.id === item.i)),
    sm: state.layout.sm.filter((item) => visibleWidgets.some((w) => w.id === item.i)),
  };

  return {
    layout: currentLayout,
    widgets: state.widgets,
    visibleWidgets,
    preset: state.preset,
    isLoaded,
    updateLayout,
    toggleWidget,
    loadPreset,
    resetLayout,
  };
}
