'use client';

import { useState, useCallback } from 'react';
import imageCompression from 'browser-image-compression';
import { createClient } from '@/utils/supabase/client';

export interface ReceiptProcessingResult {
  merchant: string;
  date: string | null;
  amount: number | null;
  category_suggestion: string | null;
  raw_text: string;
  confidence: number;
}

interface UseReceiptProcessorResult {
  processReceipt: (file: File) => Promise<ReceiptProcessingResult | null>;
  isLoading: boolean;
  isCompressing: boolean;
  isUploading: boolean;
  isProcessing: boolean;
  error: string | null;
  progress: 'idle' | 'compressing' | 'uploading' | 'processing' | 'complete' | 'error';
}

const COMPRESSION_OPTIONS = {
  maxSizeMB: 1,
  maxWidthOrHeight: 1920,
  useWebWorker: true,
  fileType: 'image/jpeg' as const,
};

export function useReceiptProcessor(): UseReceiptProcessorResult {
  const [isCompressing, setIsCompressing] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [progress, setProgress] = useState<UseReceiptProcessorResult['progress']>('idle');

  const supabase = createClient();

  const processReceipt = useCallback(async (file: File): Promise<ReceiptProcessingResult | null> => {
    setError(null);
    setProgress('compressing');
    setIsCompressing(true);

    try {
      // Get current user
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      if (userError || !user) {
        throw new Error('Please sign in to process receipts');
      }

      // Step 1: Compress image
      console.log('Compressing image...', {
        originalSize: (file.size / 1024 / 1024).toFixed(2) + ' MB',
      });
      
      let compressedFile: File;
      try {
        compressedFile = await imageCompression(file, COMPRESSION_OPTIONS);
        console.log('Compression complete:', {
          compressedSize: (compressedFile.size / 1024 / 1024).toFixed(2) + ' MB',
          reduction: ((1 - compressedFile.size / file.size) * 100).toFixed(0) + '%',
        });
      } catch (compressionError) {
        console.warn('Compression failed, using original file:', compressionError);
        compressedFile = file;
      }
      
      setIsCompressing(false);
      setProgress('uploading');
      setIsUploading(true);

      // Step 2: Upload to receipts-temp bucket
      const fileExt = 'jpg'; // We convert to JPEG during compression
      const fileName = `${user.id}/${Date.now()}.${fileExt}`;

      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('receipts-temp')
        .upload(fileName, compressedFile, {
          contentType: 'image/jpeg',
          upsert: false,
        });

      if (uploadError) {
        console.error('Upload error:', uploadError);
        throw new Error('Failed to upload receipt. Please try again.');
      }

      setIsUploading(false);
      setProgress('processing');
      setIsProcessing(true);

      // Step 3: Invoke Edge Function
      const { data: processData, error: processError } = await supabase.functions.invoke(
        'process-receipt',
        {
          body: { path: uploadData.path },
        }
      );

      if (processError) {
        console.error('Processing error:', processError);
        throw new Error('Could not read receipt. Please try again or enter details manually.');
      }

      // Step 4: Clean up temp file (optional, non-blocking)
      supabase.storage
        .from('receipts-temp')
        .remove([uploadData.path])
        .catch(console.warn);

      setIsProcessing(false);
      setProgress('complete');

      return processData as ReceiptProcessingResult;

    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to process receipt';
      setError(errorMessage);
      setProgress('error');
      setIsCompressing(false);
      setIsUploading(false);
      setIsProcessing(false);
      return null;
    }
  }, [supabase]);

  return {
    processReceipt,
    isLoading: isCompressing || isUploading || isProcessing,
    isCompressing,
    isUploading,
    isProcessing,
    error,
    progress,
  };
}
