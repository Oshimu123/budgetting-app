'use client';

import { MonthlyOverviewWidget } from '@/components/widgets/MonthlyOverviewWidget';
import { NetWorthWidget } from '@/components/widgets/NetWorthWidget';
import { mockMonthlyOverview, mockNetWorthData } from '@/lib/mockData';

export default function ReportsPage() {
  return (
    <div className="p-6 space-y-6">
       <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Reports</h1>
      </div>
      <div className="grid gap-6 md:grid-cols-2">
        <NetWorthWidget data={mockNetWorthData} />
        <MonthlyOverviewWidget data={mockMonthlyOverview} />
      </div>
    </div>
  );
}
