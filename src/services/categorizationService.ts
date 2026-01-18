import { createClient } from '@/utils/supabase/client';

export type MatchType = 'CONTAINS' | 'EXACT' | 'STARTS_WITH';

export interface CategoryRule {
  id: string;
  user_id: string;
  keyword: string;
  match_type: MatchType;
  category_id: string;
}

export interface CategorizationResult {
  categoryId: string | null;
  method: 'RULE' | 'HISTORY' | 'AI' | null;
  confidence: number; // 0-1
  isAiCategorized: boolean;
}

const supabase = createClient();

export const categorizationService = {
  /**
   * Main entry point for the Waterfall Categorization Strategy.
   * 1. Rules (Highest Priority)
   * 2. History (Learning Mode)
   * 3. AI (Fallback)
   */
  async categorizeTransaction(
    description: string,
    merchantName?: string | null
  ): Promise<CategorizationResult> {
    const textToAnalyze = (merchantName || description).toLowerCase().trim();

    // Step A: Explicit Rules
    const ruleResult = await this.matchRules(textToAnalyze);
    if (ruleResult) return ruleResult;

    // Step B: Historical Patterns
    if (merchantName) {
      const historyResult = await this.matchHistory(merchantName);
      if (historyResult) return historyResult;
    }

    // Step C: AI Fallback
    return await this.predictCategoryAI(description, merchantName);
  },

  /**
   * Step A: Check user-defined rules
   */
  async matchRules(text: string): Promise<CategorizationResult | null> {
    const { data: rules, error } = await supabase
      .from('category_rules' as any)
      .select('*')
      .returns<CategoryRule[]>();

    if (error || !rules) {
      console.error('Error fetching category rules:', error);
      return null;
    }

    for (const rule of rules as CategoryRule[]) {
      const keyword = rule.keyword.toLowerCase();
      let isMatch = false;

      switch (rule.match_type) {
        case 'EXACT':
          isMatch = text === keyword;
          break;
        case 'STARTS_WITH':
          isMatch = text.startsWith(keyword);
          break;
        case 'CONTAINS':
          isMatch = text.includes(keyword);
          break;
      }

      if (isMatch) {
        return {
          categoryId: rule.category_id,
          method: 'RULE',
          confidence: 1.0,
          isAiCategorized: false,
        };
      }
    }

    return null;
  },

  /**
   * Step B: Check historical data
   * Logic: If > 3 occurrences exist and > 90% share the same category_id
   */
  async matchHistory(merchantName: string): Promise<CategorizationResult | null> {
    // Look back 6 months
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const { data: transactions, error } = await supabase
      .from('transactions')
      .select('category_id')
      .eq('merchant', merchantName)
      .gte('date', sixMonthsAgo.toISOString())
      .not('category_id', 'is', null);

    if (error || !transactions || transactions.length < 3) return null;

    // Count occurrences
    const counts: Record<string, number> = {};
    let maxCount = 0;
    let bestCategory = null;

    for (const tx of transactions) {
      const cid = tx.category_id as string;
      counts[cid] = (counts[cid] || 0) + 1;
      if (counts[cid] > maxCount) {
        maxCount = counts[cid];
        bestCategory = cid;
      }
    }

    const total = transactions.length;
    const ratio = maxCount / total;

    if (bestCategory && ratio >= 0.9) {
      return {
        categoryId: bestCategory,
        method: 'HISTORY',
        confidence: ratio,
        isAiCategorized: false,
      };
    }

    return null;
  },

  /**
   * Step C: AI Service Integration
   * For now, this is a placeholder/mock.
   * In a real implementation, this would call a Supabase Edge Function that proxies to OpenAI.
   */
  async predictCategoryAI(
    description: string,
    merchantName?: string | null
  ): Promise<CategorizationResult> {
    // TODO: Implement Edge Function call
    // const { data, error } = await supabase.functions.invoke('categorize-transaction', { body: { description, merchantName } })
    
    console.log('[Mock AI] Categorizing:', description);
    
    // Return a safe default or null result for now to indicate AI couldn't decide or wasn't run
    return {
      categoryId: null,
      method: null,
      confidence: 0,
      isAiCategorized: false, // Set to true once AI is actually hooked up
    };
  }
};
