// src/lib/createEstimatePdf.ts
/* eslint-disable @typescript-eslint/no-explicit-any */
import type { CartItem } from '@/types';

export async function createEstimatePdf(
  items: CartItem[],
  customer: {
    name: string;
    email?: string;
    phone?: string;
    alternate?: string;
    district?: string;
    address?: string;
    pinCode?: string;
  },
  meta?: {
    estimateNo?: string | number;
    estimateDate?: string;
    shopName?: string;
    shopAddress?: string;
    orderValue?: number;
  }
): Promise<{ blob: Blob; fileName: string }> {
  if (typeof window === 'undefined') throw new Error('createEstimatePdf must be called in the browser');

  // dynamic import (client-side)
  const jsPDFModule = await import('jspdf');
  const { jsPDF } = jsPDFModule as any;

  const autoTableModule = await import('jspdf-autotable');
  const autoTable: any = (autoTableModule as any).default ?? (autoTableModule as any);

  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 36;
  let y = margin;

  const shopName = meta?.shopName ?? 'BUTTERFLY TRADERS';
  const shopAddress = meta?.shopAddress ?? 'NEAR RTO OFFICE - SIVAKASI';

  // Header bar
  doc.setFillColor(240, 240, 240);
  doc.rect(margin, y, pageWidth - margin * 2, 36, 'F');
  doc.setFontSize(14);
  doc.setFont(undefined, 'bold');
  doc.text('ESTIMATE', pageWidth / 2, y + 24, { align: 'center' });
  y += 48;

  // Shop name & address (centered)
  doc.setFontSize(12);
  doc.setFont(undefined, 'bold');
  doc.text(String(shopName), pageWidth / 2, y, { align: 'center' });
  doc.setFont(undefined, 'normal');
  y += 16;
  doc.setFontSize(10);
  doc.text(String(shopAddress), pageWidth / 2, y, { align: 'center' });
  y += 26;

  // Client details (left) and estimate details (right)
  const leftX = margin;
  const rightX = pageWidth / 2 + 10;

  doc.setFontSize(10);
  doc.setFont(undefined, 'bold');
  doc.text('Client Details :', leftX, y);
  doc.text('Estimate Details :', rightX, y);
  y += 14;

  doc.setFont(undefined, 'normal');

  // Print client details one by one to avoid overlap
  const clientLines = [
    `Client Name : ${customer.name ?? ''}`,
    `Address : ${customer.address ?? ''}`,
    `District : ${customer.district ?? ''}`,
    `Pin Code : ${customer.pinCode ?? ''}`,
    `Mobile No : ${customer.phone ?? ''}`,
    `Alternate : ${customer.alternate ?? ''}`,
    `Email : ${customer.email ?? ''}`,
  ];

  const leftLineHeight = 12;
  clientLines.forEach((ln, idx) => {
    const ly = y + idx * leftLineHeight;
    const maxWidth = pageWidth / 2 - margin - 10;
    const split = doc.splitTextToSize(ln, maxWidth);
    doc.text(split, leftX, ly);
  });

  const estimateNoText = `Estimate No : ${meta?.estimateNo ?? ''}`;
  const estimateDateText = `Estimate Date : ${meta?.estimateDate ?? new Date().toLocaleDateString()}`;
  const estLines = [estimateNoText, estimateDateText];
  estLines.forEach((ln, idx) => {
    const ly = y + idx * leftLineHeight;
    doc.text(ln, rightX, ly);
  });

  const clientBlockLines = Math.max(
    clientLines.reduce((acc, ln) => {
      const maxWidth = pageWidth / 2 - margin - 10;
      const split = doc.splitTextToSize(ln, maxWidth);
      return acc + split.length;
    }, 0),
    estLines.length
  );
  y += clientBlockLines * leftLineHeight + 8;

  // Table body
  const body = items.map((it, idx) => {
    const prod: any = it.product;
    const qty = it.quantity;
    const rate = Number(prod.price ?? 0);
    const amount = rate * qty;
    return [
      String(idx + 1).padStart(2, '0'),
      String(prod.sNo ?? ''),
      String(prod.name ?? ''),
      String(qty),
      rate.toFixed(2),
      amount.toFixed(2),
    ];
  });

  const availableWidth = pageWidth - margin * 2;
  const colWidths = {
    0: Math.round(availableWidth * 0.06),
    1: Math.round(availableWidth * 0.06),
    2: Math.round(availableWidth * 0.48),
    3: Math.round(availableWidth * 0.08),
    4: Math.round(availableWidth * 0.11),
    5: Math.round(availableWidth * 0.11),
  };

  autoTable(doc, {
    startY: y,
    head: [['S.No', 'ID', 'Product Name', 'Quantity', 'Rate', 'Amount']],
    body,
    styles: { fontSize: 9, cellPadding: 6 },
    headStyles: { fillColor: [230, 230, 230], textColor: 20, fontStyle: 'bold' },
    margin: { left: margin, right: margin },
    theme: 'grid',
    columnStyles: {
      0: { cellWidth: colWidths[0] },
      1: { cellWidth: colWidths[1] },
      2: { cellWidth: colWidths[2] },
      3: { cellWidth: colWidths[3], halign: 'center' },
      4: { cellWidth: colWidths[4], halign: 'right' },
      5: { cellWidth: colWidths[5], halign: 'right' },
    },
  });

  const lastAutoTable: any = (doc as any).lastAutoTable ?? (doc as any).previousAutoTable ?? undefined;
  const finalY: number = lastAutoTable?.finalY ?? (y + (body.length + 5) * 14);
  let afterTableY = finalY + 12;

  const rightColW = 220;
  const rightColX = pageWidth - margin - rightColW;
  if (afterTableY + 140 > pageHeight - margin) {
    doc.addPage();
    afterTableY = margin + 12;
  }

  const goodsValue = items.reduce((s, it) => s + Number(it.product.price ?? 0) * it.quantity, 0);
  const discountPercent = 0;
  const discountValue = 0;
  const subTotal = goodsValue - discountValue;
  const tax = 0;
  const packing = 0;
  const netAmount = subTotal + tax + packing;

  doc.setFontSize(10);
  doc.setFont(undefined, 'normal');

  doc.setDrawColor(200);
  doc.rect(rightColX, afterTableY - 6, rightColW, 84, 'S');

  doc.text('Goods Value :', rightColX + 8, afterTableY + 8);
  doc.text(`₹${goodsValue.toFixed(2)}`, rightColX + rightColW - 8, afterTableY + 8, { align: 'right' });

  doc.text('Discount % :', rightColX + 8, afterTableY + 24);
  doc.text(`${discountPercent}`, rightColX + rightColW - 8, afterTableY + 24, { align: 'right' });

  doc.text('Sub-Total :', rightColX + 8, afterTableY + 40);
  doc.text(`₹${subTotal.toFixed(2)}`, rightColX + rightColW - 8, afterTableY + 40, { align: 'right' });

  doc.text('Tax-Per % :', rightColX + 8, afterTableY + 56);
  doc.text(`${tax.toFixed(2)}`, rightColX + rightColW - 8, afterTableY + 56, { align: 'right' });

  doc.text('Packing % :', rightColX + 8, afterTableY + 72);
  doc.text(`${packing.toFixed(2)}`, rightColX + rightColW - 8, afterTableY + 72, { align: 'right' });

  const bottomY = afterTableY + 100;
  doc.setDrawColor(200);
  doc.line(rightColX, bottomY - 6, rightColX + rightColW, bottomY - 6);
  doc.setFont(undefined, 'bold');
  doc.text('Net Amount :', rightColX + 8, bottomY + 10);
  doc.text(`₹${netAmount.toFixed(2)}`, rightColX + rightColW - 8, bottomY + 10, { align: 'right' });

  doc.setFont(undefined, 'normal');
  doc.setFontSize(9);
  const words = numberToWords(Math.round(netAmount)) || 'Zero';
  const wordsY = bottomY + 40;
  const wordsText = '(Rupees In Words) : ' + words;
  const wrappedWords = doc.splitTextToSize(wordsText, pageWidth - margin * 2);
  doc.text(wrappedWords, margin, wordsY);

  doc.text('* This Symbol Notify Non-Discount (Net-Rate) Items.', margin, wordsY + (wrappedWords.length * 12) + 6);

  // Build safe filename
  const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const estimateNoSafe = String(meta?.estimateNo ?? '').replace(/\s+/g, '_') || 'estimate';
  const fileName = `estimate_${estimateNoSafe}_${dateStr}.pdf`;

  // Try to get PDF blob
  // preferred: output('blob')
  // fallback: datauristring -> convert base64 -> Blob
  // @ts-ignore
  let pdfBlob: Blob | null = null;
  try {
    // some jsPDF builds expose output('blob')
    // @ts-ignore
    if (typeof doc.output === 'function') {
      // @ts-ignore
      const maybeBlob = doc.output('blob');
      if (maybeBlob instanceof Blob) {
        pdfBlob = maybeBlob as Blob;
      }
    }
  } catch (e) {
    // ignore and fallback below
  }

  if (!pdfBlob) {
    try {
      // fallback to datauri
      // @ts-ignore
      const dataUri: string = doc.output && typeof doc.output === 'function' ? (doc.output('datauristring') as string) : '';
      const base64 = dataUri ? dataUri.split(',')[1] : null;
      if (base64) {
        const byteChars = atob(base64);
        const byteNumbers = new Array(byteChars.length);
        for (let i = 0; i < byteChars.length; i++) byteNumbers[i] = byteChars.charCodeAt(i);
        const byteArray = new Uint8Array(byteNumbers);
        pdfBlob = new Blob([byteArray], { type: 'application/pdf' });
      }
    } catch (e) {
      // failed fallback
      pdfBlob = null;
    }
  }

  if (!pdfBlob) {
    throw new Error('Unable to generate PDF blob');
  }

  return { blob: pdfBlob, fileName };
}

/** small helper to convert number to words (very small/simple english) */
function numberToWords(n: number): string {
  if (!Number.isFinite(n) || n === 0) return 'Zero';
  const units = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'];
  const teens = [
    'Ten',
    'Eleven',
    'Twelve',
    'Thirteen',
    'Fourteen',
    'Fifteen',
    'Sixteen',
    'Seventeen',
    'Eighteen',
    'Nineteen',
  ];
  const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

  const toWords = (num: number): string => {
    if (num < 10) return units[num];
    if (num < 20) return teens[num - 10];
    if (num < 100) return tens[Math.floor(num / 10)] + (num % 10 ? ' ' + units[num % 10] : '');
    if (num < 1000) return units[Math.floor(num / 100)] + ' Hundred' + (num % 100 ? ' and ' + toWords(num % 100) : '');
    if (num < 100000) return toWords(Math.floor(num / 1000)) + ' Thousand' + (num % 1000 ? ' ' + toWords(num % 1000) : '');
    return String(num);
  };

  return toWords(n);
}
