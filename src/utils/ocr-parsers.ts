/**
 * OCR Receipt Parsing Utilities
 * 
 * Regex-based extraction for European receipt formats.
 * Used by the frontend for testing and the Edge Function for actual parsing.
 */

export interface ParsedReceiptData {
  date: string | null;
  amount: number | null;
  merchantCandidate: string | null;
  rawText: string;
}

/**
 * Extract date from receipt text using European formats
 * Supports: dd-mm-yyyy, dd/mm/yyyy, dd.mm.yyyy, dd-mm-yy
 */
export function extractDate(text: string): string | null {
  const patterns = [
    // Full year patterns (European: day-month-year)
    /(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})/,
    // Short year patterns
    /(\d{1,2})[-/.](\d{1,2})[-/.](\d{2})/,
  ];

  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match) {
      const day = match[1].padStart(2, '0');
      const month = match[2].padStart(2, '0');
      let year = match[3];
      
      // Convert 2-digit year to 4-digit
      if (year.length === 2) {
        year = parseInt(year) > 50 ? `19${year}` : `20${year}`;
      }
      
      // Validate date parts (European format: day first, then month)
      const monthNum = parseInt(month);
      const dayNum = parseInt(day);
      if (monthNum >= 1 && monthNum <= 12 && dayNum >= 1 && dayNum <= 31) {
        return `${year}-${month}-${day}`;
      }
    }
  }
  
  return null;
}

/**
 * Extract total amount from receipt text
 * Handles € symbol, comma decimals, and looks for total keywords
 */
export function extractAmount(text: string): number | null {
  const lines = text.split('\n');
  const totalKeywords = [
    'totaal', 'total', 'te betalen', 'bedrag', 'som', 
    'subtotaal', 'amount', 'eindtotaal', 'pin', 'contant'
  ];
  
  // First, try to find amount near total keywords
  for (const line of lines) {
    const lowerLine = line.toLowerCase();
    if (totalKeywords.some(keyword => lowerLine.includes(keyword))) {
      // Look for amount pattern: €12,34 or 12.34 or 12,34
      const amountMatch = line.match(/€?\s*(\d+)[,.](\d{2})\b/);
      if (amountMatch) {
        const amount = parseFloat(`${amountMatch[1]}.${amountMatch[2]}`);
        if (amount > 0 && amount < 10000) {
          return amount;
        }
      }
    }
  }
  
  // Fallback: find the largest reasonable amount (likely the total)
  const allAmounts: number[] = [];
  const amountPattern = /€?\s*(\d+)[,.](\d{2})\b/g;
  let match;
  
  while ((match = amountPattern.exec(text)) !== null) {
    const amount = parseFloat(`${match[1]}.${match[2]}`);
    if (amount > 0 && amount < 10000) {
      allAmounts.push(amount);
    }
  }
  
  if (allAmounts.length > 0) {
    // Return the largest amount as it's likely the total
    return Math.max(...allAmounts);
  }
  
  return null;
}

/**
 * Extract merchant name from receipt text
 * Heuristic: usually the first meaningful line (not a date, separator, or identifier)
 */
export function extractMerchant(text: string): string | null {
  const lines = text.split('\n').filter(line => line.trim().length > 0);
  
  // Skip common header patterns
  const skipPatterns = [
    /^\d+$/, // Just numbers
    /^[\s\-=*_]+$/, // Separators
    /kassabon|receipt|bon|ticket/i, // Receipt identifiers
    /^\d{1,2}[-/]\d{1,2}[-/]\d{2,4}/, // Dates
    /^\d{2}:\d{2}/, // Times
    /^tel[:.]/i, // Phone numbers
    /^btw/i, // Tax identifiers
  ];
  
  for (const line of lines.slice(0, 5)) { // Check first 5 lines
    const trimmed = line.trim();
    
    // Skip if matches any skip pattern
    if (skipPatterns.some(pattern => pattern.test(trimmed))) {
      continue;
    }
    
    // Return first meaningful line (likely merchant name)
    if (trimmed.length >= 3 && trimmed.length <= 50) {
      return trimmed;
    }
  }
  
  return null;
}

/**
 * Parse receipt text and extract all transaction data
 */
export function parseReceiptText(rawText: string): ParsedReceiptData {
  return {
    date: extractDate(rawText),
    amount: extractAmount(rawText),
    merchantCandidate: extractMerchant(rawText),
    rawText,
  };
}

/**
 * Format amount for display (European locale)
 */
export function formatAmount(amount: number | null): string {
  if (amount === null) return '';
  return new Intl.NumberFormat('nl-NL', {
    style: 'currency',
    currency: 'EUR',
  }).format(amount);
}

/**
 * Parse date string to Date object
 */
export function parseDateString(dateStr: string | null): Date | null {
  if (!dateStr) return null;
  
  const parsed = new Date(dateStr);
  return isNaN(parsed.getTime()) ? null : parsed;
}
