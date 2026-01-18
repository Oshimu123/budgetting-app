'use client';

import { useState } from 'react';

import { NetWorthWidget } from '@/components/widgets/NetWorthWidget';
import { MonthlyOverviewWidget } from '@/components/widgets/MonthlyOverviewWidget';
import { AccountsOverviewWidget } from '@/components/widgets/AccountsOverviewWidget';
import { RecentTransactionsWidget } from '@/components/widgets/RecentTransactionsWidget';
import { BudgetProgressWidget } from '@/components/widgets/BudgetProgressWidget';
import { GoalsProgressWidget } from '@/components/widgets/GoalsProgressWidget';
import { UpcomingBillsWidget } from '@/components/widgets/UpcomingBillsWidget';
import { AIInsightsWidget } from '@/components/widgets/AIInsightsWidget';

import type { DashboardLayout, WidgetId, WidgetConfig } from '@/types';
import type {
  NetWorthData,
  MonthlyOverviewData,
  Account,
  Transaction,
  Budget,
  Goal,
  Bill,
  AIInsight,
} from '@/types';

interface DashboardGridProps {
  layout: DashboardLayout;
  visibleWidgets: WidgetConfig[];
  onLayoutChange: (newLayout: DashboardLayout) => void;
  // Data props
  netWorthData: NetWorthData;
  monthlyOverviewData: MonthlyOverviewData;
  accounts: Account[];
  transactions: Transaction[];
  budgets: Budget[];
  goals: Goal[];
  bills: Bill[];
  aiInsight: AIInsight;
  // Event handlers
  onTransactionClick?: (transaction: Transaction) => void;
  onAccountSync?: (accountId: string) => void;
  onContributeToGoal?: (goal: Goal) => void;
  onMarkBillPaid?: (bill: Bill) => void;
  onAIQuestion?: (question: string) => void;
  onViewAIConversation?: () => void;
}

// CSS Grid based layout - simple and reliable
const widgetGridStyles: Record<WidgetId, string> = {
  netWorth: 'md:col-span-6 lg:col-span-6',
  monthlyOverview: 'md:col-span-6 lg:col-span-6',
  accounts: 'md:col-span-6 lg:col-span-4',
  transactions: 'md:col-span-6 lg:col-span-4',
  budgets: 'md:col-span-6 lg:col-span-4',
  goals: 'md:col-span-6 lg:col-span-4',
  bills: 'md:col-span-6 lg:col-span-4',
  aiInsights: 'md:col-span-6 lg:col-span-4',
};

const widgetHeights: Record<WidgetId, string> = {
  netWorth: 'h-[280px]',
  monthlyOverview: 'h-[280px]',
  accounts: 'h-[320px]',
  transactions: 'h-[320px]',
  budgets: 'h-[320px]',
  goals: 'h-[320px]',
  bills: 'h-[320px]',
  aiInsights: 'h-[320px]',
};

export function DashboardGrid({
  visibleWidgets,
  netWorthData,
  monthlyOverviewData,
  accounts,
  transactions,
  budgets,
  goals,
  bills,
  aiInsight,
  onTransactionClick,
  onAccountSync,
  onContributeToGoal,
  onMarkBillPaid,
  onAIQuestion,
  onViewAIConversation,
}: DashboardGridProps) {
  // Widget renderer
  const renderWidget = (widgetId: WidgetId) => {
    switch (widgetId) {
      case 'netWorth':
        return <NetWorthWidget data={netWorthData} />;
      case 'monthlyOverview':
        return <MonthlyOverviewWidget data={monthlyOverviewData} />;
      case 'accounts':
        return <AccountsOverviewWidget accounts={accounts} onSync={onAccountSync} />;
      case 'transactions':
        return (
          <RecentTransactionsWidget
            transactions={transactions}
            onTransactionClick={onTransactionClick}
          />
        );
      case 'budgets':
        return <BudgetProgressWidget budgets={budgets} />;
      case 'goals':
        return <GoalsProgressWidget goals={goals} onContribute={onContributeToGoal} />;
      case 'bills':
        return <UpcomingBillsWidget bills={bills} onMarkAsPaid={onMarkBillPaid} />;
      case 'aiInsights':
        return (
          <AIInsightsWidget
            insight={aiInsight}
            onAskQuestion={onAIQuestion}
            onViewConversation={onViewAIConversation}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="grid grid-cols-12 gap-4">
      {visibleWidgets.map((widget) => (
        <div
          key={widget.id}
          className={`col-span-12 ${widgetGridStyles[widget.id]} ${widgetHeights[widget.id]}`}
        >
          {renderWidget(widget.id)}
        </div>
      ))}
    </div>
  );
}
