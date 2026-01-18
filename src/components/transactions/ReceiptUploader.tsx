'use client';

import * as React from 'react';
import { Camera, Upload, Loader2, CheckCircle2, AlertCircle, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useReceiptProcessor, ReceiptProcessingResult } from '@/hooks/useReceiptProcessor';

interface ReceiptUploaderProps {
  onProcessed: (result: ReceiptProcessingResult) => void;
  onError?: (error: string) => void;
  className?: string;
}

const progressMessages = {
  idle: 'Upload a receipt to auto-fill the form',
  compressing: 'Compressing image...',
  uploading: 'Uploading receipt...',
  processing: 'Reading receipt (this may take a few seconds)...',
  complete: 'Receipt processed!',
  error: 'Could not read receipt',
};

export function ReceiptUploader({ onProcessed, onError, className }: ReceiptUploaderProps) {
  const [isDragging, setIsDragging] = React.useState(false);
  const [previewUrl, setPreviewUrl] = React.useState<string | null>(null);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const {
    processReceipt,
    isLoading,
    progress,
    error,
  } = useReceiptProcessor();

  const handleFile = React.useCallback(async (file: File) => {
    if (!file.type.startsWith('image/')) {
      onError?.('Please upload an image file');
      return;
    }

    // Create preview
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);

    // Process receipt
    const result = await processReceipt(file);
    
    if (result) {
      onProcessed(result);
    } else if (error) {
      onError?.(error);
    }

    // Clean up preview URL
    URL.revokeObjectURL(url);
  }, [processReceipt, onProcessed, onError, error]);

  const handleDrop = React.useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    const file = e.dataTransfer.files[0];
    if (file) {
      handleFile(file);
    }
  }, [handleFile]);

  const handleDragOver = React.useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = React.useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFile(file);
    }
    // Reset input so same file can be selected again
    e.target.value = '';
  };

  const getIcon = () => {
    switch (progress) {
      case 'compressing':
      case 'uploading':
      case 'processing':
        return <Loader2 className="h-8 w-8 animate-spin text-primary" />;
      case 'complete':
        return <CheckCircle2 className="h-8 w-8 text-green-500" />;
      case 'error':
        return <AlertCircle className="h-8 w-8 text-destructive" />;
      default:
        return previewUrl ? (
          <Sparkles className="h-8 w-8 text-primary" />
        ) : (
          <div className="flex gap-2">
            <Camera className="h-8 w-8 text-muted-foreground" />
            <Upload className="h-8 w-8 text-muted-foreground" />
          </div>
        );
    }
  };

  return (
    <div className={cn('relative', className)}>
      {/* Main Drop Zone */}
      <div
        onClick={handleClick}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        className={cn(
          'relative flex flex-col items-center justify-center gap-3 p-6',
          'border-2 border-dashed rounded-xl cursor-pointer transition-all duration-200',
          'hover:border-primary/50 hover:bg-primary/5',
          isDragging && 'border-primary bg-primary/10 scale-[1.02]',
          isLoading && 'pointer-events-none',
          progress === 'complete' && 'border-green-500/50 bg-green-500/5',
          progress === 'error' && 'border-destructive/50 bg-destructive/5',
          !isLoading && 'border-muted-foreground/25'
        )}
      >
        {/* Preview Image (faded in background) */}
        {previewUrl && isLoading && (
          <div 
            className="absolute inset-0 opacity-20 rounded-xl overflow-hidden"
            style={{
              backgroundImage: `url(${previewUrl})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
            }}
          />
        )}

        {/* Icon */}
        <div className="relative z-10">
          {getIcon()}
        </div>

        {/* Status Message */}
        <div className="relative z-10 text-center">
          <p className={cn(
            'text-sm font-medium',
            progress === 'error' && 'text-destructive',
            progress === 'complete' && 'text-green-600',
            isLoading && 'text-primary'
          )}>
            {progressMessages[progress]}
          </p>
          
          {progress === 'idle' && (
            <p className="text-xs text-muted-foreground mt-1">
              Take a photo or drag & drop an image
            </p>
          )}
          
          {error && progress === 'error' && (
            <p className="text-xs text-muted-foreground mt-1">
              You can still enter details manually below
            </p>
          )}
        </div>

        {/* Progress Indicator */}
        {isLoading && (
          <div className="relative z-10 w-full max-w-[200px] h-1.5 bg-muted rounded-full overflow-hidden">
            <div 
              className="h-full bg-primary rounded-full transition-all duration-500"
              style={{
                width: progress === 'compressing' ? '33%' : 
                       progress === 'uploading' ? '66%' : 
                       progress === 'processing' ? '90%' : '100%'
              }}
            />
          </div>
        )}
      </div>

      {/* Hidden File Input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={handleFileSelect}
        disabled={isLoading}
      />

      {/* AI Badge */}
      <div className="absolute -top-2 -right-2 flex items-center gap-1 px-2 py-0.5 bg-gradient-to-r from-violet-500 to-purple-600 text-white text-xs font-medium rounded-full shadow-lg">
        <Sparkles className="h-3 w-3" />
        AI OCR
      </div>
    </div>
  );
}
