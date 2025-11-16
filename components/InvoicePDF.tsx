// src/components/InvoicePDF.tsx
'use client';

import React from 'react';
import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
  Image,
  Font,
  PDFDownloadLink,
  PDFViewer,
} from '@react-pdf/renderer';
import { useCart } from '@/lib/cart-context';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

// Register custom font if needed (optional)
Font.register({
  family: 'Open Sans',
  fonts: [
    {
      src: 'https://cdn.jsdelivr.net/npm/open-sans-all@0.1.3/fonts/open-sans-regular.ttf',
    },
    {
      src: 'https://cdn.jsdelivr.net/npm/open-sans-all@0.1.3/fonts/open-sans-bold.ttf',
      fontWeight: 'bold',
    },
  ],
});

const styles = StyleSheet.create({
  page: {
    fontFamily: 'Open Sans',
    padding: 30,
    fontSize: 10,
    lineHeight: 1.5,
  },
  header: {
    textAlign: 'center',
    marginBottom: 10,
  },
  title: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  subtitle: {
    fontSize: 12,
    marginBottom: 5,
  },
  address: {
    fontSize: 10,
    marginBottom: 5,
  },
  section: {
    marginVertical: 10,
    padding: 10,
    border: '1px solid #ccc',
    borderRadius: 5,
  },
  row: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderColor: '#ccc',
    alignItems: 'center',
    paddingVertical: 5,
  },
  cell: {
    flex: 1,
    paddingHorizontal: 5,
  },
  headerCell: {
    fontWeight: 'bold',
    backgroundColor: '#f0f0f0',
    paddingVertical: 5,
    paddingHorizontal: 5,
  },
  totalRow: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderColor: '#ccc',
    paddingTop: 5,
    marginTop: 5,
  },
  totalLabel: {
    fontWeight: 'bold',
    flex: 1,
    textAlign: 'right',
    paddingRight: 5,
  },
  totalValue: {
    flex: 1,
    textAlign: 'right',
    paddingLeft: 5,
  },
  note: {
    marginTop: 10,
    fontSize: 8,
    fontStyle: 'italic',
  },
  footer: {
    marginTop: 20,
    textAlign: 'center',
    fontSize: 8,
    borderTopWidth: 1,
    paddingTop: 5,
    borderColor: '#ccc',
  },
});

interface InvoiceProps {
  customer: {
    name: string;
    email: string;
    phone: string;
    alternate?: string;
    district: string;
    address: string;
    pinCode: string;
  };
  items: any[];
  total: number;
}

const InvoicePDF = ({ customer, items, total }: InvoiceProps) => {
  const estimateNo = Math.floor(Math.random() * 999) + 100; // Generate random estimate no
  const estimateDate = new Date().toLocaleDateString('en-GB');

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>ESTIMATE</Text>
          <Text style={styles.subtitle}>BUTTERFLY TRADERS</Text>
          <Text style={styles.address}>NEAR RTO OFFICE-HOUSING BOARD</Text>
          <Text style={styles.address}>NEAR AJ STADIUM</Text>
          <Text style={styles.address}>SIVAKASI</Text>
          <Text style={styles.address}>Mobile No: 7604914008   Phone No: 9787232034</Text>
        </View>

        {/* Client & Estimate Details */}
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 }}>
          <View style={{ width: '48%' }}>
            <Text style={{ fontWeight: 'bold' }}>Client Details:</Text>
            <Text>Client Name: {customer.name}</Text>
            <Text>Address 1: {customer.address}</Text>
            <Text>Address 2: {customer.district}</Text>
            <Text>CityName: Chennai</Text>
            <Text>Mobile No: {customer.phone}</Text>
          </View>
          <View style={{ width: '48%' }}>
            <Text style={{ fontWeight: 'bold' }}>Estimate Details:</Text>
            <Text>Estimate No: {estimateNo}</Text>
            <Text>Estimate Date: {estimateDate}</Text>
          </View>
        </View>

        {/* Product Table */}
        <View style={styles.section}>
          <View style={[styles.row, styles.headerCell]}>
            <Text style={styles.cell}>S.No</Text>
            <Text style={styles.cell}>ID</Text>
            <Text style={styles.cell}>Product Name</Text>
            <Text style={styles.cell}>Quantity</Text>
            <Text style={styles.cell}>Rate</Text>
            <Text style={styles.cell}>Per</Text>
            <Text style={styles.cell}>Amount</Text>
          </View>

          {items.map((item, index) => (
            <View key={index} style={styles.row}>
              <Text style={styles.cell}>{index + 1}</Text>
              <Text style={styles.cell}>{item.product.id}</Text>
              <Text style={styles.cell}>{item.product.name}</Text>
              <Text style={styles.cell}>{item.quantity}</Text>
              <Text style={styles.cell}>{item.product.price.toFixed(2)}</Text>
              <Text style={styles.cell}>Box</Text>
              <Text style={styles.cell}>{(item.product.price * item.quantity).toFixed(2)}</Text>
            </View>
          ))}

          {/* Totals */}
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Goods Value:</Text>
            <Text style={styles.totalValue}>{total.toFixed(2)}</Text>
          </View>
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Discount %:</Text>
            <Text style={styles.totalValue}>0.00</Text>
          </View>
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Sub-Total:</Text>
            <Text style={styles.totalValue}>{total.toFixed(2)}</Text>
          </View>
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Tax-Per %:</Text>
            <Text style={styles.totalValue}>0.00</Text>
          </View>
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Packing %:</Text>
            <Text style={styles.totalValue}>0.00</Text>
          </View>
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Net Amount:</Text>
            <Text style={styles.totalValue}>{total.toFixed(2)}</Text>
          </View>
        </View>

        {/* Footer Note */}
        <View style={styles.note}>
          <Text>(Rupees In Words:) {numberToWords(total)} Only</Text>
          <Text>★ This Symbol Notify Non-Discount (Net-Rate) Items.</Text>
          <Text>Total No.Of Discount Items : 0</Text>
          <Text>Total No.Of Non- Discount [Net-Rate] Items : {items.length}</Text>
          <Text>Total Items And Value : {items.length} / {total.toFixed(2)}</Text>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text>E-Mail: -</Text>
          <Text>Page: 1 of 1</Text>
        </View>
      </Page>
    </Document>
  );
};

// Simple function to convert number to words (basic version)
function numberToWords(num: number): string {
  const ones = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'];
  const teens = ['Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
  const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

  if (num === 0) return 'Zero';

  let whole = Math.floor(num);
  let result = '';

  if (whole >= 1000) {
    result += ones[Math.floor(whole / 1000)] + ' Thousand ';
    whole %= 1000;
  }

  if (whole >= 100) {
    result += ones[Math.floor(whole / 100)] + ' Hundred ';
    whole %= 100;
  }

  if (whole >= 20) {
    result += tens[Math.floor(whole / 10)] + ' ';
    whole %= 10;
  }

  if (whole >= 10) {
    result += teens[whole - 10] + ' ';
  } else if (whole > 0) {
    result += ones[whole] + ' ';
  }

  return result.trim();
}

export default InvoicePDF;