'use client';

import { useState } from 'react';
import { Send, Sparkles, MessageSquare, Lightbulb, AlertTriangle, Info } from 'lucide-react';
import { WidgetWrapper } from '@/components/WidgetWrapper';
import type { AIInsight } from '@/types';

interface AIInsightsWidgetProps {
  insight: AIInsight;
  isLoading?: boolean;
  onAskQuestion?: (question: string) => void;
  onViewConversation?: () => void;
}

const insightIcons: Record<AIInsight['type'], typeof Lightbulb> = {
  tip: Lightbulb,
  warning: AlertTriangle,
  info: Info,
};

const insightColors: Record<AIInsight['type'], string> = {
  tip: 'bg-green-500/10 text-green-600 dark:text-green-400 border-green-500/20',
  warning: 'bg-yellow-500/10 text-yellow-600 dark:text-yellow-400 border-yellow-500/20',
  info: 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20',
};

export function AIInsightsWidget({
  insight,
  isLoading,
  onAskQuestion,
  onViewConversation,
}: AIInsightsWidgetProps) {
  const [question, setQuestion] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (question.trim() && onAskQuestion) {
      onAskQuestion(question.trim());
      setQuestion('');
    }
  };

  const Icon = insightIcons[insight.type];
  const colorClass = insightColors[insight.type];

  return (
    <WidgetWrapper title="AI Insights" isLoading={isLoading}>
      <div className="space-y-4 h-full flex flex-col">
        {/* Latest Insight */}
        <div className={`p-4 rounded-lg border ${colorClass}`}>
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-lg bg-current/10">
              <Icon className="h-5 w-5" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-2">
                <Sparkles className="h-4 w-4" />
                <span className="text-xs font-medium uppercase tracking-wider">AI Insight</span>
              </div>
              <p className="text-sm leading-relaxed">{insight.message}</p>
            </div>
          </div>
        </div>

        {/* Quick Question Input */}
        <form onSubmit={handleSubmit} className="mt-auto">
          <div className="relative">
            <input
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Ask a question about your finances..."
              className="w-full pl-4 pr-12 py-3 bg-secondary/50 border border-border/50 rounded-lg text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all"
            />
            <button
              type="submit"
              disabled={!question.trim()}
              className="absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-lg bg-primary text-primary-foreground disabled:opacity-50 disabled:cursor-not-allowed hover:bg-primary/90 transition-colors"
            >
              <Send className="h-4 w-4" />
            </button>
          </div>
        </form>

        {/* View Conversation Link */}
        {onViewConversation && (
          <button
            onClick={onViewConversation}
            className="flex items-center justify-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            <MessageSquare className="h-4 w-4" />
            <span>View full conversation</span>
          </button>
        )}
      </div>
    </WidgetWrapper>
  );
}
