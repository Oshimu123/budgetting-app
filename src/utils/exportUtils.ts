import { format } from 'date-fns';

export async function exportTransactionsToCSV(transactions: any[], filename = 'transactions.csv') {
  if (!transactions || transactions.length === 0) {
    alert('No transactions to export.');
    return;
  }

  // Define headers
  const headers = ['Date', 'Merchant', 'Description', 'Amount', 'Type', 'Category', 'Account', 'Notes'];

  // Map data to CSV rows
  const rows = transactions.map(tx => [
    format(new Date(tx.date), 'yyyy-MM-dd'),
    `"${(tx.merchant_name || '').replace(/"/g, '""')}"`, // Escape quotes
    `"${(tx.description || '').replace(/"/g, '""')}"`,
    tx.amount,
    tx.type,
    `"${(tx.categories?.name || 'Uncategorized').replace(/"/g, '""')}"`,
    `"${(tx.accounts?.name || '').replace(/"/g, '""')}"`,
    `"${(tx.notes || '').replace(/"/g, '""')}"`,
  ]);

  // Combine headers and rows
  const csvContent = [
    headers.join(','),
    ...rows.map(row => row.join(','))
  ].join('\n');

  // Create Blob
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  
  // Trigger Download
  const link = document.createElement('a');
  if (link.download !== undefined) {
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
}
