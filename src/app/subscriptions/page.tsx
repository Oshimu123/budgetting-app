'use client';

import { UpcomingBillsWidget } from '@/components/widgets/UpcomingBillsWidget';
import { mockBills } from '@/lib/mockData';

export default function SubscriptionsPage() {
  return (
    <div className="p-6 space-y-6">
       <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Subscriptions & Bills</h1>
      </div>
      <UpcomingBillsWidget 
        bills={mockBills} 
        onMarkAsPaid={(b) => console.log('Paid', b)}
      />
    </div>
  );
}
