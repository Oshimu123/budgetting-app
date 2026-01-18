'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

import { DashboardHeader } from './components/DashboardHeader';
import { DashboardGrid } from './components/DashboardGrid';
import { CustomizeModal } from './components/CustomizeModal';
import { useDashboard } from './hooks/useDashboard';

import {
  mockNetWorthData,
  mockMonthlyOverview,
  mockAccounts,
  mockTransactions,
  mockBudgets,
  mockGoals,
  mockBills,
  mockAIInsight,
  mockUser,
  mockNotifications,
} from '@/lib/mockData';

interface User {
  id: string;
  email: string;
  firstName?: string;
  lastName?: string;
}

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [showCustomizeModal, setShowCustomizeModal] = useState(false);

  const {
    layout,
    widgets,
    visibleWidgets,
    preset,
    isLoaded,
    updateLayout,
    toggleWidget,
    loadPreset,
    resetLayout,
  } = useDashboard();

  // Check authentication and theme on mount
  useEffect(() => {
    const accessToken = localStorage.getItem('accessToken');
    const userData = localStorage.getItem('user');

    if (!accessToken || !userData) {
      router.push('/auth/login');
      return;
    }

    setUser(JSON.parse(userData));
    setIsLoading(false);

    // Check for saved theme preference
    const savedTheme = localStorage.getItem('theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const shouldBeDark = savedTheme === 'dark' || (!savedTheme && prefersDark);
    
    setIsDarkMode(shouldBeDark);
    if (shouldBeDark) {
      document.documentElement.classList.add('dark');
    }
  }, [router]);

  // Handle theme toggle
  const handleToggleTheme = () => {
    const newIsDark = !isDarkMode;
    setIsDarkMode(newIsDark);
    localStorage.setItem('theme', newIsDark ? 'dark' : 'light');
    
    if (newIsDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('user');
    router.push('/');
  };

  const handleQuickAddTransaction = () => {
    // TODO: Open add transaction modal
    console.log('Quick add transaction');
  };

  const handleTransactionClick = (transaction: (typeof mockTransactions)[0]) => {
    // TODO: Open edit transaction modal
    console.log('Edit transaction:', transaction);
  };

  const handleAccountSync = (accountId: string) => {
    // TODO: Sync account
    console.log('Sync account:', accountId);
  };

  const handleContributeToGoal = (goal: (typeof mockGoals)[0]) => {
    // TODO: Open contribute modal
    console.log('Contribute to goal:', goal);
  };

  const handleMarkBillPaid = (bill: (typeof mockBills)[0]) => {
    // TODO: Mark bill as paid
    console.log('Mark bill as paid:', bill);
  };

  const handleAIQuestion = (question: string) => {
    // TODO: Send to AI
    console.log('AI question:', question);
  };

  const handleViewAIConversation = () => {
    // TODO: Navigate to AI chat
    console.log('View AI conversation');
  };

  if (isLoading || !isLoaded) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <div className="h-12 w-12 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          <p className="text-muted-foreground">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  const dashboardUser = {
    id: user?.id || mockUser.id,
    name: user?.firstName ? `${user.firstName} ${user.lastName || ''}`.trim() : mockUser.name,
    email: user?.email || mockUser.email,
    avatar: mockUser.avatar,
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-secondary/20">
      {/* Header */}
      <DashboardHeader
        user={dashboardUser}
        notifications={mockNotifications}
        isDarkMode={isDarkMode}
        onToggleTheme={handleToggleTheme}
        onOpenSettings={() => setShowCustomizeModal(true)}
        onLogout={handleLogout}
        onQuickAddTransaction={handleQuickAddTransaction}
      />

      {/* Main Content */}
      <main className="container mx-auto px-4 py-6">
        {/* Welcome Section */}
        <div className="mb-6">
          <h1 className="text-3xl font-bold mb-1">
            Welcome back, {user?.firstName || 'there'}! 👋
          </h1>
          <p className="text-muted-foreground">
            Here&apos;s your financial overview for today
          </p>
        </div>

        {/* Dashboard Grid */}
        <DashboardGrid
          layout={layout}
          visibleWidgets={visibleWidgets}
          onLayoutChange={updateLayout}
          netWorthData={mockNetWorthData}
          monthlyOverviewData={mockMonthlyOverview}
          accounts={mockAccounts}
          transactions={mockTransactions}
          budgets={mockBudgets}
          goals={mockGoals}
          bills={mockBills}
          aiInsight={mockAIInsight}
          onTransactionClick={handleTransactionClick}
          onAccountSync={handleAccountSync}
          onContributeToGoal={handleContributeToGoal}
          onMarkBillPaid={handleMarkBillPaid}
          onAIQuestion={handleAIQuestion}
          onViewAIConversation={handleViewAIConversation}
        />
      </main>

      {/* Customize Modal */}
      <CustomizeModal
        isOpen={showCustomizeModal}
        onClose={() => setShowCustomizeModal(false)}
        widgets={widgets}
        currentPreset={preset}
        onToggleWidget={toggleWidget}
        onLoadPreset={loadPreset}
        onReset={resetLayout}
      />
    </div>
  );
}