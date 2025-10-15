import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

export type ExportRow = Record<string, any>;

export function exportToXLSX(rows: ExportRow[], options: { headers: string[]; sheetName: string; fileName: string }){
  const { headers, sheetName, fileName } = options;
  const ws = XLSX.utils.json_to_sheet(rows, { header: headers as any });
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, sheetName);
  XLSX.writeFile(wb, fileName.endsWith('.xlsx') ? fileName : `${fileName}.xlsx`);
}

export function exportToPDF(rows: any[][], options: { headerRow: string[]; title?: string; fileName: string; landscape?: boolean; fontSize?: number }){
  const { headerRow, title, fileName, landscape = true, fontSize = 8 } = options;
  const doc = new jsPDF({ orientation: landscape ? 'landscape' : 'portrait' });
  const head = [headerRow];
  autoTable(doc, {
    head,
    body: rows,
    styles: { fontSize },
    headStyles: { fillColor: [25,118,210] },
    margin: { top: 14 },
    didDrawPage: (data) => {
      if (title) { doc.setFontSize(12); doc.text(title, data.settings.margin.left, 10); }
    }
  });
  doc.save(fileName.endsWith('.pdf') ? fileName : `${fileName}.pdf`);
}

export function exportToCSVUrl(baseUrl: string, params?: Record<string, string | number | boolean | undefined | null>){
  const usp = new URLSearchParams();
  Object.entries(params || {}).forEach(([k,v])=>{ if (v !== undefined && v !== null && v !== '') usp.set(k, String(v)); });
  const url = `${baseUrl}${baseUrl.includes('?') ? '&' : '?'}${usp.toString()}`;
  window.open(url, '_blank');
}

export function exportToCSV(rows: ExportRow[], options: { headers: string[]; fileName: string; delimiter?: string }){
  const { headers, fileName, delimiter = ',' } = options;
  const escape = (val: any) => {
    const s = (val ?? '').toString();
    // wrap in quotes and escape internal quotes
    const escaped = '"' + s.replace(/"/g, '""') + '"';
    return escaped;
  };
  const lines: string[] = [];
  lines.push(headers.map(h => escape(h)).join(delimiter));
  for (const row of rows) {
    const line = headers.map(h => escape((row as any)[h])).join(delimiter);
    lines.push(line);
  }
  const csv = '\ufeff' + lines.join('\r\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  link.href = url;
  link.download = fileName.endsWith('.csv') ? fileName : `${fileName}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
