'use client';

import { AIInsightsWidget } from '@/components/widgets/AIInsightsWidget';
import { mockAIInsight } from '@/lib/mockData';

export default function AdvisorPage() {
  return (
    <div className="p-6 space-y-6">
       <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">AI Financial Advisor</h1>
      </div>
      <AIInsightsWidget 
        insight={mockAIInsight} 
        onAskQuestion={(q) => console.log('Ask', q)}
        onViewConversation={() => console.log('View conv')}
      />
    </div>
  );
}
