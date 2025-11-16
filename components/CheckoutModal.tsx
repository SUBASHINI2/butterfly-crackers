// components/CheckoutModal.tsx
'use client';

import React, { useState } from 'react';
import { Modal } from 'antd';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { useCart } from '@/lib/cart-context';
import type { CartItem } from '@/types';
import { createEstimatePdf } from './createEstimatePdf';
import { CheckoutSchema } from '@/lib/helper/validationSchema';

type CheckoutModalProps = {
  open: boolean;
  onClose: () => void;
  total: number;
  onSuccess?: (payload: any) => void;
};


export function CheckoutModal({ open, onClose, total, onSuccess }: CheckoutModalProps) {
  const WEB_APP_URL: any = process.env.NEXT_PUBLIC_GOOGLE_SCRIPT_URL;
  const API_KEY = process.env.NEXT_PUBLIC_API_KEY;
  const { items, clearCart } = useCart();
  const [loader, setLoader] = useState<boolean>(false)
  const initialValues = {
    name: '',
    email: '',
    phone: '',
    alternate: '',
    district: '',
    address: '',
    pinCode: '',
  };

  // blob -> base64 (if needed later)
  const blobToBase64 = (blob: Blob): Promise<string> =>
    new Promise((resolve, reject) => {
      const fr = new FileReader();
      fr.onload = () => {
        const parts = (fr.result as string).split(',');
        resolve(parts[1] ?? '');
      };
      fr.onerror = reject;
      fr.readAsDataURL(blob);
    });

  const handleSubmit = async (values: typeof initialValues, { setSubmitting }: any) => {
  
    // Simulate API Calls for testing
    //  setLoader(true)
    // setSubmitting(true);

    // setTimeout(()=>{
    //       setLoader(false)
    //       clearCart();
    //         toast.success('Order placed!');
    //       // onSuccess?.(payload);
    //   // onClose();
    // },4000)



    try {
       setLoader(true)
    setSubmitting(true);

      const payload: any = {
        customer: values,
        total,
        items: items as CartItem[],
        createdAt: new Date().toISOString(),
      };

      const meta = {
        estimateNo: `EST-${Date.now()}`,
        estimateDate: new Date().toLocaleDateString(),
        shopName: 'BUTTERFLY TRADERS',
        shopAddress: 'NEAR RTO OFFICE - SIVAKASI',
        orderValue: total,
      };

      // Generate PDF -> returns blob + filename
      const { blob: pdfBlob, fileName } = await createEstimatePdf(payload.items, payload.customer, meta);

      // Download for user
      // try {
      //   const url = URL.createObjectURL(pdfBlob);
      //   const a = document.createElement('a');
      //   a.href = url;
      //   a.download = fileName;
      //   document.body.appendChild(a);
      //   a.click();
      //   a.remove();
      //   URL.revokeObjectURL(url);
      // } catch (e) {
      //   console.warn('Download failed', e);
      // }
      try {
        const form = new FormData();
        // form.append('apiKey', String(API_KEY ?? ''));
        form.append('name', values.name);
        form.append('email', values.email);
        form.append('phone', values.phone);
        form.append('alternate', values.alternate || '');
        form.append('address', values.address);
        form.append('district', values.district);
        form.append('pinCode', values.pinCode);
        form.append('orderValue', String(total));
        form.append('fileName', fileName);
        form.append('fileMime', 'application/pdf');

        // ATTACH REAL PDF FILE (not base64)
        form.append('estimatePDF', pdfBlob, fileName);

        // ❗ NOTE:
        // Apps Script DOES NOT parse multipart by default.
        // You must update your Apps Script or use a Next.js API proxy.

        const resp = await fetch('/api/upload-estimate', {
          method: "POST",
          body: form,
        });

        const data = await resp.json().catch(() => null);

        if (data && data.success) {
          // toast.success('Uploaded to Drive successfully.');
          payload.estimateFileUrl = data.fileUrl;
        } else {
          // toast.error('Server upload failed.');
          console.warn('Upload error:', data);
        }
      } catch (uploadErr) {
        console.error(uploadErr);
        // toast.error('Upload error');
      }
      clearCart();
      toast.success('Order placed!');
      setLoader(false)
      setSubmitting(false);
      onClose();
    } catch (err) {
      console.error(err);
      setLoader(false)
      setSubmitting(false);
      toast.error('Something went wrong. Please try again');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      title="Shipping information"
      open={open}
      onCancel={onClose}
      footer={null}
      centered
      maskClosable={false}
      destroyOnClose
    >
      <div>
        <Formik initialValues={initialValues} validationSchema={CheckoutSchema} onSubmit={handleSubmit}>
          {({ isSubmitting, handleSubmit }) => (
            <Form onSubmit={handleSubmit} className="space-y-4">

              <div>
                <label className="block text-sm font-medium text-gray-700">Full name</label>
                <Field name="name" className="mt-1 w-full border rounded-md px-3 py-2 text-sm" />
                <ErrorMessage name="name" component="div" className="text-xs text-red-600 mt-1" />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">Email</label>
                <Field name="email" className="mt-1 w-full border rounded-md px-3 py-2 text-sm" />
                <ErrorMessage name="email" component="div" className="text-xs text-red-600 mt-1" />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Phone</label>
                  <Field name="phone" className="mt-1 w-full border rounded-md px-3 py-2 text-sm" />
                  <ErrorMessage name="phone" component="div" className="text-xs text-red-600 mt-1" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Alternate contact</label>
                  <Field name="alternate" className="mt-1 w-full border rounded-md px-3 py-2 text-sm" />
                  <ErrorMessage name="alternate" component="div" className="text-xs text-red-600 mt-1" />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">District</label>
                <Field name="district" className="mt-1 w-full border rounded-md px-3 py-2 text-sm" />
                <ErrorMessage name="district" component="div" className="text-xs text-red-600 mt-1" />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">Address</label>
                <Field as="textarea" rows={3} name="address" className="mt-1 w-full border rounded-md px-3 py-2 text-sm" />
                <ErrorMessage name="address" component="div" className="text-xs text-red-600 mt-1" />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">PIN Code</label>
                <Field name="pinCode" className="mt-1 w-full border rounded-md px-3 py-2 text-sm" />
                <ErrorMessage name="pinCode" component="div" className="text-xs text-red-600 mt-1" />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <Button variant="outline" disabled={loader} type="button" onClick={onClose}>Cancel</Button>
                <Button disabled={loader} type="submit" className="bg-brand-orange text-white">
                  {loader ? 'Placing Order...' : `Place Order (₹${total})`}
                </Button>
              </div>

            </Form>
          )}
        </Formik>
      </div>
    </Modal>
  );
}
