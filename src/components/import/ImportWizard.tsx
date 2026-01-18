'use client';

import React, { useState } from 'react';
import { CSVUploader } from './CSVUploader';
import { ColumnMapper } from './ColumnMapper';
import { ImportReviewTable } from './ImportReviewTable';
import { ImagePreprocessor } from '@/components/ocr/ImagePreprocessor';
import { importService } from '@/services/importService';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'; // Assuming Tabs component exists, or I will use simple buttons
import { Loader2, CheckCircle, FileText, ScanLine } from 'lucide-react';

type Step = 'UPLOAD' | 'MAP' | 'REVIEW' | 'COMPLETE';

export function ImportWizard() {
  const [step, setStep] = useState<Step>('UPLOAD');
  const [mode, setMode] = useState<'CSV' | 'OCR'>('CSV');
  const [csvData, setCsvData] = useState<any[]>([]);
  const [headers, setHeaders] = useState<string[]>([]);
  const [batchId, setBatchId] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);

  // CSV: Step 1 -> 2
  const handleDataParsed = (headers: string[], data: any[]) => {
    setHeaders(headers);
    setCsvData(data);
    setStep('MAP');
  };

  // CSV: Step 2 -> 3
  const handleMappingComplete = async (mapping: Record<string, string>) => {
    try {
      setProcessing(true);
      const id = await importService.createBatch({
        source: 'CSV',
        filename: 'upload.csv',
        fieldMapping: mapping
      }, csvData);
      
      setBatchId(id);
      setStep('REVIEW');
    } catch (e) {
      console.error(e);
      alert("Failed to process batch");
    } finally {
      setProcessing(false);
    }
  };

  // OCR: Process Image
  const handleImageProcessed = async (file: File) => {
    try {
      setProcessing(true);
      // 1. Send to OCR Service
      const ocrResult = await importService.processReceipt(file);
      
      // 2. Create Batch with single item
      const id = await importService.createBatch({
        source: 'OCR',
        filename: file.name
      }, [ocrResult]); // Pass as array
      
      setBatchId(id);
      setStep('REVIEW');
    } catch (e) {
      console.error(e);
      alert("Failed to process receipt");
    } finally {
      setProcessing(false);
    }
  };

  // Step 3: Review Complete
  const handleReviewComplete = () => {
    setStep('COMPLETE');
  };

  if (processing) {
    return (
      <div className="flex flex-col items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin mb-4 text-primary" />
        <p className="text-muted-foreground">Processing import...</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      
      {step === 'UPLOAD' && (
        <Card>
          <CardContent className="pt-6">
            <h2 className="text-xl font-semibold mb-6">Import Transactions</h2>
            
            <div className="flex gap-4 mb-6">
              <Button 
                variant={mode === 'CSV' ? 'default' : 'outline'} 
                onClick={() => setMode('CSV')}
                className="flex-1"
              >
                <FileText className="mr-2 h-4 w-4" />
                Upload CSV
              </Button>
              <Button 
                variant={mode === 'OCR' ? 'default' : 'outline'} 
                onClick={() => setMode('OCR')}
                className="flex-1"
              >
                <ScanLine className="mr-2 h-4 w-4" />
                Scan Receipt
              </Button>
            </div>

            {mode === 'CSV' ? (
              <CSVUploader onDataParsed={handleDataParsed} />
            ) : (
              <div className="flex flex-col items-center justify-center p-8 border-2 border-dashed rounded-lg bg-muted/50">
                <p className="mb-4 text-muted-foreground text-center">
                  Upload a receipt image to auto-extract transaction details.
                </p>
                <ImagePreprocessor 
                  onImageProcessed={handleImageProcessed}
                />
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {step === 'MAP' && (
        <ColumnMapper 
          filesHeaders={headers} 
          onMappingComplete={handleMappingComplete} 
        />
      )}

      {step === 'REVIEW' && batchId && (
        <Card>
          <CardContent className="pt-6">
            <ImportReviewTable 
              batchId={batchId} 
              onComplete={handleReviewComplete} 
            />
          </CardContent>
        </Card>
      )}

      {step === 'COMPLETE' && (
        <div className="text-center py-12">
          <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-2">Import Complete!</h2>
          <p className="text-muted-foreground mb-6">
            Your transactions have been successfully imported and added to your ledger.
          </p>
          <Button onClick={() => { setStep('UPLOAD'); setBatchId(null); }}>Import Another File</Button>
        </div>
      )}
    </div>
  );
}
