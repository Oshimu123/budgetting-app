'use client';

import React, { useState } from 'react';
import Papa from 'papaparse';
import { Button } from '@/components/ui/button';
import { Upload, FileText, X } from 'lucide-react';
import { cn } from '@/lib/utils';

interface CSVUploaderProps {
  onDataParsed: (headers: string[], data: any[]) => void;
  className?: string;
}

export function CSVUploader({ onDataParsed, className }: CSVUploaderProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);
  const [parsing, setParsing] = useState(false);

  const handleFile = (file: File) => {
    if (file.type !== 'text/csv' && !file.name.endsWith('.csv')) {
      alert('Please upload a valid CSV file.');
      return;
    }

    setFileName(file.name);
    setParsing(true);

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        setParsing(false);
        if (results.meta.fields) {
          onDataParsed(results.meta.fields, results.data);
        } else {
          alert('Could not parse CSV headers. Please check the file format.');
        }
      },
      error: (error) => {
        setParsing(false);
        console.error('CSV Parsing Error:', error);
        alert('Error parsing CSV file.');
      }
    });
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  return (
    <div className={cn("w-full", className)}>
      {!fileName ? (
        <div
          className={cn(
            "border-2 border-dashed rounded-lg p-8 flex flex-col items-center justify-center text-center cursor-pointer transition-colors bg-muted/50 hover:bg-muted",
            isDragging ? "border-primary bg-primary/10" : "border-border"
          )}
          onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          onClick={() => document.getElementById('csv-upload-input')?.click()}
        >
          <div className="p-4 rounded-full bg-background mb-4 shadow-sm">
            <Upload className="h-6 w-6 text-muted-foreground" />
          </div>
          <h3 className="font-semibold text-lg mb-1">Upload CSV</h3>
          <p className="text-sm text-muted-foreground mb-4">
            Drag & drop or click to browse
          </p>
          <input
            id="csv-upload-input"
            type="file"
            accept=".csv"
            className="hidden"
            onChange={(e) => {
              if (e.target.files?.length) handleFile(e.target.files[0]);
            }}
          />
        </div>
      ) : (
        <div className="border rounded-lg p-4 flex items-center justify-between bg-muted/30">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded bg-background border">
              <FileText className="h-5 w-5 text-blue-500" />
            </div>
            <div>
              <p className="font-medium text-sm">{fileName}</p>
              <p className="text-xs text-muted-foreground">
                {parsing ? 'Parsing...' : 'Ready to import'}
              </p>
            </div>
          </div>
          <Button variant="ghost" size="icon" onClick={() => setFileName(null)}>
            <X className="h-4 w-4" />
          </Button>
        </div>
      )}
    </div>
  );
}
