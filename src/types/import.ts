export type BatchSource = 'OCR' | 'CSV' | 'BANK_API';
export type ImportItemStatus = 'PENDING' | 'APPROVED' | 'DUPLICATE' | 'REJECTED';

export interface ImportConfig {
  source: BatchSource;
  filename?: string;
  fieldMapping?: Record<string, string>; // CSV Header -> System Field
}

export interface ImportItem {
  id: string; // temporary frontend ID or UUID from DB
  date: string;
  amount: number;
  merchant: string;
  description?: string;
  category_id?: string;
  currency?: string;
  
  // Duplicate Detection
  is_duplicate?: boolean;
  duplicate_of_id?: string;
  confidence_score?: number;
  
  status: ImportItemStatus;
  
  // Raw data for debugging or fallback
  original_data?: any;
}

export interface CSVColumnMapping {
  csvHeader: string;
  systemField: 'date' | 'amount' | 'merchant' | 'description' | 'category' | null;
}
