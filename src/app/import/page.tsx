'use client';

import React from 'react';
import { ImportWizard } from '@/components/import/ImportWizard';
import { ImagePreprocessor } from '@/components/ocr/ImagePreprocessor';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';

export default function ImportPage() {
  return (
    <div className="container mx-auto py-8 space-y-8">
      <div className="flex items-center gap-4">
        <Link href="/">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <h1 className="text-3xl font-bold tracking-tight">Import Transactions</h1>
      </div>

      <div className="grid gap-8">
        {/* Placeholder for OCR Trigger if we want to integrate it here directly or via Wizard */}
        {/* Currently Wizard handles CSV. We can add tabs later. */}
        
        <ImportWizard />
        
        {/* Helper text or additional options */}
        <div className="text-center text-sm text-muted-foreground mt-8">
          <p>Supported formats: CSV. Max file size: 5MB.</p>
        </div>
      </div>
    </div>
  );
}
